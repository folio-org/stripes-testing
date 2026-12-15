# TestRail API notes

Checked against `https://foliotest.testrail.io` on 2026-12-03. Everything here is read-only. Use `scripts/fetch-section.js`; it handles Basic auth, pagination and de-duplication. Credentials only as env vars `TR_HOST`, `TR_USER`, `TR_PASS`.

## Ids that matter
- Project **14**, suite **21** hold the FOLIO cases. A case's `suite_id` confirms this.
- `section_id` is the "folder". `get_sections` returns every section in the suite; `parent_id` and `depth` give the tree (`depth 0` = root).

## Endpoints used

| Call | Use |
|---|---|
| `get_cases/{project}&suite_id={suite}&section_id={section}&limit=250&offset=N` | cases of **one** section. It does **not** include child sections. Follow `_links.next` |
| `get_sections/{project}&suite_id={suite}` | whole tree; find the path and children of a section |
| `get_case/{id}` | one full case (the MCP `getCase` is equivalent) |
| `get_attachments_for_case/{id}` | attachments (the list repeats entries; de-duplicate by `id`) |
| `get_attachment/{attachment_id}` | file bytes |

The URL form is `…/index.php?/api/v2/<call>`. The first parameter is joined with `/`, the others with `&`.

## The MCP vs the API
The TestRail MCP (`@bun913/mcp-testrail`) has `getCase`, `getSection`, `getCases` (whole suite only, 50 per page, no `section_id` filter), `getCaseFields`. It has **no attachment tools**. So: a section, or any attachment, needs the API with credentials. A hand-picked case list can use the MCP alone.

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
`fetch-section.js` exits 1 on 401 (bad credentials), 403, 404 or 429 with a short message, 2 on bad usage or missing env vars. Don't retry 401s. Ask the user to check the credentials.
