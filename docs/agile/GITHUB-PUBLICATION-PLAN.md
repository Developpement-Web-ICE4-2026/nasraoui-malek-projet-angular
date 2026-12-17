# GitHub publication status (local only)

Target organization supplied by the student: `Angluar-ICE4`. Proposed repository: `nasraoui-malek-selmidental-angular`. The owner authorized publication and academic tracking on 17 December 2026. No remote operation was made: `git remote -v` was empty, Git Credential Manager had no stored GitHub credential, the browser bridge was unavailable, the public GitHub API timed out, and the official GitHub CLI download was stopped when the security gate blocked publication. The GitHub connector remains uninstalled. Account identity, membership, naming convention, assigned repository, creation permission and professor access are unverified.

The branch history has 39 genuine commits; `fix/academic-swagger-assets` at `bd8149f` includes the Swagger fixes and clean Docker regression. `main` still points to the original planning starter. Branch-only credential-pattern scans found no tokens or secrets, and `.playwright-mcp/` is not reachable from development branches (it appears only in internal Codex checkpoint refs). A direct SSO-protected API Preview URL is present in genuine commits, including `93b665b`. It is a private deployment link under the publication gate. Redacting the working tree does not remove that historical occurrence. Stop all pushes until the owner chooses a remediation that reconciles this with the no-history-rewrite instruction; do not use a personal fallback repository.

## Board

Create `Suivi du projet - SelmiDental` after the security and access gates, with Status options `Backlog`, `À faire`, `En cours`, `En revue`, `Terminé`. `docs/agile/backlog.json` is the source for 44 authorized issue drafts. Preserve their IDs and descriptions. Each draft has an assignee, acceptance criteria and status; `TBD` means no due date has been confirmed, so leave remote due dates unset until one is supplied. The current local distribution is 16 Backlog, 7 En cours and 21 En revue, with none accepted as Terminé. Check for an existing SD ID before creating each issue.

## Proposed publication sequence

1. Student confirms the exact professor organization, accepts its invitation with GitHub account `maleknas`, and confirms repository naming and actual deadlines.
2. With an authenticated GitHub tool or installed `gh`, verify account identity, organization membership, repository creation permission, existing repositories, branch rules and pull requests. No GitHub operation has yet been made.
3. Ask for approval of the final repository/board/issue list and publication. Add a remote only after that approval. Keep the genuine local commit graph and branch names; never backdate or squash to simulate history.
4. Push the approved base and topic branches. Open PRs only for actual new changes, starting with the Swagger documentation, asset fix and academic regression evidence from `fix/academic-swagger-assets`. The [SD-009 PR draft](PR-DRAFT-SD-009.md) records actual local test results and the hosted Preview blocker. Link SD-009 and follow actual branch protection and review permissions. Do not describe historic local branches as merged PRs.
5. Create the project fields and reviewed issues, assign to the verified account, set approved dates and current statuses, then link each PR to its issue.

The untracked `.playwright-mcp/` directory predates this sprint and is excluded from the proposed commit. No secrets or patient records should be included.
