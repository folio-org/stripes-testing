import moment from 'moment';

import {
  APPLICATION_NAMES,
  DEFAULT_WAIT_TIME,
  EXPORT_INVOICE_FIELDS,
  EXPORT_INVOICE_LINE_FIELDS,
  INVOICE_SEARCH_INDEX_LABELS,
  INVOICE_STATUSES,
} from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import { FiscalYears } from '../../support/fragments/finance';
import { InvoiceLineDetails, Invoices } from '../../support/fragments/invoices';
import InvoicesExportCSV from '../../support/fragments/invoices/modal/exportResultsCSVModal';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import TopMenu from '../../support/fragments/topMenu';
import TopMenuNavigation from '../../support/fragments/topMenuNavigation';
import Users from '../../support/fragments/users/users';
import FileManager from '../../support/utils/fileManager';
import { buildExportReportRow } from '../../support/utils/invoicesExport';
import getRandomPostfix from '../../support/utils/stringTools';

const CSV_MASK = 'invoice-export-*.csv';

const invoiceFieldsToExport = [
  EXPORT_INVOICE_FIELDS.VENDOR_INVOICE_NO,
  EXPORT_INVOICE_FIELDS.CREATED_BY,
  EXPORT_INVOICE_FIELDS.DATE_CREATED,
  EXPORT_INVOICE_FIELDS.UPDATED_BY,
  EXPORT_INVOICE_FIELDS.DATE_UPDATED,
];
const invoiceLineFieldsToExport = [
  EXPORT_INVOICE_LINE_FIELDS.INVOICE_LINE_NUMBER,
  // is not in the test case, it is exported only to find a CSV row: the description is unique for each invoice line
  EXPORT_INVOICE_LINE_FIELDS.DESCRIPTION,
  EXPORT_INVOICE_LINE_FIELDS.INVOICE_LINE_CREATED_BY,
  EXPORT_INVOICE_LINE_FIELDS.INVOICE_LINE_DATE_CREATED,
  EXPORT_INVOICE_LINE_FIELDS.INVOICE_LINE_UPDATED_BY,
  EXPORT_INVOICE_LINE_FIELDS.INVOICE_LINE_DATE_UPDATED,
];

// every CSV row is one invoice line, and the invoice line description is unique, so it is used to find a row
// (invoice line number is unique only within an invoice)
const ROW_IDENTIFIER_HEADER = EXPORT_INVOICE_LINE_FIELDS.DESCRIPTION;
// all exported columns, except the one that is used to find the row
const columnsToVerify = [...invoiceFieldsToExport, ...invoiceLineFieldsToExport].filter(
  (header) => header !== ROW_IDENTIFIER_HEADER,
);

describe('Invoices', () => {
  const testData = {};

  before('Create test data', () => {
    const postfix = getRandomPostfix();
    testData.organization = {
      ...NewOrganization.getDefaultOrganization(),
      name: `AT_C466125_Organization_${postfix}`,
    };
    // the same unique prefix for both invoices, so that the search returns only invoices of this run
    testData.invoiceNumberPrefix = `AT_C466125_${postfix}_Invoice`;
    testData.invoice1Number = `${testData.invoiceNumberPrefix}_1`;
    testData.invoice2Number = `${testData.invoiceNumberPrefix}_2`;
    // "Invoice date" is in the future
    const futureInvoiceDate = moment().add(1, 'month').utc().format();

    cy.getAdminToken();
    cy.getAdminUserDetails().then((admin) => {
      testData.admin = admin;
    });
    cy.getTenantLocaleApi().then((locale) => {
      testData.locale = locale;
    });
    Organizations.createOrganizationViaApi(testData.organization).then((organizationId) => {
      testData.organization.id = organizationId;
    });
    FiscalYears.getCurrentFiscalYearOrCreateViaApi().then((fiscalYear) => {
      testData.fiscalYear = fiscalYear;
    });
    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [CapabilitySets.uiInvoiceInvoiceCreate, CapabilitySets.uiInvoiceExportCsvExecute],
      );
    });

    // Precondition 1: "Invoice #1" in "Open" status created by admin user with two invoice lines
    cy.then(() => {
      Invoices.createInvoiceViaApi({
        vendorId: testData.organization.id,
        accountingCode: testData.organization.erpCode,
        fiscalYearId: testData.fiscalYear.id,
        invoiceDate: futureInvoiceDate,
        invoiceStatus: INVOICE_STATUSES.OPEN,
        exportToAccounting: false,
      }).then((invoice) => {
        testData.invoice1 = invoice;
        testData.invoice1Lines = [];

        [1, 2].forEach((lineNumber) => {
          Invoices.createInvoiceLineViaApi({
            ...Invoices.getDefaultInvoiceLine({
              invoiceId: invoice.id,
              invoiceLineStatus: invoice.status,
              subTotal: 10,
            }),
            description: `AT_C466125_InvoiceLine_${lineNumber}_${postfix}`,
          }).then((invoiceLine) => {
            testData.invoice1Lines.push(invoiceLine);
          });
        });
      });
    });

    // Preconditions 3-5: test user edits "Invoice #1" and "Invoice line #1",
    // creates "Invoice #2" with "Invoice line #3" and edits "Invoice #2"
    cy.then(() => {
      cy.getUserToken(testData.user.username, testData.user.password);
      Invoices.updateInvoiceViaApi({
        ...testData.invoice1,
        vendorInvoiceNo: testData.invoice1Number,
      });
      InvoiceLineDetails.updateInvoiceLineViaApi({
        ...testData.invoice1Lines[0],
        description: `${testData.invoice1Lines[0].description}_edited`,
      });

      Invoices.createInvoiceViaApi({
        vendorId: testData.organization.id,
        accountingCode: testData.organization.erpCode,
        fiscalYearId: testData.fiscalYear.id,
        invoiceDate: futureInvoiceDate,
        invoiceStatus: INVOICE_STATUSES.OPEN,
        exportToAccounting: false,
      }).then((invoice) => {
        testData.invoice2 = invoice;

        Invoices.createInvoiceLineViaApi({
          ...Invoices.getDefaultInvoiceLine({
            invoiceId: invoice.id,
            invoiceLineStatus: invoice.status,
            subTotal: 10,
          }),
          description: `AT_C466125_InvoiceLine_3_${postfix}`,
        }).then((invoiceLine) => {
          testData.invoice2Line = invoiceLine;
        });
        Invoices.updateInvoiceViaApi({ ...invoice, vendorInvoiceNo: testData.invoice2Number });
      });
    });

    // Precondition 6: admin user edits "Invoice line #3"
    cy.then(() => {
      cy.getAdminToken();
      InvoiceLineDetails.updateInvoiceLineViaApi({
        ...testData.invoice2Line,
        description: `${testData.invoice2Line.description}_edited`,
      });
    });

    // Get the final state of invoices and invoice lines to build the expected .csv content
    cy.then(() => {
      testData.invoices = [];
      testData.invoiceLines = [];

      [testData.invoice1, testData.invoice2].forEach(({ id }) => {
        Invoices.getInvoiceViaApi({ query: `id=="${id}"` }).then(({ invoices }) => {
          testData.invoices.push(invoices[0]);
        });
        InvoiceLineDetails.getInvoiceLinesViaApi({ query: `invoiceId=="${id}"` }).then(
          ({ invoiceLines }) => {
            testData.invoiceLines.push(...invoiceLines);
          },
        );
      });
    });

    // Precondition 7: test user is logged in and goes to "Invoice" app
    cy.then(() => {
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
    [testData.invoice1, testData.invoice2]
      .filter(Boolean)
      .forEach(({ id }) => Invoices.deleteInvoiceViaApi(id));
    Organizations.deleteOrganizationViaApi(testData.organization.id);
  });

  it(
    'C466125 .csv export file contains "Created by" and "Updated by" columns (thunderjet)',
    { tags: ['criticalPath', 'thunderjet', 'C466125'] },
    () => {
      const invoicesMap = new Map(testData.invoices.map((invoice) => [invoice.id, invoice]));
      const usersMap = new Map([
        [testData.admin.id, testData.admin],
        [testData.user.userId, { id: testData.user.userId, ...testData.user }],
      ]);
      const expectedContent = testData.invoiceLines.map((line) =>
        buildExportReportRow({
          invoice: invoicesMap.get(line.invoiceId),
          invoiceLines: testData.invoiceLines,
          line,
          locale: testData.locale,
          usersMap,
          vendor: testData.organization,
        }),
      );

      // Step 1: Perform search which retrieves all invoices from preconditions
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.INVOICES);
      Invoices.searchByParameter(
        INVOICE_SEARCH_INDEX_LABELS.VENDOR_INVOICE_NUMBER,
        testData.invoiceNumberPrefix,
      );
      Invoices.waitResultsListLoading();
      Invoices.assertInvoicesInResults([testData.invoice1Number, testData.invoice2Number]);

      // Step 2: Click "Actions" -> "Export results (CSV)"
      Invoices.clickExportResultsCSV();
      InvoicesExportCSV.waitLoading();
      InvoicesExportCSV.verifyInvoiceFieldsDropdownDisabled(true);
      InvoicesExportCSV.verifyInvoiceLineFieldsDropdownDisabled(true);

      // Step 3: Click radio-button next to empty dropdown below "Invoice fields to export"
      InvoicesExportCSV.clickSelectedInvoiceFieldsRadioButton();
      InvoicesExportCSV.verifyInvoiceFieldsDropdownDisabled(false);
      InvoicesExportCSV.verifyExportButtonDisabled(true);

      // Step 4: Select invoice fields to export
      InvoicesExportCSV.chooseInvoiceFields(invoiceFieldsToExport);
      InvoicesExportCSV.verifySelectedInvoiceFields(invoiceFieldsToExport);
      InvoicesExportCSV.verifyExportButtonDisabled(false);

      // Step 5: Click radio-button next to empty dropdown below "Invoice line fields to export"
      InvoicesExportCSV.clickSelectedInvoiceLineFieldsRadioButton();
      InvoicesExportCSV.verifyInvoiceLineFieldsDropdownDisabled(false);
      InvoicesExportCSV.verifyExportButtonDisabled(true);

      // Step 6: Select invoice line fields to export
      InvoicesExportCSV.chooseInvoiceLineFields(invoiceLineFieldsToExport);
      InvoicesExportCSV.verifySelectedInvoiceLineFields(invoiceLineFieldsToExport);
      InvoicesExportCSV.verifyExportButtonDisabled(false);

      // Step 7: Click "Export" button
      InvoicesExportCSV.exportResults();
      cy.wait(DEFAULT_WAIT_TIME);

      // Step 8: Open downloaded file and verify its content
      InvoicesExportCSV.verifyCSVFileRecordsNumber(CSV_MASK, expectedContent.length);

      expectedContent.forEach((expectedRow) => {
        InvoicesExportCSV.verifyHeaderAndValuesInCsvFileByIdentifier({
          fileMask: CSV_MASK,
          identifierHeader: ROW_IDENTIFIER_HEADER,
          identifierValue: expectedRow[ROW_IDENTIFIER_HEADER],
          targetValues: columnsToVerify.map((header) => ({ header, value: expectedRow[header] })),
        });
      });
    },
  );
});
