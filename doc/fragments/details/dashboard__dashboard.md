# `cypress/support/fragments/dashboard/dashboard.js`

Encapsulates the Dashboard main page (widget navigation, table assertions) plus API helpers for dashboards/widgets.
Functions:
- `waitLoading()` wait for the dashboard page to load
- `openNewWidget()` open the new-widget creation flow
- `openEditWidget(widgetName)` open an existing widget for editing
- `assertWidgetTable(widgetName, rows, {assertRowCount=false}={})` verify a widget's table rows
- `clickCellInWidgetTable(widgetName, tableCell)` click a cell in a widget's table
- `assertWidgets(widgetNames, {exactCount=true}={})` verify the set of widgets displayed
- `getServiceInteractionWidgetsViaApi()` fetch service-interaction widgets via API
- `createDashboardViaApi(dashboard)` create a dashboard via API
- `deleteDashboardViaApi(dashboardId, {failOnStatusCode=false}={})` delete a dashboard via API
- `deleteWidgetViaApi(widgetId, {failOnStatusCode=false}={})` delete a widget via API
- `interceptGetWidgetDefinitions()` / `waitForGetWidgetDefinitions()` intercept and wait on the widget-definitions request
