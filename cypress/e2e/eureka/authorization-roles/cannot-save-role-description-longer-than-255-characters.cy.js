import CapabilitySets from '../../../support/dictionary/capabilitySets';
import Capabilities from '../../../support/dictionary/capabilities';
import AuthorizationRoles from '../../../support/fragments/settings/authorization-roles/authorizationRoles';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Eureka', () => {
  describe('Settings', () => {
    describe('Authorization roles', () => {
      const rolePrefix = 'AT_C1621353_UserRole_';
      const roleName = `${rolePrefix}${getRandomPostfix()}`;
      // Text A - 255 characters, Text B - 256 characters (A + "X"), Text C - another 255 characters
      const textA = `${'0123456789'.repeat(25)}abcde`;
      const textB = `${textA}X`;
      const textC = `${'abcdefghij'.repeat(25)}12345`;
      const capabSetsToAssign = [
        CapabilitySets.uiAuthorizationRolesSettingsCreate,
        CapabilitySets.uiAuthorizationRolesSettingsEdit,
      ];
      const capabsToAssign = [Capabilities.settingsEnabled];
      const testData = {};

      before('Create user', () => {
        cy.getAdminToken();
        cy.createTempUser([]).then((createdUserProperties) => {
          testData.user = createdUserProperties;
          cy.assignCapabilitiesToExistingUser(
            testData.user.userId,
            capabsToAssign,
            capabSetsToAssign,
          );
          if (Cypress.env('runAsAdmin')) cy.updateRolesForUserApi(testData.user.userId, []);
          cy.login(testData.user.username, testData.user.password, {
            path: TopMenu.settingsAuthorizationRoles,
            waiter: AuthorizationRoles.waitContentLoading,
          });
        });
      });

      after('Delete user and role', () => {
        cy.getAdminToken(false);
        // the role is created in the UI by the test
        cy.getAuthorizationRoles({ limit: 10, query: `name=="${rolePrefix}*"` }).then((roles) => {
          roles.forEach((role) => cy.deleteAuthorizationRoleApi(role.id, true));
        });
        Users.deleteViaApi(testData.user.userId);
      });

      it(
        'C1621353 User cannot save role description longer than 255 characters on role creation and edit (eureka)',
        { tags: ['extendedPath', 'eureka', 'C1621353'] },
        () => {
          // Steps 1-2: Settings > Authorization roles (the precondition); "New" - "Create role" page
          AuthorizationRoles.clickNewButton();

          // Step 3: a unique name, Text B (256 characters) in "Description", "Save & close" - error
          AuthorizationRoles.fillRoleNameDescription(roleName, textB);
          AuthorizationRoles.clickSaveButton();
          AuthorizationRoles.verifyDescriptionTooLongError();

          // Step 4: "Cancel" - the role is not in the list
          AuthorizationRoles.clickCancelButton();
          AuthorizationRoles.searchRole(roleName);
          AuthorizationRoles.checkRoleFound(roleName, false);

          // Step 5: "New", the same name, Text A (255 characters), "Save & close" - the role is
          // created, its details show the full Text A
          AuthorizationRoles.clickNewButton();
          AuthorizationRoles.fillRoleNameDescription(roleName, textA);
          AuthorizationRoles.clickSaveButton();
          AuthorizationRoles.checkAfterSaveCreate(roleName, textA);
          AuthorizationRoles.clickOnRoleName(roleName);
          AuthorizationRoles.verifyRoleViewPane(roleName, textA);

          // Step 6: "Actions" > "Edit" - "Description" has Text A
          AuthorizationRoles.openForEdit(roleName);
          AuthorizationRoles.verifyNameDescriptionInEditForm(roleName, textA);

          // Step 7: Text B (256 characters) instead of Text A, "Save & close" - error
          AuthorizationRoles.fillRoleNameDescription(roleName, textB);
          AuthorizationRoles.clickSaveButton();
          AuthorizationRoles.verifyDescriptionTooLongError({ isCreate: false });

          // Step 8: "Cancel" - the details show Text A
          AuthorizationRoles.clickCancelButton();
          AuthorizationRoles.verifyRoleViewPane(roleName, textA);

          // Step 9: "Actions" > "Edit", Text C (255 characters), "Save & close" - updated, the
          // details show the full Text C
          AuthorizationRoles.openForEdit(roleName);
          AuthorizationRoles.fillRoleNameDescription(roleName, textC);
          AuthorizationRoles.clickSaveButton();
          AuthorizationRoles.checkAfterSaveEdit(roleName, textC);
        },
      );
    });
  });
});
