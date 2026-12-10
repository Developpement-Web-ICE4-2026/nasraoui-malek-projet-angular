import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { DemoAuthService, DemoSession } from './demo-auth.service.js';

interface DemoRequest {
  headers: { authorization?: string };
  demoSession?: DemoSession;
  demoToken?: string;
}

@Injectable()
export class DemoStaffGuard implements CanActivate {
  constructor(private readonly auth: DemoAuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<DemoRequest>();
    const match = /^Bearer ([A-Za-z0-9_-]+)$/.exec(request.headers.authorization ?? '');
    const token = match?.[1];
    const session = token ? this.auth.authenticate(token) : null;
    if (!token || !session || session.role !== 'STAFF') {
      throw new UnauthorizedException('A valid local staff session is required.');
    }
    request.demoSession = session;
    request.demoToken = token;
    return true;
  }
}

export type AuthenticatedDemoRequest = DemoRequest & {
  demoSession: DemoSession;
  demoToken: string;
};
