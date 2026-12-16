import CapabilitySets from '../../support/dictionary/capabilitySets';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import OrganizationsSearchAndFilter from '../../support/fragments/organizations/organizationsSearchAndFilter';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import getRandomPostfix from '../../support/utils/stringTools';

describe('Organizations', () => {
  const organization = {
    ...NewOrganization.getDefaultOrganization(),
    name: `AT_C1210_Organization_${getRandomPostfix()}`,
  };
  let user;

  before('Create test data', () => {
    cy.getAdminToken();
    Organizations.createOrganizationViaApi(organization);

    cy.createTempUser([]).then((userProperties) => {
      user = userProperties;

      cy.assignCapabilitiesToExistingUser(user.userId, [], [CapabilitySets.uiOrganizationsView]);

      cy.login(user.username, user.password, {
        path: TopMenu.organizationsPath,
        waiter: Organizations.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    Users.deleteViaApi(user.userId);
    Organizations.deleteOrganizationViaApi(organization.id);
  });

  it(
    'C1210 Organizations: View (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C1210'] },
    () => {
      // Step 5.2: Search for the organization, then apply a filter
      OrganizationsSearchAndFilter.searchByParameters('Name', organization.name);
      Organizations.checkSearchResults(organization);
      OrganizationsSearchAndFilter.filterByOrganizationStatus(organization.status);
      Organizations.checkSearchResults(organization);

      // Step 5.3: Open the organization's detail view
      Organizations.selectOrganization(organization.name);
      Organizations.checkOrganizationInfo(organization);
      Organizations.checkAvailableActionsInTheActionsField();
    },
  );
});
