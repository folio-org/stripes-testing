import {
  ADJUSTMENT_DISTRIBUTION_TYPES,
  ADJUSTMENT_PRORATE,
  ADJUSTMENT_RELATION_TO_TOTAL,
} from '../../../support/constants';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import SettingsInvoices from '../../../support/fragments/invoices/settingsInvoices';
import {
  Adjustments,
  Approvals,
  BatchGroupConfigurations,
  BatchGroups,
  VoucherNumber,
} from '../../../support/fragments/settings/invoices';
import SettingsMenu from '../../../support/fragments/settingsMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix, { randomNDigitNumber } from '../../../support/utils/stringTools';

describe('Invoices', () => {
  describe('Settings (Invoices)', () => {
    const percentTypeSelectOption = 'Percent';
    const testData = {};

    before('Create test data', () => {
      const postfix = getRandomPostfix();
      testData.adjustment = Adjustments.getDefaultPresetAdjustment({
        type: ADJUSTMENT_DISTRIBUTION_TYPES.AMOUNT,
        value: '10',
        prorate: ADJUSTMENT_PRORATE.NOT_PRORATED,
        relationToTotal: ADJUSTMENT_RELATION_TO_TOTAL.IN_ADDITION_TO,
      });
      testData.adjustment.description = `AT_C196781_Adjustment_${postfix}`;
      testData.updatedAdjustment = {
        ...testData.adjustment,
        description: `AT_C196781_Adjustment_updated_${postfix}`,
        type: ADJUSTMENT_DISTRIBUTION_TYPES.PERCENTAGE,
        value: '5',
        prorate: ADJUSTMENT_PRORATE.BY_LINE,
        relationToTotal: ADJUSTMENT_RELATION_TO_TOTAL.INCLUDED_IN,
      };
      testData.newBatchGroup = BatchGroups.getDefaultBatchGroup({
        name: `AT_C196781_BatchGroup_new_${postfix}`,
        description: `AT_C196781_BatchGroup_new_description_${postfix}`,
      });
      testData.updatedBatchGroup = BatchGroups.getDefaultBatchGroup({
        name: `AT_C196781_BatchGroup_updated_${postfix}`,
        description: `AT_C196781_BatchGroup_updated_description_${postfix}`,
      });
      testData.configBatchGroup = BatchGroups.getDefaultBatchGroup({
        name: `AT_C196781_BatchGroup_config_${postfix}`,
        description: `AT_C196781_BatchGroup_config_description_${postfix}`,
      });
      testData.batchGroupConfig = BatchGroupConfigurations.getDefaultBatchGroupConfiguration({
        batchGroupId: testData.configBatchGroup.id,
      });
      testData.updatedDirectory = `/AT_C196781_${postfix}`;
      testData.voucherPrefix = 'AT';
      testData.startingNumber = `${randomNDigitNumber(5)}`;

      cy.getAdminToken();
      Approvals.setApprovePayValueViaApi(false);
      VoucherNumber.setAllowVoucherNumberEditViaApi(false);
      // Batch group with configuration to be edited on "Batch group configuration" page
      BatchGroups.createBatchGroupViaApi(testData.configBatchGroup);
      // Created without credentials, otherwise the configuration can not be deleted afterwards
      SettingsInvoices.setConfigurationBatchGroup(testData.batchGroupConfig);

      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;

        cy.assignCapabilitiesToExistingUser(
          testData.user.userId,
          [],
          [CapabilitySets.uiInvoiceSettingsManage],
        );
        cy.login(testData.user.username, testData.user.password, {
          path: SettingsMenu.invoiceApprovalsPath,
          waiter: SettingsInvoices.waitApprovalsLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      Approvals.setApprovePayValueViaApi(false);
      VoucherNumber.setAllowVoucherNumberEditViaApi(false);
      VoucherNumber.resetSequenceStartViaApi();
      [testData.adjustment, testData.updatedAdjustment].forEach(({ description }) => {
        Adjustments.getAdjustmentByDescription(description).then((adjustment) => {
          // Nothing found for the description yields the response itself, which has no id
          if (adjustment?.id) Adjustments.deleteViaApi(adjustment.id);
        });
      });
      [testData.newBatchGroup, testData.updatedBatchGroup].forEach(({ name }) => {
        BatchGroups.getBatchGroupsViaApi({ query: `name=="${name}"` }).then((batchGroups) => {
          batchGroups.forEach(({ id }) => BatchGroups.deleteBatchGroupViaApi(id));
        });
      });
      Users.deleteViaApi(testData.user.userId);
      // The group can be deleted only after its export configuration is gone
      BatchGroupConfigurations.deleteBatchGroupConfigurationViaApi(testData.batchGroupConfig.id);
      BatchGroups.deleteBatchGroupViaApi(testData.configBatchGroup.id);
    });

    it(
      'C196781 Settings (Invoices): Can view and edit settings (thunderjet)',
      { tags: ['extendedPath', 'thunderjet', 'C196781', 'nonParallel'] },
      () => {
        const userFullName = `${testData.user.personal.lastName}, ${testData.user.personal.firstName}`;

        // Step 1: General -> Approvals: view and edit
        SettingsInvoices.checkApproveAndPayCheckboxIfNeeded();

        // Step 2: General -> Adjustments: view and edit
        SettingsInvoices.selectAdjustments();
        Adjustments.clickNew();
        Adjustments.checkNewAdjustmentForm();
        Adjustments.createAdjustment(testData.adjustment);
        Adjustments.selectAdjustment(testData.adjustment.description);
        Adjustments.checkAdjustmentDetails(testData.adjustment);
        Adjustments.openEditForm();
        Adjustments.fillAdjustmentDetails({
          ...testData.updatedAdjustment,
          type: percentTypeSelectOption,
        });
        Adjustments.saveAdjustment();
        Adjustments.selectAdjustment(testData.updatedAdjustment.description);
        Adjustments.checkAdjustmentDetails(testData.updatedAdjustment);

        // Step 3: Vouchers -> Batch groups: view and edit
        SettingsInvoices.selectBatchGroups();
        SettingsInvoices.waitBatchGroupsLoading();
        SettingsInvoices.createNewBatchGroup(testData.newBatchGroup);
        SettingsInvoices.checkBatchGroup(testData.newBatchGroup, userFullName);
        SettingsInvoices.editBatchGroup(testData.updatedBatchGroup, testData.newBatchGroup.name);
        SettingsInvoices.checkBatchGroup(testData.updatedBatchGroup, userFullName);

        // Step 4: Vouchers -> Batch group configuration: view and edit
        SettingsInvoices.selectBatchGroupConfiguration();
        SettingsInvoices.selectBatchGroup(testData.configBatchGroup.name);
        SettingsInvoices.checkBatchGroupConfigurationDirectory(
          testData.batchGroupConfig.uploadDirectory,
        );
        cy.wait(500);
        SettingsInvoices.fillBatchGroupConfigurationDirectory(testData.updatedDirectory);
        SettingsInvoices.saveBatchGroupConfiguration();
        SettingsInvoices.checkBatchGroupConfigurationDirectory(testData.updatedDirectory);

        // Step 5: Vouchers -> Voucher number: view and edit
        SettingsInvoices.selectVoucherNumber();
        VoucherNumber.verifySettingsForm();
        VoucherNumber.fillPrefix(testData.voucherPrefix);
        VoucherNumber.checkAllowVoucherNumberToBeEdited();
        VoucherNumber.saveSettings();
        VoucherNumber.resetSequence(testData.startingNumber);
        VoucherNumber.verifyFirstNumberInSequence(testData.startingNumber);
      },
    );
  });
});
