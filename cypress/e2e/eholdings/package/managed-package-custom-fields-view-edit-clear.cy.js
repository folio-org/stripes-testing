import CapabilitySets from '../../../support/dictionary/capabilitySets';
import EHoldingsNewCustomPackage from '../../../support/fragments/eholdings/eHoldingsNewCustomPackage';
import EHoldingsPackage from '../../../support/fragments/eholdings/eHoldingsPackage';
import EHoldingsPackages from '../../../support/fragments/eholdings/eHoldingsPackages';
import EHoldingsPackagesSearch from '../../../support/fragments/eholdings/eHoldingsPackagesSearch';
import EHoldingsPackageView from '../../../support/fragments/eholdings/eHoldingsPackageView';
import EHoldingsProviders from '../../../support/fragments/eholdings/eHoldingsProviders';
import EHoldingSearch from '../../../support/fragments/eholdings/eHoldingsSearch';
import EHoldingsTitlesSearch from '../../../support/fragments/eholdings/eHoldingsTitlesSearch';
import AccessStatusTypes from '../../../support/fragments/settings/eholdings/accessStatusTypes';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('eHoldings', () => {
  describe('Package', () => {
    const testData = {
      packageName: 'Gale Academic OneFile Select',
      displayName: 'Custom Gale Display Name',
      updatedDisplayName: 'Updated Gale Display Name',
      alternateName1: 'Gale Alt Name 1',
      alternateName2: 'Gale Alt Name 2',
      updatedAlternateName1: 'Gale Updated Alt Name 1',
      description: 'Custom managed package description for testing',
      updatedDescription: 'Updated custom description for testing',
      tokenSuffix: 'Test',
      trialAccessType: '1-Trial',
      paidAccessType: '2-Paid',
      ezProxyName: 'ezproxy',
      noneProxyName: 'none',
    };
    const createdAccessStatusTypeIds = [];
    let user;
    let packageId;
    let providerId;
    let packageUrl;
    let packageInformation;
    let originalProviderToken;
    let isProviderTokenChanged = false;

    const getOrCreateAccessStatusType = (accessStatusTypeName) => {
      return AccessStatusTypes.getAccessStatusTypesForDefaultKbViaApi().then(
        (accessStatusTypes) => {
          const existingType = accessStatusTypes.find(
            (type) => type.attributes.name === accessStatusTypeName,
          );
          if (existingType) return cy.wrap(existingType.id);

          return AccessStatusTypes.createAccessStatusTypeForDefaultKbViaApi(
            accessStatusTypeName,
            `AT_C1554465_${getRandomPostfix()}`,
          ).then((id) => {
            createdAccessStatusTypeIds.push(id);
            return id;
          });
        },
      );
    };

    before('Create user, set up managed package, login', () => {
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

      EHoldingsPackages.getPackageByExactNameViaApi(testData.packageName).then((managedPackage) => {
        packageId = managedPackage.id;
        [providerId] = packageId.split('-');

        EHoldingsPackages.setManagedPackageCustomFieldsViaApi(packageId, {
          visibility: [
            { category: 'PF', hidden: true },
            { category: 'FTF', hidden: false },
            { category: 'MARC', hidden: false },
          ],
          allowKbToAddTitles: false,
          proxy: { id: testData.ezProxyId },
          accessTypeId: testData.trialAccessTypeId,
          customDisplayName: testData.displayName,
          customAltNames: [
            { altName: testData.alternateName1 },
            { altName: testData.alternateName2 },
          ],
          customDescription: testData.description,
        });
        EHoldingsPackages.waitForPackageSelectionViaApi(packageId, true);

        EHoldingsPackages.getPackageDataViaApi(packageId).then(({ body: { data } }) => {
          packageUrl = data.attributes.url;
        });
        // Provider token is shared by all packages of the provider: remember it to restore after the test
        EHoldingsProviders.getProviderTokenViaApi(providerId).then((providerToken) => {
          originalProviderToken = providerToken;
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

    after('Delete user, restore package and provider token, delete data', () => {
      cy.getAdminToken();
      Users.deleteViaApi(user?.userId);
      if (isProviderTokenChanged && originalProviderToken?.prompt) {
        EHoldingsProviders.setProviderTokenValueViaApi(
          providerId,
          originalProviderToken.value || '',
        );
      }
      createdAccessStatusTypeIds.forEach((id) => {
        AccessStatusTypes.deleteAccessStatusTypeFromDefaultKbViaApi(id);
      });
    });

    it(
      'C1554465 View, edit and clear custom fields of managed package (promin)',
      { tags: ['extendedPath', 'promin', 'C1554465'] },
      () => {
        const packageNameWithDisplayName = `${testData.packageName} (${testData.displayName})`;
        const packageNameWithUpdatedDisplayName = `${testData.packageName} (${testData.updatedDisplayName})`;
        const originalTokenValue = () => originalProviderToken.value || '';
        const tokenPrompt = () => originalProviderToken.prompt;

        // Step 1: search for the managed package, open it and check "Package information"
        EHoldingsPackagesSearch.byName(testData.packageName);
        EHoldingsPackages.verifyPackageWithPackageDisplayNameExistsInResults(
          testData.packageName,
          testData.displayName,
        );
        EHoldingsPackages.openPackageWithExpectedName(packageNameWithDisplayName);
        EHoldingsPackageView.waitLoading();
        EHoldingsPackageView.getPackageInformation().then((information) => {
          packageInformation = information;
        });

        // Step 2: "Package settings" - custom fields set in the precondition are displayed.
        // The link is not clicked: it opens in a new tab, which Cypress can't switch to,
        // so its target, rel and external link icon are verified instead
        EHoldingsPackageView.verifyExclusionOptions({ pf: true, ftf: false, marc: false });
        EHoldingsPackageView.verifyAutomaticallySelectNewTitles(false);
        EHoldingsPackageView.verifyProxy(testData.ezProxyName);
        EHoldingsPackageView.verifyAccessStatusType(testData.trialAccessType);
        EHoldingsPackageView.verifyPackageDisplayName(testData.displayName);
        EHoldingsPackageView.verifyCustomAlternateNamesOnSeparateLines([
          testData.alternateName1,
          testData.alternateName2,
        ]);
        EHoldingsPackageView.verifyCustomDescription(testData.description);
        cy.then(() => EHoldingsPackageView.verifyPackageUrlExternalLink(packageUrl));

        // Step 3: Package URL link (view mode) - attributes only, see Step 2
        cy.then(() => EHoldingsPackageView.verifyPackageUrlExternalLink(packageUrl));

        // Step 4: Actions -> Edit
        EHoldingsPackageView.edit();

        // Step 5: edit form shows the current values; Package URL stays a link in edit mode
        EHoldingsPackageView.verifyExclusionOptions({ pf: true, ftf: false, marc: false });
        EHoldingsPackage.verifyEditFormSelectValues({
          proxyName: testData.ezProxyName,
          accessStatusType: testData.trialAccessType,
          isAutoSelectEnabled: false,
        });
        EHoldingsPackage.verifyEditFormTextValues({
          displayName: testData.displayName,
          alternateNames: [testData.alternateName1, testData.alternateName2],
          description: testData.description,
        });
        cy.then(() => EHoldingsPackageView.verifyPackageUrlExternalLink(packageUrl));

        // Step 6: Package URL link (edit mode) - attributes only, see Step 2
        cy.then(() => EHoldingsPackageView.verifyPackageUrlExternalLink(packageUrl));

        // Step 7: info icon of "Package display name".
        // The icon is a click-toggled popover (not a hover tooltip) in the app
        EHoldingsNewCustomPackage.verifyPackageDisplayNameInfoPopover();
        EHoldingsNewCustomPackage.closePackageDisplayNameInfoPopover();

        // Step 8: edit all custom fields and save
        EHoldingsPackageView.chooseExclusionOptions({ pf: false, ftf: false, marc: false });
        EHoldingsPackage.setAutomaticallySelectNewTitles(true);
        EHoldingsPackage.selectProxy(testData.noneProxyName);
        EHoldingsPackage.selectAccessStatusType(testData.paidAccessType);
        EHoldingsPackage.fillPackageDisplayName(testData.updatedDisplayName);
        EHoldingsPackage.fillAlternateName(0, testData.updatedAlternateName1);
        EHoldingsPackage.fillCustomDescription(testData.updatedDescription);
        isProviderTokenChanged = true;
        EHoldingsPackage.appendToProviderToken(testData.tokenSuffix);
        EHoldingsPackage.saveAndClose();
        EHoldingsPackage.verifyPackageSaveCallout();
        EHoldingsPackageView.waitLoading();

        EHoldingsPackageView.verifyHideExcludeAllTitlesNothingChecked();
        EHoldingsPackageView.verifyAutomaticallySelectNewTitles(true);
        EHoldingsPackageView.verifyProxyNoValue();
        EHoldingsPackageView.verifyAccessStatusType(testData.paidAccessType);
        EHoldingsPackageView.verifyPackageDisplayName(testData.updatedDisplayName);
        EHoldingsPackageView.verifyCustomAlternateNamesOnSeparateLines([
          testData.alternateName2,
          testData.updatedAlternateName1,
        ]);
        EHoldingsPackageView.verifyCustomDescription(testData.updatedDescription);
        cy.then(() => {
          EHoldingsPackageView.verifyProviderToken(
            tokenPrompt(),
            `${originalTokenValue()}${testData.tokenSuffix}`,
          );
          // Package URL is updated on BE side: the value added to the provider token is appended to it
          EHoldingsPackageView.verifyPackageUrlExternalLink(`${packageUrl}${testData.tokenSuffix}`);
          EHoldingsPackageView.verifyPackageInformation(packageInformation);
        });

        // Step 9: close the package detail pane
        EHoldingsPackageView.close();

        // Step 10: search by the updated package display name
        EHoldingsPackagesSearch.byName(testData.updatedDisplayName);

        // Step 11: the package is found by its display name and opened
        EHoldingsPackages.verifyPackageWithPackageDisplayNameExistsInResults(
          testData.packageName,
          testData.updatedDisplayName,
        );
        EHoldingsPackages.openPackageWithExpectedName(packageNameWithUpdatedDisplayName);
        EHoldingsPackageView.waitLoading();
        EHoldingsPackageView.verifyPackageDisplayName(testData.updatedDisplayName);

        // Step 12: clear all custom fields
        EHoldingsPackageView.edit();
        cy.wait(5000);
        EHoldingsPackageView.chooseExclusionOptions({ pf: false, ftf: false, marc: false });
        EHoldingsPackage.setAutomaticallySelectNewTitles(false);
        EHoldingsPackage.selectProxy(testData.noneProxyName);
        EHoldingsPackage.clearAccessStatusType();
        EHoldingsPackage.fillPackageDisplayName('');
        EHoldingsPackage.deleteAllAlternateNames();
        EHoldingsPackage.clearCustomDescription();
        EHoldingsPackage.clearProviderToken();

        // Step 13: save, all custom fields are empty. Package information and read-only fields are unchanged
        EHoldingsPackage.saveAndClose();
        EHoldingsPackage.verifyPackageSaveCallout();
        EHoldingsPackageView.waitLoading();

        EHoldingsPackageView.verifyHideExcludeAllTitlesNothingChecked();
        EHoldingsPackageView.verifyAutomaticallySelectNewTitles(false);
        EHoldingsPackageView.verifyProxyNoValue();
        EHoldingsPackageView.verifyPackageSettingsFieldNoValue('Access status type');
        EHoldingsPackageView.verifyPackageSettingsFieldNoValue('Package display name');
        EHoldingsPackageView.verifyPackageSettingsFieldNoValue('Custom alternate names');
        EHoldingsPackageView.verifyPackageSettingsFieldNoValue('Custom description', {
          allowEmptyValue: true,
        });
        EHoldingsPackageView.verifyNoProviderToken();
      },
    );
  });
});
