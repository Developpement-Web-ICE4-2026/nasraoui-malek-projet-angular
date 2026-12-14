import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { directHostedUrl } from './hosted-target.mjs';

const raw = directHostedUrl();

const prisma = fileURLToPath(new URL('../node_modules/prisma/build/index.js', import.meta.url));
const result = spawnSync(process.execPath, [prisma, 'migrate', 'deploy'], {
  cwd: fileURLToPath(new URL('..', import.meta.url)),
  env: { ...process.env, DATABASE_URL: raw },
  stdio: 'inherit',
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
