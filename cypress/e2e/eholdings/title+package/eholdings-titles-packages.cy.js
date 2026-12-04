import { Permissions } from '../../../support/dictionary';
import EHoldingsResourceEdit from '../../../support/fragments/eholdings/eHoldingsResourceEdit';
import EHoldingsResourceView from '../../../support/fragments/eholdings/eHoldingsResourceView';
import EHoldingSearch from '../../../support/fragments/eholdings/eHoldingsSearch';
import EHoldingsTitle from '../../../support/fragments/eholdings/eHoldingsTitle';
import EHoldingsTitles from '../../../support/fragments/eholdings/eHoldingsTitles';
import EHoldingsTitlesSearch from '../../../support/fragments/eholdings/eHoldingsTitlesSearch';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('eHoldings', () => {
  describe('Title+Package', () => {
    const testData = {
      subject: 'Chemical Engineering',
      publicationType: 'Journal',
      defaultPublicationType: 'All',
      titleC9240: 'Wiley Rutledge',
      label1Value: `Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. ${getRandomPostfix()}`,
    };

    before('Creating users and getting info about title', () => {
      cy.getAdminToken();
      cy.createTempUser().then((userProperties) => {
        testData.C684UserProperties = userProperties;
      });
      cy.createTempUser([Permissions.uieHoldingsRecordsEdit.gui]).then((userProperties) => {
        testData.C9240UserProperties = userProperties;
      });
    });

    after('Deleting created users', () => {
      cy.getAdminToken();
      Users.deleteViaApi(testData.C684UserProperties.userId);
      Users.deleteViaApi(testData.C9240UserProperties.userId);
    });

    it(
      'C684 Title Search: Search titles for chemical engineering. Then filter results to journals. (promin)',
      { tags: ['criticalPath', 'promin', 'shiftLeft', 'C684'] },
      () => {
        cy.waitForAuthRefresh(() => {
          cy.login(testData.C684UserProperties.username, testData.C684UserProperties.password, {
            path: TopMenu.eholdingsPath,
            waiter: EHoldingsTitlesSearch.waitLoading,
          });
        });

        // step 1
        EHoldingSearch.switchToTitles();
        EHoldingSearch.verifySearchPaneFields();

        // step 2
        EHoldingsTitlesSearch.bySubject(testData.subject);
        EHoldingsTitlesSearch.verifyFiltersOrder();

        // step 3 and 4
        EHoldingsTitlesSearch.verifyPublicationTypeAccordionCollapsed();
        EHoldingsTitlesSearch.verifySearchedTitles();
        EHoldingsTitlesSearch.checkRecordCounter();
        EHoldingsTitlesSearch.getRecordCount().then((count) => {
          testData.initialCount = count;
        });
        EHoldingsTitlesSearch.verifyPublicationTypeAccordionContents();

        // step 5
        EHoldingsTitlesSearch.byPublicationType(testData.publicationType);
        EHoldingsTitlesSearch.verifySearchedTitles();
        EHoldingsTitlesSearch.getRecordCount().then((count) => {
          expect(count).to.be.at.most(testData.initialCount);
        });
        EHoldingsTitlesSearch.verifyPublicationTypeClearButton(true);
        EHoldingsTitlesSearch.verifySubjectSearch(testData.subject);

        // step 6
        EHoldingsTitles.openTitle(0);
        EHoldingsTitlesSearch.checkTitleInfo(testData.publicationType, testData.subject);
        EHoldingsTitlesSearch.verifyPublicationTypeFilter(testData.publicationType);
        EHoldingsTitlesSearch.verifySubjectSearch(testData.subject);

        // step 7
        EHoldingsTitle.closeHoldingsTitleView();
        EHoldingsTitlesSearch.verifySearchedTitles();
        EHoldingsTitlesSearch.verifyPublicationTypeFilter(testData.publicationType);

        // step 8
        EHoldingsTitlesSearch.byPublicationType(testData.defaultPublicationType);
        EHoldingsTitlesSearch.verifySearchedTitles();
        cy.then(() => EHoldingsTitlesSearch.checkRecordCounter(testData.initialCount));
        EHoldingsTitlesSearch.verifyPublicationTypeClearButton(false);

        // step 9
        EHoldingsTitlesSearch.byPublicationType(testData.publicationType);
        EHoldingsTitlesSearch.clearPublicationTypeFilter();
        EHoldingsTitlesSearch.verifyPublicationTypeFilter(testData.defaultPublicationType);
        EHoldingsTitlesSearch.verifyPublicationTypeClearButton(false);
        EHoldingsTitlesSearch.verifySearchedTitles();
        cy.then(() => EHoldingsTitlesSearch.checkRecordCounter(testData.initialCount));
      },
    );

    it(
      'C9240 Selected Title+Package: Add a value to a custom label (promin)',
      { tags: ['criticalPath', 'promin', 'C9240'] },
      () => {
        cy.login(testData.C9240UserProperties.username, testData.C9240UserProperties.password, {
          path: TopMenu.eholdingsPath,
          waiter: EHoldingsTitlesSearch.waitLoading,
        });
        EHoldingSearch.switchToTitles();
        EHoldingsTitlesSearch.byTitle('Wiley');
        EHoldingsTitlesSearch.bySelectionStatus('Selected');
        EHoldingsTitlesSearch.openTitle(testData.titleC9240);
        EHoldingsTitle.openResource();
        cy.intercept('eholdings/custom-labels').as('getCustomLabels');
        EHoldingsResourceView.goToEdit();
        cy.wait('@getCustomLabels').then(({ response }) => {
          const labelName = response.body.data[0].attributes.displayLabel;
          EHoldingsResourceEdit.fillCustomLabelValue(labelName, testData.label1Value);
          EHoldingsResourceEdit.saveAndClose();
          EHoldingsResourceView.verifyCustomLabelValue(labelName, testData.label1Value);
        });
      },
    );
  });
});
