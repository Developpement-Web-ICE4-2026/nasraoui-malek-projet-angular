import { createConnection, Socket } from 'node:net';
import { Injectable } from '@nestjs/common';
import { DatabaseService } from './database.service.js';
import type { Prisma } from './generated/prisma/client.js';

export const labTimeZone = 'Africa/Tunis';
const maxAttempts = 5;

export interface MailMessage {
  from: string;
  to: string;
  subject: string;
  text: string;
  messageId: string;
}

export interface MailTransport {
  send(message: MailMessage): Promise<void>;
}

export type MailTemplate =
  | 'appointment.requested' | 'appointment.accepted' | 'appointment.rejected'
  | 'appointment.rescheduled' | 'appointment.canceled';

/** Only dates and the recipient's name: never the dentist's free-text reason (no health data in email). */
export interface MailPayload {
  displayName: string;
  startAt: string;
  holdUntil?: string;
  previousStartAt?: string;
}

export interface OutboxEntry {
  eventKey: string;
  toEmail: string;
  locale: string;
  template: MailTemplate;
  payload: MailPayload;
}

/**
 * Transactional mail through an outbox (SD-025). Callers enqueue inside their own database
 * transaction, so a booking and its notification commit together; delivery happens after the
 * commit. The unique eventKey makes enqueueing idempotent, a row is claimed before sending so it
 * is never sent twice concurrently, and failures stay visible with their last error.
 */
@Injectable()
export class MailService {
  private transport: MailTransport | null = createTransportFromEnv();

  constructor(private readonly database: DatabaseService) {}

  /** Test hook, like GoogleTokenVerifier.useKeySource. */
  useTransport(transport: MailTransport | null): void {
    this.transport = transport;
  }

  async enqueue(tx: Prisma.TransactionClient, entries: OutboxEntry[]): Promise<void> {
    if (!entries.length) return;
    await tx.emailOutbox.createMany({
      data: entries.map(entry => ({ ...entry, payload: { ...entry.payload } })),
      skipDuplicates: true,
    });
  }

  /** Best-effort delivery of the given events. Never throws: failures are recorded on the row. */
  async deliver(eventKeys: string[]): Promise<void> {
    if (!eventKeys.length) return;
    const rows = await this.database.db.emailOutbox.findMany({ where: { eventKey: { in: eventKeys } }, select: { id: true } });
    for (const row of rows) await this.deliverOne(row.id);
  }

  /** Retries every unsent message that still has attempts left. */
  async retryUnsent(): Promise<{ attempted: number }> {
    const rows = await this.database.db.emailOutbox.findMany({
      where: { status: { in: ['PENDING', 'FAILED'] }, attempts: { lt: maxAttempts } },
      orderBy: { createdAt: 'asc' }, take: 100, select: { id: true },
    });
    for (const row of rows) await this.deliverOne(row.id);
    return { attempted: rows.length };
  }

  private async deliverOne(id: string): Promise<void> {
    const db = this.database.db;
    if (!this.transport) {
      await db.emailOutbox.updateMany({
        where: { id, status: 'PENDING' }, data: { lastError: 'No mail transport configured (set SMTP_HOST in local mode).' },
      });
      return;
    }
    const claimed = await db.emailOutbox.updateMany({
      where: { id, status: { in: ['PENDING', 'FAILED'] }, attempts: { lt: maxAttempts } },
      data: { status: 'SENDING', attempts: { increment: 1 } },
    });
    if (claimed.count === 0) return;
    const row = await db.emailOutbox.findUniqueOrThrow({ where: { id } });
    try {
      const { subject, text } = renderMail(row.template as MailTemplate, row.locale, row.payload as unknown as MailPayload);
      await this.transport.send({
        from: process.env.MAIL_FROM || 'SelmiDental <no-reply@selmidental.local>',
        to: row.toEmail, subject, text, messageId: `<${row.id}@selmidental.local>`,
      });
      await db.emailOutbox.update({ where: { id }, data: { status: 'SENT', sentAt: new Date(), lastError: null } });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      await db.emailOutbox.update({ where: { id }, data: { status: 'FAILED', lastError: message.slice(0, 300) } });
    }
  }
}

/** Real providers (Resend) need explicit approval, so only the local SMTP catcher is wired. */
function createTransportFromEnv(): MailTransport | null {
  if (process.env.APP_MODE !== 'local' || !process.env.SMTP_HOST) return null;
  return new SmtpTransport(process.env.SMTP_HOST, Number(process.env.SMTP_PORT ?? 1025));
}

export function formatLabDate(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'fr-FR', {
    timeZone: labTimeZone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(new Date(iso));
}

export function renderMail(template: MailTemplate, locale: string, payload: MailPayload): { subject: string; text: string } {
  const en = locale === 'en';
  const when = formatLabDate(payload.startAt, locale);
  const zone = en ? '(Tunis time)' : '(heure de Tunis)';
  const greeting = en ? `Hello ${payload.displayName},` : `Bonjour ${payload.displayName},`;
  const signature = en
    ? 'SelmiDental dental laboratory\nThis is an automatic message from a local demonstration.'
    : 'Laboratoire de prothèse dentaire SelmiDental\nCeci est un message automatique d’une démonstration locale.';
  const bodies: Record<MailTemplate, [string, string]> = en ? {
    'appointment.requested': ['Appointment request received',
      `We received your appointment request for ${when} ${zone}. The slot is held until ${formatLabDate(payload.holdUntil ?? payload.startAt, locale)} while the laboratory confirms it.`],
    'appointment.accepted': ['Appointment confirmed', `Your appointment on ${when} ${zone} is confirmed.`],
    'appointment.rejected': ['Appointment request declined',
      `The laboratory could not accept your request for ${when} ${zone}. You can choose another slot.`],
    'appointment.rescheduled': ['New appointment time',
      `The laboratory moved your appointment${payload.previousStartAt ? ` from ${formatLabDate(payload.previousStartAt, locale)}` : ''} to ${when} ${zone}. The new time is confirmed; cancel it from your account if it does not suit you.`],
    'appointment.canceled': ['Appointment canceled', `The appointment on ${when} ${zone} has been canceled.`],
  } : {
    'appointment.requested': ['Demande de rendez-vous reçue',
      `Nous avons bien reçu votre demande de rendez-vous pour le ${when} ${zone}. Le créneau vous est réservé jusqu’au ${formatLabDate(payload.holdUntil ?? payload.startAt, locale)}, en attendant la confirmation du laboratoire.`],
    'appointment.accepted': ['Rendez-vous confirmé', `Votre rendez-vous du ${when} ${zone} est confirmé.`],
    'appointment.rejected': ['Demande de rendez-vous refusée',
      `Le laboratoire ne peut pas accepter votre demande pour le ${when} ${zone}. Vous pouvez choisir un autre créneau.`],
    'appointment.rescheduled': ['Nouvel horaire de rendez-vous',
      `Le laboratoire a déplacé votre rendez-vous${payload.previousStartAt ? ` du ${formatLabDate(payload.previousStartAt, locale)}` : ''} au ${when} ${zone}. Ce nouvel horaire est confirmé ; annulez-le depuis votre compte s’il ne vous convient pas.`],
    'appointment.canceled': ['Rendez-vous annulé', `Le rendez-vous du ${when} ${zone} a été annulé.`],
  };
  const [title, body] = bodies[template];
  return { subject: `SelmiDental — ${title}`, text: `${greeting}\n\n${body}\n\n${signature}\n` };
}

/** Minimal SMTP client (no AUTH/TLS) for the local Mailpit catcher. */
export class SmtpTransport implements MailTransport {
  constructor(private readonly host: string, private readonly port: number, private readonly timeoutMs = 5000) {}

  async send(message: MailMessage): Promise<void> {
    for (const address of [message.from, message.to]) {
      if (/[\r\n]/.test(address)) throw new Error('Invalid mail address.');
    }
    const session = await SmtpSession.open(this.host, this.port, this.timeoutMs);
    try {
      await session.expect(220);
      await session.command('EHLO selmidental.local', 250);
      await session.command(`MAIL FROM:<${bareAddress(message.from)}>`, 250);
      await session.command(`RCPT TO:<${bareAddress(message.to)}>`, 250);
      await session.command('DATA', 354);
      await session.command(`${buildMime(message)}\r\n.`, 250);
      await session.command('QUIT', 221).catch(() => undefined);
    } finally {
      session.close();
    }
  }
}

function bareAddress(address: string): string {
  return /<([^>]+)>/.exec(address)?.[1] ?? address;
}

function encodeHeader(value: string): string {
  return /^[\x20-\x7e]*$/.test(value) ? value : `=?UTF-8?B?${Buffer.from(value).toString('base64')}?=`;
}

function buildMime(message: MailMessage): string {
  const from = /^(.*)<(.+)>$/.exec(message.from);
  const fromHeader = from ? `${encodeHeader(from[1].trim())} <${from[2]}>` : message.from;
  const body = Buffer.from(message.text).toString('base64').replace(/.{76}/g, '$&\r\n');
  return [
    `From: ${fromHeader}`, `To: <${message.to}>`, `Subject: ${encodeHeader(message.subject)}`,
    `Date: ${new Date().toUTCString()}`, `Message-ID: ${message.messageId}`, 'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: base64', '', body,
  ].join('\r\n');
}

class SmtpSession {
  private buffer = '';
  private lines: string[] = [];
  private readonly replies: { code: number; text: string }[] = [];
  private waiter: (() => void) | null = null;
  private failure: Error | null = null;

  private constructor(private readonly socket: Socket) {
    socket.setEncoding('utf8');
    socket.on('data', (chunk: string) => this.read(chunk));
    socket.on('error', error => this.fail(error));
    socket.on('timeout', () => this.fail(new Error('SMTP timeout.')));
    socket.on('close', () => this.fail(new Error('SMTP connection closed.')));
  }

  static open(host: string, port: number, timeoutMs: number): Promise<SmtpSession> {
    return new Promise((resolve, reject) => {
      const socket = createConnection({ host, port });
      socket.setTimeout(timeoutMs);
      const session = new SmtpSession(socket);
      socket.once('connect', () => resolve(session));
      socket.once('error', reject);
      socket.once('timeout', () => reject(new Error('SMTP connection timeout.')));
    });
  }

  async command(line: string, code: number): Promise<void> {
    this.socket.write(`${line}\r\n`);
    await this.expect(code);
  }

  async expect(code: number): Promise<void> {
    const reply = await this.next();
    if (reply.code !== code) throw new Error(`SMTP ${reply.code}: ${reply.text.slice(0, 200)}`);
  }

  close(): void {
    this.socket.destroy();
  }

  private async next(): Promise<{ code: number; text: string }> {
    while (!this.replies.length) {
      if (this.failure) throw this.failure;
      await new Promise<void>(resolve => { this.waiter = resolve; });
    }
    return this.replies.shift()!;
  }

  private read(chunk: string): void {
    this.buffer += chunk;
    let end: number;
    while ((end = this.buffer.indexOf('\r\n')) >= 0) {
      const line = this.buffer.slice(0, end);
      this.buffer = this.buffer.slice(end + 2);
      this.lines.push(line);
      if (/^\d{3}(?: |$)/.test(line)) {
        this.replies.push({ code: Number(line.slice(0, 3)), text: this.lines.join('\n') });
        this.lines = [];
      }
    }
    this.wake();
  }

  private fail(error: Error): void {
    this.failure ??= error;
    this.wake();
  }

  private wake(): void {
    const waiter = this.waiter;
    this.waiter = null;
    waiter?.();
  }
}
