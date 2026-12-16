import uuid from 'uuid';
import { FUND_DISTRIBUTION_TYPES, INVOICE_STATUSES } from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import { Budgets, FiscalYears, Funds, Ledgers } from '../../support/fragments/finance';
import {
  InvoiceLineDetails,
  Invoices,
  InvoiceView,
  Vouchers,
} from '../../support/fragments/invoices';
import SettingsInvoices from '../../support/fragments/invoices/settingsInvoices';
import VoucherExportForm from '../../support/fragments/invoices/voucherExportForm';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import { BatchGroupConfigurations, BatchGroups } from '../../support/fragments/settings/invoices';
import TopMenu from '../../support/fragments/topMenu';
import Users from '../../support/fragments/users/users';
import FileManager from '../../support/utils/fileManager';
import getRandomPostfix from '../../support/utils/stringTools';

describe('Invoices', () => {
  const batchFileMask = '*.json';
  const testData = {};

  before('Create test data', () => {
    const postfix = getRandomPostfix();
    testData.ledger = {
      ...Ledgers.getDefaultLedger(),
      name: `AT_C196780_Ledger_${postfix}`,
    };
    testData.fund = {
      ...Funds.getDefaultFund(),
      name: `AT_C196780_Fund_${postfix}`,
      ledgerId: testData.ledger.id,
    };
    testData.organization = {
      ...NewOrganization.getDefaultOrganization(),
      name: `AT_C196780_Organization_${postfix}`,
    };
    testData.batchGroup = BatchGroups.getDefaultBatchGroup({
      name: `AT_C196780_BatchGroup_${postfix}`,
      description: `AT_C196780_BatchGroup_description_${postfix}`,
    });

    cy.clearLocalStorage();
    cy.getAdminToken();
    FiscalYears.getCurrentFiscalYearOrCreateViaApi().then((fiscalYear) => {
      testData.fiscalYear = fiscalYear;

      Ledgers.createViaApi({ ...testData.ledger, fiscalYearOneId: fiscalYear.id });
      Funds.createViaApi(testData.fund);
      Budgets.createViaApi({
        ...Budgets.getDefaultBudget(),
        allocated: 1000,
        fiscalYearId: fiscalYear.id,
        fundId: testData.fund.id,
      }).then((budget) => {
        testData.budget = budget;
      });
    });
    Organizations.createOrganizationViaApi(testData.organization).then((id) => {
      testData.organization.id = id;
    });

    // Batch group with the export configuration. The configuration is created without credentials,
    // otherwise it can not be deleted afterwards
    BatchGroups.createBatchGroupViaApi(testData.batchGroup);
    testData.batchGroupConfigId = uuid();
    SettingsInvoices.setConfigurationBatchGroup({
      id: testData.batchGroupConfigId,
      batchGroupId: testData.batchGroup.id,
      format: 'Application/json',
      enableScheduledExport: false,
      weekdays: [],
    });

    // Approved invoice with "Export to accounting" for this batch group
    cy.then(() => {
      Invoices.createInvoiceWithInvoiceLineWithoutOrderViaApi({
        vendorId: testData.organization.id,
        accountingCode: testData.organization.erpCode,
        fiscalYearId: testData.fiscalYear.id,
        batchGroupId: testData.batchGroup.id,
        invoiceStatus: INVOICE_STATUSES.OPEN,
        fundDistributions: [
          {
            code: testData.fund.code,
            fundId: testData.fund.id,
            distributionType: FUND_DISTRIBUTION_TYPES.PERCENTAGE,
            value: 100,
          },
        ],
        subTotal: 10,
        releaseEncumbrance: false,
        exportToAccounting: true,
      }).then((invoice) => {
        testData.invoice = invoice;

        Invoices.changeInvoiceStatusViaApi({ invoice, status: INVOICE_STATUSES.APPROVED });
        Vouchers.getVouchersViaApi({ query: `invoiceId=="${invoice.id}"` }).then(({ vouchers }) => {
          testData.voucher = vouchers[0];
        });
      });
    });

    // Batch voucher export file is created by admin
    cy.then(() => {
      cy.loginAsAdmin({ path: TopMenu.invoicesPath, waiter: Invoices.waitLoading });
      Invoices.searchByNumber(testData.invoice.vendorInvoiceNo);
      Invoices.openExportVoucherForm();
      VoucherExportForm.selectBatchGroup({ batchGroup: testData.batchGroup.name });
      VoucherExportForm.clickRunManualExportButton();
      cy.logout();
    });

    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [CapabilitySets.uiInvoiceBatchVoucherExecute, CapabilitySets.uiInvoiceInvoiceView],
      );
      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.invoicesPath,
        waiter: Invoices.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    FileManager.deleteFileFromDownloadsByMask(batchFileMask);
    Users.deleteViaApi(testData.user.userId);
    // Approved invoice has to be cancelled before it can be deleted
    Invoices.changeInvoiceStatusViaApi({
      invoice: testData.invoice,
      status: INVOICE_STATUSES.CANCELLED,
    });
    Vouchers.getVoucherLinesViaApi({ query: `voucherId=="${testData.voucher.id}"` }).then(
      ({ voucherLines }) => {
        voucherLines.forEach(({ id }) => Vouchers.deleteVoucherLineViaApi(id));
      },
    );
    Vouchers.deleteVoucherViaApi(testData.voucher.id);
    InvoiceLineDetails.getInvoiceLinesViaApi({ query: `invoiceId=="${testData.invoice.id}"` }).then(
      ({ invoiceLines }) => {
        invoiceLines.forEach(({ id }) => Invoices.deleteInvoiceLineViaApi(id));
      },
    );
    Invoices.deleteInvoiceViaApi(testData.invoice.id);
    BatchGroupConfigurations.deleteBatchGroupConfigurationViaApi(testData.batchGroupConfigId);
    BatchGroups.deleteBatchGroupViaApi(testData.batchGroup.id);
    Budgets.deleteViaApi(testData.budget.id, false);
    Funds.deleteFundViaApi(testData.fund.id, false);
    Ledgers.deleteLedgerViaApi(testData.ledger.id, false);
    Organizations.deleteOrganizationViaApi(testData.organization.id);
  });

  it(
    'C196780 Invoice: Download batch file from invoice record (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C196780'] },
    () => {
      // Step 1: Select the approved invoice, "Voucher export details" accordion is displayed
      Invoices.selectInvoiceByNumber(testData.invoice.vendorInvoiceNo);
      InvoiceView.checkVoucherExportDetailsAccordion();
      InvoiceView.checkInvoiceDetails({
        voucherExport: [{ key: 'Batch group', value: testData.batchGroup.name }],
      });

      // Step 2: The batch voucher file can be downloaded under the batch file name header
      InvoiceView.downloadBatchVoucherFile();
      FileManager.verifyFile(
        () => {},
        batchFileMask,
        (batchFile) => {
          expect(batchFile.batchGroup).to.equal(testData.batchGroup.name);
        },
      );
    },
  );
});
