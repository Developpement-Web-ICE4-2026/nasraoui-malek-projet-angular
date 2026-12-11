import { NotFoundException } from '@nestjs/common';
import { SessionUser } from './session.service.js';
import type { Prisma } from './generated/prisma/client.js';

export function caseScope(user: SessionUser): Prisma.DentalCaseWhereInput {
  return user.role === 'CLIENT' ? { clinic: { memberships: { some: { userId: user.id } } } } : {};
}
export async function requireCase(db: Prisma.TransactionClient, user: SessionUser, id: string) {
  const item = await db.dentalCase.findFirst({ where: { id, ...caseScope(user) } });
  if (!item) throw new NotFoundException('Case not found.');
  return item;
}
