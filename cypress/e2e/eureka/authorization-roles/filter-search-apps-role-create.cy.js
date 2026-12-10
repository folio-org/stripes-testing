import Users from '../../../support/fragments/users/users';
import TopMenu from '../../../support/fragments/topMenu';
import getRandomPostfix from '../../../support/utils/stringTools';
import AuthorizationRoles, {
  SELECT_APP_FILTER_OPTIONS,
} from '../../../support/fragments/settings/authorization-roles/authorizationRoles';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import Capabilities from '../../../support/dictionary/capabilities';

const capabSetsToAssign = [
  CapabilitySets.uiAuthorizationRolesSettingsCreate,
  CapabilitySets.uiAuthorizationRolesSettingsEdit,
];
let testData;
let allTenantApplications;

describe(
  'Eureka',
  {
    retries: {
      runMode: 1,
    },
  },
  () => {
    describe('Settings', () => {
      describe('Authorization roles', () => {
        beforeEach('Create role, user', () => {
          testData = {
            roleName: `AT_C825339_UserRole_${getRandomPostfix()}`,
            originalApplications: ['app-platform-minimal', 'app-platform-complete'],
            searchQuery: 'Complete',
            tenant: Cypress.env('OKAPI_TENANT'),
            roleCapabilities: [Capabilities.uiTagsManage, Capabilities.uiCalendarView],
            capabIds: [],
          };

          allTenantApplications = [];

          cy.getAdminToken();
          cy.then(() => {
            cy.getApplicationsForTenantApi(testData.tenant, false).then((appsResponse) => {
              appsResponse.body.applicationDescriptors.forEach((appDescriptor) => {
                allTenantApplications.push(appDescriptor.name);
              });
            });
            cy.createAuthorizationRoleApi(testData.roleName).then((role) => {
              testData.roleId = role.id;
              testData.roleCapabilities.forEach((capability) => {
                cy.getCapabilityIdViaApi(capability).then((capabId) => {
                  testData.capabIds.push(capabId);
                });
              });
            });
          }).then(() => {
            cy.addCapabilitiesToNewRoleApi(testData.roleId, testData.capabIds);

            cy.createTempUser([]).then((createdUserProperties) => {
              testData.user = createdUserProperties;
              cy.assignCapabilitiesToExistingUser(testData.user.userId, [], capabSetsToAssign);
            });
          });
        });

        afterEach('Delete user, role', () => {
          cy.getAdminToken();
          Users.deleteViaApi(testData.user.userId);
          cy.deleteAuthorizationRoleApi(testData.roleId, true);
        });

        it(
          'C825339 [UIPSELAPP-14] Filtering and searching applications while editing role (eureka)',
          { tags: ['criticalPath', 'eureka', 'C825339'] },
          () => {
            const newApplications = allTenantApplications.filter((app) => {
              return (
                !testData.originalApplications.includes(app) &&
                app.includes(testData.searchQuery.toLowerCase())
              );
            });

            cy.login(testData.user.username, testData.user.password, {
              path: TopMenu.settingsAuthorizationRoles,
              waiter: AuthorizationRoles.waitContentLoading,
            });

            AuthorizationRoles.searchRole(testData.roleName);
            AuthorizationRoles.clickOnRoleName(testData.roleName);
            AuthorizationRoles.openForEdit();
            testData.roleCapabilities.forEach((capab) => {
              capab.table = capab.type;
              AuthorizationRoles.verifyCapabilityCheckboxChecked(capab, true, true);
            });
            AuthorizationRoles.clickSelectApplication();

            AuthorizationRoles.verifySelectApplicationModal();
            AuthorizationRoles.toggleFilterOptionInSelectAppModal(
              SELECT_APP_FILTER_OPTIONS.SELECTED,
            );
            AuthorizationRoles.checkApplicationShownInModal(
              testData.originalApplications[0],
              true,
              true,
            );
            AuthorizationRoles.checkApplicationShownInModal(
              testData.originalApplications[1],
              true,
              true,
            );
            AuthorizationRoles.checkApplicationCountInModal(2);
            AuthorizationRoles.checkClearFilterButtonInSelectAppModal();
            AuthorizationRoles.checkButtonsEnabledInSelectAppModal({
              resetAll: true,
              search: false,
            });

            AuthorizationRoles.searchForAppInModal(testData.searchQuery.toUpperCase());
            AuthorizationRoles.checkApplicationShownInModal(
              testData.originalApplications[1],
              true,
              true,
            );
            AuthorizationRoles.checkApplicationCountInModal(1);
            AuthorizationRoles.checkClearFilterButtonInSelectAppModal();

            AuthorizationRoles.toggleFilterOptionInSelectAppModal(
              SELECT_APP_FILTER_OPTIONS.SELECTED,
              false,
            );
            AuthorizationRoles.checkButtonsEnabledInSelectAppModal({
              resetAll: true,
              search: true,
            });
            AuthorizationRoles.checkApplicationShownInModal(
              testData.originalApplications[1],
              true,
              true,
            );
            AuthorizationRoles.checkApplicationShownInModal(
              newApplications[0],
              !!newApplications.length,
              false,
            );
            AuthorizationRoles.checkApplicationCountInModal(1 + newApplications.length);
            AuthorizationRoles.checkClearFilterButtonInSelectAppModal(false);

            AuthorizationRoles.toggleFilterOptionInSelectAppModal(
              SELECT_APP_FILTER_OPTIONS.UNSELECTED,
              true,
            );
            AuthorizationRoles.checkButtonsEnabledInSelectAppModal({
              resetAll: true,
              search: true,
            });
            AuthorizationRoles.checkApplicationShownInModal(
              newApplications[0],
              !!newApplications.length,
              false,
            );
            AuthorizationRoles.checkApplicationCountInModal(newApplications.length);
            AuthorizationRoles.checkClearFilterButtonInSelectAppModal();

            AuthorizationRoles.toggleFilterOptionInSelectAppModal(
              SELECT_APP_FILTER_OPTIONS.UNSELECTED,
              false,
            );
            AuthorizationRoles.checkButtonsEnabledInSelectAppModal({
              resetAll: true,
              search: true,
            });
            AuthorizationRoles.checkApplicationShownInModal(
              testData.originalApplications[1],
              true,
              true,
            );
            AuthorizationRoles.checkApplicationShownInModal(
              newApplications[0],
              !!newApplications.length,
              false,
            );
            AuthorizationRoles.checkApplicationCountInModal(1 + newApplications.length);
            AuthorizationRoles.checkClearFilterButtonInSelectAppModal(false);
          },
        );
      });
    });
  },
);
