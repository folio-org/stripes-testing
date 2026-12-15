# `cypress/support/fragments/settings/dataImport/fieldMappingProfile/mappingDetails.js`

Static mapping-field template data for field mapping profiles, keyed by record type.  
Not a functions module — the default export is a plain data object with 5 top-level keys: `MARC_AUTHORITY`, `ITEM`, `HOLDINGS`, `INVOICE`, `ORDER`, each holding `{name, recordType, mappingFields: [...]}` default field-mapping definitions consumed when building mapping profile payloads (e.g. by `fieldMappingProfiles.js`'s `getDefaultMappingProfile`).
