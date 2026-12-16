# Output templates and verdicts

Output folder: `.local/batch-analysis/<section-id-or-batch-name>/` (gitignored). Files: `report.md`, `handoff.md`, `cases.json`, `attachments/`.

## Verdicts (use these exact labels and reason codes)

| Verdict | Use when |
|---|---|
| `automate` | feasible with existing helpers or a small new fragment method |
| `automate (nonParallel)` | needs tenant-wide state (patron block conditions/limits, circulation rules, scheduler timers, browse settings). The spec restores it in `after` and carries a `nonParallel` tag |
| `rewrite` | TestRail says Manual, a spec exists, and its group tag ends in `Broken`. Say what probably broke |
| `skip: already automated` | spec exists with normal tags |
| `skip: obsolete/draft` | TestRail group 4 or 5, or the preconditions say the feature was rolled back |
| `skip: long wait` | the flow needs waiting that can't be shortened (hours, a day or more). Only after checking the repo for shortcuts |
| `skip: external` | email, an external system, hardware, or a manual file from the user's machine |
| `skip: two sessions` | needs two simultaneous browser sessions and has no API substitute |
| `ask` | unclear logic, or sources contradict each other |

Shortcuts to check before `skip: long wait`: moving a loan's due date through the API, 1-minute loan/lost-item policies, the scheduler-timer change (`updateTimerForAgedToLost('minute')` in `fragments/users/loans/userLoans.js`, tenant-wide, so `nonParallel`), polling helpers such as `Users.waitForAutomatedPatronBlocksForUser`. Say which shortcut applies. A genuinely slow case (for example one that waits 30+ minutes even with the shortcut) is `automate (nonParallel)` with a note, or `skip: long wait` if the user's notes say so.

`custom_automation_scope = 6` ("Karate Approved") does not change a verdict.

## `report.md`

```markdown
# <Section path> — batch analysis (<YYYY-MM-DD>)
Source: section <id> (project <p>, suite <s>) | cases: N | sources used: … | sources unavailable: …

## Summary
| Group | Cases | automate | rewrite | skip | ask |
|---|---|---|---|---|---|
(one row per group, plus a totals row)

Verdict per case: a compact table `Case | Title | TestRail type | Repo status | Verdict | Reason`.

## General information (applies to all groups)
Shared domain rules, shared preconditions, tenant-wide settings, async/timing behaviour, data caveats (for example old barcodes that can't be reused). Mark this section "applies to all groups".

## Group A — <what it verifies>
Cases: C… (title) — verdict — reason

### What is tested
### Business logic (plain language)
Rules with their sources, e.g. "borrowing is blocked when the count reaches the limit; renewals and requests only when it exceeds it (mod-patron-blocks, ActionBlocks.java)".
### Preconditions (how to prepare)
Numbered, in plain words, with no function names: what users, settings, records and states must exist.
### Main flow
Numbered steps and the expected result of each. If the cases already contain good steps, aggregate them as written.
### Variations inside the group
What differs between the cases (the option under test, the limit, the expected message).
### Automation notes
Feasibility, waits and how to shorten them, tenant-wide changes, risks, what exists in the repo.

## Inconsistencies found
TestRail vs repo (Manual with a spec, Automated without one, Broken specs), TestRail vs source code, stale attachment data, contradictory steps.

## Open questions
Numbered; say who could answer (PO, developer) when known.
```

Writing rules: plain language, a tester with no framework knowledge could run each group by hand. No `cy.`, no fragment names. Every rule carries a source. Keep each group to what is needed. Cut anything the cases already say clearly rather than restating it.

## `handoff.md`

```markdown
# Handoff for generate-cypress-test — <section path> (<date>)
Report: .local/batch-analysis/<id>/report.md

## Order of work
1. <group> — why first (e.g. the pattern the other groups copy)
2. …

## Group A — <name> (<verdict>)
/generate-cypress-test C… C… handoff:.local/batch-analysis/<id>/handoff.md#A ref:<existing spec path> [team:<team>] [group:<group>]
- Shared setup: <plain list>
- Differs per case: <what to change>
- Helpers to reuse: <fragment methods that exist>, <API helpers>
- New helper probably needed: <method / fragment>
- Pitfalls: <async waits, tenant-wide state, restore steps, cleanup>
- Tags: <group>, <team>, add `nonParallel` if shared state is changed

## Rewrite
| Case | Broken spec | Suspected cause | Command |

## Skipped (not for generation)
| Case | Reason |

## Notes for the generator
Anything from "General information" that matters when writing the specs.
```

Handoff rules (the generator's "Handoff mode" depends on them):
- Every command carries `handoff:<path to this handoff.md>#<id>`. `<id>` is a short id at the start of the group's heading (`A`, `A1`, `F3`, `Rewrite`), unique in the file. The command has no free-text instructions; everything the generator needs sits under that heading and in "Notes for the generator".
- Each group lists its business rules with thresholds, setup, what differs per case, helpers that exist (verified with grep), pitfalls and tags. Put cross-group rules in "Notes for the generator", and anything not verified in a "Not verified" line, so the generator knows what it may still check.
- "Skipped" and "Ask" are binding: the generator won't produce those cases unless the user names them.
- Only a spec that exists goes in `ref:`. Don't point `ref:` at a report or at a spec that is not generated yet.
- Group-level numbers and the numbers in the command must agree with `report.md` (limits, counts, thresholds). Re-read the group once after writing.

Rules: every path must exist (check with `ls`). Use the team from the TestRail `custom_dev_team` (map in `generate-cypress-test/references/conventions.md`). Give one command per group, and don't put more than about 8 cases in one command; split larger groups. Pass `group:` only when the cases differ from the TestRail value. Put the order of work first, easiest or most reusable group first.
