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
      const USERS_COUNT = 110;
      const postfix = getRandomPostfix();
      const testData = {
        roleName: `AT_C717740_UserRole_${postfix}`,
        patronGroupId: null,
        patronGroupName: `AT_C717740_Group_${postfix}`,
        roleId: null,
        tempUser: {},
        userIds: [],
        usernameToId: {},
        assignedUserIds: [],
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
        cy.bulkDeleteUsersViaApi({ query: 'username=at_c717740_*', limit: 120 });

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
        cy.bulkDeleteUsersViaApi({ query: `username=at_c717740_user_${postfix}_*`, limit: 120 });
        if (testData.patronGroupId) cy.deleteUserGroupApi(testData.patronGroupId);
        if (testData.tempUser?.userId) Users.deleteViaApi(testData.tempUser.userId);
      });

      it(
        'C717740 Search result returns all assigned users after applying "User assignment status" facet for the authorization role (vega)',
        { tags: ['extendedPath', 'vega', 'eureka', 'C717740', 'nonParallel'] },
        () => {
          // deviation: patron group filter applied alongside Active to scope to own 110 users
          // so page 1 = 100, page 2 = 10 deterministically regardless of env user count

          // Setup: create own patron group and 110 plain users inside it()
          // so after() cleanup runs even if user creation is interrupted
          // (the group name is fixed up front: commands below take it as an argument when queued)
          cy.createUserGroupApi({ groupName: testData.patronGroupName }).then((group) => {
            testData.patronGroupId = group.id;
            cy.then(() => {
              for (let i = 1; i <= USERS_COUNT; i++) {
                const userBody = Users.generateUserModel();
                userBody.username = `at_c717740_user_${postfix}_${String(i).padStart(3, '0')}`;
                userBody.personal.lastName = `AT_C717740_LName_${String(i).padStart(3, '0')}_${postfix}`;
                userBody.personal.firstName = `AT_C717740_FName_${postfix}`;
                userBody.patronGroup = testData.patronGroupId;
                cy.createUserWithoutKeycloakInEurekaApi(userBody).then((userId) => {
                  testData.userIds.push(userId);
                  testData.usernameToId[userBody.username] = userId;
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
                  searchParams: { query: `username=at_c717740_user_${postfix}_*`, limit: 1 },
                  isDefaultSearchParamsRequired: false,
                })
                .then(({ body }) => body.totalRecords),
            (count) => count >= USERS_COUNT,
            { limit: 30, timeout: 60_000, delay: 2000 },
          );

          // Step 1: search for role, open detail pane; verify Assign/Unassign modal
          AuthorizationRoles.searchRole(testData.roleName);
          AuthorizationRoles.clickOnRoleName(testData.roleName, false);
          AuthorizationRoles.verifyAssignedUsersAccordionEmpty();
          AuthorizationRoles.clickAssignUsersButton();
          AuthorizationRoles.checkInitialTextInAssignModal();
          AuthorizationRoles.checkTotalSelectedInAssignModal(0);

          // Step 2: Active + patron group → 100 users on page 1, pagination bar shown
          AuthorizationRoles.selectFilterOptionInAssignModal(
            ASSIGN_MODAL_FILTERS.STATUS,
            ASSIGN_MODAL_STATUS_OPTIONS.ACTIVE,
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

          // Step 3: select any user on page 1 → "Total selected: 1"
          AuthorizationRoles.getUsernameByRowPositionInAssignModal(0).then((username) => {
            testData.assignedUserIds.push(testData.usernameToId[username]);
          });
          AuthorizationRoles.selectUserByRowPositionInAssignModal(0);
          AuthorizationRoles.checkTotalSelectedInAssignModal(1);

          // Step 4: Next > → page 2 (10 users); select any user → "Total selected: 2"
          AuthorizationRoles.clickNextPageInAssignModal();
          AuthorizationRoles.checkPreviousPageButtonEnabledInAssignModal(true);
          AuthorizationRoles.checkNextPageButtonEnabledInAssignModal(false);
          AuthorizationRoles.getUsernameByRowPositionInAssignModal(0).then((username) => {
            testData.assignedUserIds.push(testData.usernameToId[username]);
          });
          AuthorizationRoles.selectUserByRowPositionInAssignModal(0);
          AuthorizationRoles.checkTotalSelectedInAssignModal(2);

          // Step 5: save (+ confirm creating Keycloak records for the users) → modal closes,
          // 2 users in assigned accordion
          AuthorizationRoles.clickSaveInAssignModal();
          AuthorizationRoles.clickConfirmInPromoteUsersModal();
          AuthorizationRoles.verifyAssignedUsersAccordion();
          AuthorizationRoles.checkUsersAccordion(2);

          // Step 6: reopen modal → counter shows 2 (persisted), filters reset
          AuthorizationRoles.clickAssignUsersButton();
          AuthorizationRoles.checkInitialTextInAssignModal();
          AuthorizationRoles.checkTotalSelectedInAssignModal(2);

          // Step 7: Active + Assigned → 2 assigned users shown, counter stays at 2
          AuthorizationRoles.selectFilterOptionInAssignModal(
            ASSIGN_MODAL_FILTERS.STATUS,
            ASSIGN_MODAL_STATUS_OPTIONS.ACTIVE,
            true,
            true,
          );
          AuthorizationRoles.selectFilterOptionInAssignModal(
            ASSIGN_MODAL_FILTERS.ASSIGNMENT_STATUS,
            ASSIGN_MODAL_ASSIGNMENT_OPTIONS.ASSIGNED,
            true,
            true,
          );
          AuthorizationRoles.checkResultsRowCountInAssignModal(2);
          AuthorizationRoles.checkTotalSelectedInAssignModal(2);

          // Step 8: uncheck Active; check patron group → still 2 assigned users shown
          AuthorizationRoles.selectFilterOptionInAssignModal(
            ASSIGN_MODAL_FILTERS.STATUS,
            ASSIGN_MODAL_STATUS_OPTIONS.ACTIVE,
            false,
          );
          AuthorizationRoles.selectFilterOptionInAssignModal(
            ASSIGN_MODAL_FILTERS.PATRON_GROUP,
            testData.patronGroupName,
            true,
            true,
          );
          AuthorizationRoles.checkResultsRowCountInAssignModal(2);
          AuthorizationRoles.checkTotalSelectedInAssignModal(2);

          // Step 9: check Active again → still 2 assigned users shown
          AuthorizationRoles.selectFilterOptionInAssignModal(
            ASSIGN_MODAL_FILTERS.STATUS,
            ASSIGN_MODAL_STATUS_OPTIONS.ACTIVE,
            true,
            true,
          );
          AuthorizationRoles.checkResultsRowCountInAssignModal(2);
          AuthorizationRoles.checkTotalSelectedInAssignModal(2);

          // Step 10: Reset all → filters cleared, results cleared; counter stays at 2
          AuthorizationRoles.clickResetAllInAssignModal();
          AuthorizationRoles.checkInitialTextInAssignModal();
          AuthorizationRoles.checkTotalSelectedInAssignModal(2);
        },
      );
    });
  });
});
