# GitHub publication status

## 20 December checkpoint

The authenticated GitHub API confirms that the repository is public, `main` is the default branch, and 44 SD issues exist. PR [#45](https://github.com/maleknas/SelmiDental/pull/45) merged genuine commits; local and remote `main` match at `f9bbc87c77552b256cfb9d19e29bebbb52dfe85d`. The reviewed issue distribution is 12 Backlog, 8 En cours, 24 En revue, 0 Terminé. All due dates remain unset because none were confirmed. The existing Git Credential Manager token has `repo` but lacks Projects v2 scope (`INSUFFICIENT_SCOPES`); no GitHub Project exists yet. Professor access has not been verified.

The next authorized step is a `project`-scoped GitHub login or token for Projects v2. Then create `Suivi du projet - SelmiDental`, add the five specified status options, link the repository and 44 issues, and verify professor access. Never place a token in Git or chat.

Target repository authorized by the owner: `https://github.com/maleknas/SelmiDental`. `origin` is configured. All 25 local branch heads are published; remote and local `main` match at `41458dbc5a48410795c7a763e182918f372ec9d9`. The authenticated GitHub API reports `main` as the default branch. No PRs, issues or Project were made at this checkpoint. Professor access has not been verified.

## History and transport

A verified bundle backup was created at `%TEMP%/selmidental-before-publication-20261217.bundle`. The exact protected API Preview URL was sanitized across reachable branch history, preserving author/committer identities, timestamps, messages and development sequence. GitHub HTTPS receive-pack returned 408 for an approximately 15.1 MB incremental pack. Pushing `main` through genuine first-parent fast-forwards succeeded. TLS and Git Credential Manager authentication worked. SSH was not used because the GitHub host key is not trusted locally; verification was not bypassed.

## Board and remaining work

Create `Suivi du projet - SelmiDental` with Status options `Backlog`, `À faire`, `En cours`, `En revue`, `Terminé`. `docs/agile/backlog.json` contains 44 drafts; preserve their IDs, descriptions and status distribution: 16 Backlog, 7 En cours, 21 En revue, 0 Terminé. Leave TBD deadlines unset. No remote issues or Project exist yet.

1. Verify professor access to the public repository and its eventual Project.
2. Create meaningful issue-linked PRs only for genuine reviewable changes; do not present historical local branches as merged PRs. See [SD-009 PR draft](PR-DRAFT-SD-009.md).
3. Create all 44 issues and the five-status Project, preserving actual statuses and unset deadlines.

The untracked `.playwright-mcp/` directory is excluded from publication. No secrets or patient records should be included.
