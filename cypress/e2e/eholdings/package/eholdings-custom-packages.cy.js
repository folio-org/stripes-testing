import permissions from '../../../support/dictionary/permissions';
import EHoldingsNewCustomPackage from '../../../support/fragments/eholdings/eHoldingsNewCustomPackage';
import EHoldingsPackageView from '../../../support/fragments/eholdings/eHoldingsPackageView';
import EHoldingsPackages from '../../../support/fragments/eholdings/eHoldingsPackages';
import EHoldingsPackagesSearch from '../../../support/fragments/eholdings/eHoldingsPackagesSearch';
import EHoldingSearch from '../../../support/fragments/eholdings/eHoldingsSearch';
import EHoldingsTitlesSearch from '../../../support/fragments/eholdings/eHoldingsTitlesSearch';
import AccessStatusTypes from '../../../support/fragments/settings/eholdings/accessStatusTypes';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';
import { EHOLDINGS_PACKAGE_CONTENT_TYPES } from '../../../support/constants';
import {
  FILTER_STATUSES,
  PACKAGE_ACCESS,
  PACKAGE_TYPES,
} from '../../../support/fragments/eholdings/eholdingsConstants';

describe('eHoldings', () => {
  describe('Package', () => {
    const randomPostfix = getRandomPostfix();
    const testData = {
      customPackageName: `C692_package_${randomPostfix}`,
      customPackageAlternateName: `C692_package_alternate_${randomPostfix}`,
      packageDisplayName: `C692_package_displayname_${randomPostfix}`,
      packageUrl: `https://www.examplepackage.com/info/${randomPostfix}`,
      customDescription: `C692_package_description_${randomPostfix}`,
      contentType: EHOLDINGS_PACKAGE_CONTENT_TYPES.E_BOOK,
      startDate: '10/10/2023',
      endDate: '12/31/2032',
      accessStatusTypeName: `C692_AccessType_${randomPostfix}`,
      createdAccessStatusType: false,
      accessStatusTypeId: null,
      proxy: 'Inherited',
    };

    before('Creating user, data, logging in', () => {
      cy.getAdminToken();
      AccessStatusTypes.getAccessStatusTypesForDefaultKbViaApi().then((types) => {
        if (types.length) {
          testData.accessStatusTypeName = types[0].attributes.name;
        } else {
          AccessStatusTypes.createAccessStatusTypeForDefaultKbViaApi(
            testData.accessStatusTypeName,
          ).then((id) => {
            testData.accessStatusTypeId = id;
            testData.createdAccessStatusType = true;
          });
        }
      });

      cy.createTempUser([
        permissions.uieHoldingsTitlesPackagesCreateDelete.gui,
        permissions.uieHoldingsRecordsEdit.gui,
        permissions.uieHoldingsPackageTitleSelectUnselect.gui,
      ]).then((userProperties) => {
        testData.userId = userProperties.userId;
        cy.login(userProperties.username, userProperties.password, {
          path: TopMenu.eholdingsPath,
          waiter: EHoldingsTitlesSearch.waitLoading,
        });
      });
    });

    after('Deleting user, data', () => {
      cy.getAdminToken();
      Users.deleteViaApi(testData.userId);
      EHoldingsPackages.deletePackageViaAPI(testData.customPackageName);

      if (testData.createdAccessStatusType) {
        AccessStatusTypes.deleteAccessStatusTypeFromDefaultKbViaApi(testData.accessStatusTypeId);
      }
    });

    it(
      'C692 Create a custom package (promin)',
      { tags: ['criticalPath', 'promin', 'C692'] },
      () => {
        // Step 1: Switch to Packages tab; "New" button displays
        EHoldingSearch.switchToPackages();
        EHoldingsPackages.verifyNewPackageButtonExists();

        // Step 2: Open "New custom package" pane; verify its fields
        EHoldingsPackages.createNewPackage();
        EHoldingsNewCustomPackage.waitLoading();
        EHoldingsNewCustomPackage.verifyNewCustomPackageFormFields();

        // Step 3: Info icon next to "Package access"
        EHoldingsNewCustomPackage.verifyPackageAccessInfoPopover();

        // Step 4: Info icon next to "Package display name"
        EHoldingsNewCustomPackage.verifyPackageDisplayNameInfoPopover();

        // Step 5: Info icon next to "Custom alternate names"
        EHoldingsNewCustomPackage.verifyCustomAlternateNamesInfoPopover();

        // Step 6: Info icon next to "Custom description"
        EHoldingsNewCustomPackage.verifyCustomDescriptionInfoPopover();

        // Step 7: Fill Name field; Save & close becomes enabled
        EHoldingsNewCustomPackage.fillInRequiredProperties(testData.customPackageName);
        EHoldingsNewCustomPackage.verifySaveButtonEnabled();

        // Step 8: Select content type
        EHoldingsNewCustomPackage.chooseContentType(testData.contentType);

        // Step 9: Select access status type
        EHoldingsNewCustomPackage.chooseAccessStatusType(testData.accessStatusTypeName);

        // Step 10: Fill package display name
        EHoldingsNewCustomPackage.fillPackageDisplayName(testData.packageDisplayName);

        // Step 11: Fill package URL
        EHoldingsNewCustomPackage.fillPackageUrl(testData.packageUrl);

        // Steps 12-13: Add and fill custom alternate name
        EHoldingsNewCustomPackage.addAlternateName(testData.customPackageAlternateName);

        // Step 14: Fill custom description
        EHoldingsNewCustomPackage.fillCustomDescription(testData.customDescription);

        // Steps 15-16: Add and fill date range
        EHoldingsNewCustomPackage.addDateRange();
        EHoldingsNewCustomPackage.verifyDateRangeFieldsExist();
        EHoldingsNewCustomPackage.fillDateRange(testData.startDate, testData.endDate);

        // Step 17: Save & close; verify created package detail view
        cy.intercept('eholdings/packages').as('createPackage');
        EHoldingsNewCustomPackage.saveAndClose();
        EHoldingsNewCustomPackage.checkPackageCreatedCallout();
        cy.wait('@createPackage').then(() => {
          EHoldingsPackageView.waitLoading();

          // Step 18: Check fields layout of saved package
          EHoldingsPackageView.verifyPackageDetailViewIsOpened(
            testData.customPackageName,
            0,
            FILTER_STATUSES.SELECTED,
          );
          EHoldingsPackageView.verifyProvider();
          EHoldingsPackages.verifyContentType(testData.contentType);
          EHoldingsPackageView.verifyPackageType(PACKAGE_TYPES.CUSTOM);
          EHoldingsPackageView.verifyTitlesSelected(0);
          EHoldingsPackageView.verifyTotalTitles(0);
          EHoldingsPackageView.verifyPackageAccess(PACKAGE_ACCESS.CONTROLLED);
          EHoldingsPackageView.verifyExclusionOptions();
          EHoldingsPackages.verifyPackageRecordProxy(testData.proxy);

          EHoldingsPackageView.verifyAccessStatusType(testData.accessStatusTypeName);
          EHoldingsPackageView.verifyPackageDisplayName(testData.packageDisplayName);
          EHoldingsPackageView.verifyPackageUrlLink(testData.packageUrl);
          EHoldingsPackageView.verifyCustomAlternateNames(testData.customPackageAlternateName);
          EHoldingsPackageView.verifyCustomDescription(testData.customDescription);
          EHoldingsPackageView.verifyCoverageDatesSet(testData.startDate, testData.endDate);

          // Step 19: Package URL opens in a new browser tab
          EHoldingsPackageView.verifyPackageUrlOpensInNewTab(testData.packageUrl);

          // Step 20: Close package detail view; Packages tab is selected
          EHoldingsPackageView.close();
          EHoldingSearch.switchToPackages();

          // Steps 21-22: Search created package by name and by alternate name
          EHoldingsPackages.verifyPackageExistsViaAPI(testData.customPackageName, true, 60);
          EHoldingsPackagesSearch.byName(testData.customPackageName);
          EHoldingsPackages.verifyPackageInResults(
            `${testData.customPackageName} (${testData.packageDisplayName})`,
          );
          EHoldingsPackagesSearch.byName(testData.customPackageAlternateName);
          EHoldingsPackages.verifyPackageInResults(
            `${testData.customPackageName} (${testData.packageDisplayName})`,
          );
        });
      },
    );
  });
});
