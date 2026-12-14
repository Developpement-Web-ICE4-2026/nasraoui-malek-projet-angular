/** Fail closed before any cloud database write. Never print a connection string. */
export function directHostedUrl() {
  if (process.env.APP_MODE !== 'hosted') throw new Error('Hosted database writes require APP_MODE=hosted.');
  const raw = process.env.DIRECT_DATABASE_URL;
  const expectedHost = process.env.HOSTED_MIGRATION_HOST;
  if (!raw || !expectedHost) throw new Error('Set DIRECT_DATABASE_URL and HOSTED_MIGRATION_HOST explicitly.');
  let target;
  try { target = new URL(raw); }
  catch { throw new Error('DIRECT_DATABASE_URL is invalid.'); }
  if (!['postgres:', 'postgresql:'].includes(target.protocol)
    || target.hostname !== expectedHost || !target.hostname.endsWith('.neon.tech')
    || target.hostname.includes('-pooler') || !['require', 'verify-full'].includes(target.searchParams.get('sslmode') ?? '')) {
    throw new Error('Hosted writes require the expected direct Neon TLS endpoint.');
  }
  return raw;
}
