# TestRail MCP notes

Checked against the `testrail` server (`https://testrail.sembi.com/mcp`) on 2026-12-15. Use only these tools: the server's instructions forbid calling the TestRail API directly, and no credentials are needed. Load the schemas with ToolSearch when they are deferred.

## Ids that matter
- Project **14**, suite **21** hold the FOLIO cases. A case's `suite_id` confirms this.
- `section_id` is the "folder". `parent_id` and `depth` give the tree (`depth 0` = root). A section's `display_order` is not its position in the `get_sections` list, so it can't be used to jump to it.

## Calls

| Call | Use |
|---|---|
| `get_section({ section_id })` | name, `parent_id`, `depth`. Walk `parent_id` up for the path. It doesn't list children |
| `get_sections({ project_id: 14, suite_id: 21, compact: true, limit: 500, offset })` | the whole tree: about 800 sections, 2 calls, roughly 24K tokens. It is the only way to find a section's children, so ask the user first (SKILL.md step 3) |
| `get_cases_count({ project_id, suite_id, section_id })` | number of cases in one section, before fetching them |
| `get_cases({ project_id, suite_id, section_id, fields, limit, offset })` | cases directly in **one** section; child sections are not included. Up to 500 per page; continue with `offset` while `_links.next` is set |
| `get_case({ case_id })` | one full case: preconditions, steps, `refs_data` |
| `get_attachments_for_case({ case_id })` | the case's attachments (entries repeat; de-duplicate by `id`) |
| `get_attachment({ attachment_id })` | the file (see Attachments) |
| `get_case_fields()` | field definitions and option labels, for a code that `investigation.md` doesn't list |

**Keep responses small.** Full case text is large: the 46 cases of section 94 were about 240 KB, mostly `custom_preconds` and `custom_steps`. List a section with `fields` first (about 100 tokens per case):

```
fields: 'id,title,section_id,custom_automation_type,custom_test_group,custom_automation_scope,custom_dev_team,refs'
```

Then read each case you analyze with `get_case`. Don't fetch full cases with one big `get_cases` call.

## Attachments
- `get_attachment` doesn't put a binary file in the reply. Claude Code saves it to the session's temporary `tool-results` folder and replies with the path. Spreadsheets keep their extension (`.xlsx`); images are also shown to you; other binaries (`.mrc`, …) are saved as `.bin`. Text files come back as text in the reply.
- The saved copy is temporary. Copy each file you use to `.local/batch-analysis/<id>/attachments/<attachment name>`, which also gives `.bin` files their real name.
- Many cases share one spreadsheet under different ids (same name and size). Fetch it once.
- Read a spreadsheet with `node .claude/skills/analyze-batch-of-tests/scripts/parse-xlsx.js <file>`.

## Case fields
Field codes (test group, dev team, execution type, automation scope, ECS flags) are in `../../generate-cypress-test/references/investigation.md` § TestRail. Extra points for analysis:
- `custom_steps_separated` is the step list for newer cases. Old cases have `custom_steps` / `custom_expected` as free text, often "follow the attached spreadsheet".
- `custom_automation_type`: 1 Automated, 2 Manual, 3 Karate, 4 Unit, 5 Backend Component.
- `custom_automation_scope = 6` ("Karate Approved") is ignored by this skill.
- `custom_test_group`: 4 Obsolete and 5 Draft are skip candidates.
- `refs` / `refs_data`: Jira keys with `issue_type`, `status`, `summary`, `parent`. `FAT-*` entries are automation-tracking tickets.
- HTML in `custom_preconds` and steps: strip tags and decode `&lt; &gt; &amp; &nbsp;`; keep quoted UI text exactly.
- Preconditions that say things like "FE implementation is rolled back" or "UPD: need BE implementation" mean the case may be stale. Treat this as a skip signal and an open question.

## Errors
- Tools missing, or an authentication error: the user isn't signed in. Ask them to run `/mcp` → `testrail` → **Authenticate**.
- `search_cases` (semantic search) returns 403 on this project because its AI features are off. Use `get_cases` with `title_filter` instead.
