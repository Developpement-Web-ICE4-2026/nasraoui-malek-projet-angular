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
| Docker / Compose / psql | Commands unavailable in this audit |
| GitHub CLI / Vercel CLI | Unavailable on PATH. The hosted MCP transports do not require either CLI. |

The 22.x Angular compatibility table accepts Node 22.22.3 or newer in the 22.x line, TypeScript 6.0.x and RxJS 7.4 or newer in the 7.x line. The selected NestJS core manifest requires Node 20 or newer. [Angular compatibility](https://angular.dev/reference/versions) · [NestJS package metadata](https://registry.npmjs.org/@nestjs/core/12.6.3)

## Codex extensions

All six requested skills are installed and Codex discovery is verified. The list, revisions and review notes are in [the tools log](../tools-log.md).

The project-local `.codex/config.toml` contains the following five entries. `codex mcp list --json` reported each enabled after the owner trusted the project. Existing user-level entries were preserved. The config and installed skills are ignored by Git. Open a new Codex session in this folder to load the newly registered tools into its tool inventory.

| Server | Local configuration | Account action |
|---|---|---|
| GitHub | Hosted MCP, repository-scoped PAT environment variable, read-only header | Supply the PAT locally after the org invitation. No repository access verified. |
| Neon | Hosted MCP, read-only URL | Run `codex mcp login neon` and approve the development account. |
| Vercel | Hosted MCP, inspection tools only | Run `codex mcp login vercel` and authorize the development team. |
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

- The frontend and API run as local Node processes. Local Git and the five-state backlog support the course workflow.
- Install and start Docker Desktop with Linux containers and the WSL 2 backend for PostgreSQL, MinIO and Mailpit. Verify `docker version`, `docker compose version` and `docker info` in a new terminal. These services are planned for SD-007/008. [Docker Desktop for Windows](https://docs.docker.com/desktop/setup/install/windows-install/)
- GitHub CLI is optional for local development. For later course Projects work install with `winget install --id GitHub.cli --exact`, open a new terminal and run `gh auth login`. [GitHub CLI](https://github.com/cli/cli#installation)
- Gmail, course organization, Neon, Vercel, Cloudflare R2, Resend and Google Cloud OAuth setup remain with the owner. Use fictional demo data for local testing. Domain registration, cloud deployment, email delivery and production migrations have separate approval gates.
- The laboratory still needs to confirm equipment models, publication rights, actual contact details and proposed booking defaults. Obtain legal and hosting review before using identifiable health data.
