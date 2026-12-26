# Live Handover Baton (`CURRENT_HANDOVER.md`)

> [!IMPORTANT]
> **Cold-Start Protocol**: Read ONLY the `<20 KB` Hot Context (`CURRENT_HANDOVER.md` -> `DECISIONS_MASTER.md` -> `docs/blueprint/v1.0_blueprint.md`), then execute Section 3 following `.agents/skills/version-ritual/SKILL.md`.

---

## 1. Current Verified Baseline Snapshot

- **Current Repository Version**: `v1.0.25`
- **Baseline Git Commit**: `v1.0.25` (`feat/v1.0.25-christmas-new-year-theme`)
- **Active Git Branch**: `main` (post-merge)
- **Active Generation Blueprint**: [`docs/blueprint/v1.0_blueprint.md`](../blueprint/v1.0_blueprint.md) (`v1.0.22` ➔ `v1.0.33`)
- **Verified Checks**: `typecheck`, `lint`, `build`, `check:ritual` (exit `0`); Playwright mobile/desktop light/dark, portal pill, pause toggle, canvas cleanup & reduced-motion (`100%`)
- **Workstation**: Windows | Node `v22.16.0` (`D:\DevTools\nvm\v22.16.0`) | `npm` `10.9.2` | `gh.exe` (`AkLabx`)
- **Backend Target**: Supabase `ccgiozknvlknbrkzfcdx` (`https://ccgiozknvlknbrkzfcdx.supabase.co`, `disable_signup: false`)

---

## 2. Workstation & Runtime Rules

1. **Windows Shell**: Direct `run_command` shells MUST prepend `$env:PATH = "D:\DevTools\nvm\v22.16.0;$env:PATH";` and call `npm.cmd` / `npx.cmd`. Root `powershell.bat` handles Antigravity `exebox` calls.
2. **Git Auth Bridge**: Run `& "C:\Program Files\GitHub CLI\gh.exe" auth setup-git` before `git push`.
3. **Test Credentials**: Sourced exclusively from gitignored `.agents/AGENTS.md` or `TEST_EMAIL` / `TEST_PASSWORD` env vars. NEVER write credentials into tracked files.
4. **Hard Invariants**: Zero plaintext DB/cache/outbox metadata (`DEC-012`, `DEC-021`), `extractable: false` `CryptoKey`, private buckets (`public = false`) + URL-safe IV filenames (`DEC-021`), `#error=`/`?error=` auth callbacks routed cleanly (`DEC-022`), seasonal motion respects `prefers-reduced-motion` + pause control (`DEC-023`), SW isolates data/APIs, no circular `manualChunks`.

---

## 3. Pre-Planned Execution Brief for Next Version (`v1.0.26`)

- **Target Version**: `v1.0.26`
- **Target Branch**: `feat/v1.0.26-batch-entry-hydration`
- **Blueprint Reference**: Step 5 of [`docs/blueprint/v1.0_blueprint.md`](../blueprint/v1.0_blueprint.md)
- **Scope**: Background Batch Entry Hydration (Fix Search, Tags, Moods & Sidebar Journals).
- **Tasks**:
  1. Sync `main`, create `feat/v1.0.26-batch-entry-hydration`, bump version (`1.0.26`).
  2. Inspect `DiaryLayout.tsx`, `lib/autoSave.ts`, `SearchView.tsx`, `OnThisDay.tsx`.
  3. Add non-blocking `entry_read_cache`-first + `yieldToMain()` hydration with lock/signout abort so journals, search, and OnThisDay populate automatically while keeping `diary_meta_*` metadata-free (`DEC-021`).
  4. Verify via `typecheck`, `lint`, `build`, Playwright (`http://localhost:5173`), and 7-Step Closeout Ritual (`npm run check:ritual`).

---

## 4. Mandatory 7-Step Closeout Checklist

- [ ] 1. Create `docs/versions/v1.0.26.md` from `docs/versions/00-template.md`.
- [ ] 2. Update `docs/DECISIONS_MASTER.md` with new decisions/invariants.
- [ ] 3. Prepend `[v1.0.26]` entry (IST UTC+5:30) to `docs/APP_JOURNEY_LOG.md`.
- [ ] 4. Mark Step 5 (`v1.0.26`) `[x] DONE` in `docs/blueprint/v1.0_blueprint.md` and refine Step 6 (`v1.0.27`).
- [ ] 5. Overwrite this file (`docs/handovers/CURRENT_HANDOVER.md`) for `v1.0.27`.
- [ ] 6. Run `npm run check:ritual` (must exit `0`, Hot Context `<= 20 KB`, 0 leaks).
- [ ] 7. Commit, push, open PR via `gh pr create`, confirm `pr-check.yml` green, merge to `main`, sync local repo.

---

## 5. Copy-Paste Starter Prompt for Fresh Chat

```markdown
You are governing this repository under the "1 Chat = 1 Version" autonomous workflow.
Execute the Cold-Start Reading Order defined in GEMINI.md:
1. Read docs/handovers/CURRENT_HANDOVER.md
2. Read docs/DECISIONS_MASTER.md
3. Read docs/blueprint/v1.0_blueprint.md

Then execute Milestone v1.0.26 ("Background Batch Entry Hydration: Fix Search, Tags, Moods & Sidebar Journals") as briefed in CURRENT_HANDOVER.md and Step 5 of docs/blueprint/v1.0_blueprint.md. Follow AGENTS.md and .agents/skills/version-ritual/SKILL.md through all 4 phases, concluding with `npm run check:ritual`, marking Step 5 DONE in v1.0_blueprint.md, and overwriting CURRENT_HANDOVER.md for v1.0.27. Proceed now.
```
