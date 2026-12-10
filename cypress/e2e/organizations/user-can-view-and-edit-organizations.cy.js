import CapabilitySets from '../../support/dictionary/capabilitySets';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import OrganizationsSearchAndFilter from '../../support/fragments/organizations/organizationsSearchAndFilter';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import getRandomPostfix from '../../support/utils/stringTools';

describe('Organizations', () => {
  const organization = {
    ...NewOrganization.getDefaultOrganization(),
    name: `AT_C1209_Organization_${getRandomPostfix()}`,
  };
  let user;

  before('Create test data', () => {
    cy.getAdminToken();
    Organizations.createOrganizationViaApi(organization);

    cy.createTempUser([]).then((userProperties) => {
      user = userProperties;

      cy.assignCapabilitiesToExistingUser(user.userId, [], [CapabilitySets.uiOrganizationsEdit]);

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
    'C1209 Organizations: View, edit (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C1209'] },
    () => {
      // Step 4.2: Search for the organization, then apply a filter
      OrganizationsSearchAndFilter.searchByParameters('Name', organization.name);
      Organizations.checkSearchResults(organization);
      OrganizationsSearchAndFilter.filterByOrganizationStatus(organization.status);
      Organizations.checkSearchResults(organization);

      // Step 4.3: Open the organization's detail view
      Organizations.selectOrganization(organization.name);

      // Step 4.4: Edit the organization and save
      Organizations.editOrganization();
      Organizations.editOrganizationName(organization);

      organization.name = `${organization.name}-edited`;

      Organizations.checkOrganizationInfo(organization);
    },
  );
});
