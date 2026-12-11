# SelmiDental development environment

Audit on 2026-12-10, Windows PowerShell. The selected project directory is trusted in the local Codex configuration with the owner's approval.

| Tool | Verified locally |
|---|---|
| Node.js / npm | 22.23.1 / 10.9.8 |
| Angular CLI | 22.2.2 on PATH. The application uses its own pinned CLI. |
| Git | 2.39.1.windows.1, author identity configured, local repository initialized |
| Codex CLI | 0.172.0 |
| Python | 3.12.14 via the bundled Codex runtime. The system `python` command points to a Windows Store alias. |
| Browser | Chrome and Edge executables found. Playwright driver 1.65.2 installed for browser verification. |
| Docker / Compose / WSL | Unavailable. The six-service Compose setup is awaiting a clean Docker-host run. |
| PostgreSQL | Native PostgreSQL 17.12, loopback port 5433. Prisma 7.10.1 successfully migrated and queried the local database. |
| Neon / Vercel CLI | Neon 9.15.3 and Vercel 68.9.0 installed. Neon development SQL smoke check returned 1; Vercel project `selmidental-preview` has a protected frontend Preview. |
| GitHub CLI | Unavailable on PATH. The local Git and board workflows remain usable. |

The 22.x Angular compatibility table accepts Node 22.22.3 or newer in the 22.x line, TypeScript 6.0.x and RxJS 7.4 or newer in the 7.x line. The selected NestJS core manifest requires Node 20 or newer. [Angular compatibility](https://angular.dev/reference/versions) · [NestJS package metadata](https://registry.npmjs.org/@nestjs/core/12.6.3)

## Codex extensions

All six requested skills are installed and Codex discovery is verified. The list, revisions and review notes are in [the tools log](../tools-log.md).

The project-local `.codex/config.toml` contains the following five entries. `codex mcp list --json` reported each enabled after the owner trusted the project. Existing user-level entries were preserved. The config and installed skills are ignored by Git. Open a new Codex session in this folder to load the newly registered tools into its tool inventory.

| Server | Local configuration | Account action |
|---|---|---|
| GitHub | Hosted MCP, repository-scoped PAT environment variable, read-only header | Supply the PAT locally after the org invitation. No repository access verified. |
| Neon | Hosted MCP, read-only URL. Neon CLI and SQL access to the development branch verified. | Codex MCP still reports signed out. Run `codex mcp login neon` to authorize the separate MCP session. |
| Vercel | Hosted MCP, inspection tools only. CLI project and protected Preview verified. | The Codex MCP OAuth callback timed out. Run `codex mcp login vercel` from the trusted folder and leave the terminal open until success. |
| Playwright | Pinned Microsoft MCP 0.0.86, headless Chrome, isolated profile. Local MCP initialization succeeded and listed 25 tools. | No cloud account required. |
| Context7 | Hosted MCP at `https://mcp.context7.com/mcp`. Anonymous initialization and listing both documentation tools succeeded. | Optional authenticated access via `codex mcp login context7`. |

Run sign-in commands in PowerShell **from the trusted project root**. Use a fine-grained GitHub PAT limited to the intended repository with metadata and contents read access for the first inspection. Use a credential manager or prompt for the value locally in the same shell that launches Codex:

```powershell
$credential = Read-Host 'GitHub development PAT' -AsSecureString
$env:GITHUB_PAT_TOKEN = [System.Net.NetworkCredential]::new('', $credential).Password
codex
```

The public GitHub API confirmed the organization spelling `Angluar-ICE4` and reported zero public repositories at audit time. The public response cannot establish naming conventions or the student's private access. After sign-in, verify the invitation and project permissions, and confirm `nasraoui-malek-selmidental` with the course staff. [Organization metadata](https://api.github.com/orgs/Angluar-ICE4)

Sources: [GitHub MCP for Codex](https://github.com/github/github-mcp-server/blob/main/docs/installation-guides/install-codex.md) · [Neon read-only MCP](https://neon.com/docs/ai/neon-mcp-server) · [Vercel MCP](https://vercel.com/docs/agent-resources/vercel-mcp) · [Playwright MCP](https://github.com/microsoft/playwright-mcp) · [Context7](https://github.com/upstash/context7) · [Codex MCP](https://developers.openai.com/codex/mcp)

## Local development and account handoff

Neon CLI linked project `raspy-bar-86741297` in Free organization `org-soft-sky-16702639`. The CLI rejects combining `--no-agent-setup` with `--agent codex`. Initialization used the existing project and organization IDs with `--no-agent-setup` to preserve the six installed skills and configured servers. Immediately afterward, `neon checkout selmidental-dev --create` selected branch `br-young-hat-amcj3ulu`. Neon confirmed that it is a non-default branch expiring **2026-12-17 20:20:43 Africa/Tunis**. The root ignored `.env.local` matched that branch's endpoint and a TLS connection returned 1 from `SELECT 1`. No cloud schema migration or seed was run. [Neon project](https://console.neon.tech/app/projects/raspy-bar-86741297/) · [Official linking instructions](https://neon.com/get-started/prompt.md)

The normal API start command uses the separate local settings in `backend/.env.local`. To check the Neon development branch with the API, confirm `neon checkout selmidental-dev` at the repository root, then run `node --env-file=../.env.local dist/main.js` from `backend` in a fresh shell with a free API port. Check `/api/v1/health/ready`. Recheck branch existence and expiry before reuse.

- The development PC serves the Angular production bundle on loopback port 4200. Nest listens on 5000 and PostgreSQL on 5433. The Angular CLI development server also starts through `npm start` in `frontend`. Local Git and the five-state backlog support the course workflow.
- Install and start Docker Desktop with Linux containers and the WSL 2 backend for PostgreSQL, MinIO and Mailpit. Verify `docker version`, `docker compose version` and `docker info` in a new terminal. These services are planned for SD-007/008. [Docker Desktop for Windows](https://docs.docker.com/desktop/setup/install/windows-install/)
- GitHub CLI is optional for local development. For later course Projects work install with `winget install --id GitHub.cli --exact`, open a new terminal and run `gh auth login`. [GitHub CLI](https://github.com/cli/cli#installation)
- Neon, Vercel and Cloudflare accounts exist. The Vercel Preview is SSO-protected and frontend-only; the API/Neon connection, R2 bucket provisioning, course GitHub access, Resend and domain registration remain pending. Domain registration, public access, actual email delivery and production migrations have separate approval gates.
- The laboratory still needs to confirm equipment models, publication rights, actual contact details and proposed booking defaults. Obtain legal and hosting review before using identifiable health data.
