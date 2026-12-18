import { Permissions } from '../../support/dictionary';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import getRandomPostfix from '../../support/utils/stringTools';
import AccessStatusTypes from '../../support/fragments/settings/eholdings/accessStatusTypes';
import { APPLICATION_NAMES } from '../../support/constants';
import SettingsPane from '../../support/fragments/settings/settingsPane';
import TopMenuNavigation from '../../support/fragments/topMenuNavigation';
import EHoldingSearch from '../../support/fragments/eholdings/eHoldingsSearch';
import EHoldingsPackagesSearch from '../../support/fragments/eholdings/eHoldingsPackagesSearch';

describe('eHoldings', () => {
  const randomPostfix = getRandomPostfix();
  const accessStatusType = {
    name: `AT_C590793_AccessStatusType_${randomPostfix}`,
    description: `AT_C590793_Description_${randomPostfix}`,
  };

  let accessStatusTypeId;
  let user;

  before('Creating data', () => {
    cy.getAdminToken();
    AccessStatusTypes.createAccessStatusTypeForDefaultKbViaApi(
      accessStatusType.name,
      accessStatusType.description,
    ).then((id) => {
      accessStatusTypeId = id;
    });
    cy.then(() => {
      cy.createTempUser([Permissions.uiSettingsEHoldingsAccessStatusTypesAll.gui]).then(
        (userProperties) => {
          user = userProperties;
          cy.login(user.username, user.password, {
            path: TopMenu.settingsPath,
            waiter: SettingsPane.waitLoading,
          });
        },
      );
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    Users.deleteViaApi(user.userId);
    AccessStatusTypes.deleteAccessStatusTypeFromDefaultKbViaApi(accessStatusTypeId);
  });

  it(
    'C590793 Delete access status types (promin)',
    { tags: ['extendedPath', 'promin', 'C590793'] },
    () => {
      // Step 1: Go to "Settings" >> "eHoldings" >> "Access status types"
      SettingsPane.selectSettingsTab(APPLICATION_NAMES.EHOLDINGS);
      AccessStatusTypes.openTab();
      AccessStatusTypes.checkTableHeaders();
      AccessStatusTypes.verifyAccessStatusTypeShown({
        name: accessStatusType.name,
        description: accessStatusType.description,
        actions: [AccessStatusTypes.ICON_ACTIONS.EDIT, AccessStatusTypes.ICON_ACTIONS.TRASH],
      });

      // Step 2: Click on the "Delete" icon in "Actions" column
      AccessStatusTypes.clickActionButtonForAccessStatusType(
        AccessStatusTypes.ICON_ACTIONS.TRASH,
        accessStatusType.name,
        accessStatusType.description,
      );
      AccessStatusTypes.verifyDeleteModal(accessStatusType.name);

      // Step 3: Click on the "Delete" button in the modal
      AccessStatusTypes.confirmDeleteAccessStatusType();
      AccessStatusTypes.verifyAccessStatusTypeAbsent({
        name: accessStatusType.name,
        description: accessStatusType.description,
      });

      // Step 4: Go to "eHoldings" app >> "Packages" tab
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.EHOLDINGS);
      EHoldingSearch.switchToPackages();
      EHoldingsPackagesSearch.openAccessStatusTypesDropdown();
      EHoldingsPackagesSearch.checkAccessStatusTypeOptionAvailable(accessStatusType.name, false);
    },
  );
});
