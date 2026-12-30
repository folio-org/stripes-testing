import CapabilitySets from '../../../support/dictionary/capabilitySets';
import {
  EHoldingsPackages,
  EHoldingsProviders,
  EHoldingsProvidersSearch,
  EHoldingsSearch,
} from '../../../support/fragments/eholdings';
import {
  PACKAGES_SEARCH_FIELDS,
  PACKAGES_SEARCH_MODES,
} from '../../../support/fragments/eholdings/eholdingsConstants';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';

describe('eHoldings', () => {
  describe('Provider', () => {
    describe('Packages accordion', () => {
      // Preconditions: provider "EBSCO" with the packages below exists in the KB.
      // The "Academic Search Index" package gets custom alternative name and description via API in "before"
      // (needed for C1621395-C1621397) and they are restored in "after"
      const testData = {
        providerName: 'EBSCO',
        premier: 'Academic Search Premier',
        complete: 'Academic Search Complete',
        ultimate: 'Academic Search Ultimate',
        indexPackageName: 'Academic Search Index',
        customAltName: 'Quillbarrow',
        customDescription: 'Zephyrlune collection of rare maps',
      };
      let user;
      let packageId;
      let providerId;
      let initialPackageAttributes;

      before('Create test data', () => {
        cy.getAdminToken();

        EHoldingsPackages.getPackageViaApi(testData.indexPackageName).then(({ body }) => {
          const targetPackage = body.data.find(
            (pkg) =>
              pkg.attributes.name === testData.indexPackageName &&
              pkg.attributes.providerName === testData.providerName,
          );
          expect(
            targetPackage,
            `Package "${testData.indexPackageName}" of provider ${testData.providerName} is found`,
          ).to.not.equal(undefined);
          packageId = targetPackage.id;
          providerId = targetPackage.attributes.providerId;
          initialPackageAttributes = {
            isSelected: targetPackage.attributes.isSelected,
            customAltNames: targetPackage.attributes.customAltNames || [],
            customDescription: targetPackage.attributes.customDescription,
          };

          EHoldingsPackages.setManagedPackageCustomFieldsViaApi(packageId, {
            customAltNames: [{ altName: testData.customAltName }],
            customDescription: testData.customDescription,
          });
          EHoldingsPackages.waitForPackageSelectionViaApi(packageId, true);
          // the search index is updated later than the package: wait until it is found by the alt name
          EHoldingsProviders.waitForProviderPackageSearchableViaApi(
            providerId,
            testData.customAltName,
            packageId,
          );
        });

        cy.createTempUser([]).then((userProperties) => {
          user = userProperties;
          cy.assignCapabilitiesToExistingUser(user.userId, [], [CapabilitySets.uiEholdingsAppView]);
          cy.login(user.username, user.password, {
            path: TopMenu.eholdingsPath,
            waiter: EHoldingsSearch.waitLoading,
          });
        });
      });

      // every test starts with a freshly opened provider, so that the search state of the accordion is default
      beforeEach('Open provider with default search controls', () => {
        cy.visit(TopMenu.eholdingsPath);
        EHoldingsSearch.waitLoading();
        EHoldingsProvidersSearch.byProvider(testData.providerName);
        EHoldingsProviders.viewProviderByName(testData.providerName);
        EHoldingsProviders.verifyProviderHeaderTitle(testData.providerName);
        EHoldingsProviders.verifyPackagesAccordionExpanded('true');
        EHoldingsProviders.verifyPackagesSearchControls({
          searchField: PACKAGES_SEARCH_FIELDS.PACKAGE_NAME,
          searchMode: PACKAGES_SEARCH_MODES.ADVANCED_SEARCH,
        });
      });

      after('Delete test data', () => {
        cy.getAdminToken();
        Users.deleteViaApi(user?.userId);
        if (packageId) {
          if (initialPackageAttributes.isSelected) {
            EHoldingsPackages.updatePackageAttributesViaApi(packageId, {
              customAltNames: initialPackageAttributes.customAltNames,
              customDescription: initialPackageAttributes.customDescription,
            });
          } else {
            // the KB drops all custom fields of a package removed from holdings
            EHoldingsPackages.removeManagedPackageFromHoldingsViaApi(packageId);
          }
        }
      });

      it(
        'C1621390 "Advanced search" mode applies AND, OR and NOT operators to "Packages" accordion search (promin)',
        { tags: ['criticalPath', 'promin', 'C1621390'] },
        () => {
          // Step 1: Enter "Academic AND Premier" in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName('Academic AND Premier');
          EHoldingsProviders.verifyPackageShownInList(testData.premier);
          EHoldingsProviders.verifyPackageShownInList(testData.complete, false);
          EHoldingsProviders.verifyPackageShownInList(testData.ultimate, false);

          // Step 2: Enter "Academic NOT Premier" in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName('Academic NOT Premier');
          EHoldingsProviders.verifyPackageShownInList(testData.complete);
          EHoldingsProviders.verifyPackageShownInList(testData.ultimate);
          EHoldingsProviders.verifyPackageShownInList(testData.premier, false);

          // Step 3: Enter "(Premier OR Ultimate) AND Academic" in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName('(Premier OR Ultimate) AND Academic');
          EHoldingsProviders.verifyPackageShownInList(testData.premier);
          EHoldingsProviders.verifyPackageShownInList(testData.ultimate);
          EHoldingsProviders.verifyPackageShownInList(testData.complete, false);
        },
      );

      it(
        'C1621391 "Exact phrase" mode returns packages that contain the terms together and in order (promin)',
        { tags: ['criticalPath', 'promin', 'C1621391'] },
        () => {
          // Step 1: Select "Exact phrase" in the search mode select
          EHoldingsProviders.selectPackagesSearchMode(PACKAGES_SEARCH_MODES.EXACT_PHRASE);
          EHoldingsProviders.verifyPackagesSearchControls({
            searchField: PACKAGES_SEARCH_FIELDS.PACKAGE_NAME,
            searchMode: PACKAGES_SEARCH_MODES.EXACT_PHRASE,
          });
          EHoldingsProviders.getProviderPackagesTotalViaApi(providerId).then((total) => {
            EHoldingsProviders.verifyPackagesRecordsFound(total);
          });

          // Step 2: Enter "Academic Search" in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName('Academic Search');
          EHoldingsProviders.verifyPackageShownInList(testData.premier);
          EHoldingsProviders.verifyPackageShownInList(testData.complete);
          EHoldingsProviders.verifyPackageShownInList(testData.ultimate);

          // Step 3: Enter "Search Premier" in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName('Search Premier');
          EHoldingsProviders.verifyPackageShownInList(testData.premier);
          EHoldingsProviders.verifyPackageShownInList(testData.complete, false);
          EHoldingsProviders.verifyPackageShownInList(testData.ultimate, false);

          // Step 4: Enter "Premier Search" in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName('Premier Search');
          EHoldingsProviders.verifyPackageShownInList(testData.premier, false);
        },
      );

      it(
        'C1621392 "Exact match" mode returns only packages whose name equals the query (promin)',
        { tags: ['criticalPath', 'promin', 'C1621392'] },
        () => {
          // Step 1: Select "Exact match" in the search mode select
          EHoldingsProviders.selectPackagesSearchMode(PACKAGES_SEARCH_MODES.EXACT_MATCH);
          EHoldingsProviders.verifyPackagesSearchControls({
            searchField: PACKAGES_SEARCH_FIELDS.PACKAGE_NAME,
            searchMode: PACKAGES_SEARCH_MODES.EXACT_MATCH,
          });
          EHoldingsProviders.getProviderPackagesTotalViaApi(providerId).then((total) => {
            EHoldingsProviders.verifyPackagesRecordsFound(total);
          });

          // Step 2: Enter "Academic Search Premier" in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName(testData.premier);
          EHoldingsProviders.verifyPackageShownInList(testData.premier);
          EHoldingsProviders.verifyPackageShownInList(testData.complete, false);
          EHoldingsProviders.verifyPackageShownInList(testData.ultimate, false);

          // Step 3: Enter "Academic Search" in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName('Academic Search');
          EHoldingsProviders.verifyPackageShownInList(testData.premier, false);
          EHoldingsProviders.verifyPackageShownInList(testData.complete, false);
          EHoldingsProviders.verifyPackageShownInList(testData.ultimate, false);
        },
      );

      it(
        'C1621393 "Begins with" mode returns packages whose name starts with the query (promin)',
        { tags: ['criticalPath', 'promin', 'C1621393'] },
        () => {
          // Step 1: Select "Begins with" in the search mode select
          EHoldingsProviders.selectPackagesSearchMode(PACKAGES_SEARCH_MODES.BEGINS_WITH);
          EHoldingsProviders.verifyPackagesSearchControls({
            searchField: PACKAGES_SEARCH_FIELDS.PACKAGE_NAME,
            searchMode: PACKAGES_SEARCH_MODES.BEGINS_WITH,
          });
          EHoldingsProviders.getProviderPackagesTotalViaApi(providerId).then((total) => {
            EHoldingsProviders.verifyPackagesRecordsFound(total);
          });

          // Step 2: Enter "academ" in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName('academ');
          EHoldingsProviders.verifyPackageShownInList(testData.premier);
          EHoldingsProviders.verifyPackageShownInList(testData.complete);
          EHoldingsProviders.verifyPackageShownInList(testData.ultimate);

          // Step 3: Enter "Premier" in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName('Premier');
          EHoldingsProviders.verifyPackageShownInList(testData.premier, false);
          EHoldingsProviders.verifyPackageShownInList(testData.complete, false);
          EHoldingsProviders.verifyPackageShownInList(testData.ultimate, false);
        },
      );

      it(
        'C1621394 "Contains all" mode requires every term and "Contains any" mode requires at least one term (promin)',
        { tags: ['criticalPath', 'promin', 'C1621394'] },
        () => {
          // Precondition: no package of the provider has both "Premier" and "Ultimate" in its name

          // Step 1: Select "Contains all" in the search mode select
          EHoldingsProviders.selectPackagesSearchMode(PACKAGES_SEARCH_MODES.CONTAINS_ALL);
          EHoldingsProviders.verifyPackagesSearchControls({
            searchField: PACKAGES_SEARCH_FIELDS.PACKAGE_NAME,
            searchMode: PACKAGES_SEARCH_MODES.CONTAINS_ALL,
          });
          EHoldingsProviders.getProviderPackagesTotalViaApi(providerId).then((total) => {
            EHoldingsProviders.verifyPackagesRecordsFound(total);
          });

          // Step 2: Enter "Search Academic" in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName('Search Academic');
          EHoldingsProviders.verifyPackageShownInList(testData.premier);
          EHoldingsProviders.verifyPackageShownInList(testData.complete);
          EHoldingsProviders.verifyPackageShownInList(testData.ultimate);

          // Step 3: Enter "Premier Ultimate" in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName('Premier Ultimate');
          EHoldingsProviders.verifyPackageShownInList(testData.premier, false);
          EHoldingsProviders.verifyPackageShownInList(testData.complete, false);
          EHoldingsProviders.verifyPackageShownInList(testData.ultimate, false);

          // Step 4: Select "Contains any" mode, enter "Premier Ultimate" and press "Enter" key
          EHoldingsProviders.selectPackagesSearchMode(PACKAGES_SEARCH_MODES.CONTAINS_ANY);
          EHoldingsProviders.searchPackageByName('Premier Ultimate');
          EHoldingsProviders.verifyPackageShownInList(testData.premier);
          EHoldingsProviders.verifyPackageShownInList(testData.complete, false);
          EHoldingsProviders.verifyPackageShownInList(testData.ultimate);
        },
      );

      it(
        'C1621395 "Package name" field matches alternative names and vendor name, not descriptions (promin)',
        { tags: ['criticalPath', 'promin', 'C1621395'] },
        () => {
          // Step 1: Enter "Quillbarrow" (custom alternative name) in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName(testData.customAltName);
          EHoldingsProviders.verifyPackageShownInList(testData.indexPackageName);

          // Step 2: Enter "Zephyrlune" (word from custom description) in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName('Zephyrlune');
          EHoldingsProviders.verifyPackagesListEmpty();

          // Step 3: Enter "EBSCO" (vendor name) in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName(testData.providerName);
          EHoldingsProviders.getProviderPackagesTotalViaApi(providerId).then((total) => {
            EHoldingsProviders.verifyPackagesRecordsFound(total);
          });
        },
      );

      it(
        'C1621396 "Keyword" field matches alternative names, descriptions and vendor name (promin)',
        { tags: ['criticalPath', 'promin', 'C1621396'] },
        () => {
          // Step 1: Select "Keyword" field, enter "Quillbarrow" and press "Enter" key
          EHoldingsProviders.selectPackagesSearchField(PACKAGES_SEARCH_FIELDS.KEYWORD);
          EHoldingsProviders.verifyPackagesSearchControls({
            searchField: PACKAGES_SEARCH_FIELDS.KEYWORD,
            searchMode: PACKAGES_SEARCH_MODES.ADVANCED_SEARCH,
          });
          EHoldingsProviders.searchPackageByName(testData.customAltName);
          EHoldingsProviders.verifyPackageShownInList(testData.indexPackageName);

          // Step 2: Enter "Zephyrlune" in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName('Zephyrlune');
          EHoldingsProviders.verifyPackageShownInList(testData.indexPackageName);

          // Step 3: Enter "EBSCO" in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName(testData.providerName);
          EHoldingsProviders.getProviderPackagesTotalViaApi(providerId).then((total) => {
            EHoldingsProviders.verifyPackagesRecordsFound(total);
          });
        },
      );

      it(
        'C1621397 All search modes return matching packages for the "Keyword" search field in the Packages accordion (promin)',
        { tags: ['criticalPath', 'promin', 'C1621397'] },
        () => {
          // Step 1: Select "Keyword" field
          EHoldingsProviders.selectPackagesSearchField(PACKAGES_SEARCH_FIELDS.KEYWORD);
          EHoldingsProviders.verifyPackagesSearchControls({
            searchField: PACKAGES_SEARCH_FIELDS.KEYWORD,
            searchMode: PACKAGES_SEARCH_MODES.ADVANCED_SEARCH,
          });

          // Step 2: Enter "Zephyrlune AND maps" in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName('Zephyrlune AND maps');
          EHoldingsProviders.verifyPackageShownInList(testData.indexPackageName);

          // Step 3: Select "Exact phrase" mode, enter "rare maps" and press "Enter" key
          EHoldingsProviders.selectPackagesSearchMode(PACKAGES_SEARCH_MODES.EXACT_PHRASE);
          EHoldingsProviders.searchPackageByName('rare maps');
          EHoldingsProviders.verifyPackageShownInList(testData.indexPackageName);

          // Step 4: Enter "maps rare" in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName('maps rare');
          EHoldingsProviders.verifyPackageShownInList(testData.indexPackageName, false);

          // Step 5: Select "Begins with" mode, enter "Zephyrlune" and press "Enter" key
          EHoldingsProviders.selectPackagesSearchMode(PACKAGES_SEARCH_MODES.BEGINS_WITH);
          EHoldingsProviders.searchPackageByName('Zephyrlune');
          EHoldingsProviders.verifyPackageShownInList(testData.indexPackageName);

          // Step 6: Select "Contains all" mode, enter "maps Zephyrlune" and press "Enter" key
          EHoldingsProviders.selectPackagesSearchMode(PACKAGES_SEARCH_MODES.CONTAINS_ALL);
          EHoldingsProviders.searchPackageByName('maps Zephyrlune');
          EHoldingsProviders.verifyPackageShownInList(testData.indexPackageName);

          // Step 7: Select "Contains any" mode, enter "Zephyrlune zzzzzz" and press "Enter" key
          EHoldingsProviders.selectPackagesSearchMode(PACKAGES_SEARCH_MODES.CONTAINS_ANY);
          EHoldingsProviders.searchPackageByName('Zephyrlune zzzzzz');
          EHoldingsProviders.verifyPackageShownInList(testData.indexPackageName);

          // Step 8: Select "Exact match" mode, enter the whole description and press "Enter" key
          EHoldingsProviders.selectPackagesSearchMode(PACKAGES_SEARCH_MODES.EXACT_MATCH);
          EHoldingsProviders.searchPackageByName(testData.customDescription);
          EHoldingsProviders.verifyPackageShownInList(testData.indexPackageName);

          // Step 9: Enter "Zephyrlune collection" in the search-within box and press "Enter" key
          EHoldingsProviders.searchPackageByName('Zephyrlune collection');
          EHoldingsProviders.verifyPackageShownInList(testData.indexPackageName, false);
        },
      );

      it(
        'C1621398 Search mode and search field changes do not run the search, "Enter" runs it and reset icon clears it (promin)',
        { tags: ['criticalPath', 'promin', 'C1621398'] },
        () => {
          const searchQuery = 'Academic AND Search';

          // Step 1: Review the search-within box
          EHoldingsProviders.verifyPackagesSearchQuery('');
          EHoldingsProviders.verifyPackagesSearchBoxResetIcon(false);

          // Step 2: Enter "Academic AND Search" in the search-within box (do not press "Enter" key)
          EHoldingsProviders.fillPackagesSearchBox(searchQuery);
          EHoldingsProviders.verifyPackagesSearchQuery(searchQuery);
          EHoldingsProviders.verifyPackagesSearchBoxResetIcon(true);
          // the package list is unchanged (no search is run yet)
          EHoldingsProviders.getProviderPackagesTotalViaApi(providerId).then((total) => {
            EHoldingsProviders.verifyPackagesRecordsFound(total);
          });

          // Step 3: Press "Enter" key in the search-within box
          EHoldingsProviders.pressEnterInPackagesSearchBox();
          EHoldingsProviders.verifyPackageShownInList(testData.premier);
          EHoldingsProviders.verifyPackageShownInList(testData.complete);
          EHoldingsProviders.verifyPackageShownInList(testData.ultimate);
          EHoldingsProviders.savePackagesRecordsFound();
          EHoldingsProviders.verifyPackagesSearchBoxFocused();

          // Step 4: Select "Exact match" in the search mode select
          EHoldingsProviders.selectPackagesSearchMode(PACKAGES_SEARCH_MODES.EXACT_MATCH);
          EHoldingsProviders.verifyPackagesSearchControls({
            searchField: PACKAGES_SEARCH_FIELDS.PACKAGE_NAME,
            searchMode: PACKAGES_SEARCH_MODES.EXACT_MATCH,
          });
          EHoldingsProviders.verifyPackagesSearchQuery(searchQuery);
          EHoldingsProviders.verifyPackagesSearchBoxResetIcon(true);
          EHoldingsProviders.verifyPackageShownInList(testData.premier);
          EHoldingsProviders.verifyPackagesRecordsFoundUnchanged();

          // Step 5: Select "Keyword" in the fielded search options select
          EHoldingsProviders.selectPackagesSearchField(PACKAGES_SEARCH_FIELDS.KEYWORD);
          EHoldingsProviders.verifyPackagesSearchControls({
            searchField: PACKAGES_SEARCH_FIELDS.KEYWORD,
            searchMode: PACKAGES_SEARCH_MODES.EXACT_MATCH,
          });
          EHoldingsProviders.verifyPackageShownInList(testData.premier);
          EHoldingsProviders.verifyPackagesRecordsFoundUnchanged();

          // Step 6: Click into the search-within box and press "Enter" key
          EHoldingsProviders.pressEnterInPackagesSearchBox();
          EHoldingsProviders.verifyPackageShownInList(testData.premier, false);
          EHoldingsProviders.verifyPackageShownInList(testData.complete, false);
          EHoldingsProviders.verifyPackageShownInList(testData.ultimate, false);
          EHoldingsProviders.verifyPackagesSearchBoxFocused();

          // Step 7: Select "Begins with" in the search mode select
          EHoldingsProviders.selectPackagesSearchMode(PACKAGES_SEARCH_MODES.BEGINS_WITH);
          EHoldingsProviders.verifyPackagesSearchControls({
            searchField: PACKAGES_SEARCH_FIELDS.KEYWORD,
            searchMode: PACKAGES_SEARCH_MODES.BEGINS_WITH,
          });
          EHoldingsProviders.verifyPackageShownInList(testData.premier, false);

          // Step 8: Replace the search-within box text with "Academic Search" and press "Enter" key
          EHoldingsProviders.searchPackageByName('Academic Search');
          EHoldingsProviders.verifyPackageShownInList(testData.premier);
          EHoldingsProviders.verifyPackageShownInList(testData.complete);
          EHoldingsProviders.verifyPackageShownInList(testData.ultimate);
          EHoldingsProviders.verifyPackagesSearchBoxFocused();

          // Step 9: Click the reset ("x") icon
          EHoldingsProviders.clickPackagesSearchBoxResetIcon();
          EHoldingsProviders.verifyPackagesSearchQuery('');
          EHoldingsProviders.verifyPackagesSearchBoxResetIcon(false);
          EHoldingsProviders.getProviderPackagesTotalViaApi(providerId).then((total) => {
            EHoldingsProviders.verifyPackagesRecordsFound(total);
          });
          EHoldingsProviders.verifyPackagesSearchBoxFocused();
          EHoldingsProviders.verifyPackagesSearchControls({
            searchField: PACKAGES_SEARCH_FIELDS.KEYWORD,
            searchMode: PACKAGES_SEARCH_MODES.BEGINS_WITH,
          });

          // Step 10: Type a term matching no package names ("Abratest") and press "Enter" key
          EHoldingsProviders.searchPackageByName('Abratest');
          EHoldingsProviders.verifyPackagesListEmpty();
          EHoldingsProviders.verifyPackagesNoResultsMessage();
          EHoldingsProviders.verifyPackagesSearchBoxResetIcon(true);

          // Step 11: Click the reset ("x") icon
          EHoldingsProviders.clickPackagesSearchBoxResetIcon();
          EHoldingsProviders.verifyPackagesSearchQuery('');
          EHoldingsProviders.verifyPackagesSearchBoxResetIcon(false);
          EHoldingsProviders.getProviderPackagesTotalViaApi(providerId).then((total) => {
            EHoldingsProviders.verifyPackagesRecordsFound(total);
          });
          EHoldingsProviders.verifyPackagesSearchBoxFocused();
          EHoldingsProviders.verifyPackagesSearchControls({
            searchField: PACKAGES_SEARCH_FIELDS.KEYWORD,
            searchMode: PACKAGES_SEARCH_MODES.BEGINS_WITH,
          });
        },
      );
    });
  });
});
