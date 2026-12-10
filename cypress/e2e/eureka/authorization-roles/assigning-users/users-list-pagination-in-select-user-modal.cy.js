import Users from '../../../../support/fragments/users/users';
import getRandomPostfix from '../../../../support/utils/stringTools';
import AuthorizationRoles, {
  ASSIGN_MODAL_ASSIGNMENT_OPTIONS,
  ASSIGN_MODAL_FILTERS,
  ASSIGN_MODAL_STATUS_OPTIONS,
} from '../../../../support/fragments/settings/authorization-roles/authorizationRoles';
import TopMenu from '../../../../support/fragments/topMenu';
import Capabilities from '../../../../support/dictionary/capabilities';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';

describe('Eureka', () => {
  describe('Settings', () => {
    describe('Authorization roles', () => {
      describe('Assigning users', () => {
        const USERS_COUNT = 110;
        const postfix = getRandomPostfix();
        const testData = {
          roleName: `AT_C496160_UserRole_${postfix}`,
          patronGroupId: null,
          patronGroupName: `AT_C496160_Group_${postfix}`,
          roleId: null,
          tempUser: {},
          userIds: [],
          usernameToId: {},
          usernameToLastName: {},
          assignedUserIds: [],
        };

        // Usernames captured during the test to verify the accordion state
        const selectedUsernames = {
          step6: null,
          step8: null,
          step11: null,
          step14: null,
          step16: null,
        };

        const capabSetsToAssign = [
          CapabilitySets.uiAuthorizationRolesSettingsAdmin,
          CapabilitySets.capabilities,
          CapabilitySets.roleCapabilitySets,
          CapabilitySets.rolesUsers,
          CapabilitySets.users,
        ];

        before('Create role, login user', () => {
          cy.getAdminToken();
          cy.bulkDeleteUsersViaApi({ query: 'username=at_c496160_*', limit: 120 });

          cy.createAuthorizationRoleApi(testData.roleName).then((role) => {
            testData.roleId = role.id;
          });

          cy.createTempUser([]).then((createdUserProperties) => {
            testData.tempUser = createdUserProperties;
            cy.assignCapabilitiesToExistingUser(
              testData.tempUser.userId,
              [Capabilities.settingsEnabled],
              capabSetsToAssign,
            );
            cy.login(testData.tempUser.username, testData.tempUser.password, {
              path: TopMenu.settingsAuthorizationRoles,
              waiter: AuthorizationRoles.waitContentLoading,
            });
          });
        });

        after('Delete test data', () => {
          cy.getAdminToken(false);
          if (testData.roleId) cy.deleteAuthorizationRoleApi(testData.roleId);
          // The assigned users got Keycloak records: the regular delete removes them from both
          // FOLIO and Keycloak, the bulk delete below handles the rest of the users
          testData.assignedUserIds.forEach((userId) => {
            Users.deleteViaApi(userId);
          });
          cy.bulkDeleteUsersViaApi({ query: `username=at_c496160_user_${postfix}_*`, limit: 120 });
          if (testData.patronGroupId) cy.deleteUserGroupApi(testData.patronGroupId);
          if (testData.tempUser?.userId) Users.deleteViaApi(testData.tempUser.userId);
        });

        it(
          'C496160 Users list pagination in "Select User" modal (eureka)',
          { tags: ['criticalPath', 'eureka', 'C496160', 'nonParallel'] },
          () => {
            // deviation: patron group filter added alongside Active+Inactive (step 5) so
            // page 1 = 100 and page 2 = 10 deterministically regardless of total env users

            // Setup: create own patron group and 110 plain users inside it()
            // so after() cleanup runs even if user creation is interrupted
            // (the group name is fixed up front: commands below take it as an argument when queued)
            cy.createUserGroupApi({ groupName: testData.patronGroupName }).then((group) => {
              testData.patronGroupId = group.id;
              cy.then(() => {
                for (let i = 1; i <= USERS_COUNT; i++) {
                  const userBody = Users.generateUserModel();
                  userBody.username = `at_c496160_user_${postfix}_${String(i).padStart(3, '0')}`;
                  userBody.personal.lastName = `AT_C496160_LName_${String(i).padStart(3, '0')}_${postfix}`;
                  userBody.personal.firstName = `AT_C496160_FName_${postfix}`;
                  userBody.patronGroup = testData.patronGroupId;
                  cy.createUserWithoutKeycloakInEurekaApi(userBody).then((userId) => {
                    testData.userIds.push(userId);
                    testData.usernameToId[userBody.username] = userId;
                    testData.usernameToLastName[userBody.username] = userBody.personal.lastName;
                  });
                }
              });
            });
            cy.getToken(testData.tempUser.username, testData.tempUser.password);
            cy.recurse(
              () =>
                cy
                  .okapiRequest({
                    path: 'users',
                    searchParams: { query: `username=at_c496160_user_${postfix}_*`, limit: 1 },
                    isDefaultSearchParamsRequired: false,
                  })
                  .then(({ body }) => body.totalRecords),
              (count) => count >= USERS_COUNT,
              { limit: 30, timeout: 60_000, delay: 2000 },
            );

            // Step 1: open role detail pane
            AuthorizationRoles.searchRole(testData.roleName);
            AuthorizationRoles.clickOnRoleName(testData.roleName, false);
            AuthorizationRoles.verifyAssignedUsersAccordionEmpty();

            // Step 2: open assign modal
            AuthorizationRoles.clickAssignUsersButton();

            // Step 3: patron group filter → own 110 users shown
            AuthorizationRoles.selectFilterOptionInAssignModal(
              ASSIGN_MODAL_FILTERS.PATRON_GROUP,
              testData.patronGroupName,
              true,
              true,
            );

            // Step 4: Reset all → no results, no filters
            AuthorizationRoles.clickResetAllInAssignModal();
            AuthorizationRoles.checkInitialTextInAssignModal();

            // Step 5: Active + Inactive + patron group → 100 on page 1, pagination bar visible
            AuthorizationRoles.selectFilterOptionInAssignModal(
              ASSIGN_MODAL_FILTERS.STATUS,
              ASSIGN_MODAL_STATUS_OPTIONS.ACTIVE,
              true,
              true,
            );
            AuthorizationRoles.selectFilterOptionInAssignModal(
              ASSIGN_MODAL_FILTERS.STATUS,
              ASSIGN_MODAL_STATUS_OPTIONS.INACTIVE,
              true,
              true,
            );
            AuthorizationRoles.selectFilterOptionInAssignModal(
              ASSIGN_MODAL_FILTERS.PATRON_GROUP,
              testData.patronGroupName,
              true,
              true,
            );
            // the results are scoped to the own users before any of them is selected
            AuthorizationRoles.checkResultsFoundCountInAssignModal(USERS_COUNT);
            AuthorizationRoles.checkPaginationBarPresentInAssignModal(true);
            AuthorizationRoles.checkPreviousPageButtonEnabledInAssignModal(false);
            AuthorizationRoles.checkNextPageButtonEnabledInAssignModal(true);

            // Step 6: capture row 0 info and select it → "Total selected: 1"
            AuthorizationRoles.getUsernameByRowPositionInAssignModal(0).then((username) => {
              selectedUsernames.step6 = username;
              testData.assignedUserIds.push(testData.usernameToId[username]);
            });
            AuthorizationRoles.selectUserByRowPositionInAssignModal(0);
            AuthorizationRoles.checkTotalSelectedInAssignModal(1);

            // Step 7: Next > → page 2 (10 users); capture and select row 0 → "Total selected: 2"
            AuthorizationRoles.clickNextPageInAssignModal();
            AuthorizationRoles.checkPreviousPageButtonEnabledInAssignModal(true);
            AuthorizationRoles.checkNextPageButtonEnabledInAssignModal(false);
            AuthorizationRoles.getUsernameByRowPositionInAssignModal(0).then((username) => {
              selectedUsernames.step8 = username;
              testData.assignedUserIds.push(testData.usernameToId[username]);
            });
            AuthorizationRoles.selectUserByRowPositionInAssignModal(0);
            AuthorizationRoles.checkTotalSelectedInAssignModal(2);

            // Step 8: < Previous → back to page 1
            AuthorizationRoles.clickPreviousPageInAssignModal();
            AuthorizationRoles.checkPreviousPageButtonEnabledInAssignModal(false);
            AuthorizationRoles.checkNextPageButtonEnabledInAssignModal(true);

            // Step 9: uncheck row 0 (user from step 6) → "Total selected: 1"
            AuthorizationRoles.selectUserByRowPositionInAssignModal(0, false);
            AuthorizationRoles.checkTotalSelectedInAssignModal(1);

            // Step 10: capture row 1 and select it → "Total selected: 2"
            AuthorizationRoles.getUsernameByRowPositionInAssignModal(1).then((username) => {
              selectedUsernames.step11 = username;
              testData.assignedUserIds.push(testData.usernameToId[username]);
            });
            AuthorizationRoles.selectUserByRowPositionInAssignModal(1);
            AuthorizationRoles.checkTotalSelectedInAssignModal(2);

            // Step 11: Save → promoteUsersModal (users need Keycloak records) → Confirm
            AuthorizationRoles.clickSaveInAssignModal();
            AuthorizationRoles.clickConfirmInPromoteUsersModal();
            AuthorizationRoles.verifyAssignedUsersAccordion();
            AuthorizationRoles.checkUsersAccordion(2);
            // users from steps 7 and 10 are assigned; user from step 6 (unselected) is not
            cy.then(() => {
              [
                [selectedUsernames.step8, true],
                [selectedUsernames.step11, true],
                [selectedUsernames.step6, false],
              ].forEach(([username, isAssigned]) => {
                AuthorizationRoles.verifyAssignedUser(
                  testData.usernameToLastName[username],
                  null,
                  isAssigned,
                );
              });
            });

            // Step 12: Assign/Unassign again
            AuthorizationRoles.clickAssignUsersButton();

            // Step 13: "Assigned" filter → 2 users shown, no pagination bar, "Total selected: 2"
            AuthorizationRoles.selectFilterOptionInAssignModal(
              ASSIGN_MODAL_FILTERS.ASSIGNMENT_STATUS,
              ASSIGN_MODAL_ASSIGNMENT_OPTIONS.ASSIGNED,
              true,
              true,
            );
            AuthorizationRoles.checkResultsRowCountInAssignModal(2);
            AuthorizationRoles.checkPaginationBarPresentInAssignModal(false);
            AuthorizationRoles.checkTotalSelectedInAssignModal(2);

            // Step 14: uncheck row 0 → "Total selected: 1"
            AuthorizationRoles.getUsernameByRowPositionInAssignModal(0).then((username) => {
              selectedUsernames.step14 = username;
            });
            AuthorizationRoles.selectUserByRowPositionInAssignModal(0, false);
            AuthorizationRoles.checkTotalSelectedInAssignModal(1);

            // Step 15: add patron group filter; reset User Assignment Status filter
            AuthorizationRoles.selectFilterOptionInAssignModal(
              ASSIGN_MODAL_FILTERS.PATRON_GROUP,
              testData.patronGroupName,
              true,
              true,
            );
            AuthorizationRoles.resetFilterByNameInAssignModal(
              ASSIGN_MODAL_FILTERS.ASSIGNMENT_STATUS,
            );
            // all patron group users visible, counter unchanged
            AuthorizationRoles.checkResultsFoundCountInAssignModal(USERS_COUNT);
            AuthorizationRoles.checkTotalSelectedInAssignModal(1);

            // Step 16: capture row 3 (a user not touched so far) and select it → "Total selected: 2"
            AuthorizationRoles.getUsernameByRowPositionInAssignModal(2).then((username) => {
              selectedUsernames.step16 = username;
              testData.assignedUserIds.push(testData.usernameToId[username]);
            });
            AuthorizationRoles.selectUserByRowPositionInAssignModal(2);
            AuthorizationRoles.checkTotalSelectedInAssignModal(2);

            // Step 17: Save → promoteUsersModal → Confirm; accordion updated
            AuthorizationRoles.clickSaveInAssignModal();
            AuthorizationRoles.clickConfirmInPromoteUsersModal();
            AuthorizationRoles.verifyAssignedUsersAccordion();
            AuthorizationRoles.checkUsersAccordion(2);
            // user deselected in step 14 is removed; user from step 16 is added
            cy.then(() => {
              [
                [selectedUsernames.step14, false],
                [selectedUsernames.step16, true],
              ].forEach(([username, isAssigned]) => {
                AuthorizationRoles.verifyAssignedUser(
                  testData.usernameToLastName[username],
                  null,
                  isAssigned,
                );
              });
            });
          },
        );
      });
    });
  });
});
