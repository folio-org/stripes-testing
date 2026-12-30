import { Permissions } from '../../../support/dictionary';
import EHoldingsNewCustomPackage from '../../../support/fragments/eholdings/eHoldingsNewCustomPackage';
import EHoldingsPackage from '../../../support/fragments/eholdings/eHoldingsPackage';
import EHoldingsPackageView from '../../../support/fragments/eholdings/eHoldingsPackageView';
import EHoldingsPackages from '../../../support/fragments/eholdings/eHoldingsPackages';
import EHoldingsPackagesSearch from '../../../support/fragments/eholdings/eHoldingsPackagesSearch';
import EHoldingSearch from '../../../support/fragments/eholdings/eHoldingsSearch';
import EHoldingsTitlesSearch from '../../../support/fragments/eholdings/eHoldingsTitlesSearch';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';
import { EHOLDINGS_PACKAGE_CONTENT_TYPES } from '../../../support/constants';

describe('eHoldings', () => {
  describe('Package', () => {
    describe('Edit Custom Package', () => {
      const testData = {
        packageName: `AT_C1543966_Custom package description test_${getRandomPostfix()}`,
        loremText:
          'Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Aenean commodo ligula eget dolor. Aenean massa. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Donec quam felis, ultricies nec, pellentesque eu, pretium quis, sem. Nulla consequat massa quis enim.',
        link: { text: 'Aenean massa', url: 'https://library.link/' },
      };
      const formatting = {
        bold: 'Bold text',
        italic: 'Italic text',
        underline: 'Underlined text',
        allFormats: 'All text formatting',
        numberedItems: ['Numbered item 1', 'Numbered item 2'],
        bulletedItems: ['Bulleted item 1', 'Bulleted item 2'],
        indentedItem: 'Bulleted item 2',
        heading: 'Lorem ipsum dolor sit amet',
        headingLevel: 1,
        alignment: 'right',
        link: testData.link,
      };

      before('Create custom package without description and user', () => {
        cy.getAdminToken();
        EHoldingsPackages.deleteAllPackagesByNameViaAPI('AT_C1543966_*');
        // Precondition: custom package with a blank "Custom description"
        EHoldingsPackages.createPackageViaAPI({
          data: {
            attributes: {
              name: testData.packageName,
              contentType: EHOLDINGS_PACKAGE_CONTENT_TYPES.E_BOOK,
            },
          },
        });

        cy.createTempUser([
          Permissions.uieHoldingsTitlesPackagesCreateDelete.gui,
          Permissions.uieHoldingsRecordsEdit.gui,
          Permissions.uieHoldingsPackageTitleSelectUnselect.gui,
        ]).then((userProperties) => {
          testData.user = userProperties;

          cy.login(testData.user.username, testData.user.password, {
            path: TopMenu.eholdingsPath,
            waiter: EHoldingsTitlesSearch.waitLoading,
          });
          EHoldingSearch.switchToPackages();
          EHoldingsPackages.waitLoading();
        });
      });

      after('Delete custom package and user', () => {
        cy.getAdminToken();
        EHoldingsPackages.deletePackageViaAPI(testData.packageName);
        Users.deleteViaApi(testData.user.userId);
      });

      it(
        'C1543966 "Custom description" of a custom "Package" can be updated with formatted text (promin)',
        { tags: ['extendedPath', 'promin', 'C1543966'] },
        () => {
          // Step 1: Search for and open the custom package
          EHoldingsPackagesSearch.byName(testData.packageName);
          EHoldingsPackages.verifyPackageExistsInResults(testData.packageName);
          EHoldingsPackages.openPackageWithExpectedName(testData.packageName);
          EHoldingsPackageView.waitLoading();
          EHoldingsPackageView.verifyPackageName(testData.packageName);

          // Step 2: Click "Edit" - "Custom description" with the info icon is shown, blank
          EHoldingsPackage.editProxyActions();
          EHoldingsNewCustomPackage.verifyCustomDescriptionInfoPopover();
          EHoldingsPackage.verifyEditFormTextValues({ description: '' });

          // Step 3: Type text fragments in "Custom description" and format them via the toolbar
          EHoldingsNewCustomPackage.addFormattedTextFragmentsToCustomDescription(formatting);

          // Step 4: Add a numbered list and a bulleted list with 2 items each, indent one bulleted item
          EHoldingsNewCustomPackage.addListsToCustomDescription(formatting);

          // Step 5: Add the Lorem ipsum text, apply "Heading 1" and each alignment in turn
          EHoldingsNewCustomPackage.addHeadingWithAlignmentsToCustomDescription(
            testData.loremText,
            formatting,
          );

          // Step 6: Select "Aenean massa", click the Link icon and enter the URL
          EHoldingsNewCustomPackage.addLinkToCustomDescription(testData.link);

          // Step 7: Click "Save & close"
          EHoldingsPackage.saveAndClose();
          EHoldingsPackage.verifyPackageSaveCallout();
          EHoldingsPackageView.waitLoading();
          EHoldingsPackageView.verifyCustomDescriptionFormatting(formatting);
        },
      );
    });
  });
});
