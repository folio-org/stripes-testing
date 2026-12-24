import { Permissions } from '../../../support/dictionary';
import EHoldingsNewCustomPackage from '../../../support/fragments/eholdings/eHoldingsNewCustomPackage';
import EHoldingsPackageView from '../../../support/fragments/eholdings/eHoldingsPackageView';
import EHoldingsPackages from '../../../support/fragments/eholdings/eHoldingsPackages';
import EHoldingSearch from '../../../support/fragments/eholdings/eHoldingsSearch';
import EHoldingsTitlesSearch from '../../../support/fragments/eholdings/eHoldingsTitlesSearch';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';
import { EHOLDINGS_PACKAGE_CONTENT_TYPES } from '../../../support/constants';

describe('eHoldings', () => {
  describe('Package', () => {
    const testData = {
      packageName: `AT_C1543965_Custom package description test_${getRandomPostfix()}`,
      contentType: EHOLDINGS_PACKAGE_CONTENT_TYPES.E_BOOK,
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

    before('Create user and login', () => {
      cy.getAdminToken();
      EHoldingsPackages.deleteAllPackagesByNameViaAPI('AT_C1543965_*');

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
      'C1543965 Custom "Package" is created with formatted "Custom description" (promin)',
      { tags: ['extendedPath', 'promin', 'C1543965'] },
      () => {
        // Step 1: Click "New" on the Packages screen
        EHoldingsPackages.createNewPackage();
        EHoldingsNewCustomPackage.waitLoading();
        EHoldingsNewCustomPackage.verifyNewCustomPackageFormFields();

        // Step 2: Fill in the required fields
        EHoldingsNewCustomPackage.fillInRequiredProperties(testData.packageName);
        EHoldingsNewCustomPackage.chooseContentType(testData.contentType);
        EHoldingsNewCustomPackage.verifyNameFieldValue(testData.packageName);

        // Step 3: Type text fragments in "Custom description" and format them via the toolbar
        // (each fragment is typed first, then selected and formatted, so the marks don't carry over)
        EHoldingsNewCustomPackage.typeInCustomDescription(
          `${formatting.bold}{enter}${formatting.italic}{enter}${formatting.underline}{enter}${formatting.allFormats}{enter}`,
        );
        EHoldingsNewCustomPackage.formatTextInCustomDescription(formatting.bold, ['bold']);
        EHoldingsNewCustomPackage.formatTextInCustomDescription(formatting.italic, ['italic']);
        EHoldingsNewCustomPackage.formatTextInCustomDescription(formatting.underline, [
          'underline',
        ]);
        EHoldingsNewCustomPackage.formatTextInCustomDescription(formatting.allFormats, [
          'bold',
          'italic',
          'underline',
        ]);
        EHoldingsNewCustomPackage.verifyCustomDescriptionFormatting({
          bold: formatting.bold,
          italic: formatting.italic,
          underline: formatting.underline,
          allFormats: formatting.allFormats,
        });

        // Step 4: Add a numbered list and a bulleted list with 2 items each, indent one bulleted item
        // after formatting in Step 3 the cursor is on "All text formatting": move it to the empty last line
        EHoldingsNewCustomPackage.placeCursorAtEndOfCustomDescription();
        EHoldingsNewCustomPackage.clickCustomDescriptionToolbarButton('orderedList');
        // Enter on an empty list item leaves the list
        EHoldingsNewCustomPackage.typeInCustomDescription(
          `${formatting.numberedItems[0]}{enter}${formatting.numberedItems[1]}{enter}{enter}`,
        );
        EHoldingsNewCustomPackage.clickCustomDescriptionToolbarButton('bulletList');
        EHoldingsNewCustomPackage.typeInCustomDescription(
          `${formatting.bulletedItems[0]}{enter}${formatting.bulletedItems[1]}`,
        );
        // cy.type does not send Tab; a real key press reaches the editor's keymap (sink list item)
        cy.realPress('Tab');
        // leave the nested list, then the list itself
        EHoldingsNewCustomPackage.typeInCustomDescription('{enter}{enter}{enter}');
        EHoldingsNewCustomPackage.verifyCustomDescriptionFormatting({
          numberedItems: formatting.numberedItems,
          bulletedItems: formatting.bulletedItems,
          indentedItem: formatting.indentedItem,
        });

        // Step 5: Add the Lorem ipsum text, apply "Heading 1" and each alignment in turn
        EHoldingsNewCustomPackage.typeInCustomDescription(testData.loremText);
        EHoldingsNewCustomPackage.selectTextInCustomDescription(formatting.heading);
        // the text style applies to the whole paragraph that holds the selection
        EHoldingsNewCustomPackage.chooseCustomDescriptionTextStyle('Heading 1');
        ['alignLeft', 'alignCenter', 'alignRight'].forEach((alignmentButton) => {
          EHoldingsNewCustomPackage.selectTextInCustomDescription(formatting.heading);
          EHoldingsNewCustomPackage.clickCustomDescriptionToolbarButton(alignmentButton);
        });
        EHoldingsNewCustomPackage.verifyCustomDescriptionFormatting({
          heading: formatting.heading,
          headingLevel: formatting.headingLevel,
          alignment: formatting.alignment,
        });

        // Step 6: Select "Aenean massa", click the Link icon and enter the URL
        EHoldingsNewCustomPackage.selectTextInCustomDescription(testData.link.text);
        EHoldingsNewCustomPackage.insertLinkInCustomDescription(testData.link.url);
        EHoldingsNewCustomPackage.verifyCustomDescriptionFormatting({ link: testData.link });

        // Step 7: Click "Save & close"
        EHoldingsNewCustomPackage.saveAndClose();
        EHoldingsNewCustomPackage.checkPackageCreatedCallout();
        EHoldingsPackageView.waitLoading();
        EHoldingsPackageView.verifyPackageName(testData.packageName);
        EHoldingsPackageView.verifyCustomDescriptionFormatting(formatting);

        // Step 8: The inserted link opens in a new browser tab
        // Cypress can't follow a new tab: verify the link targets a new tab instead of clicking it
        EHoldingsPackageView.verifyCustomDescriptionLinkOpensInNewTab(
          testData.link.url,
          testData.link.text,
        );
      },
    );
  });
});
