# Development tool sources

Six project skills were installed under `.agents/skills/` on 2026-12-10. The installed folders are machine-local. Each selected file was matched to its Git blob digest before installation. A fresh Codex app-server `skills/list` for this workspace returned all six names with `enabled=true`.

| Installed skill | Upstream revision and selected directory |
|---|---|
| ui-ux-pro-max | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/95b29e8302d486bb41278b3e0d3602637d7e059a/.claude/skills/ui-ux-pro-max) |
| impeccable | [pbakaus/impeccable](https://github.com/pbakaus/impeccable/tree/06493d77ec5f6cef2d6feca5d7d5f96ed4566f38/.agents/skills/impeccable) |
| frontend-design | [anthropics/skills](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design) |
| web-design-guidelines | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/web-design-guidelines) |
| angular-developer | [angular/skills](https://github.com/angular/skills/tree/80ef27a5d14d4ba292a5479e772b5a76a1d8923a/angular-developer) |
| neon-postgres | [neondatabase/agent-skills](https://github.com/neondatabase/agent-skills/tree/13b4b84e425757c261eff578f414f3479c8505df/skills/neon-postgres) |

The installation copied each selected skill directory from its reviewed source into the project discovery path. This retained references and scripts without running upstream package installers or registering hooks. UI/UX Pro Max's local Python search was exercised. Impeccable's Windows launcher can download a native engine; its audit guidance was read directly. Web Design Guidelines includes a pinned rules snapshot. The Angular and Neon skills provide framework documentation. For a fresh workstation, copy each linked directory into `.agents/skills/<installed skill>` and check discovery in a fresh project session.

The starter's tool commands are historical examples. Use the configured server list and sign-in procedure in [environment status](setup/ENVIRONMENT-STATUS.md) for this checkout.

The Vercel CLI 68.9.0 plugin dry run could not inspect Codex plugins. The workspace therefore uses the official Vercel CLI skill as standalone guidance. Its 58 Markdown files were matched to the upstream Git blob digests. The six original skills were preserved. [Vercel CLI skill revision](https://github.com/vercel/vercel-plugin/tree/f119ad9d892e8d44daf5f3adfe1d851796c725f4/skills/vercel-cli)
