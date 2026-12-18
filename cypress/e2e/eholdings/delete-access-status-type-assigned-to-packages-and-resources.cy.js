import { Permissions } from '../../support/dictionary';
import { APPLICATION_NAMES } from '../../support/constants';
import TopMenu from '../../support/fragments/topMenu';
import TopMenuNavigation from '../../support/fragments/topMenuNavigation';
import Users from '../../support/fragments/users/users';
import SettingsPane from '../../support/fragments/settings/settingsPane';
import AccessStatusTypes from '../../support/fragments/settings/eholdings/accessStatusTypes';
import EHoldingSearch from '../../support/fragments/eholdings/eHoldingsSearch';
import EHoldingsPackage from '../../support/fragments/eholdings/eHoldingsPackage';
import EHoldingsPackages from '../../support/fragments/eholdings/eHoldingsPackages';
import EHoldingsPackagesSearch from '../../support/fragments/eholdings/eHoldingsPackagesSearch';
import EHoldingsPackageView from '../../support/fragments/eholdings/eHoldingsPackageView';
import EHoldingsResourceView from '../../support/fragments/eholdings/eHoldingsResourceView';
import EHoldingsResourceEdit from '../../support/fragments/eholdings/eHoldingsResourceEdit';
import getRandomPostfix from '../../support/utils/stringTools';

describe('eHoldings', () => {
  const randomPostfix = getRandomPostfix();
  const actions = [AccessStatusTypes.ICON_ACTIONS.EDIT, AccessStatusTypes.ICON_ACTIONS.TRASH];

  // Existing managed packages and resources from the test case preconditions
  const packages = {
    a: { id: '58-3668', name: 'Wiley Online Library Originated From Wiley' },
    b: { id: '58-473', name: 'Wiley Online Library' },
    c: { id: '176-3320324', name: 'e-Duke Books 2019 Collection' },
    d: { id: '7048-2874619', name: 'Edward Elgar E-Book Archive (DFG Nationallizenz)' },
    e: { id: '295-2546703', name: 'InfoSci-Business Books 2014' },
  };
  const resources = {
    title1: { id: '58-473-356', name: 'Abacus' },
    title2: {
      id: '176-3320324-22765781',
      name: 'Abjection Incorporated: Mediating the Politics of Pleasure and Violence',
    },
    title3: {
      id: '295-2546703-2324674',
      name: 'Approaches and Processes for Managing the Economics of Information Systems',
    },
  };
  const elevenPackages = [
    { id: '71-2028255', name: 'IEEE Communications Library' },
    { id: '71-2032503', name: 'IEEE Conference Library Plus' },
    { id: '58-3468', name: 'Wiley Online Library (GETSM)' },
    { id: '58-3490', name: 'Wiley Online Library Core collection (SURF)' },
    { id: '22-6301', name: 'Research Library: Science & Technology' },
    { id: '22-6305', name: 'Research Library: Business' },
    { id: '413-2861915', name: 'Music Online: Classical Music Library - Japan' },
    { id: '413-1410814', name: 'Music Online: Jazz Music Library - Australia' },
    { id: '413-2605025', name: 'Music Online: Jazz Music Library - Outside North America' },
    { id: '82-2615077', name: 'ACM Digital Library (HEAL-Link)' },
    { id: '22-1811', name: 'ProQuest - Academic Research Library (CALIS)' },
  ];

  const packageType = {
    name: `AT_C1632037_AST_Package_${randomPostfix}`,
    description: 'Assigned to 1 package',
    numberOfRecords: '1',
  };
  const resourceType = {
    name: `AT_C1632037_AST_Resource_${randomPostfix}`,
    description: 'Assigned to 1 resource',
    numberOfRecords: '1',
  };
  const samePackageType = {
    name: `AT_C1632037_AST_SamePackage_${randomPostfix}`,
    description: 'Assigned to 1 package and 1 resource from the same package',
    numberOfRecords: '2',
  };
  const otherPackageType = {
    name: `AT_C1632037_AST_OtherPackage_${randomPostfix}`,
    description: 'Assigned to 1 package and 1 resource from another package',
    numberOfRecords: '2',
  };
  const elevenPackagesType = {
    name: `AT_C1632037_AST_Eleven_${randomPostfix}`,
    description: 'Assigned to 11 packages',
    numberOfRecords: '11',
  };
  const allTypes = [
    packageType,
    resourceType,
    samePackageType,
    otherPackageType,
    elevenPackagesType,
  ];

  const createdAccessStatusTypeIds = [];
  let user;

  before('Create test data', () => {
    cy.getAdminToken();
    allTypes.forEach(({ name, description }) => {
      AccessStatusTypes.createAccessStatusTypeForDefaultKbViaApi(name, description).then((id) => {
        createdAccessStatusTypeIds.push(id);
      });
    });
    cy.then(() => {
      const [packageTypeId, resourceTypeId, sameTypeId, otherTypeId, elevenTypeId] =
        createdAccessStatusTypeIds;

      // Package A has the "package" type
      EHoldingsPackages.setPackageAccessStatusTypeViaApi(packages.a.id, packageTypeId);
      // Title 1 in Package B has the "resource" type (Package B itself has none)
      EHoldingsResourceEdit.updateResourceAttributesViaApi(resources.title1.id, {
        accessTypeId: resourceTypeId,
      });
      // Package C and its Title 2 have the "same package" type
      EHoldingsPackages.setPackageAccessStatusTypeViaApi(packages.c.id, sameTypeId);
      EHoldingsResourceEdit.updateResourceAttributesViaApi(resources.title2.id, {
        accessTypeId: sameTypeId,
      });
      // Package D and Title 3 in Package E have the "other package" type (Package E has none)
      EHoldingsPackages.setPackageAccessStatusTypeViaApi(packages.d.id, otherTypeId);
      EHoldingsResourceEdit.updateResourceAttributesViaApi(resources.title3.id, {
        accessTypeId: otherTypeId,
      });
      // Packages F-1 ... F-11 have the "eleven packages" type
      elevenPackages.forEach(({ id }) => {
        EHoldingsPackages.setPackageAccessStatusTypeViaApi(id, elevenTypeId);
      });
    });
    cy.then(() => {
      cy.createTempUser([
        Permissions.uiSettingsEHoldingsAccessStatusTypesAll.gui,
        Permissions.uieHoldingsRecordsEdit.gui,
      ]).then((userProperties) => {
        user = userProperties;
        cy.login(user.username, user.password, {
          path: TopMenu.settingsPath,
          waiter: SettingsPane.waitLoading,
        });
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    Users.deleteViaApi(user.userId);
    createdAccessStatusTypeIds.forEach((id) => {
      AccessStatusTypes.deleteAccessStatusTypeFromDefaultKbViaApi(id);
    });
  });

  it(
    'C1632037 Delete access status type assigned to packages and resources (promin)',
    { tags: ['criticalPath', 'promin', 'C1632037'] },
    () => {
      // Step 1: Navigate to Settings > eHoldings > Access status types
      SettingsPane.selectSettingsTab(APPLICATION_NAMES.EHOLDINGS);
      AccessStatusTypes.openTab();
      AccessStatusTypes.checkTableHeaders();
      allTypes.forEach((type) => {
        AccessStatusTypes.verifyAccessStatusTypeShown({ ...type, actions });
      });

      // Step 2: Click the "Delete" (trash) icon in the "Package" access status type row
      AccessStatusTypes.clickActionButtonForAccessStatusType(
        AccessStatusTypes.ICON_ACTIONS.TRASH,
        packageType.name,
        packageType.description,
      );
      AccessStatusTypes.verifyDeleteModalWithRecordsCount(
        packageType.name,
        packageType.numberOfRecords,
      );

      // Step 3: Click "Cancel" button
      AccessStatusTypes.confirmDeleteAccessStatusType(false);
      AccessStatusTypes.verifyAccessStatusTypeShown({ ...packageType, actions });

      // Step 4: Click the "Delete" icon in the "Package" row, click "Delete" in the modal
      AccessStatusTypes.clickActionButtonForAccessStatusType(
        AccessStatusTypes.ICON_ACTIONS.TRASH,
        packageType.name,
        packageType.description,
      );
      AccessStatusTypes.verifyDeleteModalWithRecordsCount(
        packageType.name,
        packageType.numberOfRecords,
      );
      AccessStatusTypes.confirmDeleteAccessStatusType();
      AccessStatusTypes.verifyDeleteCallout(packageType.name);
      AccessStatusTypes.verifyAccessStatusTypeAbsent(packageType);
      allTypes.slice(1).forEach((type) => {
        AccessStatusTypes.verifyAccessStatusTypeShown({ ...type, actions });
      });

      // Step 5: Click the "Delete" icon in the "Resource" row
      AccessStatusTypes.clickActionButtonForAccessStatusType(
        AccessStatusTypes.ICON_ACTIONS.TRASH,
        resourceType.name,
        resourceType.description,
      );
      AccessStatusTypes.verifyDeleteModalWithRecordsCount(
        resourceType.name,
        resourceType.numberOfRecords,
      );

      // Step 6: Click "Delete" button in the modal
      AccessStatusTypes.confirmDeleteAccessStatusType();
      AccessStatusTypes.verifyDeleteCallout(resourceType.name);
      AccessStatusTypes.verifyAccessStatusTypeAbsent(resourceType);
      allTypes.slice(2).forEach((type) => {
        AccessStatusTypes.verifyAccessStatusTypeShown({ ...type, actions });
      });

      // Step 7: Click the "Delete" icon in the "Package and resource same package" row
      AccessStatusTypes.clickActionButtonForAccessStatusType(
        AccessStatusTypes.ICON_ACTIONS.TRASH,
        samePackageType.name,
        samePackageType.description,
      );
      AccessStatusTypes.verifyDeleteModalWithRecordsCount(
        samePackageType.name,
        samePackageType.numberOfRecords,
      );

      // Step 8: Click "Delete" button in the modal
      AccessStatusTypes.confirmDeleteAccessStatusType();
      AccessStatusTypes.verifyDeleteCallout(samePackageType.name);
      AccessStatusTypes.verifyAccessStatusTypeAbsent(samePackageType);
      allTypes.slice(3).forEach((type) => {
        AccessStatusTypes.verifyAccessStatusTypeShown({ ...type, actions });
      });

      // Step 9: Click the "Delete" icon in the "Package and resource other package" row
      AccessStatusTypes.clickActionButtonForAccessStatusType(
        AccessStatusTypes.ICON_ACTIONS.TRASH,
        otherPackageType.name,
        otherPackageType.description,
      );
      AccessStatusTypes.verifyDeleteModalWithRecordsCount(
        otherPackageType.name,
        otherPackageType.numberOfRecords,
      );

      // Step 10: Click "Delete" button in the modal
      AccessStatusTypes.confirmDeleteAccessStatusType();
      AccessStatusTypes.verifyDeleteCallout(otherPackageType.name);
      AccessStatusTypes.verifyAccessStatusTypeAbsent(otherPackageType);
      AccessStatusTypes.verifyAccessStatusTypeShown({
        ...elevenPackagesType,
        actions,
      });

      // Step 11: Click the "Delete" icon in the "Eleven packages" row
      AccessStatusTypes.clickActionButtonForAccessStatusType(
        AccessStatusTypes.ICON_ACTIONS.TRASH,
        elevenPackagesType.name,
        elevenPackagesType.description,
      );
      AccessStatusTypes.verifyDeleteModalWithRecordsCount(
        elevenPackagesType.name,
        elevenPackagesType.numberOfRecords,
      );

      // Step 12: Click "Delete" button in the modal
      AccessStatusTypes.confirmDeleteAccessStatusType();
      AccessStatusTypes.verifyDeleteCallout(elevenPackagesType.name);
      allTypes.forEach((type) => {
        AccessStatusTypes.verifyAccessStatusTypeAbsent(type);
      });

      // Step 13: Navigate to eHoldings app > "Packages" tab and open the Package A record
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.EHOLDINGS);
      EHoldingSearch.switchToPackages();
      EHoldingsPackagesSearch.byName(packages.a.name);
      EHoldingsPackages.openPackageWithExpectedName(packages.a.name);
      EHoldingsPackageView.waitLoading();
      EHoldingsPackageView.verifyPackageName(packages.a.name);
      EHoldingsPackageView.verifyNoAccessStatusType();
      EHoldingsPackageView.closePackageView(packages.a.name);

      // Step 14: Open the Title 1 resource in Package B
      EHoldingsPackagesSearch.byName(packages.b.name);
      EHoldingsPackages.openPackageWithExpectedName(packages.b.name);
      EHoldingsPackageView.waitLoading();
      EHoldingsPackageView.verifyPackageName(packages.b.name);
      EHoldingsPackage.searchTitles(resources.title1.name);
      EHoldingsPackage.verifyTitleFound(resources.title1.name);
      EHoldingsPackageView.selectTitleRecordByTitle(resources.title1.name);
      EHoldingsResourceView.verifyNoAccessStatusType();
      EHoldingsResourceView.closeHoldingsResourceView();
      EHoldingsPackageView.closePackageView(packages.b.name);

      // Step 15: Open the Package C record, then the Title 2 resource in Package C
      EHoldingsPackagesSearch.byName(packages.c.name);
      EHoldingsPackages.openPackageWithExpectedName(packages.c.name);
      EHoldingsPackageView.waitLoading();
      EHoldingsPackageView.verifyPackageName(packages.c.name);
      EHoldingsPackageView.verifyNoAccessStatusType();
      EHoldingsPackage.searchTitles(resources.title2.name);
      EHoldingsPackage.verifyTitleFound(resources.title2.name);
      EHoldingsPackageView.selectTitleRecordByTitle(resources.title2.name);
      EHoldingsResourceView.verifyNoAccessStatusType();
      EHoldingsResourceView.closeHoldingsResourceView();
      EHoldingsPackageView.closePackageView(packages.c.name);

      // Step 16: Open the Package D record, then the Title 3 resource in Package E
      EHoldingsPackagesSearch.byName(packages.d.name);
      EHoldingsPackages.openPackageWithExpectedName(packages.d.name);
      EHoldingsPackageView.waitLoading();
      EHoldingsPackageView.verifyPackageName(packages.d.name);
      EHoldingsPackageView.verifyNoAccessStatusType();
      EHoldingsPackageView.closePackageView(packages.d.name);
      EHoldingsPackagesSearch.byName(packages.e.name);
      EHoldingsPackages.openPackageWithExpectedName(packages.e.name);
      EHoldingsPackageView.waitLoading();
      EHoldingsPackageView.verifyPackageName(packages.e.name);
      EHoldingsPackage.searchTitles(resources.title3.name);
      EHoldingsPackage.verifyTitleFound(resources.title3.name);
      EHoldingsPackageView.selectTitleRecordByTitle(resources.title3.name);
      EHoldingsResourceView.verifyNoAccessStatusType();
      EHoldingsResourceView.closeHoldingsResourceView();
      EHoldingsPackageView.closePackageView(packages.e.name);

      // Step 17: Open the first Package F-1
      EHoldingsPackagesSearch.byName(elevenPackages[0].name);
      EHoldingsPackages.openPackageWithExpectedName(elevenPackages[0].name);
      EHoldingsPackageView.waitLoading();
      EHoldingsPackageView.verifyPackageName(elevenPackages[0].name);
      EHoldingsPackageView.verifyNoAccessStatusType();
      EHoldingsPackageView.closePackageView(elevenPackages[0].name);

      // Step 18: Expand the "Access status types" accordion in the "Search & filter" pane
      EHoldingsPackagesSearch.openAccessStatusTypesDropdown();
      allTypes.forEach(({ name }) => {
        EHoldingsPackagesSearch.checkAccessStatusTypeOptionAvailable(name, false);
      });
    },
  );
});
