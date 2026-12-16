import { Permissions } from '../../../support/dictionary';
import { EHoldingsResourceEdit, EHoldingsResourceView } from '../../../support/fragments/eholdings';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';

describe('eHoldings', () => {
  describe('Title+Package', () => {
    const testData = {
      resourceId: '413-4147601-30244350',
    };

    before('Create user and login', () => {
      cy.getAdminToken();
      // the resource is shared (external KB): make sure it has the custom embargo the test removes
      EHoldingsResourceEdit.addCustomEmbargoViaAPI(testData.resourceId, {
        embargoValue: 1,
        embargoUnit: 'Months',
      });
      cy.createTempUser([
        Permissions.moduleeHoldingsEnabled.gui,
        Permissions.uieHoldingsRecordsEdit.gui,
      ]).then((userProperties) => {
        testData.user = userProperties;

        cy.login(testData.user.username, testData.user.password, {
          path: TopMenu.eholdingsPath + `/resources/${testData.resourceId}`,
          waiter: EHoldingsResourceView.waitLoading,
        });
      });
    });

    after('Delete user and restore custom embargo', () => {
      cy.getAdminToken();
      EHoldingsResourceEdit.addCustomEmbargoViaAPI(testData.resourceId, {
        embargoValue: 1,
        embargoUnit: 'Months',
      });
      Users.deleteViaApi(testData.user.userId);
    });

    it(
      'C421982 Remove "Custom Embargo" period for "Resource" that doesn\'t have specified "Managed embargo period" (promin)',
      { tags: ['extendedPath', 'promin', 'C421982'] },
      () => {
        EHoldingsResourceView.waitLoading();
        EHoldingsResourceView.verifyCustomEmbargoExists();

        EHoldingsResourceView.goToEdit();
        EHoldingsResourceEdit.waitLoading();

        EHoldingsResourceEdit.removeCustomEmbargo();
        EHoldingsResourceEdit.verifyCustomEmbargoRemovalMessage();

        EHoldingsResourceEdit.verifySaveButtonEnabled();
        EHoldingsResourceEdit.saveAndClose();

        EHoldingsResourceView.waitLoading();
        EHoldingsResourceView.verifyCustomEmbargoAbsent();
      },
    );
  });
});
