import CapabilitySets from '../../../support/dictionary/capabilitySets';
import EHoldingsNewCustomPackage from '../../../support/fragments/eholdings/eHoldingsNewCustomPackage';
import EHoldingsPackage from '../../../support/fragments/eholdings/eHoldingsPackage';
import EHoldingsPackages from '../../../support/fragments/eholdings/eHoldingsPackages';
import EHoldingsPackagesSearch from '../../../support/fragments/eholdings/eHoldingsPackagesSearch';
import EHoldingsPackageView from '../../../support/fragments/eholdings/eHoldingsPackageView';
import EHoldingSearch from '../../../support/fragments/eholdings/eHoldingsSearch';
import EHoldingsTitlesSearch from '../../../support/fragments/eholdings/eHoldingsTitlesSearch';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';

describe('eHoldings', () => {
  describe('Package', () => {
    const testData = {
      packageName: 'Gale Academic OneFile Select',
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
    let user;
    let packageId;

    before('Create user, set up managed package, login', () => {
      cy.getAdminToken();

      // Precondition: the managed package is selected and has a blank "Custom description"
      EHoldingsPackages.getPackageByExactNameViaApi(testData.packageName).then((managedPackage) => {
        packageId = managedPackage.id;
        EHoldingsPackages.setManagedPackageCustomFieldsViaApi(packageId, {
          customDescription: '<p></p>',
        });
        EHoldingsPackages.waitForPackageSelectionViaApi(packageId, true);
      });

      cy.createTempUser([]).then((userProperties) => {
        user = userProperties;
        cy.assignCapabilitiesToExistingUser(
          user.userId,
          [],
          [
            CapabilitySets.uiEholdingsTitlesPackagesCreateDeleteManage,
            CapabilitySets.uiEholdingsRecordsEdit,
            CapabilitySets.uiEholdingsPackageTitleSelectUnselectExecute,
          ],
        );
        cy.login(user.username, user.password, {
          path: TopMenu.eholdingsPath,
          waiter: EHoldingsTitlesSearch.waitLoading,
        });
        EHoldingSearch.switchToPackages();
      });
    });

    after('Delete user, restore package', () => {
      cy.getAdminToken();
      Users.deleteViaApi(user?.userId);
      if (packageId) {
        EHoldingsPackages.updatePackageAttributesViaApi(packageId, {
          customDescription: '<p></p>',
        });
      }
    });

    it(
      'C1543972 Edit managed "Package" with formatted "Custom description" (promin)',
      { tags: ['extendedPath', 'promin', 'C1543972'] },
      () => {
        // Step 1: Search for and open the managed package, then click "Actions" - "Edit"
        EHoldingsPackagesSearch.byName(testData.packageName);
        EHoldingsPackages.openPackageWithExpectedName(testData.packageName);
        EHoldingsPackageView.waitLoading();
        EHoldingsPackageView.edit();
        EHoldingsNewCustomPackage.verifyCustomDescriptionEditorExists();

        // Step 2: Click on the info icon next to the "Custom description" label
        EHoldingsNewCustomPackage.verifyCustomDescriptionInfoPopover();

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
        EHoldingsPackage.saveAndClose();
        EHoldingsPackage.verifyPackageSaveCallout();
        EHoldingsPackageView.waitLoading();
        EHoldingsPackageView.verifyCustomDescriptionFormatting(formatting);

        // Step 8: Click on "Actions" - "Edit"
        EHoldingsPackageView.edit();
        EHoldingsNewCustomPackage.verifyCustomDescriptionEditorExists();

        // Step 9: Clear "Custom description" field and click on "Save & close"
        EHoldingsPackage.clearCustomDescription();
        EHoldingsPackage.saveAndClose();
        EHoldingsPackage.verifyPackageSaveCallout();
        EHoldingsPackageView.waitLoading();
        EHoldingsPackageView.verifyPackageSettingsFieldNoValue('Custom description', {
          allowEmptyValue: true,
        });
      },
    );
  });
});
