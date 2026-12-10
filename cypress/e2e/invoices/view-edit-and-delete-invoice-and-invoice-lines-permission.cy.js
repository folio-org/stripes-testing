import {
  INVOICE_LINE_VIEW_FIELDS,
  INVOICE_STATUSES,
  INVOICE_VIEW_FIELDS,
} from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import { FiscalYears } from '../../support/fragments/finance';
import {
  InvoiceEditForm,
  InvoiceLineDetails,
  Invoices,
  InvoiceView,
} from '../../support/fragments/invoices';
import InvoiceLineEditForm from '../../support/fragments/invoices/invoiceLineEditForm';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import getRandomPostfix from '../../support/utils/stringTools';

describe('Invoices', () => {
  const testData = {};

  before('Create test data', () => {
    const postfix = getRandomPostfix();
    testData.organization = {
      ...NewOrganization.getDefaultOrganization(),
      name: `AT_C196772_Organization_${postfix}`,
    };
    testData.invoiceNote = `AT_C196772_InvoiceNote_${postfix}`;
    testData.updatedInvoiceLineDescription = `AT_C196772_InvoiceLine_updated_${postfix}`;

    cy.getAdminToken();
    FiscalYears.getCurrentFiscalYearOrCreateViaApi().then((fiscalYear) => {
      testData.fiscalYear = fiscalYear;
    });
    Organizations.createOrganizationViaApi(testData.organization).then((id) => {
      testData.organization.id = id;
    });

    // Open invoice with one invoice line
    cy.then(() => {
      Invoices.createInvoiceViaApi({
        vendorId: testData.organization.id,
        accountingCode: testData.organization.erpCode,
        fiscalYearId: testData.fiscalYear.id,
        invoiceStatus: INVOICE_STATUSES.OPEN,
        exportToAccounting: false,
      }).then((invoice) => {
        testData.invoice = invoice;

        Invoices.createInvoiceLineViaApi(
          Invoices.getDefaultInvoiceLine({
            invoiceId: invoice.id,
            invoiceLineStatus: invoice.status,
            accountingCode: testData.organization.erpCode,
            subTotal: 10,
          }),
        ).then((invoiceLine) => {
          testData.invoiceLine = invoiceLine;
        });
      });
    });

    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [CapabilitySets.uiInvoiceInvoiceDelete],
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
    Invoices.deleteInvoiceViaApi(testData.invoice.id);
    Organizations.deleteOrganizationViaApi(testData.organization.id);
  });

  it(
    'C196772 Invoice: Can view, edit and delete invoice and invoice lines (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C196772'] },
    () => {
      // Step 1: The user can select the Invoice app and view the invoice and its invoice line
      Invoices.selectInvoiceByNumber(testData.invoice.vendorInvoiceNo);
      InvoiceView.checkInvoiceDetails({
        invoiceInformation: [
          { key: INVOICE_VIEW_FIELDS.INVOICE_STATUS, value: INVOICE_STATUSES.OPEN },
        ],
      });
      InvoiceView.selectInvoiceLine();
      InvoiceLineDetails.waitLoading();
      InvoiceLineDetails.checkInvoiceLineDetails({
        invoiceLineInformation: [
          {
            key: INVOICE_LINE_VIEW_FIELDS.DESCRIPTION,
            value: testData.invoiceLine.description,
          },
        ],
      });
      InvoiceLineDetails.closeInvoiceLineDetailsPane();

      // Step 2: The user can edit the invoice
      InvoiceView.openInvoiceEditForm();
      InvoiceEditForm.fillInvoiceFields({ note: testData.invoiceNote });
      InvoiceEditForm.clickSaveButton();
      InvoiceView.checkInvoiceDetails({
        invoiceInformation: [{ key: INVOICE_VIEW_FIELDS.NOTE, value: testData.invoiceNote }],
      });

      // Step 3: The user can edit the invoice line
      InvoiceView.selectInvoiceLine();
      InvoiceLineDetails.waitLoading();
      InvoiceLineDetails.openInvoiceLineEditForm();
      InvoiceLineEditForm.fillInvoiceLineFields({
        description: testData.updatedInvoiceLineDescription,
      });
      InvoiceLineEditForm.clickSaveButton();
      InvoiceView.selectInvoiceLine();
      InvoiceLineDetails.waitLoading();
      InvoiceLineDetails.checkInvoiceLineDetails({
        invoiceLineInformation: [
          {
            key: INVOICE_LINE_VIEW_FIELDS.DESCRIPTION,
            value: testData.updatedInvoiceLineDescription,
          },
        ],
      });

      // Step 4: The user can delete the invoice line
      InvoiceLineDetails.deleteInvoiceLine(1);

      // Step 5: The user can delete the invoice
      Invoices.deleteInvoiceViaActions();
      Invoices.confirmInvoiceDeletion();

      // Step 6: The user can NOT create new invoices
      Invoices.expandInvoiceResultsActions();
      Invoices.checkActionPresentInList({ actionName: 'New', present: false });
    },
  );
});
