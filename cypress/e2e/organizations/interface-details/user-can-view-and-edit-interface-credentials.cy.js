import CapabilitySets from '../../../support/dictionary/capabilitySets';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import OrganizationsSearchAndFilter from '../../../support/fragments/organizations/organizationsSearchAndFilter';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import InteractorsTools from '../../../support/utils/interactorsTools';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Organizations', () => {
  describe('Interface details', () => {
    const testData = {
      interface: { name: `AT_C3633_Interface_${getRandomPostfix()}` },
      credentials: { username: 'my_user', password: 'my_password' },
      updatedCredentials: { username: 'my_user_edited', password: 'my_password_edited' },
      organization: {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C3633_Organization_${getRandomPostfix()}`,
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
          [CapabilitySets.uiOrganizationsEdit, CapabilitySets.uiOrganizationsCredsManage],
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
      'C3633 Organizations: Interface usernames and passwords: view, edit, create, delete (thunderjet)',
      { tags: ['extendedPath', 'thunderjet', 'C3633'] },
      () => {
        // Steps 1-2: Open the organization and its interface, the username and password are viewable
        OrganizationsSearchAndFilter.searchByParameters('Name', testData.organization.name);
        Organizations.selectOrganization(testData.organization.name);
        Organizations.checkInterfaceIsAdd(testData.interface);
        Organizations.clickShowInterfaceCredentials();
        Organizations.verifyPasswordDisplayed(testData.credentials);

        // Step 3: The username and password are editable
        Organizations.editOrganization();
        Organizations.selectInterface(testData.interface);
        Organizations.clickEdit();
        Organizations.fillInterfaceCredentials(testData.updatedCredentials);
        Organizations.clickSaveButton();
        InteractorsTools.checkCalloutMessage('The interface was saved');
        cy.wait(1000);
        Organizations.clickShowInterfaceCredentials();
        Organizations.verifyPasswordDisplayed(testData.updatedCredentials);
        Organizations.closeInterface();
        Organizations.closeEditOrganizationPane();

        // Step 4: Remove "Interface usernames and passwords: view, edit, create, delete"
        cy.logout();
        cy.getAdminToken();
        cy.getCapabilitySetIdViaApi(CapabilitySets.uiOrganizationsEdit).then((editSetId) => {
          cy.updateCapabilitySetsForUserApi(testData.user.userId, [editSetId]);
        });
        cy.wait(60_000); // Wait for the changes to take effect
        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.organizationsPath,
          waiter: Organizations.waitLoading,
        });

        // The username and password are not visible in the Interface section
        OrganizationsSearchAndFilter.searchByParameters('Name', testData.organization.name);
        Organizations.selectOrganization(testData.organization.name);
        Organizations.checkInterfaceIsAdd(testData.interface);
        Organizations.verifyShowInterfaceCredentialsButtonAbsent();

        // The username and password are not available in the interface edit form either
        Organizations.editOrganization();
        Organizations.selectInterface(testData.interface);
        Organizations.clickEdit();
        Organizations.verifyEditInterfaceCredentialsFieldsAbsent();
        Organizations.closeEditInterface();
        Organizations.closeInterface();

        // The organization record is still editable
        Organizations.editOrganizationName(testData.organization);

        testData.organization.name = `${testData.organization.name}-edited`;

        Organizations.checkOrganizationInfo(testData.organization);
      },
    );
  });
});
