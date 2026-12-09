import TopMenu from '../../../support/fragments/topMenu';
import InventorySearchAndFilter from '../../../support/fragments/inventory/inventorySearchAndFilter';
import { Accordion, Button, including, MultiColumnList } from '../../../../interactors';
import {
  BROWSE_CLASSIFICATION_OPTIONS,
  BROWSE_CALL_NUMBER_OPTIONS,
} from '../../../support/constants';
import BrowseClassifications from '../../../support/fragments/inventory/search/browseClassifications';
import BrowseCallNumber from '../../../support/fragments/inventory/search/browseCallNumber';
import BrowseContributors from '../../../support/fragments/inventory/search/browseContributors';
import BrowseSubjects from '../../../support/fragments/inventory/search/browseSubjects';
import Modals from '../../../support/fragments/modals';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import InstanceRecordView from '../../../support/fragments/inventory/instanceRecordView';
import InventoryViewSource from '../../../support/fragments/inventory/inventoryViewSource';

describe('fse-inventory - UI (no data manipulation)', () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.loginAsAdmin({
      path: TopMenu.inventoryPath,
      waiter: InventorySearchAndFilter.waitLoading,
    });
    cy.allure().logCommandSteps();
    // close service point modal if it appears after login
    Modals.closeModalWithEscapeIfAny();
  });

  it(
    `TC195318,TC195689 - verify that inventory page is displayed, search works for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'ui', 'inventory', 'TC195318', 'TC195689'] },
    () => {
      cy.intercept('GET', '/search/instances/facets?*').as('getFacets');
      cy.intercept('GET', '/search/instances?*').as('getInstances');
      // search by item status
      InventorySearchAndFilter.switchToItem();
      InventorySearchAndFilter.byKeywords();
      // wait for requests
      cy.expect(MultiColumnList().exists());
      // reset filters
      InventorySearchAndFilter.resetAll();
      cy.expect(MultiColumnList().absent());
    },
  );

  it(
    `TC195766 - check inventory classifications ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'ui', 'inventory', 'TC195766'] },
    () => {
      InventorySearchAndFilter.switchToBrowseTab();
      // check classification
      InventorySearchAndFilter.selectBrowseOption(BROWSE_CLASSIFICATION_OPTIONS.CALL_NUMBERS_ALL);
      InventorySearchAndFilter.browseSearch('test');
      BrowseClassifications.verifySearchResultsTable();
      InventorySearchAndFilter.checkClassificationAllResultsDisplayed();
      // check call number
      InventorySearchAndFilter.selectBrowseOption(BROWSE_CALL_NUMBER_OPTIONS.LIBRARY_OF_MEDICINE);
      InventorySearchAndFilter.browseSearch('a');
      BrowseCallNumber.checkSearchResultsTable();
      // check contributors
      InventorySearchAndFilter.selectBrowseOption('Contributors');
      InventorySearchAndFilter.browseSearch('check');
      BrowseContributors.checkSearchResultsTable();
      // check subjects
      InventorySearchAndFilter.selectBrowseOption('Subjects');
      InventorySearchAndFilter.browseSearch('test subject');
      BrowseSubjects.checkSearchResultsTable();
    },
  );

  it(
    // TODO: no official TC/FDOPS id yet
    `Verify an instance record view renders title, Holdings and Administrative data for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'ui', 'inventory'] },
    () => {
      InventorySearchAndFilter.byKeywords();
      InventoryInstances.selectInstance();
      InstanceRecordView.waitLoading();
      cy.expect(Accordion('Administrative data').exists());
      cy.get('body').then(($body) => {
        if ($body.find('button:contains("Holdings:")').length) {
          cy.expect(Accordion({ label: including('Holdings:') }).exists());
        } else {
          cy.log('Selected instance has no holdings, skipping Holdings accordion check');
        }
      });
    },
  );

  it(
    // TODO: no official TC/FDOPS id yet
    `Verify quickMARC "View source" renders the MARC record for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'ui', 'inventory'] },
    () => {
      InventorySearchAndFilter.byKeywords();
      InventoryInstances.selectInstance();
      InstanceRecordView.waitLoading();

      cy.do(Button('Actions').click());
      cy.get('body').then(($body) => {
        if ($body.find('#clickable-view-source').length) {
          cy.get('#clickable-view-source').click();
          InventoryViewSource.waitLoading();
        } else {
          cy.log('Selected instance has no MARC source, skipping View source check');
        }
      });
    },
  );
});
