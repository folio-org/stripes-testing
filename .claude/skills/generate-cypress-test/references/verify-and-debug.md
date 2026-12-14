# Verify and debug

## 1. Static checks (always, no environment needed)

```bash
node .claude/skills/generate-cypress-test/scripts/check-spec.js <spec> [<spec2> ...]
npx prettier --end-of-line auto --write <spec> [<changed fragments>]
npx stripes-lint --deny-warnings <spec>          # new spec: warnings fail too
npx stripes-lint --quiet <changed fragments>      # existing fragments may carry old warnings
git status --short
```

- `check-spec.js` covers what `stripes-lint` doesn't: every relative import resolves to a file; no `.only` / `cy.pause()` / `console.log`; each `it` title starts with `C<digits>` and ends with `(team)`; tags are `[group, team, C-id]` with a known group and the title's C-id; there is an `after` when `before` creates data, and the temp user is deleted; ECS group ↔ `consortia/` folder and `(consortia)` in the title; imports match exact file-name case (Windows hides case errors, Linux CI doesn't); there is no C-id in the file name; no env URLs or credentials; it lists numeric `cy.wait(...)` calls. Exit code 1 = errors (fix them), 0 = clean (warnings may still print). It resolves `${CONST}` titles and tags from `const CONST = 'C…'`. It is regex-based, so treat a clean result as necessary, not sufficient. On the 400 most recently added specs it reported errors only for really disabled or `backend`-tagged ones.
- `stripes-lint` (oxlint underneath) flags unused vars/imports and duplicate keys as **warnings** and exits 0 on them. `--deny-warnings` makes them fail, so use it on new specs. On a changed existing fragment, fix only the warnings your change introduced.
- `--end-of-line auto` matters here: the Windows checkout uses `core.autocrlf=true`, and without the flag Prettier flags every CRLF file.
- The `git status` check should show only intended files. Never stage `environments.js`, `.env`, `cypress.local.js`, `cypress/downloads/`, `cypress/screenshots/`, `allure-results/` or the `doc/fragments/` files (untracked, local-only).

## 2. Running the spec (only when the user asked)

Before the first run in a session, show the command and the target, then wait for a yes:
```bash
node -e "const e=require('./environments.js');const x=e.environments[e.activeEnvironment]||{};console.log(e.activeEnvironment, x.baseUrl, (x.env||{}).OKAPI_TENANT, 'ecsEnabled=' + (x.env||{}).ecsEnabled)"
```
- Don't print `diku_password` or other secrets. Don't edit `environments.js` or pass `--env` overrides unless the user asks.
- If the environment name or host contains `prod`/`production`, don't run. Ask.
- An ECS spec needs an ECS environment (`ecsEnabled: true` and the right `ecs_env_name`). If the active one isn't ECS, say so instead of running.

Run one spec at a time, headless Chrome:
```bash
npx cypress run --browser chrome --spec "cypress/e2e/<path>/<file>.cy.js"
```
- Use `run_in_background` for long specs; a typical spec takes 1–5 min, and data-import ones longer.
- A local run posts results nowhere. TestRail needs `TESTRAIL_HOST/USERNAME/PASSWORD/PROJECTID`, which aren't set. ReportPortal needs `--reporter`, and Currents needs `cypress-cloud run --record`. Don't add those flags.
- Filtering by C-id instead of path also works (`--env grepTags=C123456`), but it scans every spec first. Prefer `--spec`.
- Stability check, only if asked: `yarn cypress:repeat --spec <spec> --runs 5 --threads 1`. Logs go to `.local/cypress-run-logs`.

## 3. Reading a failure

Look at, in order:
1. **Console output**: the failing command, the assertion text and the `Step N` comment nearest to it in the spec.
2. **Screenshot**: `cypress/screenshots/<path under e2e>/<file>.cy.js/<Describe> -- <Nested> -- <it title> (failed).png`. A failing hook adds `-- before all hook <label> (failed)`, which means the setup failed, not the steps. List them with `ls "cypress/screenshots/<path>/<file>.cy.js"` and read them with the Read tool (images render). `cypress run` clears the screenshots folder before each run (`trashAssetsBeforeRuns` default), so what you see belongs to the last run.
3. **Allure results**: `allure-results/*-result.json` holds the step list and status if the console is unclear.
4. **Interactor errors**: `did not find button "Save & Close"` usually means a label difference. Compare against `translations/<module>/en.json` (investigation.md § Source) or, if the user allowed it, the live DOM via Playwright MCP (`browser_snapshot`).

Classify before you fix:

| Symptom | Likely cause | Action |
|---|---|---|
| import / webpack error before any test runs | wrong relative path, named vs default import | fix the import; `check-spec.js` should have caught it |
| 401 / 403 in `before` | missing permission or capability, wrong tenant for the call | fix the permission list or `setTenant` |
| 404 / 422 from a `…ViaApi` call | wrong payload or id, reference data missing on this env | compare with the sibling spec's setup |
| interactor not found / timeout at 50 s | label mismatch, wrong pane, the element is in another accordion, a stale fragment method | confirm the label, scope the interactor, or add a fragment method |
| assertion value differs (counts, order) | data from other runs, index lag, a wrong expectation | pre-clean by prefix, poll, or re-read the TestRail expected result |
| passes alone, fails in sequence | state left by an earlier `it` (`testIsolation: false`) | reset the state or isolate the data |
| behaviour truly differs from TestRail | product bug, env version or feature flag | **don't bend the test.** Report it with the step, the expected and actual results and the screenshot; the user decides |

## 4. Fix loop

- Change one thing per iteration, rerun the static checks, then rerun the spec.
- At most **3 failed runs per spec**. After that, stop and report the failing step, what you tried and your best hypothesis.
- Never "fix" a failure by deleting an assertion, loosening it to `exists()`, adding a long `cy.wait`, or wrapping it in a conditional, unless the TestRail step itself is conditional.
- Leftover data from a failed run is removed by the next run's pre-clean, or by `after` (Cypress runs `after` even when the `it` fails). Mention any entity that might have been left behind.
- If you changed a shared fragment method's behaviour, `rg -l "<Fragment>.<method>" cypress/e2e` and tell the user how many specs use it.

## 5. Feed lessons back into the handoff (handoff mode only)

Applies only when the spec was generated with `handoff:` and the fix is confirmed (the rerun passed, or the user reported the cause). It is **not** for a problem that is specific to one case (a selector, one label, one timing).

1. **Ask first.** Say what went wrong in one or two lines and ask: "This issue can appear in other tests. Should I update handoff.md?" Do nothing to the file until the user answers yes.
2. **If yes, append only; never rewrite or delete existing text, verdicts or commands.** Put a general lesson as a bullet at the top of "Notes for the generator", and add a one-line pointer to the pitfalls of each group it affects (find them with the group headings).
3. **Each bullet states:** the rule, the cause in one sentence (error code or message if there was one), the case id that showed it and the date, and a status: `verified by run`, `reported by user` or `not verified`. Mark anything you did not see yourself as `not verified`; never write a guess as a fact.
4. List every line you added in the report (step 10), so the user can remove a wrong one.
5. Example (from C11004): *"Create every loan before setting the condition and limit. The API refused `check-out-by-barcode` with `USER_IS_BLOCKED_AUTOMATICALLY` once the loan count met the limit. Seen in C11004, 2026-12-14, reported by user."*
