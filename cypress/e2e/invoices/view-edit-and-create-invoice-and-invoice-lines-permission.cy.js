import {
  INVOICE_BATCH_GROUPS,
  INVOICE_LINE_VIEW_FIELDS,
  INVOICE_PAYMENT_METHODS,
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
import DateTools from '../../support/utils/dateTools';
import getRandomPostfix from '../../support/utils/stringTools';

describe('Invoices', () => {
  const testData = {};

  before('Create test data', () => {
    const postfix = getRandomPostfix();
    testData.organization = {
      ...NewOrganization.getDefaultOrganization(),
      name: `AT_C196773_Organization_${postfix}`,
    };
    testData.invoiceNote = `AT_C196773_InvoiceNote_${postfix}`;
    testData.updatedInvoiceLineDescription = `AT_C196773_InvoiceLine_updated_${postfix}`;
    testData.newInvoice = {
      invoiceDate: DateTools.getCurrentDate(),
      vendorInvoiceNo: `AT_C196773_Invoice_new_${postfix}`,
      batchGroupName: INVOICE_BATCH_GROUPS.FOLIO,
      paymentMethod: INVOICE_PAYMENT_METHODS.CASH,
    };
    testData.newInvoiceLine = {
      description: `AT_C196773_InvoiceLine_new_${postfix}`,
      quantity: '1',
      subTotal: '20',
    };
    testData.createdInvoice = {};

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
        [CapabilitySets.uiInvoiceInvoiceCreate],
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
    if (testData.createdInvoice.id) {
      Invoices.deleteInvoiceViaApi(testData.createdInvoice.id);
    }
    Organizations.deleteOrganizationViaApi(testData.organization.id);
  });

  it(
    'C196773 Invoice: Can view, edit and create invoice and invoice lines (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C196773'] },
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
      InvoiceLineDetails.closeInvoiceLineDetailsPane();

      // Step 4: The user can create an invoice
      Invoices.openInvoiceEditForm({ createNew: true });
      InvoiceEditForm.fillInvoiceFields({
        invoiceDate: testData.newInvoice.invoiceDate,
        vendorInvoiceNo: testData.newInvoice.vendorInvoiceNo,
        vendorName: testData.organization.name,
        batchGroupName: testData.newInvoice.batchGroupName,
        paymentMethod: testData.newInvoice.paymentMethod,
      });
      InvoiceEditForm.clickSaveButton();
      InvoiceView.waitLoading();
      cy.url().then((url) => {
        testData.createdInvoice.id = url.match(/invoice\/view\/([^/]+)/)?.[1] || null;
      });
      InvoiceView.checkInvoiceDetails({ title: testData.newInvoice.vendorInvoiceNo });

      // Step 5: The user can create an invoice line
      InvoiceView.openInvoiceLineEditForm();
      InvoiceLineEditForm.fillInvoiceLineFields(testData.newInvoiceLine);
      InvoiceLineEditForm.clickSaveButton();
      InvoiceView.waitLoading();
      InvoiceView.selectInvoiceLine();
      InvoiceLineDetails.waitLoading();
      InvoiceLineDetails.checkInvoiceLineDetails({
        invoiceLineInformation: [
          {
            key: INVOICE_LINE_VIEW_FIELDS.DESCRIPTION,
            value: testData.newInvoiceLine.description,
          },
        ],
      });

      // Step 6: The user can NOT delete the invoice line
      InvoiceLineDetails.expandActionsDropdown();
      Invoices.checkActionPresentInList({ actionName: 'Delete', present: false });
      InvoiceLineDetails.closeInvoiceLineDetailsPane();

      // Step 7: The user can NOT delete the invoice
      InvoiceView.expandActionsDropdown();
      Invoices.checkActionPresentInList({ actionName: 'Delete', present: false });
    },
  );
});
