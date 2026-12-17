# GitHub publication draft (local only)

Target organization supplied by the student: `Angluar-ICE4`. Proposed repository: `nasraoui-malek-selmidental-angular`. On 17 December 2026, `git remote -v` was empty, `gh` was absent, the available GitHub connector was not installed, and browser access was unavailable. The organization URL was inaccessible from the available web reader. GitHub account authentication, organization membership, repository permissions and the exact course naming rule remain unverified. Keep the name provisional; do not create or push a remote until those facts and publication approval are confirmed.

## Board

Create `Suivi du projet - SelmiDental` after access and publication approval, with Status options `Backlog`, `À faire`, `En cours`, `En revue`, `Terminé`. `docs/agile/backlog.json` is the source for 44 local issue drafts; its Markdown and CSV views passed the renderer's `--check` on 17 December. Preserve their IDs and descriptions. Each draft has an assignee, acceptance criteria, status and `deadline` field; `TBD` means a due date has **not** been agreed and must be set with the professor before remote issue creation. The current local distribution is 16 Backlog, 7 En cours and 21 En revue, with none accepted as Terminé. Import or create only reviewed scope, checking for an existing SD ID before each issue.

## Proposed publication sequence

1. Student confirms the exact professor organization, accepts its invitation with GitHub account `maleknas`, and confirms repository naming and actual deadlines.
2. With an authenticated GitHub tool or installed `gh`, verify account identity, organization membership, repository creation permission, existing repositories, branch rules and pull requests. No GitHub operation has yet been made.
3. Ask for approval of the final repository/board/issue list and publication. Add a remote only after that approval. Keep the genuine local commit graph and branch names; never backdate or squash to simulate history.
4. Push the approved base and topic branches. Open PRs only for actual new changes, starting with the Swagger documentation, asset fix and academic regression evidence from `fix/academic-swagger-assets`. The [SD-009 PR draft](PR-DRAFT-SD-009.md) records actual local test results and the hosted Preview blocker. Link SD-009 and follow actual branch protection and review permissions. Do not describe historic local branches as merged PRs.
5. Create the project fields and reviewed issues, assign to the verified account, set approved dates and current statuses, then link each PR to its issue.

The untracked `.playwright-mcp/` directory predates this sprint and is excluded from the proposed commit. No secrets or patient records should be included.
