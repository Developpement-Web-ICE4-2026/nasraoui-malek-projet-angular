# Tool setup (Windows PowerShell)
Run from project root. Verify official README and current CLI syntax first; do not run unreviewed scripts/hooks, pin versions or commit IDs where practical, record in docs/tools-log.md. If command changed, inspect --help. No installation has occurred yet.
```powershell
node --version
npm --version
git --version
docker --version
docker compose version
codex --version
gh --version
python --version
# UI/UX Pro Max (review package before running)
npx --package ui-ux-pro-max-cli uipro init --ai codex
# Other design skills (review manifests and hooks first)
npx impeccable install --providers=codex --scope=project
npx skills add anthropics/skills --skill frontend-design -a codex -y
npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a codex -y
# List available Angular and Neon skills; select relevant current names
npx skills add angular/skills --list
npx skills add neondatabase/agent-skills --list
# Then install verified skill names using --skill NAME -a codex -y
npx skills list
codex mcp list
```
If a skill installation adds hooks, review them before enabling. Do not auto-approve shell or network permissions. Restart Codex and verify skill discovery.

## MCPs (only after user approval; avoid duplicates)
```powershell
codex mcp add neon --url https://mcp.neon.tech/mcp
codex mcp login neon
codex mcp add vercel --url https://mcp.vercel.com
codex mcp login vercel
codex mcp add playwright -- npx -y @playwright/mcp@latest
codex mcp add context7 -- npx -y @upstash/context7-mcp
# GitHub PAT: read securely from terminal, limited to designated repo
$token = Read-Host "GitHub PAT" -AsSecureString
$env:GITHUB_PAT_TOKEN = [System.Net.NetworkCredential]::new('', $token).Password
codex mcp add github --url https://api.githubcopilot.com/mcp/ --bearer-token-env-var GITHUB_PAT_TOKEN
codex mcp list
```
Use same shell to launch Codex for PAT inheritance. Never print tokens. Authorize OAuth interactively with dev-only access where possible. Use gh CLI for project features not supported by MCP, after authenticating and confirming permissions. Vercel CLI via `npx vercel` if needed. Read-only smoke test: project list/metadata, never create/delete resources without approval. Playwright uses test account/local browser, not sensitive sessions. Context7 for public docs only.

## Sources
- https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- https://github.com/pbakaus/impeccable
- https://github.com/anthropics/skills/tree/main/skills/frontend-design
- https://github.com/vercel-labs/agent-skills
- https://github.com/angular/skills
- https://github.com/neondatabase/agent-skills
- https://developers.openai.com/codex/
- https://neon.com/docs/ai/neon-mcp-server
- https://vercel.com/docs/agent-resources/vercel-mcp
- https://github.com/github/github-mcp-server/blob/main/docs/installation-guides/install-codex.md
- https://github.com/microsoft/playwright-mcp
- https://github.com/upstash/context7
