# GitHub publication draft (local only)

Target organization supplied by the student: `Angluar-ICE4`. Proposed repository: `nasraoui-malek-selmidental-angular`. The organization URL could not be inspected publicly on 17 December 2026, `gh` is not installed in this shell, `git remote -v` is empty, and no authenticated account or organization permission has been verified. Keep the repository name provisional; do not create or push a remote until the professor confirms the spelling and naming convention.

## Board

Create `Suivi du projet - SelmiDental` after access and publication approval, with Status options `Backlog`, `À faire`, `En cours`, `En revue`, `Terminé`. Use `docs/agile/backlog.json` as the source for the 44 existing issue drafts. Preserve their IDs and descriptions. Each draft already has an assignee, acceptance criteria, status and `deadline` field; `TBD` means a due date has **not** been agreed and must be set with the professor before remote issue creation. Do not mark `En revue` as `Terminé` until accepted. Import or create only reviewed scope, checking for an existing SD ID before each issue.

## Proposed publication sequence

1. Student confirms the exact professor organization, accepts its invitation with GitHub account `maleknas`, and confirms repository naming and actual deadlines.
2. Verify `gh auth status`, account identity, organization membership, existing repositories, branch rules and pull requests. No GitHub operations have yet been made.
3. Ask for approval of the final repository/board/issue list and publication. Add a remote only after that approval. Keep the genuine local commit graph and branch names; never backdate or squash to simulate history.
4. Push the approved base and topic branches. Open PRs only for actual new changes, starting with the Swagger documentation and asset fix from `fix/academic-swagger-assets`. The [SD-009 PR draft](PR-DRAFT-SD-009.md) records actual test results and pending checks. Link SD-009 and follow actual branch protection and review permissions.
5. Create the project fields and reviewed issues, assign to the verified account, set approved dates and current statuses, then link each PR to its issue.

The untracked `.playwright-mcp/` directory predates this sprint and is excluded from the proposed commit. No secrets or patient records should be included.
