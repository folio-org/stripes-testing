# Spec templates

Skeletons trimmed from real specs. Open the named source spec for its full import list and working calls, then replace the case-specific parts. Relative paths below assume the depth of the source spec; recompute them for your file.

## A. Temp user (default; most specs)
Source: `cypress/e2e/orders/add-tags-to-po-and-pol.cy.js` (tags `['extendedPath', 'thunderjet', 'C6715']`)

```js
import { Permissions } from '../../support/dictionary';
import { NewOrder, BasicOrderLine, Orders, OrderDetails } from '../../support/fragments/orders';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import getRandomPostfix from '../../support/utils/stringTools';

describe('Orders', () => {                       // TestRail section path, outermost first
  const testData = {};

  before('Create test data', () => {
    testData.organization = {
      ...NewOrganization.getDefaultOrganization(),
      name: `AT_C6715_Organization_${getRandomPostfix()}`,
    };
    cy.getAdminToken();                           // API setup first (this clears cookies)
    Organizations.createOrganizationViaApi(testData.organization).then(() => {
      // … create order + line, store ids in testData
    });

    cy.createTempUser([Permissions.uiOrdersEdit.gui, Permissions.uiTagsPermissionAll.gui]).then(
      (userProperties) => {
        testData.user = userProperties;
        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.ordersPath,
          waiter: Orders.waitLoading,
        });
      },
    );
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    Orders.deleteOrderViaApi(testData.order.id);  // newest first
    Organizations.deleteOrganizationViaApi(testData.organization.id);
    Users.deleteViaApi(testData.user.userId);
  });

  it(
    'C6715 Add tags to a PO and POL record (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C6715'] },
    () => {
      // Step 1: Open the order from preconditions
      Orders.selectOrderByPONumber(testData.order.poNumber);
      OrderDetails.verifyTagsCount(0);

      // Step 2: Click "Show tags" icon
      OrderDetails.openTagsPane();
      // …
    },
  );
});
```

## B. Admin login (no permission setup)
Source: `cypress/e2e/calendar/check-monthly-view.cy.js` (tags `['smoke', 'helios', 'C360944']`). Use it only when the case needs no specific permissions.

```js
before('Create test data', () => {
  cy.getAdminToken();
  ServicePoints.createViaApi(testServicePoint);
  cy.loginAsAdmin({ path: TopMenu.settingsCalendarPath, waiter: Calendar.waitCalendarPaneToLoad });
});

after('Delete test data', () => {
  cy.getAdminToken();
  ServicePoints.deleteViaApi(testServicePoint.id);
});
```

## C. ECS / consortia (two tenants, two users)
Source: `cypress/e2e/consortia/inventory/instance/optimistic-locking-shared-folio-instance-central-user-and-member-user.cy.js` (tags `['criticalPathECS', 'promin', 'C422037']`). The file lives under `cypress/e2e/consortia/<module>/…`. For a simpler one-user case, see `consortia/inventory/instance/absence-of-new-request-button-on-instance-details-action-menu-on-central.cy.js`.

```js
import Affiliations, { tenantNames } from '../../../../support/dictionary/affiliations';
import Permissions from '../../../../support/dictionary/permissions';
import ConsortiumManager from '../../../../support/fragments/settings/consortium-manager/consortium-manager';
// …

describe('Inventory', () => {                     // the covered app, not "Consortia"
  describe('Instance', () => {
    describe('Consortia', () => {
      const testData = { instanceTitle: `AT_C422037_FolioInstance_${getRandomPostfix()}` };

      before('Create test data and users', () => {
        cy.resetTenant();
        cy.getAdminToken();                       // ECS: createTempUser won't do it for you
        InventoryInstances.deleteFullInstancesByTitleViaApi('C422037_');   // pre-clean leftovers

        // Shared record: created in Central
        InventoryInstance.createInstanceViaApi({ instanceTitle: testData.instanceTitle }).then(
          ({ instanceData }) => { testData.instanceId = instanceData.instanceId; },
        );

        // User 1: created in Central (home tenant), plus Member affiliation and permissions there
        cy.createTempUser([Permissions.uiInventoryViewCreateEditInstances.gui]).then((u) => {
          testData.user1 = u;
          cy.assignAffiliationToUser(Affiliations.College, u.userId);
          cy.setTenant(Affiliations.College);
          cy.assignPermissionsToExistingUser(u.userId, [
            Permissions.uiInventoryViewCreateEditInstances.gui,
          ]);
        });

        // User 2: created in Member (home tenant). The Central affiliation is automatic
        cy.setTenant(Affiliations.College);
        cy.createTempUser([Permissions.uiInventoryViewCreateEditInstances.gui]).then((u) => {
          testData.user2 = u;
          cy.resetTenant();
          cy.assignPermissionsToExistingUser(u.userId, [
            Permissions.uiInventoryViewCreateEditInstances.gui,
          ]);
        });

        cy.then(() => {
          cy.resetTenant();                       // the tenant held at login time = the tenant picked at login
          cy.login(testData.user1.username, testData.user1.password, {
            path: TopMenu.inventoryPath,
            waiter: InventoryInstances.waitContentLoading,
          });
          ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.central);
        });
      });

      after('Delete users and data', () => {
        cy.resetTenant();
        cy.getAdminToken(false);                  // admin for cleanup (also takes over the UI session)
        Users.deleteViaApi(testData.user1.userId);       // each user from its home tenant
        cy.setTenant(Affiliations.College);
        Users.deleteViaApi(testData.user2.userId);
        cy.resetTenant();
        InventoryInstance.deleteInstanceViaApi(testData.instanceId);
      });

      it(
        'C422037 Verify … (consortia) (promin)',
        { tags: ['criticalPathECS', 'promin', 'C422037'] },
        () => {
          // Step 2: the second window can't be opened in Cypress - its action is simulated via API
          // at step 5: setTenant(College) + cy.getToken(user2) + API update, then resetTenant() +
          // cy.getToken(user1) so the UI session belongs to user 1 again
          // Switching tenant in the UI mid-test:
          // ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.college);
        },
      );
    });
  });
});
```
To log in straight to a member tenant, call `cy.setTenant(Affiliations.College)` immediately before `cy.login`, then check with `ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.college)`.

## D. Eureka-specific (roles / capabilities)
Source: `cypress/e2e/eureka/users/cannot-assign-roles-with-view-capability.cy.js` (tags `['criticalPath', 'eureka', 'C627241']`). Use it only for cases about roles, capabilities or capability sets. For ordinary cases use A, since `createTempUser` already converts `.gui` permissions.

```js
import CapabilitySets from '../../../support/dictionary/capabilitySets';
// …
const testData = { roleName: `AT_C627241_UserRole_${getRandomPostfix()}` };

before('Create users, role', () => {
  cy.getAdminToken();
  cy.createTempUser([]).then((u) => {
    testData.tempUser = u;
    // replaces the user's capabilities/sets - pass the complete list
    cy.assignCapabilitiesToExistingUser(u.userId, [], [CapabilitySets.uiUsersRolesView]);
    // runAsAdmin envs give every temp user the admin role - take it away again
    if (Cypress.env('runAsAdmin')) cy.updateRolesForUserApi(u.userId, []);
  });
  cy.createAuthorizationRoleApi(testData.roleName).then((role) => { testData.roleId = role.id; });
});

after('Delete role, users', () => {
  cy.getAdminToken();
  cy.deleteAuthorizationRoleApi(testData.roleId);
  Users.deleteViaApi(testData.tempUser.userId);
});
```
Specs that assign roles branch on `Cypress.env('runAsAdmin')` (`updateRolesForUserApi` vs `addRolesToNewUserApi`). Copy that branch from the closest role spec.

## E. Settings-changing (restore in `after`, tag `nonParallel`)
Source: `cypress/e2e/inventory/call-number-browse/browse-call-number-dewey-effective-location-excludes-empty-call-number-type.cy.js` (tags `['extendedPath', 'promin', 'nonParallel', 'C656309']`).

```js
before('Create test data and user', () => {
  cy.getAdminToken();
  InventoryInstances.deleteFullInstancesByTitleViaApi('C656309_');
  // TestRail precondition: the "Dewey Decimal classification" option has the Dewey type selected
  CallNumberBrowseSettings.assignCallNumberTypesViaApi({
    name: deweyOption,
    callNumberTypes: [CALL_NUMBER_TYPE_NAMES.DEWAY_DECIMAL],
  });
  cy.then(() => {
    testData.servicePoint = ServicePoints.getDefaultServicePoint();
    ServicePoints.createViaApi(testData.servicePoint);
    // … location, instances; reference data is fetched, not created:
    cy.getInstanceTypes({ limit: 1, query: 'source<>local' }).then((types) => {
      testData.instanceTypeId = types[0].id;
    });
  });
  // … createTempUser + login
});

after('Delete test data, restore settings', () => {
  cy.getAdminToken(false);
  CallNumberBrowseSettings.assignCallNumberTypesViaApi({ name: deweyOption, callNumberTypes: [] });
  InventoryInstances.deleteFullInstancesByTitleViaApi(titlePrefix);
  Users.deleteViaApi(testData.user.userId);
  ServicePoints.deleteViaApi(testData.servicePoint.id);
  // Location.deleteInstitutionCampusLibraryLocationViaApi(...)
});
```
If the setting's original value isn't a known default, read it with a `get…ViaApi` call in `before`, keep it in `testData`, and restore that value in `after`.

## Several similar cases

**Default: one file per case.** Example pair: `consortia/inventory/call-number-browse/browse-call-number-dewey-…-central-member.cy.js` and `…-lc-…-central-member.cy.js` (C466188 / C466189). The two files are ~95% identical and differ only in the C-id, the option and type constants, the data prefix and the comments. Workflow:
1. Fully implement and check the most representative case.
2. Copy its file for each sibling. Change only the case-specific constants, title, tags, `AT_C…` prefixes and the `// Step N:` text (from that sibling's TestRail steps).
3. Diff each sibling against the first (`git diff --no-index a.cy.js b.cy.js`). Every difference should be intended.
4. Put shared logic in a fragment method, not in a helper copied into each spec.

**On request (`single-file`): one file, one `it` per case.** See `inventory/classification-browse/classification-browse-suite2.cy.js`. Shared setup goes in `before`, and each `it` gets its own title, tags and `C-id`. Tests must not depend on each other's state; reset what a previous `it` changed, or give each `it` its own data.

Specs that loop to build `it` titles (`forEach` → `it(\`C${id} …\`)`) are rare. Don't generate them, because each case should keep its own readable title and step comments.
