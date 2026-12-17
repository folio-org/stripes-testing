import CapabilitySets from '../../../support/dictionary/capabilitySets';
import EHoldingsNewCustomPackage from '../../../support/fragments/eholdings/eHoldingsNewCustomPackage';
import EHoldingsPackage from '../../../support/fragments/eholdings/eHoldingsPackage';
import EHoldingsPackages from '../../../support/fragments/eholdings/eHoldingsPackages';
import EHoldingsPackagesSearch from '../../../support/fragments/eholdings/eHoldingsPackagesSearch';
import EHoldingsPackageView from '../../../support/fragments/eholdings/eHoldingsPackageView';
import EHoldingSearch from '../../../support/fragments/eholdings/eHoldingsSearch';
import EHoldingsTitlesSearch from '../../../support/fragments/eholdings/eHoldingsTitlesSearch';
import AccessStatusTypes from '../../../support/fragments/settings/eholdings/accessStatusTypes';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';
import { EHOLDINGS_PACKAGE_CONTENT_TYPES } from '../../../support/constants';
import {
  PACKAGE_ACCESS,
  PACKAGE_TYPES,
} from '../../../support/fragments/eholdings/eholdingsConstants';

describe('eHoldings', () => {
  describe('Package', () => {
    const testData = {
      packageName: `AT_C1554467_Custom Package AI Test_${getRandomPostfix()}`,
      contentType: EHOLDINGS_PACKAGE_CONTENT_TYPES.E_BOOK,
      providerName: 'API DEV CORPORATE CUSTOMER',
      displayName: 'Custom Package Display Name',
      updatedDisplayName: 'Updated Custom Package Display Name',
      packageUrl: 'https://www.custompackage.com/info',
      updatedPackageUrl: 'https://www.updatedcustompackage.com/info',
      alternateName1: 'Custom Alt Name 1',
      alternateName2: 'Custom Alt Name 2',
      updatedAlternateName1: 'Updated Custom Alt Name 1',
      description:
        'Custom package description for testing with link https://www.custompackage.com/info',
      updatedDescription: 'Updated custom package description for testing',
      coverageStart: '2023-01-01',
      coverageEnd: '2023-12-31',
      displayCoverageStart: '1/1/2023',
      displayCoverageEnd: '12/31/2023',
      trialAccessType: '1-Trial',
      paidAccessType: '2-Paid',
      ezProxyName: 'ezproxy',
      noneProxyName: 'none',
    };
    const createdAccessStatusTypeIds = [];
    let user;

    const getOrCreateAccessStatusType = (accessStatusTypeName) => {
      return AccessStatusTypes.getAccessStatusTypesForDefaultKbViaApi().then(
        (accessStatusTypes) => {
          const existingType = accessStatusTypes.find(
            (type) => type.attributes.name === accessStatusTypeName,
          );
          if (existingType) return cy.wrap(existingType.id);

          return AccessStatusTypes.createAccessStatusTypeForDefaultKbViaApi(
            accessStatusTypeName,
            `AT_C1554467_${getRandomPostfix()}`,
          ).then((id) => {
            createdAccessStatusTypeIds.push(id);
            return id;
          });
        },
      );
    };

    const verifyUnchangedPackageInformation = () => {
      EHoldingsPackageView.verifyProvider(testData.providerName);
      EHoldingsPackageView.verifyContentType(testData.contentType);
      EHoldingsPackageView.verifyPackageType(PACKAGE_TYPES.CUSTOM);
      EHoldingsPackageView.verifyTitlesSelected(0);
      EHoldingsPackageView.verifyTotalTitles(0);
    };

    before('Create user, custom package, login', () => {
      cy.getAdminToken();

      getOrCreateAccessStatusType(testData.trialAccessType).then((id) => {
        testData.trialAccessTypeId = id;
      });
      getOrCreateAccessStatusType(testData.paidAccessType).then((id) => {
        testData.paidAccessTypeId = id;
      });

      cy.getEholdingsProxiesViaAPI().then(({ body }) => {
        const proxyNames = body.data.map((proxy) => proxy.attributes.name.toLowerCase());
        const ezProxy =
          body.data.find((proxy) => proxy.attributes.name.toLowerCase() === testData.ezProxyName) ||
          body.data.find((proxy) => proxy.attributes.name.toLowerCase().includes('ezproxy'));
        const noneProxy = body.data.find(
          (proxy) => proxy.attributes.name.toLowerCase() === testData.noneProxyName,
        );
        expect(ezProxy, `EZproxy is not found in: ${proxyNames}`).to.not.equal(undefined);
        expect(noneProxy, `None is not found in: ${proxyNames}`).to.not.equal(undefined);
        testData.ezProxyId = ezProxy.id;
        testData.ezProxyName = ezProxy.attributes.name;
        testData.noneProxyName = noneProxy.attributes.name;
      });

      cy.then(() => {
        EHoldingsPackages.createPackageViaAPI({
          data: {
            type: 'packages',
            attributes: {
              name: testData.packageName,
              contentType: testData.contentType,
              customCoverage: {
                beginCoverage: testData.coverageStart,
                endCoverage: testData.coverageEnd,
              },
            },
          },
        }).then(({ data }) => {
          EHoldingsPackages.updateCustomPackageAttributesViaApi(data.id, {
            isFreeAccess: true,
            visibility: [
              { category: 'PF', hidden: true },
              { category: 'FTF', hidden: false },
              { category: 'MARC', hidden: false },
            ],
            proxy: { id: testData.ezProxyId },
            accessTypeId: testData.trialAccessTypeId,
            customDisplayName: testData.displayName,
            url: testData.packageUrl,
            customAltNames: [
              { altName: testData.alternateName1 },
              { altName: testData.alternateName2 },
            ],
            customDescription: testData.description,
          });
        });
      });

      cy.createTempUser([]).then((userProperties) => {
        user = userProperties;
        cy.assignCapabilitiesToExistingUser(
          user.userId,
          [],
          [CapabilitySets.uiEholdingsRecordsEdit],
        );
        cy.login(user.username, user.password, {
          path: TopMenu.eholdingsPath,
          waiter: EHoldingsTitlesSearch.waitLoading,
        });
        EHoldingSearch.switchToPackages();
      });
    });

    after('Delete user, custom package and access status types', () => {
      cy.getAdminToken();
      Users.deleteViaApi(user?.userId);
      EHoldingsPackages.deletePackageViaAPI(testData.packageName);
      createdAccessStatusTypeIds.forEach((id) => {
        AccessStatusTypes.deleteAccessStatusTypeFromDefaultKbViaApi(id);
      });
    });

    it(
      'C1554467 View, edit and clear custom fields of custom package (promin)',
      { tags: ['extendedPath', 'promin', 'C1554467'] },
      () => {
        const packageNameWithDisplayName = `${testData.packageName} (${testData.displayName})`;

        // Step 1: search for the custom package, open it, check "Package information" and "Package settings"
        EHoldingsPackagesSearch.byName(testData.packageName);
        EHoldingsPackages.verifyPackageWithPackageDisplayNameExistsInResults(
          testData.packageName,
          testData.displayName,
        );
        EHoldingsPackages.openPackageWithExpectedName(packageNameWithDisplayName);
        EHoldingsPackageView.waitLoading();
        EHoldingsPackageView.verifyPackageInformationAndSettingsExpanded();
        verifyUnchangedPackageInformation();
        EHoldingsPackageView.verifyPackageAccess(PACKAGE_ACCESS.PUBLIC);
        EHoldingsPackageView.verifyExclusionOptions({ pf: true, ftf: false, marc: false });
        EHoldingsPackageView.verifyProxy(testData.ezProxyName);
        EHoldingsPackageView.verifyAccessStatusType(testData.trialAccessType);
        EHoldingsPackageView.verifyPackageDisplayName(testData.displayName);
        EHoldingsPackageView.verifyPackageUrlExternalLink(testData.packageUrl);
        EHoldingsPackageView.verifyCustomAlternateNamesOnSeparateLines([
          testData.alternateName1,
          testData.alternateName2,
        ]);
        EHoldingsPackageView.verifyCustomDescription(testData.description);
        EHoldingsPackageView.verifyCoverageDatesSet(
          testData.displayCoverageStart,
          testData.displayCoverageEnd,
        );

        // Steps 2-3: Package URL link. It is not clicked: it opens in a new tab, which Cypress can't switch to
        // (and can't close), so its target, rel and external link icon are verified instead
        EHoldingsPackageView.verifyPackageUrlExternalLink(testData.packageUrl);

        // Step 4: Actions -> Edit. The edit form shows the values from the precondition
        EHoldingsPackageView.edit();
        EHoldingsPackage.verifyCustomPackageInformationEditForm({
          name: testData.packageName,
          contentType: testData.contentType,
          packageAccess: PACKAGE_ACCESS.PUBLIC,
        });
        EHoldingsPackageView.verifyExclusionOptions({ pf: true, ftf: false, marc: false });
        EHoldingsPackage.verifyEditFormSelectValues({
          proxyName: testData.ezProxyName,
          accessStatusType: testData.trialAccessType,
        });
        EHoldingsPackage.verifyEditFormTextValues({
          displayName: testData.displayName,
          url: testData.packageUrl,
          alternateNames: [testData.alternateName1, testData.alternateName2],
          description: testData.description,
        });

        // Step 5: info icon of "Package access".
        // The icon is a click-toggled popover (not a hover tooltip) in the app
        EHoldingsNewCustomPackage.verifyPackageAccessInfoPopover();
        EHoldingsNewCustomPackage.closePackageAccessInfoPopover();

        // Step 6: info icon of "Package display name" (same behavior as in Step 5)
        EHoldingsNewCustomPackage.verifyPackageDisplayNameInfoPopover();
        EHoldingsNewCustomPackage.closePackageDisplayNameInfoPopover();

        // Step 7: edit all custom fields and save
        EHoldingsPackageView.chooseExclusionOptions({ pf: false, ftf: true, marc: false });
        EHoldingsPackage.selectPackageAccess(PACKAGE_ACCESS.CONTROLLED);
        EHoldingsPackage.selectProxy(testData.noneProxyName);
        EHoldingsPackage.selectAccessStatusType(testData.paidAccessType);
        EHoldingsPackage.fillPackageDisplayName(testData.updatedDisplayName);
        EHoldingsPackage.fillPackageUrl(testData.updatedPackageUrl);
        EHoldingsPackage.fillAlternateName(0, testData.updatedAlternateName1);
        EHoldingsPackage.fillCustomDescription(testData.updatedDescription);
        EHoldingsPackage.saveAndClose();
        EHoldingsPackage.verifyPackageSaveCallout();
        EHoldingsPackageView.waitLoading();

        EHoldingsPackageView.verifyPackageAccess(PACKAGE_ACCESS.CONTROLLED);
        EHoldingsPackageView.verifyExclusionOptions({ pf: false, ftf: true, marc: false });
        EHoldingsPackageView.verifyProxyNoValue();
        EHoldingsPackageView.verifyAccessStatusType(testData.paidAccessType);
        EHoldingsPackageView.verifyPackageDisplayName(testData.updatedDisplayName);
        EHoldingsPackageView.verifyPackageUrlExternalLink(testData.updatedPackageUrl);
        // the order of alternate names is decided by the backend
        EHoldingsPackageView.verifyCustomAlternateNamesOnSeparateLines(
          [testData.updatedAlternateName1, testData.alternateName2],
          { ignoreOrder: true },
        );
        EHoldingsPackageView.verifyCustomDescription(testData.updatedDescription);
        verifyUnchangedPackageInformation();

        // Step 8: Actions -> Edit
        EHoldingsPackageView.edit();
        cy.wait(5000);

        // Step 9: clear all custom fields and save. "Package access" stays unchanged
        EHoldingsPackageView.chooseExclusionOptions({ pf: false, ftf: false, marc: false });
        EHoldingsPackage.verifyPackageAccess(PACKAGE_ACCESS.CONTROLLED);
        EHoldingsPackage.selectProxy(testData.noneProxyName);
        EHoldingsPackage.clearAccessStatusType();
        EHoldingsPackage.fillPackageDisplayName('');
        EHoldingsPackage.clearPackageUrl();
        EHoldingsPackage.deleteAllAlternateNames();
        EHoldingsPackage.clearCustomDescription();
        EHoldingsPackage.saveAndClose();
        EHoldingsPackage.verifyPackageSaveCallout();
        EHoldingsPackageView.waitLoading();

        EHoldingsPackageView.verifyPackageAccess(PACKAGE_ACCESS.CONTROLLED);
        EHoldingsPackageView.verifyHideExcludeAllTitlesNothingChecked();
        EHoldingsPackageView.verifyProxyNoValue();
        EHoldingsPackageView.verifyPackageSettingsFieldNoValue('Access status type');
        EHoldingsPackageView.verifyPackageSettingsFieldNoValue('Package display name');
        EHoldingsPackageView.verifyPackageSettingsFieldNoValue('Package URL');
        EHoldingsPackageView.verifyPackageSettingsFieldNoValue('Custom alternate names');
        EHoldingsPackageView.verifyPackageSettingsFieldNoValue('Custom description', {
          allowEmptyValue: true,
        });
        verifyUnchangedPackageInformation();
      },
    );
  });
});
