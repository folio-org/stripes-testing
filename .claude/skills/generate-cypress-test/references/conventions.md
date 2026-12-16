# Conventions for new specs

Checked against the repo and the live TestRail field list in Dec 2026 (≈6,400 specs). Counts are approximate.

## Tags: `[group, team, C-ID]`

**Group** (from `custom_test_group`, first tag)

| Code | TestRail | Tag |
|---|---|---|
| 1 | Smoke | `smoke` |
| 2 | Critical Path | `criticalPath` |
| 3 | Extended | `extendedPath` |
| 7 | Edge Cases | `edgeCases` (22 specs) |
| 4 / 5 / 6 | Obsolete / Draft (default value) / Backend | ask; don't automate by default |

For ECS specs add the `ECS` suffix: `smokeECS`, `criticalPathECS`, `extendedPathECS`. The suffixes `Flaky`, `Broken`, `Skip` and `Exclude` appear in old specs; never put them on a new spec. A `group:` argument overrides the TestRail value.

**Team** (from `custom_dev_team`, second tag, always lowercase)

| Code | Team | Tag | Specs |
|---|---|---|---|
| 27 | Promin | `promin` | ≈3,300 |
| 26 | Athena | `athena` | ≈1,370 |
| 8 | Thunderjet | `thunderjet` | ≈1,270 |
| 9 | Vega | `vega` | ≈580 |
| 21 | Eureka | `eureka` | ≈190 |
| 28 | Helios | `helios` | 45 |
| 19 | Corsair | `corsair` | 2 |
| 20 | Sif | `sif` | 1 |
| 3, 4, 5, 6, 13, 14, 29 | Firebird, Folijet, Prokopovych, Spitfire, Volaris, BAMA, Fenrir | none | 0 → ask |

Other TestRail teams (Concorde, Bienenvolk, Gutenberg, Odin, Thor, Leipzig, …) have no specs either, so ask. A `team:` argument overrides TestRail. If the target folder's specs all use one team and the user said nothing, mention that, but follow TestRail. `dictionary/devTeams.js` is stale; never read team names from it. `fse` (71 specs) is the field-smoke suite under `cypress/e2e/fse/`; don't use it elsewhere.

**ID**: the exact `C######` as the third tag.

**Optional 4th tag**: `nonParallel` (≈530 specs) marks specs that change tenant-wide state: MARC/authority linking, call-number browse settings, OAI-PMH settings, consortia sharing. Add it when the spec changes such settings, or when the nearest sibling has it for the same reason. Siblings put it before or after the C-ID about equally; copy the sibling's order. Other extras (`shiftLeft`, `eurekaPhase1`, `marigold`, `LOC`) have no consumer here; add one only if a sibling uses it for the same reason.

## ECS decision

| Signal | Meaning |
|---|---|
| `custom_ecs_enabled: true` | ECS spec (main signal) |
| preconditions mention central / member tenant, "shared" records, affiliations | ECS spec, even if the flag is false; confirm if the two disagree |
| `custom_multi_tenant` | often false for ECS cases; not decisive |
| `custom_ecs_unsupported: true` | never write an ECS variant |
| user says `ecs` | ECS spec |

ECS specs go under `cypress/e2e/consortia/<module>/…`. The top `describe` is the covered app, not "Consortia". The title adds `(consortia)` before the team, and the group tag gets `ECS`.

## Title, file, describe

- Title: `C6715 Add tags to a PO and POL record (thunderjet)`. TestRail reads the `C<digits>` from the **title**, so it must be there. Keep the TestRail title wording; you may fix obvious typos. A Jira key may follow the ID (`C627241 [UIU-3301] …`) if siblings do that.
- File: kebab-case sentence of the title, **no C-id**, ≤ ~100 chars: `orders/add-tags-to-po-and-pol.cy.js`. Put it next to specs of the same app and sub-area (`ls cypress/e2e/<module>`), and check the name isn't taken. Folder names are used as they are, misspellings included (`fees-&-fines`, `remote-storag`).
- `describe` nesting follows the TestRail section path, outermost first, using the label sibling specs use (`'Inventory'`, `'MARC'`, `'Bulk-edit'`). Keep one top-level `describe` and don't use `context`. When the section path and sibling specs disagree, follow the siblings in that folder and mention it.
- Hooks carry labels: `before('Create test data', …)`, `after('Delete test data', …)`.
- `testIsolation` is off: log in once in `before`. Use `beforeEach`/`afterEach` only when several `it`s each need fresh data.
- Retries: none by default. Add `{ retries: { runMode: 1 } }` on the `describe` only if siblings do and you know why (long data-import waits, for example).

## Imports

```js
import { Permissions } from '../../support/dictionary';                 // also fine: import Permissions from '…/dictionary/permissions'
import Affiliations, { tenantNames } from '../../support/dictionary/affiliations';
import CapabilitySets from '../../support/dictionary/capabilitySets';   // Eureka-specific only
import { Orders, OrderDetails } from '../../support/fragments/orders';  // module barrel (index.js) when one exists
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import ConsortiumManager from '../../support/fragments/settings/consortium-manager/consortium-manager'; // the ECS one (956 specs)
import InteractorsTools from '../../support/utils/interactorsTools';
import getRandomPostfix from '../../support/utils/stringTools';         // DEFAULT import; { getRandomPostfix } is undefined
import { Button, Pane } from '../../../interactors';                    // only when no fragment method fits
```
- Work out the `../` depth from the spec's location: `cypress/e2e/a/b/x.cy.js` → `../../../support/…` and `../../../../interactors`. `check-spec.js` verifies every relative import resolves.
- `fragments/consortium-manager/consortiumManagerApp.js` is the Consortium Manager **app** fragment (imported by ≈240 specs, usually as `ConsortiumManagerApp`). For tenant switching and checks, use `fragments/settings/consortium-manager/consortium-manager.js` imported as `ConsortiumManager`. Don't mix the two up.
- Import only what you use; unused imports are only lint warnings, so remove them yourself.

## Steps and assertions

- `// Step N: <TestRail step text, shortened>` above each step. ALWAYS add step in comments! 288 of the last 300 added specs use this form (`// #N` is legacy). One comment per TestRail step, numbered as in TestRail. If you merge two steps, write `// Steps 3-4: …`.
- Assert every bullet of the step's expected result. Use fragment `verify*`/`check*` methods or `cy.expect(<interactor>.has/exists/absent())`. For callouts use `InteractorsTools.checkCalloutMessage('…')`.
- Expected text that depends on data ("1 Tag", "Record 1 of 3") should be built from the data, not hard-coded twice.
- For server-side effects, `cy.intercept(method, '**/path*').as('x')` before the action, then `cy.wait('@x').its('response.statusCode').should('eq', 201)` (587 specs use intercepts).
- Uncaught app exceptions are swallowed globally, so assert the visible outcome, not just that a click succeeded.

## Adding to fragments

- Add the method to the fragment that owns the screen, in its style (`foo() {}` or `foo: () => {}` as that file does). Reuse the file's interactor constants.
- Naming: `waitLoading()`, `open*`, `click*`, `fill*`/`fillIn*`, `select*`/`choose*`, `verify*`/`check*` (negatives `verifyNo*`, or a boolean flag `verifyXShown(isShown = true)`), `create…ViaApi`, `get…ViaApi`, `update…ViaApi`, `delete…ViaApi`. Use `ViaApi`, never `ViaAPI`.
- Before adding, search the registry and the source for the label you'd use (`rg -n "'Save & close'" cypress/support/fragments/<module>`). A method with a different name may already do it.
- Then add one line under `Functions:` in that fragment's `doc/fragments/details/<path>.md`, matching that file's format.
- Don't rename or change the behaviour of an existing method. Other specs depend on it. Add a parameter with a default, or a new method.

## Permissions and capabilities

| Precondition says | Do |
|---|---|
| permissions (display names, "Inventory: All permissions") | `cy.createTempUser([Permissions.<key>.gui, …])`; works on Okapi and Eureka (gui → capabilities automatically) |
| both permissions and "For Eureka … capabilities/sets" (`custom_capabilities_ready`) | permissions only; the capability list is the Eureka equivalent |
| only capabilities/sets (`data - UI-Orders Orders - edit`) and the case is about roles/capabilities | `cy.createTempUser([])` + `cy.assignCapabilitiesToExistingUser(userId, [Capabilities.x], [CapabilitySets.y])` (full list, since it replaces) + the `runAsAdmin` line below |
| only capabilities, ordinary feature case | find the matching permission in `permissions.js` and use it; if none exists, use capabilities as above |

- Look up a permission with `rg -n "<display name>" cypress/support/dictionary/permissions.js`, matching the whole `gui` string (case and spaces matter less, since `createTempUser` compares lowercased and trimmed). A capability line `type - resource - action` maps to `{ type: CAPABILITY_TYPES.DATA, resource: 'UI-Orders Orders', action: CAPABILITY_ACTIONS.EDIT }`; match an entry by those three fields in `capabilities.js` / `capabilitySets.js`.
- Missing permission: add `key: { internal: '<permissionName>', gui: '<displayName>' }` to `permissions.js` from the UI module's `package.json` (investigation.md § Source). Missing capability: add an entry to the right dictionary, or use an inline object as 38 specs do.
- `cy.assignCapabilitiesToExistingUser` **replaces** the user's capabilities and sets: it PUTs `users/{id}/capabilities` and `…/capability-sets` (`api/users.js`, `api/permissions.js`). Never call it on a user created with `.gui` permissions, because it wipes them. Use it only after `cy.createTempUser([])` and pass the complete list. `Capabilities.settingsEnabled` belongs in that list for settings screens (all 49 specs that use it start from `createTempUser([])`).
- `cy.createTempUser` yields `{ username, password, userId, barcode, firstName, lastName, personal, userGroup }`. Delete the user with `Users.deleteViaApi(userId)`. For a C-id in the username, use `cy.createTempUserParameterized(userModel, permissions)` (25 specs).
- Specs that need no special permissions may use `cy.loginAsAdmin({ path, waiter })`.
- With `runAsAdmin=true` (an env option), `createTempUser` ignores the permissions and assigns the admin role. Capability-only specs must remove it again right after assigning capabilities: `if (Cypress.env('runAsAdmin')) cy.updateRolesForUserApi(userId, []);` (54 specs). Negative permission tests can't pass with the admin role, so mention it if the case is one.

## ECS rules (checked against `support/login.js`, `tenant.js`, `api/consortium.js`)

- `cy.setTenant(id)` / `cy.resetTenant()` only change the `x-okapi-tenant` of later **API** calls (module-level state, persists across hooks). `resetTenant()` returns to the environment's `OKAPI_TENANT`. Every ECS env in `environments.js` sets that to the central tenant (= `Affiliations.Consortia` for its `ecs_env_name`), but the config default is `diku`, so an ECS run needs an ECS env.
- **Login tenant = whatever `Tenant.get()` holds when `cy.login` runs.** On Eureka ECS, `cy.login` → `selectTenantIfDropdown` picks that tenant in the tenant/library dropdown. Internally it also calls `resetTenant()` + `getAdminToken()`, then sets the tenant back. It skips the dropdown entirely when `baseUrl` is localhost (`support/login.js`).
  - To start in a member tenant: `cy.setTenant(Affiliations.College)` right before `cy.login` (150 specs), then `ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.college)`.
  - To start in central: `cy.resetTenant()` before `cy.login`, then `ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.central)`.
- To switch tenants mid-test in the UI, use `ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.college)` (656 specs).
- A user created in a tenant has that tenant as its home. The central affiliation is added automatically. Add member affiliations with `cy.assignAffiliationToUser(Affiliations.College, userId)` (call it while the tenant is central). Then set that tenant and call `cy.assignPermissionsToExistingUser(userId, [...gui])`. `cy.affiliateUserToTenant({ tenantId, userId, permissions })` does all three steps.
- Delete each user, and each record, from the tenant it was created in. `after` starts with `cy.resetTenant(); cy.getAdminToken();`.
- In ECS runs `createTempUser` does **not** call `getAdminToken` itself, so call `cy.getAdminToken()` first in `before`.
- To act as a second user through the API mid-test (the "second window" substitute), call `cy.getToken(user2.username, user2.password)` under the right tenant, then **`cy.getToken(user1.username, user1.password)` to give the UI session back to user 1**. On Eureka, `getToken` is a cookie login, so it replaces the browser's session. See `consortia/inventory/instance/optimistic-locking-shared-folio-instance-central-user-and-member-user.cy.js`.

## Test data

- Name entities `AT_C######_<Thing>_${getRandomPostfix()}`; `getTestEntityValue('C123_Thing')` gives the same shape.
- Lowercase-only fields (tags, usernames, some codes): `` `at_c123456_${getRandomPostfix()}` `` lowercased. Length-limited codes: slice, as similar specs do (`.slice(0, 8)`). Numeric fields such as barcodes: `generateItemBarcode()` / `randomNDigitNumber(n)`.
- **Pre-clean**: when a spec creates records that are searched by title (instances, authorities), start `before` with a delete by C-id prefix, e.g. `InventoryInstances.deleteFullInstancesByTitleViaApi('C123456_')` (≈370 specs). This removes leftovers from aborted runs.
- **Reference data** (locations, material/loan types, service points, call number types): fetch existing records (`cy.getLocations({ limit: 1 })`, `cy.getMaterialTypes(...)`, `ServicePoints.getViaApi(...)`), don't create them, unless the case needs a specific new one. Never delete records you didn't create.
- **Settings changes**: read the current value in `before`, set the new one, restore it in `after`, and tag the spec `nonParallel`.
- Files: fixtures are flat in `cypress/fixtures/`. Upload through API with `DataImport.uploadFileViaApi(fixtureName, uniqueFileName, jobProfileName)` (≈980 specs, defined in `data_import/dataImportAPI.js`) unless the step is the UI upload itself (`DataImport.uploadFile`). Generated files: `FileManager.createFile(\`cypress/fixtures/${name}\`, content)` in `before`, then `FileManager.deleteFile(...)` in `after`. Downloads are read from `cypress/downloads/`; delete them with `FileManager.deleteFileFromDownloadsByMask`.

## Pitfalls

- `cy.getAdminToken()` **clears cookies**: call it at the start of `before`/`after`, never mid-UI-flow. `cy.getAdminToken(false)` skips the clearing but still logs in as admin (`POST authn/login` on Eureka), so **the browser session becomes admin's too**. It's safe in `after` and before `cy.login` (≈440 specs). If you use it mid-test for an admin API call, restore the UI user afterwards with `cy.getToken(user.username, user.password)`, or the rest of the test runs with admin rights.
- `cy.okapiRequest` appends `limit=1000&query=cql.allRecords=1` by default, even on POST/PUT. The opt-out is `isDefaultSearchParamsRequired: false`; `isDefaultSearchParams` is silently ignored. Don't call `okapiRequest` in a spec when a helper exists. Add a `…ViaApi` helper to the fragment instead.
- `cy.wait(<ms>)`: don't add new ones. Some fragments (`topMenuNavigation.navigateToApp`, `modals.*IfAny`) contain hard waits you can't avoid.
- Search-index lag: a record created through the API may not be searchable immediately. Retry the search through an interactor assertion, `poll(fetchFn, validateFn, { timeout, delay })` from `utils/polling.js`, or `cy.recurse` (as similar specs do), never a fixed sleep.
- Fragments can spread other objects into their export (`dataImport.js` has `...DataImportAPI`, so `DataImport.uploadFileViaApi` lives in `dataImportAPI.js`). If a method seems missing, grep the whole folder before adding one.
- A leftover `it.only` silently skips the rest. `stripes-lint` does not catch it; `check-spec.js` does.
