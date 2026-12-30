# `cypress/support/fragments/lists/marc-authority-position-records.js`

MARC authority records for Query Builder cases about byte positions of the Leader and 008 ("Authority"). The records come from fixture `.mrc` files; every 100 $a starts with a placeholder which is replaced by a prefix unique to the run. Counterpart of `marc-position-records.js` for the Authority record type.

Functions:
- `getPrefix(testCaseId)` returns `AT_<testCaseId>_<10 digits>`, as long as the placeholder of the fixtures (reused from `marc-position-records.js`)
- `getHeadings(records, prefix)` returns `{ A1: '<prefix> A1 ...', ... }`, the headings (100 $a) of the records (reused `getTitles`)
- `importViaApi(records, prefix)` imports the set with the "Default - Create SRS MARC Authority" job profile, yields the authority ids
- `deleteViaApi(authorityIds)`
- `addHeadingFilterRow(prefix, row=1)` adds the "authority.heading contains <prefix>" row in the open query builder

Named exports:
- `MARC_AUTHORITY_FIELD_OPTION` label of the MARC field option in the field dropdown
- `AUTHORITY_008_WHOLE_FIELD_RECORDS` 4 records with different 008 fields (`{ fixture, names }`)
- `AUTHORITY_008_SINGLE_POSITION_RECORDS` 6 records for queries by one position of 008
- `AUTHORITY_008_RANGE_RECORDS` 6 records for queries by a range of positions of 008
- `AUTHORITY_LEADER_SINGLE_POSITION_RECORDS` 7 records with different Leader values
- `AUTHORITY_LEADER_RANGE_RECORDS` 7 records with different Leader values (same layout, own fixture)
