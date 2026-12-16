# `cypress/support/fragments/oai-pmh/oaiPmh.js`

Encapsulates OAI-PMH API request helpers and XML response verifiers.
Functions:
- `getOaiPmhRecordsViaApi(params)` fetches OAI-PMH records via Okapi
- `verifyOaiPmhResponse(response, expectedFields)` asserts required fields in XML response
- `verifyRecordCount(response, expectedCount)` asserts number of records returned
- `verifyResumptionToken(response)` asserts a resumption token exists
- `verifyIdentifier(response, identifier)` asserts a specific identifier in the response
- `_parseXmlString(xmlString)` internal: parse an XML string into a document
- `_findRecordInResponseByUuid(xmlString, instanceUuid)` internal: find the record element for the instance uuid in the response
- `extractResumptionToken(xmlString)` return the resumptionToken from the response
- `getBaseUrl()` read the OAI-PMH base URL from the general configuration
- `getRecordRequest(instanceUuid, metadataPrefix = "marc21")` send a GetRecord request for the instance
- `listIdentifiersRequest(metadataPrefix = "marc21", fromDate = null, untilDate = null)` send a ListIdentifiers request
- `listRecordsRequest(metadataPrefix = "marc21", fromDate = null, untilDate = null)` send a ListRecords request
- `verifyDublinCoreField(xmlString, instanceUuid, fields = {}, absentFields = [])` assert Dublin Core fields present with values / absent in the record metadata
- `verifyIdDoesNotExistError(xmlString, expectedErrorCode = "idDoesNotExist", expectedErrorMessage)` assert the idDoesNotExist error code and message
- `verifyIdentifierInListResponse(xmlString, instanceUuid, shouldExist = true, ...)` assert the instance identifier is / is not in a ListIdentifiers response
- `verifyMarcControlField(xmlString, instanceUuid, tag, expectedValue)` assert a MARC control field value in the record
- `verifyMarcField(xmlString, instanceUuid, tag, ...)` assert a MARC data field (tag, indicators, subfields) in the record
- `verifyMarcFieldAbsent(xmlString, instanceUuid, tags, indicators = {})` assert MARC fields with the tags are absent
- `verifyMarcLeaderPosition05Value(xmlString, instanceUuid, expectedValue)` assert the MARC leader position 05 value
- `verifyMetadataAbsent(xmlString, instanceUuid)` assert the record has no metadata element
- `verifyMultipleMarcFieldsWithIdenticalTagAndIndicators(xmlString, instanceUuid, tag, ...)` assert several MARC fields sharing the tag and indicators
- `verifyOaiPmhHeaderDatestamp(xmlString, instanceUuid)` assert the header datestamp of the record
- `verifyOaiPmhRecordHeader(xmlString, instanceUuid, shouldBeDeleted = false, ...)` assert the record header (identifier, deleted status)
- `verifySubfieldWithValueAbsent(xmlString, instanceUuid, tag, ...)` assert the subfield with the value is absent in the field
