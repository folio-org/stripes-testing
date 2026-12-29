import CapabilitySets from '../../../support/dictionary/capabilitySets';
import EHoldingsPackage from '../../../support/fragments/eholdings/eHoldingsPackage';
import EHoldingsPackages from '../../../support/fragments/eholdings/eHoldingsPackages';
import EHoldingsPackagesSearch from '../../../support/fragments/eholdings/eHoldingsPackagesSearch';
import EHoldingsPackageView from '../../../support/fragments/eholdings/eHoldingsPackageView';
import EHoldingSearch from '../../../support/fragments/eholdings/eHoldingsSearch';
import EHoldingsTitlesSearch from '../../../support/fragments/eholdings/eHoldingsTitlesSearch';
import { FILTER_STATUSES } from '../../../support/fragments/eholdings/eholdingsConstants';
import AccessStatusTypes from '../../../support/fragments/settings/eholdings/accessStatusTypes';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('eHoldings', () => {
  describe('Package', () => {
    const testData = {
      packageName: 'Wiley Online Library',
      displayName: 'C1554459 Custom Wiley Display Name',
      alternateName: 'C1554459 Wiley Alt Name',
      description: 'Custom managed package description for testing',
      accessStatusTypeName: '1-Trial',
      startDate: '1/1/2024',
      endDate: '12/31/2024',
      proxyName: 'ezproxy-t',
    };
    const packageNameWithDisplayName = `${testData.packageName} (${testData.displayName})`;
    let user;
    let packageId;
    let createdAccessStatusTypeId;

    before('Create user, set up managed package, login', () => {
      cy.getAdminToken();

      // Access status type "1-Trial" is used by default in the KB; create it only if it is missing
      AccessStatusTypes.getAccessStatusTypesForDefaultKbViaApi().then((accessStatusTypes) => {
        const existingType = accessStatusTypes.find(
          (type) => type.attributes.name === testData.accessStatusTypeName,
        );
        if (existingType) {
          testData.accessTypeId = existingType.id;
        } else {
          AccessStatusTypes.createAccessStatusTypeForDefaultKbViaApi(
            testData.accessStatusTypeName,
            `AT_C1554459_${getRandomPostfix()}`,
          ).then((id) => {
            createdAccessStatusTypeId = id;
            testData.accessTypeId = id;
          });
        }
      });

      cy.getEholdingsProxiesViaAPI().then(({ body }) => {
        const ezProxy = body.data.find(
          (proxy) => proxy.attributes.name.toLowerCase() === testData.proxyName.toLowerCase(),
        );
        testData.proxyId = ezProxy.id;
        testData.proxyName = ezProxy.attributes.name;
      });

      EHoldingsPackages.getPackageByExactNameViaApi(testData.packageName).then((managedPackage) => {
        packageId = managedPackage.id;
        EHoldingsPackages.setManagedPackageCustomFieldsViaApi(packageId, {
          customDisplayName: testData.displayName,
          customAltNames: [{ altName: testData.alternateName }],
          customDescription: testData.description,
          accessTypeId: testData.accessTypeId,
          customCoverage: { beginCoverage: '2024-01-01', endCoverage: '2024-12-31' },
          proxy: { id: testData.proxyId },
          allowKbToAddTitles: false,
          visibility: [
            { category: 'PF', hidden: true },
            { category: 'FTF', hidden: false },
            { category: 'MARC', hidden: false },
          ],
        });
        EHoldingsPackages.waitForPackageSelectionViaApi(packageId, true);
      });

      cy.createTempUser([]).then((userProperties) => {
        user = userProperties;
        cy.assignCapabilitiesToExistingUser(
          user.userId,
          [],
          [
            CapabilitySets.uiEholdingsPackageTitleSelectUnselectExecute,
            CapabilitySets.uiEholdingsRecordsEdit,
          ],
        );
        cy.login(user.username, user.password, {
          path: TopMenu.eholdingsPath,
          waiter: EHoldingsTitlesSearch.waitLoading,
        });
        EHoldingSearch.switchToPackages();
      });
    });

    after('Delete user, restore package, delete data', () => {
      cy.getAdminToken();
      Users.deleteViaApi(user?.userId);
      EHoldingsPackages.removeManagedPackageFromHoldingsViaApi(packageId);
      if (createdAccessStatusTypeId) {
        AccessStatusTypes.deleteAccessStatusTypeFromDefaultKbViaApi(createdAccessStatusTypeId);
      }
    });

    it(
      'C1554459 Custom fields of managed package are reset after removing it from holdings and adding back (promin)',
      { tags: ['extendedPath', 'promin', 'C1554459'] },
      () => {
        // Step 1: search for the managed package and open it
        EHoldingsPackagesSearch.byName(testData.packageName);
        EHoldingsPackages.verifyPackageWithPackageDisplayNameExistsInResults(
          testData.packageName,
          testData.displayName,
        );
        EHoldingsPackages.openPackageWithExpectedName(packageNameWithDisplayName);
        EHoldingsPackageView.waitLoading();
        EHoldingsPackages.verifyPackageHoldingStatus(FILTER_STATUSES.SELECTED);
        EHoldingsPackageView.verifyExclusionOptions({ pf: true });
        EHoldingsPackageView.verifyAutomaticallySelectNewTitles(false);
        EHoldingsPackageView.verifyProxy(testData.proxyName);
        EHoldingsPackageView.verifyAccessStatusType(testData.accessStatusTypeName);
        EHoldingsPackageView.verifyPackageDisplayName(testData.displayName);
        EHoldingsPackageView.verifyCustomAlternateNames(testData.alternateName);
        EHoldingsPackageView.verifyCustomDescription(testData.description);
        EHoldingsPackageView.verifyCoverageDatesSet(testData.startDate, testData.endDate);

        // Step 2: remove the package from holdings
        EHoldingsPackage.removeFromHoldings();
        EHoldingsPackages.verifyPackageHoldingStatus(FILTER_STATUSES.NOT_SELECTED);
        EHoldingsPackageView.verifyHideExcludeAllTitlesFieldExists(false);
        [
          'Automatically select new titles',
          'Proxy',
          'Access status type',
          'Package display name',
          'Custom alternate names',
          'Custom description',
          'Custom coverage dates',
        ].forEach((label) => EHoldingsPackageView.verifyPackageSettingsFieldAbsent(label));

        // wait until the KB applies the change before searching
        cy.getAdminToken(false);
        EHoldingsPackages.waitForPackageSelectionViaApi(packageId, false);

        // Step 3: search by the former package display name
        EHoldingsPackageView.close();
        EHoldingsPackagesSearch.byName(testData.displayName);
        EHoldingsPackages.checkNoResultsFound(testData.displayName);

        // Step 4: search by the former custom alternate name
        EHoldingsPackagesSearch.byName(testData.alternateName);
        EHoldingsPackages.checkNoResultsFound(testData.alternateName);

        // Step 5: search by the original package name
        EHoldingsPackagesSearch.byName(testData.packageName);
        EHoldingsPackages.verifyPackageExistsInResults(testData.packageName);
        EHoldingsPackages.openPackageWithExpectedName(testData.packageName);
        EHoldingsPackageView.waitLoading();
        EHoldingsPackages.verifyPackageHoldingStatus(FILTER_STATUSES.NOT_SELECTED);

        // Step 6: add the package back to holdings
        EHoldingsPackage.addToHoldings();
        EHoldingsPackage.verifySelectedPackage();
        EHoldingsPackages.verifyPackageHoldingStatus(FILTER_STATUSES.SELECTED);
        cy.getAdminToken(false);
        EHoldingsPackages.waitForPackageSelectionViaApi(packageId, true);

        // Step 7: all custom fields are reset to defaults
        cy.reload();
        EHoldingsPackageView.waitLoading();
        EHoldingsPackages.verifyPackageHoldingStatus(FILTER_STATUSES.SELECTED);
        EHoldingsPackageView.verifyExclusionOptions();
        EHoldingsPackageView.verifyAutomaticallySelectNewTitles(true);
        EHoldingsPackageView.verifyProxy('Inherited');
        EHoldingsPackageView.verifyPackageSettingsFieldNoValue('Access status type');
        EHoldingsPackageView.verifyPackageSettingsFieldNoValue('Package display name');
        EHoldingsPackageView.verifyPackageSettingsFieldNoValue('Custom alternate names');
        EHoldingsPackageView.verifyPackageSettingsFieldNoValue('Custom description');
        EHoldingsPackageView.verifyNoCoveragesDatesSet();
      },
    );
  });
});
