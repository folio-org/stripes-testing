import {
  COMMON_BUTTON_LABELS,
  INVOICE_ACTION_MENU_BUTTONS,
  INVOICE_FILTERS_LABELS,
  INVOICE_SEARCH_INDEX_LABELS,
  INVOICE_STATUSES,
} from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import { FiscalYears } from '../../support/fragments/finance';
import { Invoices, InvoiceView } from '../../support/fragments/invoices';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import getRandomPostfix from '../../support/utils/stringTools';

const INVOICES_COUNT = 55;
const FIRST_PAGE_TEXT = '1 - 50';
const LAST_PAGE_TEXT = '51 - 55';
const FIRST_PAGE_ROWS_COUNT = 50;
const LAST_PAGE_ROWS_COUNT = 5;

describe('Invoices', () => {
  const testData = {
    invoiceIds: [],
  };

  before('Create test data', () => {
    testData.organization = {
      ...NewOrganization.getDefaultOrganization(),
      name: `AT_C196775_Organization_${getRandomPostfix()}`,
    };

    cy.clearLocalStorage();
    cy.getAdminToken();
    FiscalYears.getCurrentFiscalYearOrCreateViaApi().then((fiscalYear) => {
      testData.fiscalYear = fiscalYear;
    });
    Organizations.createOrganizationViaApi(testData.organization).then((id) => {
      testData.organization.id = id;
    });

    // 55 invoices with the unique accounting code of the organization, each with one invoice line
    cy.then(() => {
      Array.from({ length: INVOICES_COUNT }).forEach(() => {
        Invoices.createInvoiceViaApi({
          vendorId: testData.organization.id,
          accountingCode: testData.organization.erpCode,
          fiscalYearId: testData.fiscalYear.id,
          invoiceStatus: INVOICE_STATUSES.OPEN,
          exportToAccounting: false,
        }).then((invoice) => {
          testData.invoiceIds.push(invoice.id);
          Invoices.createInvoiceLineViaApi(
            Invoices.getDefaultInvoiceLine({
              invoiceId: invoice.id,
              invoiceLineStatus: invoice.status,
              accountingCode: testData.organization.erpCode,
              subTotal: 10,
            }),
          );
        });
      });
    });

    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [CapabilitySets.uiInvoiceInvoiceView],
      );
      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.invoicesPath,
        waiter: Invoices.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    Users.deleteViaApi(testData.user.userId);
    testData.invoiceIds.forEach((invoiceId) => Invoices.deleteInvoiceViaApi(invoiceId));
    Organizations.deleteOrganizationViaApi(testData.organization.id);
  });

  it(
    'C196775 Invoice: Can view invoice and invoice lines and search style and position of pagination (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C196775'] },
    () => {
      // Step 1: The user can open the Invoices app, view invoices and can NOT edit them
      Invoices.searchByParameter(
        INVOICE_SEARCH_INDEX_LABELS.ACCOUNTING_CODE,
        testData.organization.erpCode,
      );
      Invoices.assertResultsPage({
        rowsCount: FIRST_PAGE_ROWS_COUNT,
        pagingText: FIRST_PAGE_TEXT,
        isPreviousDisabled: true,
        isNextDisabled: false,
      });
      InvoiceView.selectFirstInvoice();
      InvoiceView.waitLoading();
      InvoiceView.expandActionsDropdown();
      Invoices.checkActionPresentInList({
        actionName: INVOICE_ACTION_MENU_BUTTONS.EDIT,
        present: false,
      });
      Invoices.checkActionPresentInList({
        actionName: INVOICE_ACTION_MENU_BUTTONS.DELETE,
        present: false,
      });
      Invoices.expandInvoiceResultsActions();
      Invoices.checkActionPresentInList({ actionName: COMMON_BUTTON_LABELS.NEW, present: false });

      // Step 2: Check filter options in the "Search & filter" pane of Invoices
      Invoices.assertFilterAccordions(Object.values(INVOICE_FILTERS_LABELS));

      // Step 3: Search for the invoices from preconditions, the first page has 50 invoices
      Invoices.assertResultsPage({
        rowsCount: FIRST_PAGE_ROWS_COUNT,
        pagingText: FIRST_PAGE_TEXT,
        isPreviousDisabled: true,
        isNextDisabled: false,
      });

      // Step 4: Retrieve the remaining invoices with "Next" button
      Invoices.clickNextPage();
      Invoices.assertResultsPage({
        rowsCount: LAST_PAGE_ROWS_COUNT,
        pagingText: LAST_PAGE_TEXT,
        isPreviousDisabled: false,
        isNextDisabled: true,
      });

      // Step 5: Return to the previous page with "Previous" button
      Invoices.clickPreviousPage();
      Invoices.assertResultsPage({
        rowsCount: FIRST_PAGE_ROWS_COUNT,
        pagingText: FIRST_PAGE_TEXT,
        isPreviousDisabled: true,
        isNextDisabled: false,
      });
    },
  );
});
