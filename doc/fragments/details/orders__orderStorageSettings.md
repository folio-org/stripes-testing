# `cypress/support/fragments/orders/orderStorageSettings.js`

API helpers for reading, creating, updating, and deleting order-storage settings.
Functions:
- `getSettingsViaApi({id, key})` GET returns a setting by `id`, or the full settings list filtered by `key` when no `id` is given
- `createSettingViaApi(setting)` POST creates a setting
- `updateSettingViaApi(setting)` PUT updates a setting by `setting.id`
- `deleteSettingViaApi(setting)` DELETE removes a setting by `setting.id`
