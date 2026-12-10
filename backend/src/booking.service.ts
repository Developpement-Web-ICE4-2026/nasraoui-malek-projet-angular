import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from './database.service.js';
import { AppointmentStatus, Prisma } from './generated/prisma/client.js';
import { MailService, MailTemplate, OutboxEntry } from './mail.service.js';
import type { AppointmentDecisionDto, AppointmentRequestDto, SlotDto } from './booking.dto.js';
import type { SessionUser } from './session.service.js';

type Tx = Prisma.TransactionClient;

/** Demo defaults proposed in docs/architecture/diagrams.md, pending laboratory review. */
export const holdMs = 24 * 3600_000;
export const maxOpenRequestsPerUser = 3;
const listWindowMs = 366 * 24 * 3600_000; // same horizon as slot creation

export const appointmentFields = {
  id: true, slotId: true, status: true, startAt: true, endAt: true, holdUntil: true,
  reason: true, decidedAt: true, createdAt: true,
} as const;
const eventFields = { id: true, action: true, fromStatus: true, toStatus: true, startAt: true, note: true, at: true } as const;
const ownerFields = {
  id: true, displayName: true, email: true,
  memberships: { take: 1, orderBy: { createdAt: 'asc' }, select: { clinic: { select: { name: true, city: true } } } },
} as const satisfies Prisma.UserSelect;

const isStaff = (user: SessionUser) => user.role === 'STAFF' || user.role === 'ADMIN';

/**
 * Booking rules (SD-022–024). Every mutation runs in one transaction that locks the slot rows
 * it touches (in ID order), expires elapsed holds using database time, writes the history and
 * enqueues the notification. Two database constraints back this up under concurrency:
 * "AvailabilitySlot_no_overlap" (exclusion) and "Appointment_live_slot_key" (partial unique).
 */
@Injectable()
export class BookingService {
  constructor(private readonly database: DatabaseService, private readonly mail: MailService) {}

  // ---- Availability (SD-022) ----

  async freeSlots() {
    const now = await this.now();
    return this.database.db.availabilitySlot.findMany({
      where: { startAt: { gt: now, lt: new Date(now.getTime() + listWindowMs) }, appointments: { none: liveAt(now) } },
      orderBy: { startAt: 'asc' }, take: 300, select: { id: true, startAt: true, endAt: true },
    });
  }

  async manageSlots() {
    const db = this.database.db;
    const now = await db.$transaction(async tx => { await expireElapsed(tx); return dbNow(tx); });
    const slots = await db.availabilitySlot.findMany({
      where: { endAt: { gt: new Date(now.getTime() - 24 * 3600_000) } },
      orderBy: { startAt: 'asc' }, take: 300,
      select: {
        id: true, startAt: true, endAt: true,
        appointments: { where: liveAt(now), take: 1, select: { id: true, status: true, user: { select: { displayName: true } } } },
      },
    });
    return slots.map(({ appointments, ...slot }) => {
      const live = appointments[0];
      return {
        ...slot,
        state: live ? (live.status === 'ACCEPTED' ? 'BOOKED' as const : 'HELD' as const) : 'FREE' as const,
        appointmentId: live?.id ?? null,
        holder: live?.user.displayName ?? null,
      };
    });
  }

  createSlot(actor: SessionUser, body: SlotDto) {
    return this.slotTransaction(async tx => {
      await assertFuture(tx, body.startAt);
      await assertNoOverlap(tx, body);
      const slot = await tx.availabilitySlot.create({ data: { ...body, createdById: actor.id }, select: slotFields });
      await audit(tx, actor, 'availability.created', slot.id, body);
      return slot;
    });
  }

  updateSlot(actor: SessionUser, id: string, body: SlotDto) {
    return this.slotTransaction(async tx => {
      const before = await lockFreeSlot(tx, id);
      await assertFuture(tx, body.startAt);
      await assertNoOverlap(tx, body, id);
      const slot = await tx.availabilitySlot.update({ where: { id }, data: body, select: slotFields });
      await audit(tx, actor, 'availability.updated', id, { from: { startAt: before.startAt, endAt: before.endAt }, to: body });
      return slot;
    });
  }

  async deleteSlot(actor: SessionUser, id: string): Promise<void> {
    await this.slotTransaction(async tx => {
      const before = await lockFreeSlot(tx, id);
      // Past appointments keep their own copy of the times; their slotId becomes NULL.
      await tx.availabilitySlot.delete({ where: { id } });
      await audit(tx, actor, 'availability.deleted', id, { startAt: before.startAt, endAt: before.endAt });
    });
  }

  // ---- Appointments (SD-023, SD-024) ----

  async request(user: SessionUser, body: AppointmentRequestDto) {
    const { appointment, mail } = await this.database.db.$transaction(async tx => {
      const slot = await lockSlot(tx, body.slotId);
      if (!slot) throw new NotFoundException('This slot does not exist.');
      const now = await dbNow(tx);
      if (slot.startAt <= now) throw new ConflictException('This slot has already started.');
      await expireElapsed(tx, [slot.id]);
      if (await tx.appointment.count({ where: { slotId: slot.id, ...liveAt(now) } })) {
        throw new ConflictException('This slot is no longer available.');
      }
      const open = await tx.appointment.count({
        where: { userId: user.id, OR: [
          { status: 'PENDING', holdUntil: { gt: now } },
          { status: 'ACCEPTED', startAt: { gt: now } },
        ] },
      });
      if (open >= maxOpenRequestsPerUser) {
        throw new ConflictException(`You already have ${maxOpenRequestsPerUser} open appointment requests.`);
      }
      const holdUntil = new Date(Math.min(now.getTime() + holdMs, slot.startAt.getTime()));
      const appointment = await insertAppointment(tx, {
        userId: user.id, slotId: slot.id, startAt: slot.startAt, endAt: slot.endAt, reason: body.reason, holdUntil,
      });
      const event = await recordEvent(tx, appointment.id, user.id, 'requested', null, 'PENDING', slot.startAt);
      const mail = await notify(this.mail, tx, user.id, event.id, 'appointment.requested', {
        startAt: slot.startAt.toISOString(), holdUntil: holdUntil.toISOString(),
      });
      return { appointment, mail };
    });
    await this.mail.deliver(mail);
    return appointment;
  }

  async mine(user: SessionUser) {
    await this.sweep();
    return this.database.db.appointment.findMany({
      where: { userId: user.id }, orderBy: { startAt: 'desc' }, take: 100, select: appointmentFields,
    });
  }

  async list(status?: AppointmentStatus) {
    await this.sweep();
    const rows = await this.database.db.appointment.findMany({
      where: status ? { status } : {}, orderBy: { startAt: 'asc' }, take: 200,
      select: { ...appointmentFields, user: { select: ownerFields } },
    });
    return rows.map(({ user, ...row }) => ({ ...row, requester: flattenOwner(user) }));
  }

  async detail(viewer: SessionUser, id: string) {
    await this.sweep();
    const row = await this.database.db.appointment.findUnique({
      where: { id },
      select: { ...appointmentFields, userId: true, user: { select: ownerFields }, events: { orderBy: { at: 'asc' }, select: eventFields } },
    });
    if (!row) throw new NotFoundException();
    if (!isStaff(viewer) && row.userId !== viewer.id) throw new ForbiddenException('You can only read your own appointments.');
    const { user, userId: _owner, ...rest } = row;
    return { ...rest, requester: flattenOwner(user) };
  }

  async cancel(actor: SessionUser, id: string) {
    const { appointment, mail } = await this.database.db.$transaction(async tx => {
      const current = await lockAppointment(tx, id);
      if (!isStaff(actor) && current.userId !== actor.id) throw new ForbiddenException('You can only cancel your own appointments.');
      const now = await dbNow(tx);
      const cancellable = (current.status === 'PENDING' && current.holdUntil > now)
        || (current.status === 'ACCEPTED' && current.startAt > now);
      if (!cancellable) throw new ConflictException('Only pending or upcoming confirmed appointments can be canceled.');
      const appointment = await tx.appointment.update({
        where: { id }, data: { status: 'CANCELED', decidedAt: now }, select: appointmentFields,
      });
      const event = await recordEvent(tx, id, actor.id, 'canceled', current.status, 'CANCELED', current.startAt);
      const mail = await notify(this.mail, tx, current.userId, event.id, 'appointment.canceled', { startAt: current.startAt.toISOString() });
      return { appointment, mail };
    });
    await this.mail.deliver(mail);
    return appointment;
  }

  async decide(actor: SessionUser, id: string, body: AppointmentDecisionDto) {
    const { appointment, mail } = await this.database.db.$transaction(async tx => {
      const snapshot = await tx.appointment.findUnique({ where: { id }, select: { slotId: true } });
      if (!snapshot) throw new NotFoundException();
      if (body.slotId && body.slotId === snapshot.slotId) throw new BadRequestException('Choose a different slot to reschedule.');
      // Lock every slot involved in ID order (deadlock-free), then the appointment itself.
      const slotIds = [...new Set([snapshot.slotId, body.slotId].filter((value): value is string => !!value))].sort();
      const locked = new Map<string, LockedSlot>();
      for (const slotId of slotIds) {
        const slot = await lockSlot(tx, slotId);
        if (slot) locked.set(slotId, slot);
      }
      const current = await lockAppointment(tx, id);
      if (current.slotId !== snapshot.slotId) throw new ConflictException('The appointment changed meanwhile. Reload and try again.');
      const now = await dbNow(tx);
      const pendingLive = current.status === 'PENDING' && current.holdUntil > now && current.startAt > now;

      if (body.decision === 'ACCEPT' || body.decision === 'REJECT') {
        if (!pendingLive) throw new ConflictException('Only a pending request whose hold has not expired can be decided.');
        const status: AppointmentStatus = body.decision === 'ACCEPT' ? 'ACCEPTED' : 'REJECTED';
        const appointment = await tx.appointment.update({ where: { id }, data: { status, decidedAt: now }, select: appointmentFields });
        const event = await recordEvent(tx, id, actor.id, body.decision === 'ACCEPT' ? 'accepted' : 'rejected', 'PENDING', status, current.startAt, body.note);
        const template: MailTemplate = status === 'ACCEPTED' ? 'appointment.accepted' : 'appointment.rejected';
        const mail = await notify(this.mail, tx, current.userId, event.id, template, { startAt: current.startAt.toISOString() });
        return { appointment, mail };
      }

      // RESCHEDULE: move a live request or upcoming confirmed appointment to another free slot.
      const acceptedUpcoming = current.status === 'ACCEPTED' && current.startAt > now;
      if (!pendingLive && !acceptedUpcoming) throw new ConflictException('Only pending or upcoming confirmed appointments can be rescheduled.');
      const target = locked.get(body.slotId!);
      if (!target) throw new NotFoundException('The proposed slot does not exist.');
      if (target.startAt <= now) throw new ConflictException('The proposed slot has already started.');
      await expireElapsed(tx, [target.id]);
      if (await tx.appointment.count({ where: { slotId: target.id, ...liveAt(now) } })) {
        throw new ConflictException('The proposed slot is not free.');
      }
      const appointment = await tx.appointment.update({
        where: { id },
        data: { slotId: target.id, startAt: target.startAt, endAt: target.endAt, status: 'ACCEPTED', decidedAt: now },
        select: appointmentFields,
      });
      const event = await recordEvent(tx, id, actor.id, 'rescheduled', current.status, 'ACCEPTED', target.startAt, body.note);
      const mail = await notify(this.mail, tx, current.userId, event.id, 'appointment.rescheduled', {
        startAt: target.startAt.toISOString(), previousStartAt: current.startAt.toISOString(),
      });
      return { appointment, mail };
    }).catch(rethrowUniqueAsConflict);
    await this.mail.deliver(mail);
    return appointment;
  }

  private async sweep(): Promise<void> {
    await this.database.db.$transaction(tx => expireElapsed(tx));
  }

  private async now(): Promise<Date> {
    return dbNow(this.database.db);
  }

  private slotTransaction<T>(work: (tx: Tx) => Promise<T>): Promise<T> {
    return this.database.db.$transaction(work).catch(error => {
      if (isOverlapViolation(error)) throw new ConflictException('This slot overlaps another availability window.');
      throw error;
    });
  }
}

interface LockedSlot { id: string; startAt: Date; endAt: Date }

const slotFields = { id: true, startAt: true, endAt: true } as const;

/** PENDING with a running hold, or ACCEPTED: the appointment occupies its slot. */
function liveAt(now: Date): Prisma.AppointmentWhereInput {
  return { OR: [{ status: 'ACCEPTED' }, { status: 'PENDING', holdUntil: { gt: now } }] };
}

/*
 * Raw SQL never returns timestamps here: the pg driver adapter (Prisma 7.10) drops the offset of
 * timestamptz values in raw results (seen as a one-hour shift on a UTC+1 session). Raw queries
 * return ids or epoch milliseconds; typed reads go through the model API, which is unaffected.
 */
async function dbNow(client: Pick<Tx, '$queryRaw'>): Promise<Date> {
  const [row] = await client.$queryRaw<{ ms: number }[]>`SELECT (extract(epoch FROM now()) * 1000)::float8 AS ms`;
  return new Date(Number(row.ms));
}

async function lockSlot(tx: Tx, id: string): Promise<LockedSlot | null> {
  const rows = await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "AvailabilitySlot" WHERE "id" = ${id} FOR UPDATE`;
  if (!rows.length) return null;
  return tx.availabilitySlot.findUnique({ where: { id }, select: slotFields });
}

async function lockFreeSlot(tx: Tx, id: string): Promise<LockedSlot> {
  const slot = await lockSlot(tx, id);
  if (!slot) throw new NotFoundException('This slot does not exist.');
  await expireElapsed(tx, [id]);
  if (await tx.appointment.count({ where: { slotId: id, ...liveAt(await dbNow(tx)) } })) {
    throw new ConflictException('This slot has a pending or confirmed appointment.');
  }
  return slot;
}

async function lockAppointment(tx: Tx, id: string) {
  await tx.$queryRaw`SELECT 1 FROM "Appointment" WHERE "id" = ${id} FOR UPDATE`;
  const row = await tx.appointment.findUnique({
    where: { id }, select: { userId: true, slotId: true, status: true, startAt: true, holdUntil: true },
  });
  if (!row) throw new NotFoundException();
  return row;
}

/** Marks elapsed holds EXPIRED (optionally for some slots only) and records it in the history. */
async function expireElapsed(tx: Tx, slotIds?: string[]): Promise<void> {
  const scope = slotIds ? Prisma.sql`AND "slotId" IN (${Prisma.join(slotIds)})` : Prisma.empty;
  const ids = await tx.$queryRaw<{ id: string }[]>`
    UPDATE "Appointment" SET "status" = 'EXPIRED', "updatedAt" = now()
    WHERE "status" = 'PENDING' AND "holdUntil" <= now() ${scope}
    RETURNING "id"`;
  if (ids.length) {
    const expired = await tx.appointment.findMany({ where: { id: { in: ids.map(row => row.id) } }, select: { id: true, startAt: true } });
    await tx.appointmentEvent.createMany({ data: expired.map(row => ({
      appointmentId: row.id, action: 'expired', fromStatus: 'PENDING' as const, toStatus: 'EXPIRED' as const, startAt: row.startAt,
    })) });
  }
}

async function assertFuture(tx: Tx, startAt: Date): Promise<void> {
  if (startAt <= await dbNow(tx)) throw new BadRequestException('A slot must start in the future.');
}

async function assertNoOverlap(tx: Tx, body: SlotDto, exceptId?: string): Promise<void> {
  const rows = await tx.$queryRaw<unknown[]>`
    SELECT 1 FROM "AvailabilitySlot"
    WHERE tstzrange("startAt", "endAt", '[)') && tstzrange(${body.startAt.toISOString()}::timestamptz, ${body.endAt.toISOString()}::timestamptz, '[)')
      AND "id" <> ${exceptId ?? ''} LIMIT 1`;
  if (rows.length) throw new ConflictException('This slot overlaps another availability window.');
}

async function insertAppointment(tx: Tx, data: Prisma.AppointmentUncheckedCreateInput) {
  try {
    return await tx.appointment.create({ data, select: appointmentFields });
  } catch (error) {
    return rethrowUniqueAsConflict(error);
  }
}

function rethrowUniqueAsConflict(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    throw new ConflictException('This slot is no longer available.');
  }
  throw error;
}

function isOverlapViolation(error: unknown): boolean {
  return String((error as { message?: unknown })?.message ?? error).includes('AvailabilitySlot_no_overlap')
    || JSON.stringify(error ?? null).includes('23P01');
}

function recordEvent(
  tx: Tx, appointmentId: string, actorId: string, action: string,
  fromStatus: AppointmentStatus | null, toStatus: AppointmentStatus, startAt: Date, note?: string,
) {
  return tx.appointmentEvent.create({ data: { appointmentId, actorId, action, fromStatus, toStatus, startAt, note }, select: { id: true } });
}

/** Enqueues one localized mail for the appointment owner and returns its key for delivery after commit. */
async function notify(
  mail: MailService, tx: Tx, userId: string, eventId: string, template: MailTemplate,
  payload: { startAt: string; holdUntil?: string; previousStartAt?: string },
): Promise<string[]> {
  const owner = await tx.user.findUniqueOrThrow({ where: { id: userId }, select: { email: true, locale: true, displayName: true } });
  const entry: OutboxEntry = {
    eventKey: `appointment-event:${eventId}`, toEmail: owner.email, locale: owner.locale, template,
    payload: { displayName: owner.displayName, ...payload },
  };
  await mail.enqueue(tx, [entry]);
  return [entry.eventKey];
}

async function audit(tx: Tx, actor: SessionUser, action: string, targetId: string, detail: object): Promise<void> {
  await tx.auditEvent.create({ data: { actorId: actor.id, action, targetId, detail: JSON.parse(JSON.stringify(detail)) } });
}

function flattenOwner(user: { id: string; displayName: string; email: string; memberships: { clinic: { name: string; city: string } }[] }) {
  const clinic = user.memberships[0]?.clinic;
  return { id: user.id, displayName: user.displayName, email: user.email, clinic: clinic ? `${clinic.name} · ${clinic.city}` : null };
}
