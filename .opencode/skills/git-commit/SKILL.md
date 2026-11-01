---

name: git-commit
description: Create clean, atomic git commits with short single-line Conventional Commits messages (English). Analyzes the working tree, splits changes so each commit contains exactly one thing, writes the messages, and runs the commits. Use this skill whenever the user asks to commit, make a commit, "commit my changes", write a commit message, split changes into commits, clean up a messy working tree, or says things like "commit ça", "fais les commits" — even if they don't mention Conventional Commits or atomic commits explicitly.
---

# Git Commit

Turn the working tree into a clean history: **one thing per commit**, one short line per message, Conventional Commits, English.

## Message format

```
<type>(<scope>): <subject>
```

* **Single line only.** No body, no footer, no multiline `-m`.
* **Short and precise**: aim for ≤ 50 characters total, 72 hard limit.
* Imperative mood ("add", not "added"), lowercase subject, no trailing period.
* Say exactly what the commit does. No vague words ("update", "fix stuff", "changes", "improve").
* Scope: short noun for the area (`auth`, `api`, `ui`, `db`). Reuse scopes already in `git log`. Omit if truly global.
* Breaking change: add `!` (`feat(api)!: remove v1 routes`). Still one line.

**Types**: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.

Good:

```
feat(auth): add refresh token rotation
fix(api): return 404 on missing user
refactor(db): extract query builder
test(auth): cover token expiry
chore: bump vite to 6.0
```

Bad:

```
update stuff
feat(auth): add refresh token rotation and fix login bug and update tests
fix: fixed the bug in the thing that was causing issues
```

## Atomic commits

A commit contains **one single thing**: one feature, one fix, one refactor, one config change. Test: if the subject needs "and", or you can't describe it in one short line, split it.

Always separate:

* refactor from behavior change
* each unrelated bug fix
* formatting/lint-only changes (`style`)
* dependency/config/CI changes (`build`, `ci`, `chore`)
* tests from the feature (own `test` commit) and docs (own `docs` commit)

Order commits so each one leaves the repo working (refactor → feat → test → docs).

## Workflow

1. **Inspect** (never commit blind):

```bash
   git status --short
   git diff
   git diff --staged
   git log --oneline -10
   ```

   Nothing to commit → say so and stop.

2. **Plan**: list the commits (message + files). Show it briefly. Proceed directly if obvious; ask only if the split is ambiguous.

```
   1. refactor(auth): extract token validation   → src/auth/token.ts
   2. feat(auth): add refresh token rotation     → src/auth/refresh.ts
   3. test(auth): cover refresh rotation         → tests/auth/refresh.test.ts
   ```

3. **Stage precisely** per commit. Never `git add .` / `-A` when splitting.

```bash
   git add path/to/file
   git add -p path/to/file      # when one file mixes several concerns
   git diff --staged --stat     # verify before committing
   ```

   If `git add -p` isn't usable non-interactively, build a trimmed patch and `git apply --cached`, or ask the user.

4. **Commit** with a single `-m`:

```bash
   git commit -m "feat(auth): add refresh token rotation"
   ```

5. **Verify**: `git log --oneline -<n>` and `git status --short` (clean, or list what was deliberately left out).

## Rules

* Never commit secrets (`.env`, keys, tokens). Stop and warn if found.
* Never commit build artifacts (`dist/`, `node\_modules/`, `\*.log`); suggest `.gitignore`.
* Never `--amend`, `--force`, `reset --hard`, or rewrite history unless explicitly asked.
* Never `--no-verify`. If a hook fails, fix the cause and re-commit.
* Never push unless asked.
* No "Co-authored-by" or tool signatures.
* Mention debug leftovers (`console.log`, commented-out code) before committing them.
* If the user provides a message, keep it; only fix it if it breaks the format, and say what changed.

## Type chooser

|Change|Type|
|-|-|
|New capability|`feat`|
|Bug fix|`fix`|
|Restructure, same behavior|`refactor`|
|Speed/memory|`perf`|
|Tests only|`test`|
|README, comments, docs|`docs`|
|Formatting only|`style`|
|Build system, dependencies|`build`|
|CI config|`ci`|
|Maintenance, tooling|`chore`|
|Undo a commit|`revert`|



IMPORTANT

WHen you use this skill end the message sent to user by "Git-commit skill used"

