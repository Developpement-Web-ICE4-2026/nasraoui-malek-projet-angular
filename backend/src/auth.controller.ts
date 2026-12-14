import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import { ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiNoContentResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiProperty, ApiPropertyOptional, ApiServiceUnavailableResponse, ApiTags, ApiTooManyRequestsResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { AuthenticatedRequest, Authorize } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { DemoLoginDto, DemoLoginPipe, DemoRegisterDto, DemoRegisterPipe, GoogleLoginDto, GoogleLoginPipe } from './demo-auth.dto.js';
import { IssuedSession, SessionService, SessionUser } from './session.service.js';

const roles = ['ADMIN', 'STAFF', 'CLIENT', 'USER'];
const verificationStates = ['NONE', 'PENDING', 'APPROVED', 'REJECTED'];

export class UserProfile implements SessionUser {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ example: 'dentist@example.local' }) email!: string;
  @ApiProperty({ example: 'Dr Amira Ben Salah' }) displayName!: string;
  @ApiProperty({ enum: roles, example: 'USER' }) role!: SessionUser['role'];
  @ApiProperty({ enum: verificationStates, example: 'NONE' }) verification!: SessionUser['verification'];
  @ApiProperty({ enum: ['fr', 'en'], example: 'fr' }) locale!: string;
  @ApiProperty({ enum: ['local', 'email', 'google'], example: 'email' }) provider!: string;
}

class AuthConfig {
  @ApiPropertyOptional({ nullable: true, description: 'Public OAuth client ID for Google Identity Services; null when not configured.' })
  googleClientId!: string | null;
  @ApiProperty({ description: 'Local email/password sign-in is available (APP_MODE=local).' }) localSignIn!: boolean;
}

class SessionResponse implements IssuedSession {
  @ApiProperty({ example: 'opaque-short-lived-session-token' }) token!: string;
  @ApiProperty({ format: 'date-time' }) expiresAt!: string;
  @ApiProperty({ type: UserProfile }) user!: UserProfile;
}

interface ClientRequest {
  ip?: string;
  socket?: { remoteAddress?: string };
  headers: { 'x-vercel-forwarded-for'?: string };
}

function clientKey(request: ClientRequest): string {
  return process.env.APP_MODE === 'hosted'
    ? request.headers['x-vercel-forwarded-for'] ?? request.ip ?? 'unknown'
    : request.ip ?? request.socket?.remoteAddress ?? 'unknown';
}

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService, private readonly sessions: SessionService) {}

  @Get('config')
  @ApiOperation({ summary: 'Which sign-in methods are available (public, no secrets)' })
  @ApiOkResponse({ type: AuthConfig })
  config(): AuthConfig {
    return { googleClientId: process.env.GOOGLE_CLIENT_ID?.trim() || null, localSignIn: process.env.APP_MODE === 'local' };
  }

  @Post('demo/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign in with a local demonstration account (APP_MODE=local only)' })
  @ApiOkResponse({ type: SessionResponse })
  @ApiBadRequestResponse({ description: 'Invalid email, password or request body.' })
  @ApiUnauthorizedResponse({ description: 'The email or password is invalid.' })
  @ApiNotFoundResponse({ description: 'Local sign-in is disabled outside local mode.' })
  @ApiTooManyRequestsResponse({ description: 'Too many failed attempts for this email and client.' })
  @ApiServiceUnavailableResponse({ description: 'The matching bootstrap account has no password configured.' })
  login(@Body(new DemoLoginPipe()) body: DemoLoginDto, @Req() request: ClientRequest): Promise<IssuedSession> {
    return this.auth.loginLocal(body.email, body.password, clientKey(request));
  }

  @Post('email/login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign in with an email/password account; local bootstrap accounts work only in local mode' })
  @ApiOkResponse({ type: SessionResponse })
  @ApiBadRequestResponse({ description: 'Invalid email, password or request body.' })
  @ApiUnauthorizedResponse({ description: 'Invalid credentials.' })
  @ApiTooManyRequestsResponse({ description: 'Too many failed attempts.' })
  @ApiServiceUnavailableResponse({ description: 'Hosted authentication is not configured.' })
  emailLogin(@Body(new DemoLoginPipe()) body: DemoLoginDto, @Req() request: ClientRequest): Promise<IssuedSession> {
    return this.auth.loginEmail(body.email, body.password, clientKey(request));
  }

  @Post('demo/register')
  @ApiOperation({ summary: 'Create a local demonstration account with the default USER role' })
  @ApiCreatedResponse({ type: SessionResponse })
  @ApiBadRequestResponse({ description: 'Invalid email, password, display name or request body.' })
  @ApiConflictResponse({ description: 'An account with this email already exists.' })
  @ApiNotFoundResponse({ description: 'Local registration is disabled outside local mode.' })
  register(@Body(new DemoRegisterPipe()) body: DemoRegisterDto): Promise<IssuedSession> {
    return this.auth.registerLocal(body.email, body.password, body.displayName);
  }

  @Post('email/register')
  @ApiOperation({ summary: 'Create an unverified USER email/password account; clinic access still requires staff approval' })
  @ApiCreatedResponse({ type: SessionResponse })
  @ApiBadRequestResponse({ description: 'Invalid email, password, display name or request body.' })
  @ApiConflictResponse({ description: 'An account with this email already exists.' })
  @ApiTooManyRequestsResponse({ description: 'Too many registration attempts from this client.' })
  @ApiServiceUnavailableResponse({ description: 'Hosted authentication is not configured.' })
  emailRegister(@Body(new DemoRegisterPipe()) body: DemoRegisterDto, @Req() request: ClientRequest): Promise<IssuedSession> {
    return this.auth.registerEmail(body.email, body.password, body.displayName, clientKey(request));
  }

  @Post('google')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Exchange a server-verified Google ID token for an application session' })
  @ApiOkResponse({ type: SessionResponse })
  @ApiBadRequestResponse({ description: 'Missing or malformed credential.' })
  @ApiUnauthorizedResponse({ description: 'The token signature, issuer, audience, expiry or email is invalid.' })
  @ApiServiceUnavailableResponse({ description: 'GOOGLE_CLIENT_ID is not configured or Google keys are unreachable.' })
  google(@Body(new GoogleLoginPipe()) body: GoogleLoginDto): Promise<IssuedSession> {
    return this.auth.loginGoogle(body.credential);
  }

  @Get('me')
  @Authorize()
  @ApiOperation({ summary: 'Read the signed-in user and current role' })
  @ApiOkResponse({ type: UserProfile })
  me(@Req() request: AuthenticatedRequest): SessionUser {
    return request.user;
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Authorize()
  @ApiOperation({ summary: 'Revoke the current session' })
  @ApiNoContentResponse()
  logout(@Req() request: AuthenticatedRequest): Promise<void> {
    return this.sessions.revoke(request.sessionToken);
  }
}
