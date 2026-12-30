# `cypress/support/fragments/lists/marc-position-records.js`

MARC bibliographic records for Query Builder cases about byte positions of the Leader and 006/007/008 ("Instances with MARC bibliographic"). The records come from fixture `.mrc` files; every 245 $a starts with a placeholder which is replaced by a prefix unique to the run.

Functions:
- `getPrefix(testCaseId)` returns `AT_<testCaseId>_<10 digits>`, as long as the placeholder of the fixtures
- `getTitles(records, prefix)` returns `{ R1: '<prefix> R1 ...', ... }`
- `importViaApi(records, prefix)` imports the set with the "Default - Create instance and SRS MARC Bib" job profile, yields the instance ids
- `deleteViaApi(instanceIds)`
- `addPrefixFilterRow(prefix, row=1)` adds the "MARC 245 contains <prefix>" row in the open query builder

Named exports:
- `MARC_BIB_FIELD_OPTION` label of the MARC field option in the field dropdown
- `MARC_CONTROL_FIELD_RECORDS` 19 records with different 006, 007 and 008 fields (`{ fixture, names }`)
- `MARC_LEADER_RECORDS` 10 records with different Leader values (`{ fixture, names }`)
