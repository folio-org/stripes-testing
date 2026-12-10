import {
  FOLIO_RECORD_TYPE,
  ORDER_LINE_ACCORDION_NAMES,
  ORDER_LINE_INFORMATION_SUB_ACCORDIONS,
  ORDER_MAPPING_PROFILE_ACCEPTED_VALUES,
  ORDER_MAPPING_PROFILE_ACCORDION_NAMES,
  ORDER_MAPPING_PROFILE_DEFAULT_VALUES,
  ORDER_MAPPING_PROFILE_FIELDS,
  ORDER_TYPES,
  RECORD_STATUSES,
} from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import FieldMappingProfileEditForm from '../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfileEditForm';
import FieldMappingProfileView from '../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfileView';
import FieldMappingProfiles from '../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfiles';
import NewFieldMappingProfile from '../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import OrderLinesLimit from '../../../support/fragments/settings/orders/orderLinesLimit';
import SettingsMenu from '../../../support/fragments/settingsMenu';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Settings', () => {
    let user;
    // The tenant applies a limit of 1 when "Purchase order lines limit" is not configured
    let purchaseOrderLinesLimit = '1';
    const mappingProfileName = `AT_C366575_MappingProfile_${getRandomPostfix()}`;

    before('Create test user and login', () => {
      cy.getAdminToken();
      OrderLinesLimit.getPOLLimit().then((settings) => {
        if (settings.length) {
          purchaseOrderLinesLimit = settings[0].value;
        }
      });
      cy.createTempUser([Permissions.settingsDataImportEnabled.gui]).then((userProperties) => {
        user = userProperties;

        cy.login(user.username, user.password, {
          path: SettingsMenu.mappingProfilePath,
          waiter: FieldMappingProfiles.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken();
      Users.deleteViaApi(user.userId);
    });

    it(
      'C366575 Verify Order PO and POL field mapping profile (thunderjet)',
      { tags: ['extendedPath', 'thunderjet', 'C366575'] },
      () => {
        // Step 1: Open "New field mapping profile" page
        FieldMappingProfiles.openNewMappingProfileForm();
        NewFieldMappingProfile.waitLoading();

        // Step 2: Populate Name, Incoming record type, FOLIO record type and check the form
        NewFieldMappingProfile.addName(mappingProfileName);
        NewFieldMappingProfile.addIncomingRecordType(FOLIO_RECORD_TYPE.MARCBIBLIOGRAPHIC);
        NewFieldMappingProfile.addFolioRecordType(FOLIO_RECORD_TYPE.ORDER);
        FieldMappingProfileEditForm.verifyFormView({ type: 'ORDER' });
        FieldMappingProfileView.verifyAccordionByNameExpanded(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.DETAILS,
        );
        FieldMappingProfileView.verifyAccordionByNameExpanded(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
        );
        FieldMappingProfileView.verifyAccordionByNameExpanded(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_LINE_INFORMATION,
        );
        FieldMappingProfileView.verifyAccordionByNameExpanded(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ASSOCIATED_ACTION_PROFILES,
        );
        FieldMappingProfileView.collapseAll();
        FieldMappingProfileView.expandAll();
        FieldMappingProfileEditForm.checkButtonsConditions([
          { label: 'Close', conditions: { disabled: false } },
          { label: 'Save as profile & Close', conditions: { disabled: false } },
        ]);

        // Step 3: Check "Order information" accordion
        NewFieldMappingProfile.verifyFieldsInAccordion(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
          ORDER_MAPPING_PROFILE_FIELDS.ORDER_INFORMATION,
        );
        NewFieldMappingProfile.verifyCheckboxUnchecked(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
          'Approved',
        );
        NewFieldMappingProfile.verifyCheckboxUnchecked(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
          'Manual',
        );
        NewFieldMappingProfile.verifyOrganizationLookUpButtonEnabled(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
        );
        NewFieldMappingProfile.verifyOrganizationLookUpModalOpens(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
        );
        NewFieldMappingProfile.verifyAssignedToUserLookUp();
        NewFieldMappingProfile.verifyDefaultPurchaseOrderLinesLimit(`"${purchaseOrderLinesLimit}"`);
        NewFieldMappingProfile.verifyFieldValue(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
          'Order type*',
          `"${ORDER_TYPES.ONE_TIME_API}"`,
          { isDisabled: true },
        );
        FieldMappingProfileEditForm.checkFieldsConditions([
          {
            label: 'Order information -> Bill to address',
            conditions: { value: RECORD_STATUSES.DASH },
          },
          {
            label: 'Order information -> Ship to address',
            conditions: { value: RECORD_STATUSES.DASH },
          },
        ]);
        NewFieldMappingProfile.verifyAcceptedValuesOptions(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
          'Re-encumber',
          ORDER_MAPPING_PROFILE_ACCEPTED_VALUES.BOOLEAN,
        );
        NewFieldMappingProfile.verifyAddButtonRevealsFields(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
          'Add note',
          ['Note'],
        );

        // Step 4: Check "Order line information" accordion
        NewFieldMappingProfile.verifyFieldsInAccordion(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_LINE_INFORMATION,
          ORDER_LINE_INFORMATION_SUB_ACCORDIONS,
        );

        // Step 5: Check "Item details" sub-accordion
        NewFieldMappingProfile.verifyFieldsInAccordion(
          ORDER_LINE_ACCORDION_NAMES.ITEM_DETAILS,
          ORDER_MAPPING_PROFILE_FIELDS.ITEM_DETAILS,
        );

        NewFieldMappingProfile.verifyAcceptedValuesOptions(
          ORDER_LINE_ACCORDION_NAMES.ITEM_DETAILS,
          'Must acknowledge receiving note',
          ORDER_MAPPING_PROFILE_ACCEPTED_VALUES.BOOLEAN,
        );

        // Step 6: Click "Add contributor" button
        NewFieldMappingProfile.verifyAddButtonRevealsFields(
          ORDER_LINE_ACCORDION_NAMES.ITEM_DETAILS,
          'Add contributor',
          ['Contributor', 'Contributor type'],
        );

        // Step 7: Click "Add product ID and product ID type" button
        NewFieldMappingProfile.verifyAddButtonRevealsFields(
          ORDER_LINE_ACCORDION_NAMES.ITEM_DETAILS,
          'Add product ID and product ID type',
          ['Product ID', 'Qualifier', 'Product ID type'],
        );

        // Step 8: Check "PO line details" sub-accordion
        NewFieldMappingProfile.verifyFieldsInAccordion(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.PO_LINE_DETAILS,
          ORDER_MAPPING_PROFILE_FIELDS.PO_LINE_DETAILS,
        );
        NewFieldMappingProfile.verifyCheckboxUnchecked(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.PO_LINE_DETAILS,
          'Automatic export',
        );
        FieldMappingProfileEditForm.checkFieldsConditions([
          {
            label: 'PO line details -> POL number',
            conditions: { value: RECORD_STATUSES.DASH },
          },
          {
            label: 'PO line details -> Created on',
            conditions: { value: RECORD_STATUSES.DASH },
          },
          {
            label: 'PO line details -> Source',
            conditions: { value: ORDER_MAPPING_PROFILE_DEFAULT_VALUES.SOURCE },
          },
        ]);
        NewFieldMappingProfile.verifyAcceptedValuesOptions(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.PO_LINE_DETAILS,
          'Payment status',
          ORDER_MAPPING_PROFILE_ACCEPTED_VALUES.PAYMENT_STATUS,
        );
        ['Cancellation restriction', 'Rush'].forEach((fieldLabel) => {
          NewFieldMappingProfile.verifyAcceptedValuesOptions(
            ORDER_MAPPING_PROFILE_ACCORDION_NAMES.PO_LINE_DETAILS,
            fieldLabel,
            ORDER_MAPPING_PROFILE_ACCEPTED_VALUES.BOOLEAN,
          );
        });
        NewFieldMappingProfile.verifyAcceptedValuesOptions(
          ORDER_MAPPING_PROFILE_ACCORDION_NAMES.PO_LINE_DETAILS,
          'Receiving workflow',
          ORDER_MAPPING_PROFILE_ACCEPTED_VALUES.RECEIVING_WORKFLOW,
        );

        // Step 9: Check "Donor information" sub-accordion
        NewFieldMappingProfile.verifyFieldsInAccordion(
          ORDER_LINE_ACCORDION_NAMES.DONOR_INFORMATION,
          ['Add donor'],
        );

        // Step 10: Click "Add donor" button
        NewFieldMappingProfile.verifyAddButtonRevealsFields(
          ORDER_LINE_ACCORDION_NAMES.DONOR_INFORMATION,
          'Add donor',
          ['Donor'],
          { isRepeatable: false },
        );
        NewFieldMappingProfile.verifyOrganizationLookUpButtonEnabled(
          ORDER_LINE_ACCORDION_NAMES.DONOR_INFORMATION,
          'Donor look-up',
        );
        NewFieldMappingProfile.verifyDonorLookUpModalOpens();

        // Step 11: Check "Vendor" sub-accordion
        NewFieldMappingProfile.verifyFieldsInAccordion(
          ORDER_LINE_ACCORDION_NAMES.VENDOR,
          ORDER_MAPPING_PROFILE_FIELDS.VENDOR,
        );

        // Step 12: Click "Add vendor reference number" button
        NewFieldMappingProfile.verifyAddButtonRevealsFields(
          ORDER_LINE_ACCORDION_NAMES.VENDOR,
          'Add vendor reference number',
          ['Vendor reference number', 'Vendor reference type'],
        );

        // Step 13: Check "Cost details" sub-accordion
        NewFieldMappingProfile.verifyFieldsInAccordion(
          ORDER_LINE_ACCORDION_NAMES.COST_DETAILS,
          ORDER_MAPPING_PROFILE_FIELDS.COST_DETAILS,
        );
        NewFieldMappingProfile.verifyCheckboxUnchecked(
          ORDER_LINE_ACCORDION_NAMES.COST_DETAILS,
          'Use set exchange rate',
        );
        NewFieldMappingProfile.verifyFieldEnabled(
          ORDER_LINE_ACCORDION_NAMES.COST_DETAILS,
          'Set exchange rate',
        );
        NewFieldMappingProfile.verifyTypeToggleSelected(
          ORDER_LINE_ACCORDION_NAMES.COST_DETAILS,
          ORDER_MAPPING_PROFILE_DEFAULT_VALUES.TYPE_TOGGLE,
        );

        // Step 14: Check "Fund distribution" sub-accordion
        NewFieldMappingProfile.verifyFieldsInAccordion(
          ORDER_LINE_ACCORDION_NAMES.FUND_DISTRIBUTION,
          ['Add fund distribution'],
        );

        // Step 15: Click "Add fund distribution" button
        NewFieldMappingProfile.verifyAddButtonRevealsFields(
          ORDER_LINE_ACCORDION_NAMES.FUND_DISTRIBUTION,
          'Add fund distribution',
          ['Fund ID', 'Expense class', 'Value', 'Type'],
        );
        NewFieldMappingProfile.verifyTypeToggleSelected(
          ORDER_LINE_ACCORDION_NAMES.FUND_DISTRIBUTION,
          ORDER_MAPPING_PROFILE_DEFAULT_VALUES.TYPE_TOGGLE,
        );

        // Step 16: Check "Location" sub-accordion
        NewFieldMappingProfile.verifyFieldsInAccordion(ORDER_LINE_ACCORDION_NAMES.LOCATION, [
          'Add location',
        ]);

        // Step 17: Click "Add location" button
        NewFieldMappingProfile.verifyAddButtonRevealsFields(
          ORDER_LINE_ACCORDION_NAMES.LOCATION,
          'Add location',
          ['Name (code)', 'Quantity physical', 'Quantity electronic'],
        );

        // Step 18: Check "Physical resource details" sub-accordion
        NewFieldMappingProfile.verifyFieldsInAccordion(
          ORDER_LINE_ACCORDION_NAMES.PHYSICAL_RESOURCE_DETAILS,
          ORDER_MAPPING_PROFILE_FIELDS.PHYSICAL_RESOURCE_DETAILS,
        );
        NewFieldMappingProfile.verifyOrganizationLookUpButtonEnabled(
          ORDER_LINE_ACCORDION_NAMES.PHYSICAL_RESOURCE_DETAILS,
        );
        NewFieldMappingProfile.verifyOrganizationLookUpModalOpens(
          ORDER_LINE_ACCORDION_NAMES.PHYSICAL_RESOURCE_DETAILS,
        );
        NewFieldMappingProfile.verifyAcceptedValuesOptions(
          ORDER_LINE_ACCORDION_NAMES.PHYSICAL_RESOURCE_DETAILS,
          'Create inventory',
          ORDER_MAPPING_PROFILE_ACCEPTED_VALUES.CREATE_INVENTORY,
        );

        // Step 19: Click "Add volume" button
        NewFieldMappingProfile.verifyAddButtonRevealsFields(
          ORDER_LINE_ACCORDION_NAMES.PHYSICAL_RESOURCE_DETAILS,
          'Add volume',
          ['Volume'],
        );

        // Step 20: Check "E-resources details" sub-accordion
        NewFieldMappingProfile.verifyFieldsInAccordion(
          ORDER_LINE_ACCORDION_NAMES.E_RESOURCES_DETAILS,
          ORDER_MAPPING_PROFILE_FIELDS.E_RESOURCES_DETAILS,
        );
        NewFieldMappingProfile.verifyCheckboxUnchecked(
          ORDER_LINE_ACCORDION_NAMES.E_RESOURCES_DETAILS,
          'Activation status',
        );
        NewFieldMappingProfile.verifyCheckboxUnchecked(
          ORDER_LINE_ACCORDION_NAMES.E_RESOURCES_DETAILS,
          'Trial',
        );
        NewFieldMappingProfile.verifyOrganizationLookUpButtonEnabled(
          ORDER_LINE_ACCORDION_NAMES.E_RESOURCES_DETAILS,
        );
        NewFieldMappingProfile.verifyOrganizationLookUpModalOpens(
          ORDER_LINE_ACCORDION_NAMES.E_RESOURCES_DETAILS,
        );
        NewFieldMappingProfile.verifyAcceptedValuesOptions(
          ORDER_LINE_ACCORDION_NAMES.E_RESOURCES_DETAILS,
          'Create inventory',
          ORDER_MAPPING_PROFILE_ACCEPTED_VALUES.CREATE_INVENTORY,
        );
      },
    );
  });
});
