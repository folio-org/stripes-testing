import {
  APPLICATION_NAMES,
  FUND_DISTRIBUTION_TYPES,
  INVOICE_SEARCH_INDEX_LABELS,
  INVOICE_STATUSES,
} from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import { Budgets, FiscalYears, Funds, Ledgers } from '../../support/fragments/finance';
import {
  Invoices,
  InvoiceView,
  VoucherEditForm,
  Vouchers,
  VoucherView,
} from '../../support/fragments/invoices';
import SettingsInvoices from '../../support/fragments/invoices/settingsInvoices';
import { NewOrganization, Organizations } from '../../support/fragments/organizations';
import { VoucherNumber } from '../../support/fragments/settings/invoices';
import SettingsMenu from '../../support/fragments/settingsMenu';
import TopMenuNavigation from '../../support/fragments/topMenuNavigation';
import Users from '../../support/fragments/users/users';
import getRandomPostfix, { randomNDigitNumber } from '../../support/utils/stringTools';

describe('Invoices', () => {
  const testData = {
    voucherPrefix: 'AT',
    startingNumber: `${randomNDigitNumber(5)}`,
    editedVoucherNumber: `${randomNDigitNumber(8)}`,
  };

  before('Create test data', () => {
    const postfix = getRandomPostfix();
    testData.ledger = {
      ...Ledgers.getDefaultLedger(),
      name: `AT_C10941_Ledger_${postfix}`,
    };
    testData.fund = {
      ...Funds.getDefaultFund(),
      name: `AT_C10941_Fund_${postfix}`,
      ledgerId: testData.ledger.id,
    };
    testData.organization = {
      ...NewOrganization.getDefaultOrganization(),
      name: `AT_C10941_Organization_${postfix}`,
    };

    cy.clearLocalStorage();
    cy.getAdminToken();
    // "Allow voucher number to be edited" option is NOT active
    VoucherNumber.setAllowVoucherNumberEditViaApi(false);
    // Unique starting number, so that the voucher number of the approved invoice is unique
    VoucherNumber.resetSequenceStartViaApi(randomNDigitNumber(8));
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

    // Approved invoice
    cy.then(() => {
      Invoices.createInvoiceWithInvoiceLineWithoutOrderViaApi({
        vendorId: testData.organization.id,
        accountingCode: testData.organization.erpCode,
        fiscalYearId: testData.fiscalYear.id,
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
        exportToAccounting: false,
      }).then((invoice) => {
        testData.invoice = invoice;

        Invoices.changeInvoiceStatusViaApi({
          invoice,
          status: INVOICE_STATUSES.APPROVED,
        });
        Vouchers.getVouchersViaApi({ query: `invoiceId=="${invoice.id}"` }).then(({ vouchers }) => {
          testData.voucher = vouchers[0];
        });
      });
    });

    cy.createTempUser([]).then((userProperties) => {
      testData.user = userProperties;

      cy.assignCapabilitiesToExistingUser(
        testData.user.userId,
        [],
        [CapabilitySets.uiInvoiceInvoiceEdit, CapabilitySets.uiInvoiceSettingsManage],
      );
      cy.login(testData.user.username, testData.user.password, {
        path: SettingsMenu.invoiceVoucherPath,
        waiter: SettingsInvoices.checkResetSequenceButton,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    VoucherNumber.setAllowVoucherNumberEditViaApi(false);
    VoucherNumber.resetSequenceStartViaApi();
    Users.deleteViaApi(testData.user.userId);
    Vouchers.deleteVoucherViaApi(testData.voucher.id);
    Invoices.deleteInvoiceViaApi(testData.invoice.id);
    Budgets.deleteViaApi(testData.budget.id, false);
    Funds.deleteFundViaApi(testData.fund.id, false);
    Ledgers.deleteLedgerViaApi(testData.ledger.id, false);
    Organizations.deleteOrganizationViaApi(testData.organization.id);
  });

  it(
    'C10941 Edit voucher number after adjusting voucher number settings and search by voucher number (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', 'C10941', 'nonParallel'] },
    () => {
      // Step 1: Settings -> Invoices -> Voucher number is open after login
      VoucherNumber.verifySettingsForm();

      // Step 2: Edit prefix, toggle "Allow voucher number to be edited", save
      VoucherNumber.fillPrefix(testData.voucherPrefix);
      VoucherNumber.checkAllowVoucherNumberToBeEdited();
      VoucherNumber.saveSettings();

      // Step 3: Edit starting number, reset sequence
      VoucherNumber.resetSequence(testData.startingNumber);
      VoucherNumber.verifyFirstNumberInSequence(testData.startingNumber);

      // Step 4: Search invoice by voucher number
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.INVOICES);
      Invoices.waitLoading();
      Invoices.searchByParameter(
        INVOICE_SEARCH_INDEX_LABELS.VOUCHER_NUMBER,
        testData.voucher.voucherNumber,
      );
      Invoices.verifySearchResult(testData.invoice.vendorInvoiceNo);

      // Step 5: Open the invoice
      Invoices.selectInvoice(testData.invoice.vendorInvoiceNo);
      InvoiceView.checkInvoiceDetails({
        voucherInformation: [
          {
            key: INVOICE_SEARCH_INDEX_LABELS.VOUCHER_NUMBER,
            value: testData.voucher.voucherNumber,
          },
        ],
      });

      // Step 6: Click "View voucher"
      InvoiceView.viewVoucher();
      VoucherView.verifyHeader({
        invoiceNumber: testData.invoice.vendorInvoiceNo,
        voucherNumber: testData.voucher.voucherNumber,
      });
      VoucherView.checkVoucherDetails({
        voucherInformation: [
          {
            key: INVOICE_SEARCH_INDEX_LABELS.VOUCHER_NUMBER,
            value: testData.voucher.voucherNumber,
          },
        ],
      });

      // Step 7: Actions -> Edit
      VoucherView.openEditForm();
      VoucherEditForm.verifyFormOpened({
        invoiceNumber: testData.invoice.vendorInvoiceNo,
        voucherNumber: testData.voucher.voucherNumber,
      });

      // Step 8: Change voucher number and save
      VoucherEditForm.fillVoucherNumber(testData.editedVoucherNumber);
      VoucherEditForm.clickSaveAndClose();
      VoucherView.checkVoucherDetails({
        voucherInformation: [
          { key: INVOICE_SEARCH_INDEX_LABELS.VOUCHER_NUMBER, value: testData.editedVoucherNumber },
        ],
      });

      // Step 9: Close the voucher page
      VoucherView.closeVoucher();
      InvoiceView.checkInvoiceDetails({
        voucherInformation: [
          { key: INVOICE_SEARCH_INDEX_LABELS.VOUCHER_NUMBER, value: testData.editedVoucherNumber },
        ],
      });

      // Step 10: Reset all
      Invoices.resetFilters();
      Invoices.verifyChooseFilterMessage();

      // Step 11: Search by the edited voucher number
      Invoices.searchByParameter(
        INVOICE_SEARCH_INDEX_LABELS.VOUCHER_NUMBER,
        testData.editedVoucherNumber,
      );
      Invoices.verifySearchResult(testData.invoice.vendorInvoiceNo);

      // Step 12: Search by the original voucher number
      Invoices.searchByParameter(
        INVOICE_SEARCH_INDEX_LABELS.VOUCHER_NUMBER,
        testData.voucher.voucherNumber,
      );
      Invoices.verifyNoResultsFound(testData.voucher.voucherNumber);
    },
  );
});
