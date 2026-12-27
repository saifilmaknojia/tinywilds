# Tiny Wilds development workflow

## Changes and checks

- Start new work from current main on `codex/<issue>-<topic>` or `codex/<topic>`.
  Keep each PR focused. Preserve existing local work.
- Check the [README](README.md) for setup and test commands. For gameplay
  changes, run `npm test`, `npm run build`, `npm run test:e2e` and
  `npm run test:smoke`. Check phone, tablet and desktop layouts for UI changes.
  Report which checks ran and any limitations.

## Authorship

Keep the human contributor as primary author. Write descriptive commit messages.
For every Codex-assisted commit, including the final squash, add this trailer
exactly once after a blank line. Omit it for entirely human work.

```text
Co-authored-by: Codex <267193182+codex@users.noreply.github.com>
```

## Pull requests and reviews

- Open ready PRs by default. Begin the body with **Written by Codex:** and a
  plain-language summary of what changed for players. Link related issues,
  explain each changed file briefly, list checks and include screenshots for
  visible changes. Share the preview and one useful lesson when available.
- Check for automatic Copilot review before requesting review or re-review.
  Monitor CI and reviews on the latest commit. Verify findings independently,
  fix valid issues and explain disagreements.
- Reply inline to each review comment before resolving its thread. Begin with
  **Fixed by Codex:** followed by the commit SHA, what changed and the checks
  that passed. For a finding that needs no change, use **Responded by Codex:**
  and explain why with evidence. Address summary-only findings in the PR
  conversation. Leave pending findings open until verified.
- Merge only with user authorization, by squash. Check the final commit message
  for the authorship trailer above. Never force-push main. After confirming
  the merge, sync main and remove the merged branch locally and on origin
  after checking for new work. Verify both deletions.
