# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository. Facts below were checked against the code; counts are approximate snapshots (Nov 2026) and will drift.

**Read first**
1. **Search before you write.** Grep `cypress/support/fragments/` (and `interactors/`) for an existing method before writing any UI interaction. Duplicating fragment logic is the most common mistake in this repo.
2. **Tag filtering is `--env grepTags=...`.** `--env grep=...` matches the test *title*. TestRail maps results from the `C<digits>` in the title, not from tags.
3. **Start every `before`/`after` that touches the API with `cy.getAdminToken()`** (it clears cookies, so never call it mid-UI-flow), and give every `before` that creates data a matching `after` that deletes it.
4. **Don't edit generated, local-only or legacy files** (list in §3) unless asked.
5. **New tests from TestRail cases: use the `generate-cypress-test` skill** (`/generate-cypress-test C123456 [C123457 …] [ref:<spec>] [run] [playwright]`). It holds the full workflow, tag maps and templates; see §13.
6. **Don't run Cypress or drive the browser unless asked.** Specs hit a live, shared environment. Writing and linting a spec needs no environment.

---

## 1. Overview

Cypress + JavaScript end-to-end regression suite for [FOLIO](https://www.folio.org/) (open-source library platform). Tests drive the Stripes UI of a **live FOLIO environment** and prepare/clean data through its REST API (Kong/Eureka gateway, or legacy Okapi). There is no mocked backend.

The same repo is published as the npm package `@folio/stripes-testing` (v5.1.0), so other FOLIO UI repos can reuse the Stripes **interactors**, **axe helper** and **BigTest helpers**.

| Item | Value |
|---|---|
| Test runner | Cypress **12.0.0** (pinned in `dependencies` and `resolutions`), `testIsolation: false` |
| Language | JavaScript (CommonJS config, ESM specs; `tsx` only for `scripts/cypress-concurrent-repeat-runner.ts`) |
| Package manager | Yarn 1.22.22 (`packageManager`); `yarn.lock` is authoritative, `package-lock.json` is gitignored |
| Element API | `@interactors/html` / `@interactors/with-cypress` 1.0.0 (adds `cy.do` / `cy.expect`) |
| Bundler | `@cypress/webpack-batteries-included-preprocessor` |
| Tag filtering | `@cypress/grep` (installed 4.1.1) |
| Reporting | Allure, ReportPortal, TestRail (`cypress-testrail-simple`), Currents (`cypress-cloud`) |
| Node | README: "active LTS"; container image pins 22.12.0 |

Scale: ~6,400 specs in `cypress/e2e/`, ~660 fragments, ~57 API files, ~75 interactor files, ~1,600 fixture files.

---

## 2. Quick start

```bash
yarn install

npx cypress open                                    # interactive runner
npx cypress run                                     # everything (rarely what you want)
npx cypress run --spec cypress/e2e/orders/add-tags-to-po-and-pol.cy.js
npx cypress run --env grepTags=C6715                # filter by TAG   (grepTags, not grep)
npx cypress run --env grepTags="smoke criticalPath" # space/comma = OR, "a+b" = AND, "-a" = NOT
npx cypress run --env grep=C6715                    # filters by TITLE substring

npm run lint        # stripes-lint .
npm run lint:fix    # stripes-lint --fix --quiet
npm run prettier    # prettier .
npm run prettier:fix

yarn cypress:repeat --spec <file> --runs 20 --threads 4   # flaky-test repeat runner
```

- `--env grep=...` matches the **test title**; tag filtering is `--env grepTags=...` (verified in `node_modules/@cypress/grep/src/plugin.js:28,34`). `grepFilterSpecs` and `grepOmitFiltered` default to `true`, so non-matching specs/tests are dropped from the run.
- `npm test` is a stub (`echo 'Not implemented'`).
- `test:cypress:local|snapshot|yakbak` and `regenerate` in `package.json` are legacy (local `stripes serve`, yakbak recording proxy).
- Environment must be configured first: see section 4.

---

## 3. Repository map

```
cypress.config.js         Cypress config + all Node-side plugin wiring (see §9)
environments.js           LOCAL, gitignored. Picks the active environment (copy of environments.example.js)
cypress.local.js          OPTIONAL, gitignored. Local overrides: { cypress, tasks(on, config), support() }
currents.config.js        cypress-cloud (Currents) project config
runTests.js               Local multi-process launcher (grepTags + threads only; see §9)
parallelWorkers.json      GENERATED + gitignored by scripts/split-tests-on-chunks.js
index.js                  npm entry: re-exports interactors, accessibility, bigtest

cypress/
  e2e/                    ~6,400 *.cy.js specs, ~45 top-level module folders (see below)
  fixtures/               FLAT folder, ~1,600 files (≈1,480 .mrc, ≈85 .mrk, 12 .edi, a few .csv/.txt/.json)
  support/
    e2e.js                Global support file (imports, global hooks, interactor timeout)
    commands.js           Misc commands + global uncaught-exception handler
    stripes.js            cy.okapiRequest
    login.js              cy.login / loginAsAdmin / logout / tenant-picker helpers
    tenant.js             Tenant state + cy.setTenant / resetTenant / withinTenant
    users.js, checkin.js, checkout.js, clipboard.js, eholdings.js, inventory.js   small legacy UI commands
    api/                  57 flat files of cy.* REST commands (54 registered via api/index.js)
    fragments/            664 page-object files (the UI layer; see §6)
    utils/                helpers (dates, strings, files, parsers, polling, ...)
    constants/            enums (constants.js ≈2,000 lines + per-module folders)
    dictionary/           permissions, capabilities, affiliations, tag-name dictionaries
  tasks/httpTasks.js      Node-side tasks (axios GET, password-reset-link config)
  jsonSchemas/, plugins/, downloads/, screenshots/   support folders (downloads/screenshots are outputs)

interactors/              ~75 Stripes component interactors (consumed by fragments AND published)
accessibility/            axeHelpers.js: runAxeTest (published only; unused by Cypress specs)
bigtest/                  context.js + visit.js router helpers (legacy, published only)
scripts/                  Manual/CI helper scripts: TestRail, Jira, ReportPortal, test splitting (§9)
doc/                      interactors.md, axeTesting.md, report-portal-*.md, cypress-concurrent-repeat-runner.md, testsExecutionTime.json (+ legacy docs, see §11)
```

**`cypress/e2e/` top-level folders by size** (specs): `consortia` 1067, `marc` 1058, `inventory` 807, `bulk-edit` 464, `settings` 408, `orders` 374, `data-import` 347, `lists` 256, `eureka` 188, `invoices` 178, `finance` 177, `eholdings` 110, `data-export` 109, `receiving` 93, `oai-pmh` 83, `users` 79, `organizations` 75, `fse` 71 (field-smoke `api/` + `ui/`), `fees-&-fines` 65, then ~25 smaller folders (requests, loans, checkin, checkout, calendar, agreements, ...).
`consortia/` mirrors most apps for ECS (multi-tenant) runs; `eureka/` covers the Eureka auth/roles/capabilities features.

**Generated / local-only / legacy (do not edit by hand):** `allure-results/`, `report.txt`, root `*_automated_tests.json`, `parallelWorkers.json`, `.local/`, `cypress/e2e/_manual-run/`, `cypress/e2e/failed.cy.js`, `environments.js`, `.env`, `doc/testsExecutionTime.json` (written by `scripts/get-tests-duration.js`).

---

## 4. Configuration and environments

### Selecting an environment
Tests require a live FOLIO environment. `cypress.config.js` reads `./environments.js` (repo root, gitignored; the comments in the config that say `cypress/environments.js` are stale). Copy `environments.example.js`:

```js
// environments.js (shape only)
const activeEnvironment = 'my-env';          // null → use defaults baked into cypress.config.js (the CI environment)
const environments = {
  'my-env': {
    baseUrl: 'https://your-folio-ui.example.org',
    env: {
      OKAPI_HOST: 'https://your-kong-or-okapi.example.org',
      OKAPI_TENANT: 'diku',
      diku_login: 'admin',
      diku_password: 'password',
    },
  },
};
module.exports = { activeEnvironment, environments };
```

A non-null `activeEnvironment` that is not a key of `environments` throws at startup. `envOverrides.env` is spread **last** into the default `env` block. `cypress.local.js` (optional) can add a `cypress` object (spread at the end of the config), `tasks(on, config)` and `support()` (called from `cypress/support/e2e.js`).

### Default `env` keys (`cypress.config.js`)

| Key | Default | Meaning |
|---|---|---|
| `OKAPI_HOST` | a CI Kong URL | API gateway base URL used by `cy.okapiRequest` |
| `OKAPI_TENANT` | `diku` | Default tenant (`Tenant` class in `support/tenant.js`) |
| `diku_login` / `diku_password` | CI admin defaults | Credentials for `cy.loginAsAdmin` / `cy.getAdminToken` |
| `z3950_login` / `z3950_password` | defaults in config | Z39.50 tests (`api/z3950.js`) |
| `ecs_env_name` | `snapshot` | Selects the block in `support/dictionary/affiliations.js` (`sunflower`, `sprint`, `snapshot` have blocks) |
| `rtrAuth` | `true` | Refresh-token-rotation, cookie-based auth |
| `eureka` | `true` | Target Eureka backend (roles/capabilities) instead of Okapi (permission sets) |
| `ecsEnabled` | `false` | Multi-tenant consortia run |
| `runAsAdmin` | `false` | Eureka only: `createTempUser` ignores requested permissions and assigns role `systemRoleName` |
| `systemRoleName` | `adminRole` | Role used when `runAsAdmin` is true |
| `newSettings` | `false` | Feature switch read by a few fragments/specs |
| `allure`, `allureReuseAfterSpec` | `true`, `true` | Allure plugin |
| `grepFilterSpecs`, `grepOmitFiltered` | `true`, `true` | @cypress/grep behaviour |
| `is_kiwi_release`, `downloadTimeout` | `false`, `2000` | Legacy flag (read in `inventoryActions.js`), download wait |

Other env names read in code: `KEYCLOAK_ORIGIN` (required for localhost + eureka login), `LOCATE_HOST` / `LOCATE_OKAPI_HOST` / `LOCATE_TENANT`, `EDGE_HOST` / `EDGE_API_KEY` (examples in `environments.example.js`), `CI_API_KEY` (ReportPortal), `TESTRAIL_*`, `itemsFilePath` / `testRailRunId` (CI re-run flow). Runtime caches stored in `Cypress.env`: `token` (legacy auth only), `isConsortia`, `activeConsortiumId`.

### Auth modes (what actually happens)

| `rtrAuth` | `eureka` | Auth carried by | `okapiRequest` sends `x-okapi-token`? |
|---|---|---|---|
| true | true (default) | Cookies from `authn/login` | No |
| true | false | Cookies from `bl-users/login-with-expiry` | No |
| false | false | Token stored in `Cypress.env('token')` from `bl-users/login` | **Yes** (only this combination) |

Defaults are `rtrAuth: true`, `eureka: true`, so the default is cookies. Tenant is always sent as `x-okapi-tenant`.

---

## 5. Architecture

```
 spec (cypress/e2e/**/*.cy.js)
   │  imports
   ├──► fragments (cypress/support/fragments/**)  ── page objects: UI actions + assertions
   │        │  use
   │        ├──► interactors (interactors/, @interactors/html)   cy.do(Button('Save').click()) / cy.expect(...)
   │        ├──► raw cy.get / cy.xpath / cy.intercept             (minority, ~1 in 6 of cy.do/expect volume)
   │        └──► cy.okapiRequest  (…ViaApi methods for data setup/teardown)
   ├──► cy.* API commands (cypress/support/api/**)   ── cy.getAdminToken, cy.createTempUser, cy.get…Api
   │        └──► cy.okapiRequest (cypress/support/stripes.js)
   │                 └──► cy.request → OKAPI_HOST   headers: x-okapi-tenant (+ token in legacy mode)
   └──► utils / constants / dictionary (getRandomPostfix, DateTools, Permissions, Affiliations, enums)

 Cypress.config → plugins: grep, allure, ReportPortal, TestRail, Currents, webpack preprocessor, tasks
 package index.js → interactors + accessibility + bigtest   (what other FOLIO repos import)
```

**Global setup (`cypress/support/e2e.js`)**
- Registers `@cypress/grep`, `@interactors/with-cypress` (gives `cy.do` / `cy.expect`), `cypress-xpath`, `cypress-real-events`, `cypress-recurse`, `cypress-file-upload`, `cypress-plugin-tab`, Allure.
- `setInteractorTimeout(50_000)` (only call site; exported `interactors/` consumers do not inherit it). Override only for a step known to be slower.
- Imports `./api` (the index), `./stripes`, `./login`, `./commands`, and the small legacy command files; imports **one** fragment (`fragments/data_import/diFailureLog`). It does not import utils/constants/dictionary directly (they load transitively).
- Global `beforeEach`: `cy.intercept('POST', '/authn/refresh')` aliased `/authn/refresh`. Global `afterEach`: `DiFailureLog.logForFailedTest(this.currentTest)` logs data-import job status for failed tests. No global `before`/`after`.
- `Cypress.on('fail')` masks `diku_password` and `apikey=...` in error messages; `Cypress.on('window:before:load')` forces `navigator.language = 'en'`.
- `commands.js` registers `Cypress.on('uncaught:exception')` that logs and returns `false`, so **app exceptions never fail a test**.

**Core commands**
- `cy.okapiRequest({ method='GET', path, searchParams={}, body, isDefaultSearchParamsRequired=true, contentTypeHeader, failOnStatusCode=true, additionalHeaders, encoding, customTimeout })` — `cypress/support/stripes.js:8`. Prefixes `OKAPI_HOST`, sets `x-okapi-tenant`, and attaches `x-okapi-token` only in legacy mode (table in §4). It **appends `limit=1000&query=cql.allRecords=1` by default, even on POST/PUT**; pass `isDefaultSearchParamsRequired: false` to suppress. It never logs in by itself.
- `cy.getAdminToken(clearCookies = true)` (`api/auth.js:50`): waits, clears cookies, logs in via API as the admin (cookies, or `Cypress.env('token')` in legacy mode). It is **not** a UI login. Calling it is a convention for `before`/`after`, not enforced by the framework.
- `cy.login(username, password, { path='/', waiter, authRefresh=false })` (`support/login.js:23`): UI login. `cy.loginAsAdmin(visitPath)` (`login.js:83`) is a thin wrapper using `diku_login`/`diku_password` and accepts `{ path, waiter }`. ECS variants: `loginAsCollegeAdmin`, `loginAsUniversityAdmin`, `loginAsConsortiumAdmin`. `cy.logout()`, `cy.logoutViaApi()`.
- `cy.createTempUser(permissions=[], patronGroupName='staff', userType='staff', barcode=true, email)` (`api/users.js:111`): creates `at_username_<postfix>` via API, sets password and request preference, then grants access. On Eureka it maps each `.gui` string to its internal name and assigns capabilities/capability sets (or the `systemRoleName` role when `runAsAdmin`); on Okapi it assigns permission sets. Yields `{ username, password, userId, barcode, firstName, lastName, personal, userGroup }`. Calls `cy.getAdminToken()` internally unless `ecsEnabled`.
- Tenant switching (`support/tenant.js`): `cy.setTenant(id)`, `cy.resetTenant()`, `cy.withinTenant(id, cb)`; the tenant is module-level state. ECS: `cy.assignAffiliationToUser(tenantId, userId)`, `cy.affiliateUserToTenant({ tenantId, userId, permissions })`, `cy.getConsortiaStatus()` (`api/consortium.js` / `api/auth.js`).
- `cy.waitForAuthRefresh(cb, timeout)` registers the refresh intercept and calls the callback (its polling body is commented out).
- Node tasks (`cy.task`): `log`, `findFiles`, `convertCsvToJson`, `parseExcelCsvFile`, `downloadFile`, `deleteFolder`, `deleteFile`, `readFileFromDownloads`, plus `axiosRequest` and `setPasswordResetLinkExpiration` from `cypress/tasks/httpTasks.js`.

---

## 6. Fragments (page objects)

`cypress/support/fragments/` — 664 `.js` files, mirrored loosely on FOLIO apps. **Search here before writing any UI code.** Avoid raw `cy.get()` whenever a fragment method or interactor exists.

**Fragment registry (token-efficient lookup):** `doc/fragments/FRAGMENT_REGISTRY.md` (≈800 lines, 664 entries grouped by folder, one line each) points to `doc/fragments/details/<path>.md`, one file per fragment listing its exported methods. Decode a detail file name by replacing `__` with `/`, prepending `cypress/support/fragments/` and appending `.js`. Grep the registry by module keyword instead of reading it whole, then read only the matching detail file(s); read the source `.js` when a detail file lacks parameter semantics (123 entries are signatures only).

**Shape**
- ~92% are `export default { ...methods }` plain objects (mix of `foo() {}` and `foo: () => {}`; `this.method()` is common). Example: `inventory/inventoryInstances.js` (`export default {` near line 337) exposes `waitLoading`, `waitContentLoading`, `addNewInventory()`, `createInstanceViaApi`, …
- 8 files are `export default class` (finance transaction/fiscal-year/ledger builders, `notes/existingNoteEdit.js`, `settings/users/condition.js`); only `condition.js` is used with `new`.
- ~110 files also have named exports (constants, option lists, helper functions); 25 `index.js` barrels re-export per module (`finance`, `orders`, `inventory`, `invoices`, `receiving`, ...), e.g. `import { FiscalYears } from '../../support/fragments/finance'`. No global registry exists; import the fragment you need.
- Fragments import interactors by **relative path to the barrel**, depth varying by folder (`'../../../../interactors'` is only right 4 levels deep; compute it from the file) and also use `@interactors/html` (`HTML`, `including`, `matching`, `Link`) directly.

**Method naming (counts approximate)**

| Intent | Convention | Example |
|---|---|---|
| Page ready | `waitLoading()` (≈340 defs; the norm) | `inventory/inventoryInstances.js:345`. `waitContentLoading` exists in only 5 files (in `inventoryInstances` it asserts the "Choose a filter…" empty state) |
| Assert | `verify*` (most common), `check*`, newer shared code `assert*`; negatives `verifyNo*`/`checkNo*`; boolean flag form `verifyAppButtonShown(appName, isShown = true)` | `topMenuNavigation.js` |
| Act | `click*`, `select*`/`choose*`, `fill*`/`fillIn*`, `open*`, `search*` | `tagsPane.js`: `openTagsPane`, `fillInTagName`, `clickAddTagOption` |
| API data | `create…ViaApi`, `get…ViaApi`, `delete…ViaApi`, `update…ViaApi` (≈700 defs); bare `createViaApi`/`deleteViaApi` where the file implies the entity | `orders/orders.js` `createOrderViaApi`; `users/users.js` `deleteViaApi` |

Casing is inconsistent: `ViaApi` vs `ViaAPI` (~50), a few `waitloading` typos in `settings/inventory/instance-holdings-item/*`.

**Top-level index** (file counts in parentheses)

| Folder | Covers |
|---|---|
| `inventory/` (47) | instances, holdings, items, search/browse, modals, `inventoryInstances.js` / `inventoryInstance.js` (most imported fragments) |
| `settings/` (212) | one sub-folder per settings app: `inventory` 39, `dataImport` 31, `tenant` 24, `bulk-edit` 19, `users` 18, `orders` 15, `circulation` 12, … |
| `orders/` (40), `finance/` (39), `invoices/` (28), `receiving/` (18), `organizations/` (11) | acquisitions |
| `users/` (35) | users, fees/fines, patron blocks, user loans |
| `bulk-edit/` (8), `lists/` (2), `data_import/` (15), `data-export/` (14), `exportManager/` (4), `oai-pmh/` (2) | data apps |
| `consortium-manager/` (37), `eholdings/` (23), `linked-data/` (21), `marcAuthority/` (7), `agreements/`, `licenses/`, `erm-*`, `oa/` | other apps |
| Circulation, split across: `check-in-actions/`, `check-out-actions/`, `checkin/` (modals only), `checkout/`, `circulation/` (policies), `circulation-log/`, `loans/`, `requests/` | |
| root files | `topMenu.js`, `topMenuNavigation.js`, `settingsMenu.js`, `app-paths.js`, `modals.js`, `multiColumnList.js`, `filtersPane.js`, `appContextDropdown.js`, `tagsPane.js`, `quickMarcEditor.js` (≈3,800 lines), `acqVersionHistory.js` |

**Shared fragments**
- `topMenu.js` — URL path constants for `cy.visit(TopMenu.inventoryPath)`; imported by ~5,100 specs.
- `topMenuNavigation.js` — click-based navigation: `navigateToApp(appName, subSection)`, `openAppFromDropdown`, `verifyAppButtonShown`.
- `settingsMenu.js` — settings URL constants (paths **without** leading slash, unlike `topMenu`).
- `modals.js` — "do if modal present" helpers (`confirmModalIfAny`, `closeModalIfAny`), each with a hard `cy.wait(5000)`.
- `multiColumnList.js`, `filtersPane.js`, `tagsPane.js` — newer generic helpers that take an interactor as the first argument; used by other fragments rather than specs.
- `quickMarcEditor.js` — MARC bib/holdings/authority editor (`waitLoading`, `addNewField`, `updateExistingField`, `pressSaveAndClose`, `clickSaveAndKeepEditing`); imported by ~1,300 specs.

### Interactors
`interactors/index.js` re-exports ~100 names: Stripes component wrappers (`Button`, `TextField`, `Pane`, `Section`, `Modal`, `MultiColumnList`, `Select`, `Checkbox`, `KeyValue`, `Accordion`, `Callout`, `Dropdown`, `MultiSelect`, `RepeatableField`, `SearchField`, …), a few upstream `@interactors/html` items (`Heading`, `Link`, `HTML`, `including`, `matching`), `Bigtest` (the `@interactors/html` namespace) and FOLIO-specific ones (`QuickMarcEditor`, `DataImportUploadFile`, `acquisitions/`). `profilePictureCard.js` and `helpers.js` are not exported. Most extend the local `interactors/baseHTML.js`; locators use CSS-module class prefixes such as `[class^=paneTitle]`.

Usage (the array wrapper is optional; the single-argument form is dominant):
```js
cy.do(Button('Save').click());
cy.expect(Button('Save').exists());
cy.do([TextField('Name').fillIn(name), Select('Type').choose(type)]);
```
Inside this repo import from the `interactors/` barrel by relative path; external packages import everything from `'@folio/stripes-testing'` (documented in `doc/interactors.md`, not used in-repo, so unverified in practice).

**Interactors vs raw Cypress in fragments:** ≈7,000 `cy.do(`, ≈8,300 `cy.expect(`, ≈1,400 `cy.get(` (in ~225 files), ≈270 `cy.xpath(`, ≈140 `cy.intercept(`, ≈2,700 `cy.wait(` (≈2,460 numeric sleeps). Prefer interactors; fall back to `cy.get` only when no interactor exists.

---

## 7. API layer, utilities, constants, dictionaries

### `cypress/support/api/`
- **Flat**, 57 files, mostly one per domain (`inventory.js` ≈1,000 lines, `users.js`, `permissions.js`, `consortium.js`, `data-import.js`, `bulk-edit.js`, `orders.js`, `finance.js`, `invoice.js`, `lists.js`, `circulation.js`, …), not strictly one per FOLIO module. `api/index.js` side-effect-imports 54 of them; `servicePoints.js` (deprecated) and `specifications-helper.js` (plain exported functions) are not in the index.
- Pattern: `Cypress.Commands.add('name', (args) => cy.okapiRequest({...}))` (≈430 commands; no classes). Example (`api/acq-units.js:29`):
  ```js
  Cypress.Commands.add('deleteAcqUnitApi', (unitId) => cy.okapiRequest({ method: 'DELETE', path: `acquisitions-units/units/${unitId}` }));
  ```
- **Naming is inconsistent**: `…Api`, `…ViaApi`, `…ViaAPI` or no suffix (`createTempUser`, `getUsers`). Many of the preferred create/delete helpers for newer entities live in **fragments** (`Users.deleteViaApi`, `InventoryInstances.createInstanceViaApi`, `ServicePoints.createViaApi`), not here.
- Eureka authorization commands: `cy.createAuthorizationRoleApi`, `cy.deleteAuthorizationRoleApi`, `cy.addRolesToNewUserApi`, `cy.updateRolesForUserApi`, `cy.getCapabilitiesApi`, `cy.addCapabilitiesToNewRoleApi`, `cy.assignCapabilitiesToExistingUser(userId, capabilities, capabilitySets)`, `cy.assignPermissionsToExistingUser`.

### `cypress/support/utils/` (import by direct path; `utils/index.js` exports only a few bundles)

| File | Use |
|---|---|
| `stringTools.js` | **default export `getRandomPostfix()`** (random decimal-like string + ms, ≈4,400 specs); named `getTestEntityValue(name)` (`AT_${name}_${postfix}`), `randomFourDigitNumber`, `randomNDigitNumber(n)`, `getRandomLetters(n)`, `getCurrentTimestamp`, … |
| `dateTools.js` (`DateTools`) | date/fiscal-year helpers, e.g. `getFormattedDate({ date }, 'YYYY-MM-DD')`, `getCurrentDate` |
| `fileManager.js` | `createFile`, `readFile`, `deleteFile`, `deleteFileFromDownloadsByMask`, `findDownloadedFilesByMask`, `convertCsvToJson`, `verifyFile` (≈1,000 specs) |
| `interactorsTools.js` | callout checks and UI helpers (≈400 specs) |
| `generateItemBarcode.js`, `generateTextCode.js`, `generateIdentifierCode.js`, `generatePassword.js`, `generateStrongPassword.js` | random data |
| `parseMrcFileContent.js`, `parseMrkFile.js`, `parseEdiFile.js` | file parsers/verifiers |
| `polling.js`, `ExecutionFlowManager.js`, `arrays.js`, `numberTools.js`, `cypressTools.js` | misc |
| `uiCalendar_*.js`, `ordersExport.js`, `invoicesExport.js`, `customFields.js`, `erm.js`, `consortium.js` | domain helpers |
| `paneRequestWaiter/` | waits on pane network requests |

### `cypress/support/constants/`
`index.js` barrel. `constants.js` (≈2,000 lines) holds enums used in business logic: `REQUEST_METHOD`, `CY_ENV`, `APPLICATION_NAMES`, `LOCATION_NAMES`, `RECORD_STATUSES`, `JOB_STATUS_NAMES`, `*_POLICY_NAMES`, `API_PATH`, `CAPABILITY_TYPES`, `CAPABILITY_ACTIONS`, `USER_TYPES`, MARC LDR/008 option maps, `BULK_EDIT_*`, … Per-module folders: `finance/`, `orders/`, `invoices/`, `inventory/`, `loans/`, `consortia/`, `tenant/`, `query-builder/` (16 files), …

### `cypress/support/dictionary/` (`index.js` exports `DevTeams`, `Parallelization`, `Permissions`, `TestTypes`, `Affiliations`)
- `permissions.js` — ≈410 entries `{ key: { internal: 'ui-inventory.all', gui: 'Inventory: All permissions' } }`.
- `capabilities.js`, `capabilitySets.js`, `marigoldCapabilities.js` — Eureka entries `{ type, resource, action }`.
- `affiliations.js` — exports keyed by `ecs_env_name`: default tenant IDs (`Consortia`, `University`, `College`, …), `tenantNames`, `tenantCodes`, `tenantErrors`, `adminUsernames`. No block exists for `trillium`.
- `devTeams.js`, `testTypes.js`, `parallelization.js` — name lists that **no spec imports** (tags are written as plain strings); `devTeams.js` is out of date versus the tags actually used (§8).

---

## 8. Test anatomy and conventions

### Spec files
- Location `cypress/e2e/<module>/<sub-area>/<feature>.cy.js`; dominant depth is module/sub-area/file. File names are descriptive kebab-case sentences, **no C-id in the file name** (8 of 6,408 contain one). One test case per file is the norm (≈7,050 `it` blocks in 6,408 files).
- Title: `it('C6715 Add tags to a PO and POL record (thunderjet)', { tags: [...] }, () => {})`. ~98% start with `C<digits>`; most end with the team in parentheses; consortia specs add `(consortia)` before the team; some add `[UIU-3301]` ticket ids. **TestRail maps results from the `C<digits>` in the title, not from tags** (`cypress-testrail-simple`).
- One top-level `describe` per file (no `context`). Top label is the app name ("Inventory", "MARC", "Orders", …); nested labels follow the TestRail path (`Module › Area › Feature`, e.g. `Inventory › Settings › Call number browse` → three nested `describe`s). When no hierarchy is given, copy the structure of the nearest similar spec. In `consortia/` the top label is the covered app, not "Consortia".
- `testIsolation: false`: log in once in `before()`, state carries across `it`s. Hooks usually carry labels: `before('Create test data', …)`, `after('Delete test data', …)`.
- Retries default to 0; specs opt in with `describe('X', { retries: { runMode: 1 } }, …)` (≈200 specs).

### Tags (`{ tags: [GROUP, TEAM, C-ID] }`)
New tests should use exactly three tags in this order: test group, dev team, test ID. About 80% of existing `it` blocks do (≈78% in exact `GROUP, TEAM, C<id>` order); this is **not enforced by lint or code**.

| Position | Real values (approx. counts) |
|---|---|
| Group (1st) | `extendedPath` ≈3,000; `criticalPath` ≈1,950; `extendedPathECS` ≈570; `criticalPathECS` ≈500; `smoke` ≈405; `smokeECS` 68; `fse` ≈50; `sanity` ≈40. Consortia/ECS tests append `ECS` |
| Suffix variants | `…Flaky` (criticalPathFlaky ≈90, extendedPathFlaky 36), `…Broken`, `…Skip`, `…Exclude` — used instead of a plain `broken`; plain `broken`/`long` as a first tag are essentially absent (`long` appears only as a 4th tag in 4 specs) |
| Team (2nd) | `promin` ≈3,300, `athena` ≈1,370, `thunderjet` ≈1,270, `vega` ≈575, `eureka` ≈140, `fse`, `helios`, `api`, `ui`, `erm`, `corsair`, `sif` |
| ID (3rd) | `C<digits>` (a few `TC<digits>`, reordered or duplicated IDs) |
| Extra (4th+) | `nonParallel` ≈540, `shiftLeft` ≈270, `eurekaPhase1` ≈160, `marigold`, `LOC`, `long` |

- Team names in real tags (`promin`, `athena`, `helios`, `eureka`, `fse`) are largely **not** in `dictionary/devTeams.js`, and older docs list teams (`firebird`, `spitfire`, `folijet`, …) that no longer appear. Use the team given in the task, or copy tags from a neighbouring spec in the same folder.
- Nothing in this repo excludes `Broken`/`Flaky`/`Skip` tags automatically: selection is purely `--env grepTags=…` supplied at run time (by the external CI). `nonParallel`, `shiftLeft`, `eurekaPhase1` have no consumer in this repo.
- Deviations to expect: `tags: []` (≈20), 4+ tags (≈15%), 7 `it`s with no tags (`000_prepare_test_data1.cy.js`, `orders/not-connected-POL.cy.js`).

### Writing new tests — checklist
1. **One spec file per test case** — each C###### gets its own `.cy.js` file (unless explicitly told otherwise).
2. **File placement** — `cypress/e2e/<module>/<sub-area>/descriptive-kebab-case-name.cy.js`, mirroring the FOLIO module hierarchy; no C-id in the file name.
3. **Hierarchy → describes** — map the provided test-case path (`Module › Area › Feature`) to nested `describe` blocks. If no path is given, copy the structure of the nearest similar test.
4. **Title and tags** — `it('C###### Description (team)', { tags: ['<group>', '<team>', 'C######'] }, …)`. The C-id must be in the **title** (TestRail reads it from there).
5. **Search first** — before writing any UI interaction, grep `cypress/support/fragments/` for an existing method. Reuse it; don't duplicate it.
6. **Unique test data** — prefix all named test data with `AT_C######_Description_${getRandomPostfix()}` to avoid collisions across parallel runs.
7. **Permissions** — import `Permissions` from `support/dictionary` (or `support/dictionary/permissions`); always use the `.gui` property (`Permissions.inventoryAll.gui`).
8. **Cleanup** — every `before()` that creates data must have a matching `after()` that deletes it via API, starting with `cy.getAdminToken()`. In ECS specs call `cy.resetTenant()` first.
9. **Waits** — avoid `cy.wait(<ms>)`; use `waitLoading()` methods, interactor assertions (they retry for up to 50 s) or `cy.intercept` aliases.
10. **Step comments** — `// Step N: <TestRail step>` above each step's code, then the assertions for its expected result (288 of the last 300 added specs; `// #N` is legacy).
11. **Pre-clean** — when records are found by title (instances, authorities), start `before` with a delete by C-id prefix (`InventoryInstances.deleteFullInstancesByTitleViaApi('C123456_')`, ≈370 specs) so leftovers from aborted runs don't break counts.

### Test data and cleanup
- Name every created entity `AT_C<id>_<Thing>_${getRandomPostfix()}` (≈40% of specs follow it; adoption is high in `eureka/`, `inventory/`, `marc/`, `consortia/`, low in `finance/` and `users/`). Alternatives seen: ``AT_${TEST_ID}`` consts, and older `C651597_AT_…`. `getTestEntityValue(name)` builds `AT_<name>_<postfix>`.
- ≈6,300 specs have an `after`; ≈6,100 call `Users.deleteViaApi(userId)`. Leftover data causes flakiness in later runs.
- Common deleters: `Users.deleteViaApi`, `InventoryInstance.deleteInstanceViaApi`, `InventoryInstances.deleteInstanceAndHoldingRecordAndAllItemsViaApi`, `InventoryInstances.deleteFullInstancesByTitleViaApi`, `Orders.deleteOrderViaApi`, `Organizations.deleteOrganizationViaApi`.

### Permissions
Always pass **`.gui`** (≈99.7% of ≈18,000 uses; `.internal` appears once). On Eureka (default), `createTempUser` maps each `gui` string to its `internal` name and then to capabilities/capability sets, so the same specs run on both backends. Eureka-specific specs call capability APIs directly (`CapabilitySets` from `dictionary/capabilitySets.js`, `cy.assignCapabilitiesToExistingUser`); check `cypress/e2e/eureka/` for the correct patterns. ECS tests may need permissions assigned on several tenants separately.

### Patterns (abridged from real specs)

**Temp user** (test needs specific permissions) — `cypress/e2e/orders/add-tags-to-po-and-pol.cy.js`
```js
describe('Orders', () => {
  const testData = {};
  before('Create test data', () => {
    testData.organization = { ...NewOrganization.getDefaultOrganization(), name: `AT_C6715_Organization_${getRandomPostfix()}` };
    cy.getAdminToken();
    Organizations.createOrganizationViaApi(testData.organization);
    cy.createTempUser([Permissions.uiOrdersEdit.gui, Permissions.uiTagsPermissionAll.gui]).then((userProperties) => {
      testData.user = userProperties;
      cy.login(testData.user.username, testData.user.password, { path: TopMenu.ordersPath, waiter: Orders.waitLoading });
    });
  });
  after('Delete test data', () => {
    cy.getAdminToken();
    Users.deleteViaApi(testData.user.userId);
    Organizations.deleteOrganizationViaApi(testData.organization.id);
  });
  it('C6715 Add tags to a PO and POL record (thunderjet)', { tags: ['extendedPath', 'thunderjet', 'C6715'] }, () => { /* steps */ });
});
```

**Admin login** (no user permissions needed) — `cypress/e2e/calendar/check-monthly-view.cy.js`
```js
before(() => {
  cy.getAdminToken();                         // API data first (this clears cookies)
  ServicePoints.createViaApi(testServicePoint);
  cy.loginAsAdmin({ path: TopMenu.settingsCalendarPath, waiter: Calendar.waitCalendarPaneToLoad });
});
after(() => { cy.getAdminToken(); ServicePoints.deleteViaApi(testServicePoint.id); });
```
`loginAsAdmin` is used in ≈530 specs; `cy.login` in ≈5,900; `createTempUser` in ≈5,950.

**ECS / consortia** — `cypress/e2e/consortia/inventory/instance/absence-of-new-request-button-on-instance-details-action-menu-on-central.cy.js` (tags `extendedPathECS, promin`). Two users in two tenants: `consortia/inventory/instance/optimistic-locking-shared-folio-instance-central-user-and-member-user.cy.js`.
```js
before('Create test data', () => {
  cy.getAdminToken();
  cy.createTempUser([Permissions.inventoryAll.gui]).then((userProperties) => {
    testData.user = userProperties;
    cy.login(testData.user.username, testData.user.password, { path: TopMenu.inventoryPath, waiter: InventoryInstances.waitContentLoading });
  });
  ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.central);
});
after('Delete test data', () => { cy.resetTenant(); cy.getAdminToken(); Users.deleteViaApi(testData.user.userId); });
```
Typical ECS building blocks: `cy.setTenant(Affiliations.College)` (≈935 specs), `cy.resetTenant()`, `cy.assignAffiliationToUser(Affiliations.College, userId)`, `cy.assignPermissionsToExistingUser(userId, [...gui])` (under the target tenant), `cy.affiliateUserToTenant({ tenantId, userId, permissions })`, `Affiliations` / `tenantNames` from `dictionary/affiliations.js`, and `ConsortiumManager` from `fragments/settings/consortium-manager/consortium-manager` (`checkCurrentTenantInTopMenu`, `switchActiveAffiliation`). The other file, `fragments/consortium-manager/consortiumManagerApp.js`, is the Consortium Manager app. Some specs hard-guard with `if (!Cypress.env('ecsEnabled')) throw …`.
- `setTenant`/`resetTenant` only set the `x-okapi-tenant` of later API calls. On Eureka ECS, **`cy.login` picks the tenant held at login time** in the tenant/library dropdown (`selectTenantIfDropdown`, `support/login.js`), so call `cy.setTenant(Affiliations.College)` right before `cy.login` to start in a member tenant. A created user's home tenant is the one active at creation; the central affiliation is automatic. Delete each user from its home tenant.
- To act as a second user through the API mid-test, use `cy.getToken(username, password)`, then `cy.getToken(<UI user>)` to hand the session back. On Eureka every token call is a cookie login, so it replaces the browser session. `cy.getAdminToken(false)` skips clearing cookies but still logs in as admin, so the UI then runs as admin until you call `getToken` for the UI user again.
- `cy.assignCapabilitiesToExistingUser` **replaces** a user's capabilities and sets (PUT). Use it only after `createTempUser([])`, never on top of `.gui` permissions. In `runAsAdmin` envs follow it with `cy.updateRolesForUserApi(userId, [])`.

**Eureka** — `cypress/e2e/eureka/users/cannot-assign-roles-with-view-capability.cy.js`
```js
before('Create users, role', () => {
  cy.getAdminToken();
  cy.createTempUser([]).then((u) => { testData.tempUser = u; cy.assignCapabilitiesToExistingUser(u.userId, [], capabSetsToAssign); });
  cy.createAuthorizationRoleApi(testData.roleName).then((role) => { testData.roleId = role.id; });
});
after('Delete role, users', () => { cy.getAdminToken(); cy.deleteAuthorizationRoleApi(testData.roleId); Users.deleteViaApi(testData.tempUser.userId); });
```
`Cypress.env('runAsAdmin')` branches appear in ≈54 specs (almost all under `eureka/`); otherwise backend differences are hidden inside commands/fragments.

### Fixtures and file handling
`cypress/fixtures/` is flat. Specs rarely call `cy.fixture`; they pass a **file name** (`'marcBibFileForC594484.mrc'`) to `DataImport.uploadFile(...)` (which uses `cy.get('input[type=file]').attachFile`) or `DataImport.uploadFileViaApi(...)`. Generated files are written under `cypress/fixtures/` with `FileManager.createFile` and removed with `FileManager.deleteFile`; exports are read from `cypress/downloads/`.

---

## 9. Execution, CI and reporting

**No pipeline in this repo runs Cypress.**
- `.github/workflows/ui.yml` calls the shared FOLIO `folio-org/.github` UI workflow (lint/install; jest, sonar and module-descriptor jobs are off).
- Nightly and quality-gate runs come from an **external** CI (ReportPortal launches `runNightlyCypressEurekaTests`, `folioQualityGates`). How it consumes `parallelWorkers.json`, whether it uses `cypress-cloud run --parallel`, and which Dockerfile it picks are not visible here.
- Containers: `DockerfileCypress` / `DockerfileCypressAmd` (pre-cached dependency images on `cypress/factory`, Cypress 12.0.0) are the current ones; `DockerfileCypressLocal` builds a self-contained image. `Jenkinsfile.RunTest`, `Jenkinsfile.deprecated`, `.travis.yml`, `docker-run.sh` are legacy (Node 7 / Nightmare era).

**Splitting and running**
- `node scripts/parallel-run.js threads=5 tags="smoke criticalPath" env="..."` → `scripts/split-tests-on-chunks.js` bin-packs specs by recorded duration (`doc/testsExecutionTime.json`, `{ "C<id>": ms }`, 2-min fallback) and writes `parallelWorkers.json` = `{ workers: [...], specs: [...] }` (per-chunk `--env grepTags='C1 C2 …'` or `--spec=` strings).
- `runTests.js`: local launcher; reads only `process.env.grepTags` and `threads` (`dockerImage` optional). It hard-codes `useChunks`, `integrateTestRail`, `integrateReportPortal`, `deleteAllureReportFolder` to `false` at lines 223–232, so those can only be changed by editing the file. Its TestRail/ReportPortal stubs hold placeholders and are dead.
- `yarn cypress:repeat` (`scripts/cypress-concurrent-repeat-runner.ts`, documented in `doc/cypress-concurrent-repeat-runner.md`): repeats one or more specs `--runs N` with `--threads` concurrency, `--browser`, `--timeout-sec`, logs to `.local/cypress-run-logs`.
- `node scripts/report-portal/runFailedTests.js [--launchName] [--team] [--launchId] [--headed] [--threads N]`: re-runs ReportPortal "To Investigate" tests and marks passing ones flaky (`doc/report-portal-runFailedTests.md`; the doc omits `--threads`, which only writes `failedTestsWorkers.json` and exits).

**Running one spec locally**: `npx cypress run --browser chrome --spec "<path>"` against the env selected in `environments.js` (Cypress 12.0.0 binary; Chrome, Edge and Firefox are detected). A plain local run reports nowhere: TestRail is inert (above), ReportPortal needs an explicit `--reporter`, and Currents needs `cypress-cloud run --record`. Failure screenshots go to `cypress/screenshots/<path>/<file>.cy.js/<Describe -- … -- it> (failed).png` (a failing hook adds `-- before all hook <label>`), and the folder is cleared before each `cypress run`. Allure JSON goes to `allure-results/`.

**Config values (`cypress.config.js`)**: viewport 1920×1080, `video: false`, `retries` 0/0, `defaultCommandTimeout` 51 s, page-load/request/response 60 s, `numTestsKeptInMemory: 1`, `downloadsFolder: cypress/downloads`, default `specPattern` (rewritten by grep). `setupNodeEvents`: webpack preprocessor → Allure writer → tasks → `after:run` (waits 20 s if `rplaunchinprogress*.tmp` exists) → ReportPortal plugin → grep plugin → `cloudPlugin` (Currents) → TestRail + flaky-marker `after:spec` chaining.

| Integration | Wiring | Enabled by |
|---|---|---|
| Allure | `@shelex/cypress-allure-plugin`; output `allure-results/` | `allure: true` (default). `scripts/get-tests-duration.js` reads Allure `timeline.json` |
| ReportPortal | `@reportportal/agent-js-cypress` (>=5.3.1 <6), `reporterOptions.apiKey = process.env.CI_API_KEY` | endpoint/project/launch supplied externally; `scripts/report-portal/afterSpecHandler.js` marks flaky |
| TestRail | `cypress-testrail-simple`, `after:spec`; case id from **title** `C\d+` | inert unless `TESTRAIL_HOST/USERNAME/PASSWORD/PROJECTID` set; needs run id (`TESTRAIL_RUN_ID` / `testRailRunId` / `runId.txt`). `.env`'s `TESTRAIL_API_*` names are read only by `scripts/`, so they don't activate the plugin |
| Currents | `currents.config.js` + `cloudPlugin` in config | needs `cypress-cloud run --record --parallel` (not invoked in repo) |
| Grep | `registerCypressGrep()` (support) + plugin (config) | `--env grepTags=…` / `grep=…` |

**`scripts/` (all manual `node scripts/<file>` unless noted):** TestRail/Jira tooling (`collect-failed-tests.js`, `grep-tests-from-test-run.js`, `calculate-test-passrate.js`, `generate.report.js`, `get-automated-tests.js`, `find-not-marked-automated.js`, `check-dev-ticket-tests.js`, `refine.test.results.js`, `copy-defect-results-to-run.js`, `update.testgroup.tags.js`), destructive TestRail ops (`reset-test-run.js`, `remove-not-applicable-tests.js`; both have an abort countdown), environment prep (`prepare.js`, `update_permission_names/updatePermissionNames.js`), `report-portal/*`, `helpers/*`. Credentials come from a gitignored `.env` (`TESTRAIL_API_USER`, `TESTRAIL_API_KEY`, `JIRA_API_KEY`, `TESTRAIL_RUN_ID`). `fragment_registry/` (`audit-fragment-registry.js`, `add-missing-to-detail.js`, `fix-param-mismatches.js`) maintains the fragment registry in `doc/fragments/` (see §6); these scripts are not wired to any npm script or CI (`add-missing-to-detail.js` and `fix-param-mismatches.js` are dry-run unless `--apply` is passed).

---

## 10. Quality gates

- `npm run lint` = `stripes-lint .` (via `@folio/eslint-config-stripes`); `npm run prettier` / `prettier:fix`. Prettier: `printWidth 100`, single quotes, `trailingComma: 'all'`, `semi`, `tabWidth 2`. `.editorconfig`: UTF-8, LF, 2 spaces, final newline.
- Pre-commit: Husky runs `npx lint-staged`, which runs `prettier:fix` then `lint:fix` on staged `*.js`.
- `oxlint.config.mts` and `oxfmt.config.mts` exist (both re-export `@folio/eslint-config-stripes` configs) but **no script, hook or workflow invokes oxlint/oxfmt**.
- Nothing enforces tag count, title format, `AT_C…` naming or cleanup hooks; they are review conventions.
- `stripes-lint` has `import/no-unresolved` off, so **a wrong relative import path passes lint** and only fails when Cypress bundles the spec. It doesn't flag `it.only`, and `no-unused-vars` / `no-dupe-keys` are only warnings, which exit 0 (use `npx stripes-lint --deny-warnings <file>` to make them fail). `node .claude/skills/generate-cypress-test/scripts/check-spec.js <files>` checks imports, `.only`/`cy.pause`, title/tag shape and `after` cleanup.
- On this Windows checkout (`core.autocrlf=true`) run Prettier with `--end-of-line auto`, or it flags every CRLF file.

---

## 11. Known quirks and pitfalls

**Repo oddities (record, don't "fix" in passing)**
- Root of `cypress/e2e/`: `000_clear_test_data.cy.js` (tag `deleteTestData`: removes autotest users, patron groups, locations), `000_prepare_test_data.cy.js` (tags `prepareTestData`, `smoke`: batch group, expense classes, Circ Desk service points), `000_prepare_test_data1.cy.js` (untagged, with two `it.skip`), `aaa.cy.js` (`describe.skip`, tags `smokeSkip`), `failed.cy.js` (gitignored scratch file importing specs to re-run). `eureka/aaaaa_eurekaPrepare.cy.js` is named to sort first (runs only when `eureka && ecsEnabled`).
- `cypress/e2e/_manual-run/` is gitignored precondition-only specs (tags `manualRun`) that write `.local/manual-run/<id>/data.json`.
- Misspelled names kept: folders `remote-storag`, `recieve-notice`, `fees-&-fines`; files `newInctanceHoldingsItem.js`, `enchancedOrderLine.js`, `api/aoi-pmh.js`, `bulk-adit-in-app-…`. Mixed casing in fragment folders (`data_import` vs `data-export` vs `exportManager` vs `marcAuthority`), and the same domain in several places (`calendar/` vs `settings/calendar/`; `checkin/` vs `check-in-actions/`).
- No `it.only` / `describe.only` was committed as of this snapshot (checked against `HEAD`). `it.skip` ≈24 and `describe.skip` ≈31 are used, normally with an explanatory comment above them. Never commit `.only`: it silently skips the rest of the spec.
- Stale docs: `doc/nightmare.md`, `doc/differences-in-stripes-components-testing.md`, `doc/bigtest.md` (links only), parts of `doc/interactors.md` (still Jest/Karma style, never mentions `cy.do`; typo `{ checkbox }`). Current: `doc/axeTesting.md`, `doc/cypress-concurrent-repeat-runner.md`, `doc/report-portal-*.md`.
- The `accessibility/` and `bigtest/` code is published for other repos and unused by the Cypress specs here; `bigtest/` documents a `setupAppForTesting` that is not defined in this repo.

**Behavioural traps**
- `okapiRequest` option is `isDefaultSearchParamsRequired`. Three call sites pass the non-existent `isDefaultSearchParams: false` (`api/acq-units.js` ×2, `fragments/settings/inventory/instances/callNumberTypes.js`) and still get `limit=1000&query=cql.allRecords=1`.
- `cy.getAdminToken()` **clears cookies** by default. Calling it mid-test drops the UI session; use it at the start of `before`/`after`.
- `cy.createTempUser` (non-ECS) calls `getAdminToken` itself, and on legacy Okapi sleeps 3 s; in ECS runs you manage token/tenant yourself.
- Tenant state is global per spec: always `cy.resetTenant()` before admin cleanup of central-tenant data.
- Uncaught app exceptions are swallowed (`commands.js`), so a test can pass while the UI threw.
- `cy.wait(<ms>)`: ≈2,350 numeric sleeps in specs and ≈2,460 in fragments, including hard waits inside `topMenuNavigation.navigateToApp` and `modals.*IfAny`. Add new ones only as a last resort.
- `cy.createUser` (`support/users.js`) is a UI form with a hard `cy.wait(10000)`; `cy.checkOutItem` is marked deprecated (use `fragments/check-out-actions`).
- Eureka runs with `runAsAdmin=true` ignore the permissions you pass to `createTempUser`.
- `cy.waitForAuthRefresh` currently only registers an intercept; don't rely on it to actually wait.
- A missing `C<id>` in the title means no TestRail result is posted even if the tag exists.
- `runTests.js` silently resets its feature switches (see §9); `parallelWorkers.json` is a build artifact.
- Fragments can spread other objects into their export: `data_import/dataImport.js` has `...DataImportAPI`, so `DataImport.uploadFileViaApi` (≈980 specs) is defined in `dataImportAPI.js`. If a method looks missing, grep the whole folder before adding a duplicate.
- Specs that change tenant-wide settings (call-number browse config, OAI-PMH, MARC linking rules) set the value in `before`, restore it in `after` and carry a `nonParallel` tag (≈530 specs; the tag sits before or after the C-id about equally often).
- Disabled specs keep their file but get suffixed tags (`extendedPathBroken`, `C1602452Broken`), so a `grepTags=C<id>` search won't find them. Search by title text (`rg "C1602452"`) instead.
- The repo is public (github.com/folio-org/stripes-testing). Never put credentials, `environments.js` values or tenant URLs in specs, comments or commits.

---

## 12. Where to look

| To do… | Look at |
|---|---|
| Find a UI method (click/verify/wait) | `cypress/support/fragments/<module>/` — grep for the visible label or `verify…` name first |
| Find an interactor | `interactors/index.js` |
| Create/delete test data by API | `…ViaApi` methods in fragments (`inventoryInstances.js`, `users/users.js`, `orders/orders.js`, `settings/tenant/servicePoints/servicePoints.js`), then `cypress/support/api/*.js` |
| Make a user with permissions | `cy.createTempUser([Permissions.x.gui])`; names in `dictionary/permissions.js`; Eureka capability sets in `dictionary/capabilitySets.js` |
| Navigate to an app | `fragments/topMenu.js` (paths for `cy.visit`), `fragments/topMenuNavigation.js` (clicks), `fragments/settingsMenu.js` |
| Work with several tenants | `support/tenant.js`, `api/consortium.js`, `dictionary/affiliations.js`; copy a spec from `cypress/e2e/consortia/` |
| Work with Eureka roles | `cypress/e2e/eureka/`, `api/permissions.js`, `api/auth-policies.js` |
| Random/unique values | `utils/stringTools.js` (`getRandomPostfix`, `getTestEntityValue`), `utils/generate*.js` |
| Dates, files, parsing | `utils/dateTools.js`, `utils/fileManager.js`, `utils/parseMrcFileContent.js` |
| Enums (locations, statuses, API paths) | `support/constants/constants.js` |
| Add a Node-side task | `cypress.config.js` `on('task')` or `cypress/tasks/httpTasks.js` (or `cypress.local.js` for local-only) |
| Change auth/login behaviour | `support/login.js`, `api/auth.js`, `api/users.js` (`createTempUser`), `support/stripes.js` |
| Understand tag selection | `@cypress/grep` + `cypress.config.js` env, `scripts/split-tests-on-chunks.js` |
| Run a flaky test repeatedly | `yarn cypress:repeat`, `doc/cypress-concurrent-repeat-runner.md` |
| Re-run ReportPortal failures | `scripts/report-portal/runFailedTests.js`, `doc/report-portal-runFailedTests.md` |
| Reuse interactors in another repo | `@folio/stripes-testing` → `index.js`; `doc/interactors.md` |
| Automate a TestRail case | `/generate-cypress-test C<id> …` (§13) |
| Analyze a TestRail folder/section before automating it | `/analyze-batch-of-tests section:<id> …` (§13) |

---

## 13. AI tooling

`CLAUDE.md`, `.claude/skills/`, `.mcp.json` and `doc/fragments/` are committed and shared with the team, so change them through a PR like any other file. The repo is public: keep credentials and personal details out of them. **In `.mcp.json`, never write a key literally;** if a server ever needs one, reference an environment variable (`${NAME}`). None does today: `atlassian` and `testrail` use browser sign-in. `.claude/settings.local.json`, `.agents/`, `skills-lock.json`, `.playwright-mcp/` and `.codemie/` stay local and are gitignored.

**Claude Code skill `generate-cypress-test`** (`.claude/skills/generate-cypress-test/`): TestRail case(s) → spec(s).
- Arguments: case IDs (`C123456`, `123456` or a TestRail URL), `ref:<spec-or-fragment>` (pattern to follow), `jira:<KEY>`, `team:` / `group:` / `folder:` overrides, `ecs` / `eureka`, `run` (allow a Cypress run, confirmed first), `playwright` (allow live-UI inspection), `source` (check FOLIO source repos), `single-file` (bundle cases), and free-text notes.
- One file per case by default. For similar cases it implements the first one fully, then derives the siblings from it.
- It stops for questions only when something is unclear (team or group, ECS, a missing permission, an un-automatable step, a "must stay manual" note). It never writes to TestRail or Jira and never commits.
- Files: `SKILL.md` (workflow), `references/investigation.md` (TestRail fields and attachments, Jira and Confluence, Playwright, source repos), `conventions.md` (tags, ECS, permissions, data), `templates.md` (temp-user, admin, ECS, Eureka, settings-changing, multi-case), `verify-and-debug.md`, `scripts/check-spec.js`.

**Claude Code skill `analyze-batch-of-tests`** (`.claude/skills/analyze-batch-of-tests/`): a batch of related TestRail cases → analysis, before automating. Read-only: it writes no specs, runs no tests, and writes nothing to TestRail or Jira.
- Input: `section:<id>` (`project:14`, `suite:21` by default) or a list of `C…` ids. Both read TestRail through the MCP only, with no credentials. `sources:` limits what it may use (default: TestRail MCP, Atlassian MCP for Jira, FOLIO source on GitHub, this repo, attachments).
- It checks each source first and stops to ask if one it needs is unavailable. Finding a section's child sections means listing the whole tree (about 800 sections, roughly 24K tokens), so it first asks whether to do that or lets you give the child section ids yourself, and waits. If it finds children it always asks which to include, since they are not always related.
- Output goes to `.local/batch-analysis/<section>/`: `report.md` (groups, plain-language business logic, preconditions, main flow, per-case verdict) and `handoff.md` (ready-to-paste `/generate-cypress-test …` commands per group, plus the cases to rewrite).
- Verdicts: `automate`, `automate (nonParallel)`, `rewrite`, `skip: already automated | obsolete/draft | long wait | external | two sessions`, `ask`. A TestRail "Manual" case that has a spec tagged `…Broken` is a **rewrite** candidate. "Karate Approved" (automation scope 6) is ignored.
- Files: `SKILL.md` (workflow), `references/testrail-mcp.md` (TestRail MCP calls, response sizes, quirks), `references/report-templates.md`, `scripts/parse-xlsx.js` (prints attached spreadsheets; many old cases keep their real steps there).

**MCP servers** are defined in the repo-root `.mcp.json` (Claude Code also reads `~/.claude.json`). Run `/mcp` to see their status and to sign in.

| Server (in `.mcp.json`) | Connection | Sign-in | Use |
|---|---|---|---|
| `testrail` | HTTP, `https://testrail.sembi.com/mcp` (TestRail's hosted server) | **web sign-in (OAuth), each person their own.** Its instructions forbid calling the TestRail API directly | `get_case` (`case_id`, number without `C`), `get_section` (walk `parent_id` for the describe path), `get_case_fields`, `get_cases_count` and `get_cases` (`project_id`, `suite_id`, `section_id`; pass `fields` for a short list), `get_sections` (`compact`; the whole tree, the only way to find children), `get_attachments_for_case` + `get_attachment` (Claude Code saves the file and replies with its path) |
| `atlassian` | HTTP, `https://mcp.atlassian.com/v2/mcp` (Atlassian's official Rovo MCP server) | **web sign-in (OAuth), each person their own.** API tokens are refused: FOLIO's Atlassian organization doesn't allow them for this server | Every call takes `cloudId: 'folio-org.atlassian.net'`. Jira: `getJiraIssue` (`issueIdOrKey`; `view: 'evidence'` adds linked issues), `listJiraIssueComments` (`getJiraIssue` gives only the comment count), `searchJiraIssuesUsingJql` (`jql`, `maxResults`). Confluence: `getConfluenceContent` (`contentUrl` or `contentId`), `searchConfluence` (`cql`) |
| `playwright` | stdio, `npx @playwright/mcp@latest` | none | inspect labels, DOM and network on the live UI; reproduce a failing step (only when asked) |

Use only `atlassian` for Jira and Confluence. Other Jira servers a user may have connected (such as `jira-mcp`) are not supported here. Sign-in steps are in `README.md`.

**Using them**
- `testrail` and `atlassian` can write (cases, results, issues, comments, pages) under your account. Read only, unless the user asks for a change.
- Jira and Confluence text comes back as Markdown, or as HTML when it holds panels, mentions or media (`appliedContentFormat` says which). Strip the tags before quoting it.
- The `atlassian` server's instructions ask you to offer uploading any HTML or text file you create to Atlassian Artifacts. Don't offer or upload: reports, specs and handoffs from this repo stay local.
- A case's steps are in `custom_steps_separated` or, in older cases, `custom_steps` (which may only point to an attached spreadsheet). `refs_data` already gives the linked Jira issue types.
- `FAT-*` refs are usually automation-tracking tickets; the behaviour is in the linked Story or Bug.

**Other local AI material** (reference only; parts are stale):
- `ai/instructions/copilot-instructions.md`: older Copilot version of the test-writing rules (uses `// #N` step comments; specs now use `// Step N:`).
- `ai/review/review_prompt.txt`: code-review prompt for spec diffs (`<BRANCH>_CODEREVIEW.md` output).c
- `.agents/skills/*` (from `folio-org/folio-eureka-ai-dev`, locked in `skills-lock.json`): `implement-automated-test` (generic; shows `{ getRandomPostfix }` as a named import, which is wrong), `review-generated-automated-test`, `ecs-user-setup` (wrong `ConsortiumManager` import path and an over-simplified login-tenant rule; §8 has the checked version), `write-testrail-cases`, `testrail-bug-report`, `nightly-failure-report`, and others.
- `doc/fragments/`: fragment registry and detail files (§6). 664 entries matched 664 source files at the last check; `node scripts/fragment_registry/audit-fragment-registry.js` re-checks it.
