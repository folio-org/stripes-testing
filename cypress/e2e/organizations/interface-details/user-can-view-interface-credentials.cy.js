import CapabilitySets from '../../../support/dictionary/capabilitySets';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import OrganizationsSearchAndFilter from '../../../support/fragments/organizations/organizationsSearchAndFilter';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Organizations', () => {
  describe('Interface details', () => {
    const testData = {
      interface: { name: `AT_C3632_Interface_${getRandomPostfix()}` },
      credentials: { username: 'my_user', password: 'my_password' },
      organization: {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C3632_Organization_${getRandomPostfix()}`,
        interfaces: [],
      },
    };

    before('Create test data', () => {
      cy.getAdminToken();
      Organizations.createInterfaceViaApi(testData.interface).then((interfaceId) => {
        testData.interface.id = interfaceId;
        testData.organization.interfaces.push(interfaceId);
        Organizations.createInterfaceCredentialsViaApi(interfaceId, {
          ...testData.credentials,
          interfaceId,
        });
      });
      cy.then(() => {
        Organizations.createOrganizationViaApi(testData.organization);
      });

      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;

        cy.assignCapabilitiesToExistingUser(
          testData.user.userId,
          [],
          [CapabilitySets.uiOrganizationsView, CapabilitySets.uiOrganizationsCredsView],
        );

        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.organizationsPath,
          waiter: Organizations.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      Organizations.deleteOrganizationViaApi(testData.organization.id);
      Organizations.deleteInterfaceViaApi(testData.interface.id);
      Users.deleteViaApi(testData.user.userId);
    });

    it(
      'C3632 Organizations: Interface usernames and passwords: view (thunderjet)',
      { tags: ['extendedPath', 'thunderjet', 'C3632'] },
      () => {
        // Step 1: Search for the organization that has an interface
        OrganizationsSearchAndFilter.searchByParameters('Name', testData.organization.name);
        Organizations.selectOrganization(testData.organization.name);

        // Step 2: Expand the "Interface" accordion, the assigned interface is displayed
        Organizations.checkInterfaceIsAdd(testData.interface);

        // Step 3: Click "Show credentials", the username and password are visible
        Organizations.clickShowInterfaceCredentials();
        Organizations.verifyPasswordDisplayed(testData.credentials);

        // Step 4: Click "Hide credentials", the username and password are hidden again
        Organizations.clickHideInterfaceCredentials();
        Organizations.verifyInterfaceCredentialsHidden();

        // Step 5: Remove the "Interface usernames and passwords: view" permission from the user
        cy.logout();
        cy.getAdminToken();
        cy.getCapabilitySetIdViaApi(CapabilitySets.uiOrganizationsView).then((viewSetId) => {
          cy.updateCapabilitySetsForUserApi(testData.user.userId, [viewSetId]);
        });
        cy.wait(60_000); // Wait for the changes to take effect
        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.organizationsPath,
          waiter: Organizations.waitLoading,
        });

        // The "Show credentials" button is not displayed
        OrganizationsSearchAndFilter.searchByParameters('Name', testData.organization.name);
        Organizations.selectOrganization(testData.organization.name);
        Organizations.checkInterfaceIsAdd(testData.interface);
        Organizations.verifyShowInterfaceCredentialsButtonAbsent();
      },
    );
  });
});
