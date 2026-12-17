# `cypress/support/fragments/agreements/agreementLineInformation.js`

Encapsulates the Agreement Line detail view.

Functions:
- `waitLoadingWithExistingLine(title)` wait for line with specific title
- `openTagsPane()` / `closeTagsPane()` open/close tags side panel
- `addTag(tagName)` select an existing tag from the dropdown
- `addNewTag(tagName)` create and add a brand-new tag via "Add tag for:" option
- `verifyTagAdded(tag)` assert a tag chip appears in the tags pane
- `verifyTagsCount(itemCount)` tag count badge assertion
- `verifyDescription(description)` assert description text
- `close()` close the detail panel
- `verifyActionsButtons()` assert action buttons are present
- `assertResourceName(resourceName)` assert linked resource name
- `gotoDelete()` click Delete in actions
- `verifyResourceName(displayValue)` / `verifyNotFoundError()` resource link assertions
