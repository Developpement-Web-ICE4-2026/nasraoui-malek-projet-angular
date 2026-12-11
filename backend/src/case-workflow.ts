import { BadRequestException, ConflictException } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { SessionUser } from './session.service.js';
import { DatabaseService } from './database.service.js';
import { requireCase } from './case-access.js';

export const caseStatuses = ['REQUESTED', 'AWAITING_COLLECTION', 'RECEIVED', 'IN_PRODUCTION', 'QUALITY_CONTROL',
  'READY_FOR_DELIVERY', 'OUT_FOR_DELIVERY', 'DELIVERED', 'REJECTED', 'CANCELED'] as const;
export type CaseStatus = typeof caseStatuses[number];
export const terminalStatuses = ['DELIVERED', 'REJECTED', 'CANCELED'];
export function allowedTransitions(status: string, kind: string): string[] {
  const graph: Record<string, string[]> = {
    REQUESTED: [kind === 'PHYSICAL' ? 'AWAITING_COLLECTION' : 'RECEIVED', 'REJECTED', 'CANCELED'],
    AWAITING_COLLECTION: ['RECEIVED'], RECEIVED: ['IN_PRODUCTION'], IN_PRODUCTION: ['QUALITY_CONTROL'],
    QUALITY_CONTROL: ['READY_FOR_DELIVERY', 'IN_PRODUCTION'], READY_FOR_DELIVERY: ['OUT_FOR_DELIVERY'],
    OUT_FOR_DELIVERY: ['DELIVERED'],
  };
  return graph[status] ?? [];
}
export class TransitionDto {
  @ApiProperty({ enum: caseStatuses }) expectedStatus!: CaseStatus;
  @ApiProperty({ enum: caseStatuses }) toStatus!: CaseStatus;
  @ApiProperty({ required: false, maxLength: 500, description: 'Fictional note; required for rework, rejection or cancellation.' }) note?: string;
}
export function validateTransition(body: TransitionDto) {
  if (!body || Object.keys(body).some(k => !['expectedStatus', 'toStatus', 'note'].includes(k))
    || !caseStatuses.includes(body.expectedStatus) || !caseStatuses.includes(body.toStatus)
    || (body.note !== undefined && (typeof body.note !== 'string' || body.note.trim().length > 500))) throw new BadRequestException('Invalid transition.');
}
export async function transitionCase(database: DatabaseService, user: SessionUser, id: string, body: TransitionDto) {
  validateTransition(body);
  return database.db.$transaction(async tx => {
    await tx.$queryRaw`SELECT id FROM "DentalCase" WHERE id = ${id} FOR UPDATE`;
    const item = await requireCase(tx, user, id);
    if (item.status !== body.expectedStatus || !allowedTransitions(item.status, item.inputKind).includes(body.toStatus)) throw new ConflictException('Case changed or transition is not allowed. Reload the case.');
    const needsReason = ['REJECTED', 'CANCELED'].includes(body.toStatus) || (item.status === 'QUALITY_CONTROL' && body.toStatus === 'IN_PRODUCTION');
    if (needsReason && (!body.note || body.note.trim().length < 3)) throw new BadRequestException('A reason is required.');
    if (item.inputKind === 'DIGITAL' && body.toStatus === 'RECEIVED' && !await tx.mediaFile.findFirst({ where: { caseId: id, finalizedAt: { not: null }, mime: 'model/stl' } })) throw new ConflictException('Attach and validate the synthetic STL before receiving digital work.');
    const result = await tx.dentalCase.update({ where: { id }, data: { status: body.toStatus } });
    await tx.caseStatusHistory.create({ data: { caseId: id, actorId: user.id, fromStatus: item.status, toStatus: body.toStatus, note: body.note?.trim() || null } });
    await tx.auditEvent.create({ data: { actorId: user.id, targetId: id, action: 'case.transitioned', detail: { from: item.status, to: body.toStatus } } });
    return result;
  });
}
