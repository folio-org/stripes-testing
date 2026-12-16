import {
  APPLICATION_NAMES,
  INVOICE_BATCH_GROUPS,
  INVOICE_PAYMENT_METHODS,
  INVOICE_STATUSES,
  INVOICE_VIEW_FIELDS,
} from '../../../support/constants';
import Affiliations, { tenantNames } from '../../../support/dictionary/affiliations';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import { Budgets, FiscalYears, Funds, Ledgers } from '../../../support/fragments/finance';
import { InvoiceEditForm, Invoices, InvoiceView } from '../../../support/fragments/invoices';
import InvoiceLineEditForm from '../../../support/fragments/invoices/invoiceLineEditForm';
import ApproveInvoiceModal from '../../../support/fragments/invoices/modal/approveInvoiceModal';
import SettingsInvoices from '../../../support/fragments/invoices/settingsInvoices';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import ConsortiumManager from '../../../support/fragments/settings/consortium-manager/consortium-manager';
import { Approvals, BatchGroups } from '../../../support/fragments/settings/invoices';
import TopMenu from '../../../support/fragments/topMenu';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import DateTools from '../../../support/utils/dateTools';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Invoices', () => {
  describe('Consortium (Invoices)', () => {
    const capabilitySets = [
      CapabilitySets.uiInvoiceInvoiceApprove,
      CapabilitySets.uiInvoiceInvoiceCreate,
      CapabilitySets.uiInvoiceInvoicePay,
      CapabilitySets.uiInvoiceSettingsManage,
    ];
    const invoiceLine = {
      quantity: '1',
      subTotal: '10',
    };
    const testData = {};

    before('Create test data', () => {
      const postfix = getRandomPostfix();
      testData.centralOrganization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C353608_Organization_central_${postfix}`,
      };
      testData.collegeOrganization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C353608_Organization_college_${postfix}`,
      };
      testData.ledger = {
        ...Ledgers.defaultUiLedger,
        name: `AT_C353608_Ledger_${postfix}`,
      };
      testData.fund = {
        ...Funds.defaultUiFund,
        name: `AT_C353608_Fund_${postfix}`,
      };
      testData.budget = {
        ...Budgets.getDefaultBudget(),
        allocated: 100,
      };
      testData.centralInvoice = {
        invoiceDate: DateTools.getCurrentDate(),
        vendorInvoiceNo: `AT_C353608_Invoice_central_${postfix}`,
        vendorName: testData.centralOrganization.name,
        batchGroupName: INVOICE_BATCH_GROUPS.FOLIO,
        paymentMethod: INVOICE_PAYMENT_METHODS.CASH,
      };
      // The college tenant has a single batch group by default, so the field is read-only there
      testData.collegeBatchGroup = BatchGroups.getDefaultBatchGroup({
        name: `AT_C353608_BatchGroup_college_${postfix}`,
        description: `AT_C353608_BatchGroup_college_description_${postfix}`,
      });
      testData.collegeInvoice = {
        invoiceDate: DateTools.getCurrentDate(),
        vendorInvoiceNo: `AT_C353608_Invoice_college_${postfix}`,
        vendorName: testData.collegeOrganization.name,
        batchGroupName: testData.collegeBatchGroup.name,
        paymentMethod: INVOICE_PAYMENT_METHODS.CASH,
      };
      testData.centralInvoiceLine = {
        ...invoiceLine,
        description: `AT_C353608_InvoiceLine_central_${postfix}`,
      };
      testData.collegeInvoiceLine = {
        ...invoiceLine,
        description: `AT_C353608_InvoiceLine_college_${postfix}`,
      };

      cy.clearLocalStorage();
      cy.getAdminToken();

      // Precondition 3: "Approve and pay in one click" is unchecked in both tenants
      Approvals.setApprovePayValueViaApi(false);
      Organizations.createOrganizationViaApi(testData.centralOrganization).then((id) => {
        testData.centralOrganization.id = id;
      });
      FiscalYears.getCurrentFiscalYearOrCreateViaApi().then((fiscalYear) => {
        testData.ledger.fiscalYearOneId = fiscalYear.id;
        testData.budget.fiscalYearId = fiscalYear.id;

        Ledgers.createViaApi(testData.ledger).then((ledgerResponse) => {
          testData.fund.ledgerId = ledgerResponse.id;

          Funds.createViaApi(testData.fund).then((fundResponse) => {
            testData.fund.id = fundResponse.fund.id;
            testData.fund.code = fundResponse.fund.code;
            testData.budget.fundId = fundResponse.fund.id;
            Budgets.createViaApi(testData.budget);
          });
        });
      });

      cy.setTenant(Affiliations.College);
      Approvals.setApprovePayValueViaApi(false);
      BatchGroups.createBatchGroupViaApi(testData.collegeBatchGroup);
      Organizations.createOrganizationViaApi(testData.collegeOrganization).then((id) => {
        testData.collegeOrganization.id = id;
      });
      cy.resetTenant();

      // Precondition 1: User #1 in Tenant A (central)
      cy.createTempUser([]).then((userProperties) => {
        testData.userA = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.userA.userId, [], capabilitySets);
      });

      // Precondition 2: User #2 in Tenant B (college)
      cy.createTempUser([]).then((userProperties) => {
        testData.userB = userProperties;
        cy.assignCapabilitiesToExistingUser(testData.userB.userId, [], capabilitySets);
        cy.assignAffiliationToUser(Affiliations.College, testData.userB.userId);
        cy.setTenant(Affiliations.College);
        cy.assignCapabilitiesToExistingUser(testData.userB.userId, [], capabilitySets);
        cy.resetTenant();
      });

      cy.then(() => {
        cy.login(testData.userA.username, testData.userA.password);
      });
    });

    after('Delete test data', () => {
      cy.resetTenant();
      cy.getAdminToken();
      Approvals.setApprovePayValueViaApi(false);
      Invoices.getInvoiceViaApi({
        query: `vendorInvoiceNo=="${testData.centralInvoice.vendorInvoiceNo}"`,
      }).then(({ invoices }) => {
        invoices.forEach(({ id }) => Invoices.deleteInvoiceViaApi(id));
      });
      Organizations.deleteOrganizationViaApi(testData.centralOrganization.id);
      Users.deleteViaApi(testData.userA.userId);
      Users.deleteViaApi(testData.userB.userId);

      cy.setTenant(Affiliations.College);
      Approvals.setApprovePayValueViaApi(false);
      Invoices.getInvoiceViaApi({
        query: `vendorInvoiceNo=="${testData.collegeInvoice.vendorInvoiceNo}"`,
      }).then(({ invoices }) => {
        invoices.forEach(({ id }) => Invoices.deleteInvoiceViaApi(id));
      });
      Organizations.deleteOrganizationViaApi(testData.collegeOrganization.id);
      BatchGroups.deleteBatchGroupViaApi(testData.collegeBatchGroup.id);
    });

    it(
      'C353608 Invoice settings applying in tenant A are not applying in tenant B (thunderjet)',
      { tags: ['extendedPathECS', 'thunderjet', 'C353608', 'nonParallel'] },
      () => {
        // Step 1: User #1 goes to Settings->Invoices->General->Approvals
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.SETTINGS, APPLICATION_NAMES.INVOICES);
        SettingsInvoices.selectApprovals();
        SettingsInvoices.waitApprovalsLoading();

        // Step 2: User #1 checks "Approve and pay in one click" and saves
        SettingsInvoices.checkApproveAndPayCheckboxIfNeeded();
        SettingsInvoices.checkApproveAndPayCheckboxState(true);

        // Step 3: User #1 goes to "Invoices" app
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.INVOICES);
        Invoices.waitLoading();

        // Step 4: User #1 clicks Actions->New on "Invoices" pane
        Invoices.openInvoiceEditForm({ createNew: true });

        // Step 5: User #1 fills all mandatory fields and clicks "Save & Close"
        InvoiceEditForm.fillInvoiceFields(testData.centralInvoice);
        InvoiceEditForm.clickSaveButton();
        InvoiceView.waitLoading();
        InvoiceView.checkInvoiceDetails({ title: testData.centralInvoice.vendorInvoiceNo });

        // Step 6: User #1 clicks Actions->New blank line in "Invoice lines" accordion
        InvoiceView.openInvoiceLineEditForm();

        // Step 7: User #1 fills all mandatory fields, specifies fund and saves
        InvoiceLineEditForm.fillInvoiceLineFields(testData.centralInvoiceLine);
        InvoiceLineEditForm.clickAddFundDistributionButton();
        InvoiceLineEditForm.configureFundDistribution(0, {
          fund: `${testData.fund.name} (${testData.fund.code})`,
        });
        InvoiceLineEditForm.clickSaveButton();
        InvoiceView.waitLoading();
        InvoiceView.checkInvoiceLinesTableContent([
          { description: testData.centralInvoiceLine.description },
        ]);

        // Step 8: User #1 clicks Actions->Approve & pay
        InvoiceView.clickApproveAndPayInvoice({ isApprovePayEnabled: true });
        ApproveInvoiceModal.verifyModalView({ isApprovePayEnabled: true });

        // Step 9: User #1 clicks "Submit"
        ApproveInvoiceModal.clickSubmitButton({ isApprovePayEnabled: true });
        InvoiceView.checkInvoiceDetails({
          invoiceInformation: [
            { key: INVOICE_VIEW_FIELDS.INVOICE_STATUS, value: INVOICE_STATUSES.PAID },
          ],
        });

        // Step 10: User #2 goes to "Invoices" app in Tenant B
        cy.logout();
        cy.login(testData.userB.username, testData.userB.password, {
          path: TopMenu.invoicesPath,
          waiter: Invoices.waitLoading,
        });
        ConsortiumManager.switchActiveAffiliation(tenantNames.central, tenantNames.college);
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.INVOICES);
        Invoices.waitLoading();

        // Step 11: User #2 clicks Actions->New on "Invoices" pane
        Invoices.openInvoiceEditForm({ createNew: true });

        // Step 12: User #2 fills all mandatory fields and clicks "Save & Close"
        InvoiceEditForm.fillInvoiceFields(testData.collegeInvoice);
        InvoiceEditForm.clickSaveButton();
        InvoiceView.waitLoading();
        InvoiceView.checkInvoiceDetails({ title: testData.collegeInvoice.vendorInvoiceNo });

        // Step 13: User #2 creates an invoice line
        InvoiceView.openInvoiceLineEditForm();
        InvoiceLineEditForm.fillInvoiceLineFields(testData.collegeInvoiceLine);
        InvoiceLineEditForm.clickSaveButton();
        InvoiceView.waitLoading();
        InvoiceView.checkInvoiceLinesTableContent([
          { description: testData.collegeInvoiceLine.description },
        ]);

        // Step 14: User #2 clicks "Actions" on "Vendor invoice number" pane
        InvoiceView.expandActionsDropdown();
        Invoices.checkActionPresentInList({ actionName: 'Edit' });
        Invoices.checkActionPresentInList({ actionName: 'Approve' });
        Invoices.checkActionPresentInList({ actionName: 'Approve & pay', present: false });

        // Step 15: User #2 goes to Settings->Invoices->General->Approvals
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.SETTINGS, APPLICATION_NAMES.INVOICES);
        SettingsInvoices.selectApprovals();
        SettingsInvoices.waitApprovalsLoading();
        SettingsInvoices.checkApproveAndPayCheckboxState(false);
      },
    );
  });
});
