import { applyDecorators, CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException, UseGuards } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ApiBearerAuth, ApiForbiddenResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';
import type { Role } from './generated/prisma/client.js';
import { SessionService, SessionUser } from './session.service.js';

const rolesKey = 'selmidental:roles';

interface SessionRequest {
  headers: { authorization?: string };
  user?: SessionUser;
  sessionToken?: string;
}

export type AuthenticatedRequest = SessionRequest & { user: SessionUser; sessionToken: string };

/** Authenticates the bearer session and, when roles were declared, enforces them. */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly sessions: SessionService, private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<SessionRequest>();
    const token = /^Bearer ([A-Za-z0-9_-]{20,})$/.exec(request.headers.authorization ?? '')?.[1];
    const user = token ? await this.sessions.resolve(token) : null;
    if (!token || !user) throw new UnauthorizedException('A valid session is required.');
    request.user = user;
    request.sessionToken = token;

    const roles = this.reflector.getAllAndOverride<Role[] | undefined>(rolesKey, [
      context.getHandler(), context.getClass(),
    ]);
    if (roles?.length && !roles.includes(user.role)) {
      throw new ForbiddenException('Your role does not allow this action.');
    }
    return true;
  }
}

/** Requires a session; with roles, also requires one of them. Documents 401/403 in Swagger. */
export function Authorize(...roles: Role[]) {
  return applyDecorators(
    SetMetadata(rolesKey, roles),
    UseGuards(SessionGuard),
    ApiBearerAuth(),
    ApiUnauthorizedResponse({ description: 'A valid session is required.' }),
    ...(roles.length ? [ApiForbiddenResponse({ description: `Requires role: ${roles.join(' or ')}.` })] : []),
  );
}
