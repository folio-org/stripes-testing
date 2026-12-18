# `cypress/support/fragments/orders/orderVersionHistory.js`

Encapsulates the Order Line version history side pane (the `versions-history-pane-order-line` section).
Functions:
- `waitLoading(ms=DEFAULT_WAIT_TIME)` waits `ms` then asserts the version-history pane exists
- `veriifyIconClockExists()` asserts the clock icon button exists (typo in method name)
- `veriifyVersionHistoryCardDate(date)` asserts a version-history card whose header starts with `date` exists (typo in method name)
- `veriifyVersionHistoryCardText(text)` asserts the pane contains `text` (typo in method name)
- `closeVersionHistory()` clicks the pane's close ("times") icon
