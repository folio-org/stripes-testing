# `cypress/support/fragments/inventory/reImportModal.js`

Encapsulates the "Re-import" modal used to overlay an existing Inventory instance record from an external source.
Functions:
- selectExternalTarget(profileName)
- selectTheProfileToBeUsedToOverlayTheCurrentData(profileName)
- fillEnterTheTargetIdentifier(identifier)
- import()
- verifyModalWithOneTargetProfile()
- verifyModalWithSeveralTargetProfiles()
- verifySelectTheProfileToBeUsedToOverlayTheCurrentDataField(profileName)
- verifyExternalTargetField(profileName)
