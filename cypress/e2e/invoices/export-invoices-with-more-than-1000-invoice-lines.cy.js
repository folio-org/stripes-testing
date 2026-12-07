import { DEFAULT_WAIT_TIME, INVOICE_STATUSES } from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import { FiscalYears } from '../../support/fragments/finance';
import { Invoices } from '../../support/fragments/invoices';
import InvoicesExportCSV from '../../support/fragments/invoices/modal/exportResultsCSVModal';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import FileManager from '../../support/utils/fileManager';
import getRandomPostfix from '../../support/utils/stringTools';

const CSV_MASK = 'invoice-export-*.csv';
// invoices of one vendor with more than 1000 invoice lines in total
const invoiceLinesCountPerInvoice = [501, 500];
const totalInvoiceLinesCount = invoiceLinesCountPerInvoice.reduce((sum, count) => sum + count, 0);

describe('Invoices', () => {
  const testData = {};

  before('Create test data', () => {
    const postfix = getRandomPostfix();
    testData.organization = {
      ...NewOrganization.getDefaultOrganization(),
      name: `AT_C700851_Organization_${postfix}`,
    };
    testData.invoices = [];

    cy.getAdminToken();
    FiscalYears.getCurrentFiscalYearOrCreateViaApi().then((fiscalYear) => {
      testData.fiscalYear = fiscalYear;
    });
    Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
      testData.organization.id = organizationId;
    });

    cy.then(() => {
      invoiceLinesCountPerInvoice.forEach((linesCount, invoiceIndex) => {
        Invoices.createInvoiceViaApi({
          vendorId: testData.organization.id,
          accountingCode: testData.organization.erpCode,
          fiscalYearId: testData.fiscalYear.id,
          invoiceStatus: INVOICE_STATUSES.OPEN,
          exportToAccounting: false,
        }).then((invoice) => {
          testData.invoices.push(invoice);

          Array.from({ length: linesCount }).forEach((_, lineIndex) => {
            Invoices.createInvoiceLineViaApi({
              ...Invoices.getDefaultInvoiceLine({
                invoiceId: invoice.id,
                invoiceLineStatus: invoice.status,
                subTotal: 1,
              }),
              description: `AT_C700851_InvoiceLine_${invoiceIndex + 1}_${lineIndex + 1}_${postfix}`,
            });
          });
        });
      });
    });

    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [CapabilitySets.uiInvoiceInvoiceView, CapabilitySets.uiInvoiceExportCsvExecute],
      );
      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.invoicesPath,
        waiter: Invoices.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    FileManager.deleteFilesFromDownloadsByMask(CSV_MASK);
    Users.deleteViaApi(testData.user.userId);
    testData.invoices.forEach(({ id }) => Invoices.deleteInvoiceViaApi(id));
    Organizations.deleteOrganizationViaApi(testData.organization.id);
  });

  it(
    'C700851 Export invoices with more than 1000 invoice lines (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C700851'] },
    () => {
      // Step 1: Search for invoices from preconditions by vendor
      Invoices.selectVendorFilter(testData.organization);
      Invoices.waitResultsListLoading();

      // Step 2: Export invoices to .csv file
      Invoices.clickExportResultsCSV();
      InvoicesExportCSV.waitLoading();
      InvoicesExportCSV.exportResults();
      cy.wait(DEFAULT_WAIT_TIME);

      // Step 3: Open the exported .csv file and check the number of invoice lines
      InvoicesExportCSV.verifyCSVFileRecordsNumber(CSV_MASK, totalInvoiceLinesCount);
    },
  );
});
