import {
  ACQUISITION_METHOD_NAMES,
  APPLICATION_NAMES,
  FOLIO_RECORD_TYPE,
  JOB_STATUS_NAMES,
  ORDER_FORMAT_NAMES_IN_PROFILE,
  ORDER_LINE_ACCORDION_NAMES,
  ORDER_MAPPING_PROFILE_ACCORDION_NAMES,
  ORDER_STATUSES,
  POL_CREATE_INVENTORY_SETTINGS_VIEW,
  RECORD_STATUSES,
} from '../../../../support/constants';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import DataImport from '../../../../support/fragments/data_import/dataImport';
import JobProfiles from '../../../../support/fragments/data_import/job_profiles/jobProfiles';
import JobProfileView from '../../../../support/fragments/data_import/job_profiles/jobProfileView';
import NewJobProfile from '../../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../../support/fragments/data_import/logs/logs';
import OrderLines from '../../../../support/fragments/orders/orderLines';
import Orders from '../../../../support/fragments/orders/orders';
import NewOrganization from '../../../../support/fragments/organizations/newOrganization';
import Organizations from '../../../../support/fragments/organizations/organizations';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
} from '../../../../support/fragments/settings/dataImport';
import FieldMappingProfileView from '../../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfileView';
import FieldMappingProfiles from '../../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfiles';
import NewFieldMappingProfile from '../../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import SettingsDataImport, {
  SETTINGS_TABS,
} from '../../../../support/fragments/settings/dataImport/settingsDataImport';
import { PrefixSuffix } from '../../../../support/fragments/settings/orders/newPrefixSuffix';
import SettingsOrders from '../../../../support/fragments/settings/orders/settingsOrders';
import SettingsMenu from '../../../../support/fragments/settingsMenu';
import TopMenuNavigation from '../../../../support/fragments/topMenuNavigation';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix from '../../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    describe('Orders', () => {
      let user;
      let orderNumber;
      let organizationId;
      let prefixId;
      let suffixId;
      const randomPostfix = getRandomPostfix();
      const organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C380437_Organization_${randomPostfix}`,
        code: `AT_C380437_${randomPostfix}`,
      };
      const poPrefix = PrefixSuffix.defaultPrefix.name;
      const poSuffix = PrefixSuffix.defaultSuffix.name;
      const poLineNumber = '-1';
      const filePathForCreateOrder = 'marcBibC380437.mrc';
      const marcFileName = `AT_C380437_MarcFile_${randomPostfix}.mrc`;
      const mappingProfile = {
        name: `AT_C380437_PrefixSuffixOrder_MappingProfile_${randomPostfix}`,
        typeValue: FOLIO_RECORD_TYPE.ORDER,
        orderStatus: ORDER_STATUSES.PENDING,
        vendor: organization.name,
        title: '245$a',
        acquisitionMethod: ACQUISITION_METHOD_NAMES.PURCHASE_AT_VENDOR_SYSTEM,
        orderFormat: ORDER_FORMAT_NAMES_IN_PROFILE.PHYSICAL_RESOURCE,
        receivingWorkflow: 'Synchronized',
        physicalUnitPrice: '"20"',
        quantityPhysical: '"1"',
        currency: 'USD',
        createInventory: POL_CREATE_INVENTORY_SETTINGS_VIEW.NONE,
      };
      const mappingProfileFieldValues = [
        {
          accordion: ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
          field: 'Purchase order status*',
          value: `"${mappingProfile.orderStatus}"`,
        },
        {
          accordion: ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
          field: 'Prefix',
          value: `"${poPrefix}"`,
        },
        {
          accordion: ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
          field: 'Suffix',
          value: `"${poSuffix}"`,
        },
        {
          accordion: ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
          field: 'Vendor*',
          value: `"${mappingProfile.vendor}"`,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.ITEM_DETAILS,
          field: 'Title*',
          value: mappingProfile.title,
        },
        {
          accordion: ORDER_MAPPING_PROFILE_ACCORDION_NAMES.PO_LINE_DETAILS,
          field: 'Acquisition method*',
          value: `"${mappingProfile.acquisitionMethod}"`,
        },
        {
          accordion: ORDER_MAPPING_PROFILE_ACCORDION_NAMES.PO_LINE_DETAILS,
          field: 'Order format*',
          value: `"${mappingProfile.orderFormat}"`,
        },
        {
          accordion: ORDER_MAPPING_PROFILE_ACCORDION_NAMES.PO_LINE_DETAILS,
          field: 'Receiving workflow*',
          value: `"${mappingProfile.receivingWorkflow}"`,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.COST_DETAILS,
          field: 'Physical unit price',
          value: mappingProfile.physicalUnitPrice,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.COST_DETAILS,
          field: 'Quantity physical',
          value: mappingProfile.quantityPhysical,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.COST_DETAILS,
          field: 'Currency*',
          value: `"${mappingProfile.currency}"`,
        },
        {
          accordion: ORDER_LINE_ACCORDION_NAMES.PHYSICAL_RESOURCE_DETAILS,
          field: 'Create inventory',
          value: `"${mappingProfile.createInventory}"`,
        },
      ];
      const actionProfile = {
        typeValue: FOLIO_RECORD_TYPE.ORDER,
        name: `AT_C380437_PrefixSuffixOrder_ActionProfile_${randomPostfix}`,
      };
      const jobProfile = {
        ...NewJobProfile.defaultJobProfile,
        profileName: `AT_C380437_PrefixSuffixOrder_JobProfile_${randomPostfix}`,
      };

      before('Create organization, prefix, suffix, user and login', () => {
        cy.getAdminToken();
        Organizations.createOrganizationViaApi(organization).then((response) => {
          organizationId = response;
        });
        SettingsOrders.createPrefixViaApi(poPrefix).then((id) => {
          prefixId = id;
        });
        SettingsOrders.createSuffixViaApi(poSuffix).then((id) => {
          suffixId = id;
        });
        cy.createTempUser([]).then((userProperties) => {
          user = userProperties;
          cy.assignCapabilitiesToExistingUser(
            user.userId,
            [],
            [CapabilitySets.uiDataImportSettingsManage, CapabilitySets.uiDataImport],
          );

          cy.login(user.username, user.password, {
            path: SettingsMenu.mappingProfilePath,
            waiter: FieldMappingProfiles.waitLoading,
          });
        });
      });

      after('Delete test data', () => {
        cy.getAdminToken();
        Users.deleteViaApi(user.userId);
        SettingsJobProfiles.deleteJobProfileByNameViaApi(jobProfile.profileName);
        SettingsActionProfiles.deleteActionProfileByNameViaApi(actionProfile.name);
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(mappingProfile.name);

        if (orderNumber) {
          Orders.deleteOrderByOrderNumberViaApi(orderNumber);
        }

        Organizations.deleteOrganizationViaApi(organizationId);
        SettingsOrders.deletePrefixViaApi(prefixId);
        SettingsOrders.deleteSuffixViaApi(suffixId);
      });

      it(
        'C380437 Verify that imported order with PO prefix and suffix is created with no error (thunderjet)',
        { tags: ['extendedPath', 'thunderjet', 'C380437'] },
        () => {
          // Step 1: Open the new field mapping profile form
          FieldMappingProfiles.openNewMappingProfileForm();
          FieldMappingProfiles.checkNewMappingProfileFormIsOpened();

          // Step 2: Fill the order profile and check the populated values
          NewFieldMappingProfile.fillOrderMappingProfile(mappingProfile);
          NewFieldMappingProfile.fillTextFieldInAccordion(
            ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
            'Prefix',
            `"${poPrefix}"`,
          );
          NewFieldMappingProfile.fillTextFieldInAccordion(
            ORDER_MAPPING_PROFILE_ACCORDION_NAMES.ORDER_INFORMATION,
            'Suffix',
            `"${poSuffix}"`,
          );
          mappingProfileFieldValues.forEach(({ accordion, field, value }) => {
            NewFieldMappingProfile.verifyFieldValue(accordion, field, value);
          });

          // Step 3: Save the profile and check the toast and the prefix and suffix values
          NewFieldMappingProfile.save();
          FieldMappingProfileView.checkCalloutMessage(
            `The field mapping profile "${mappingProfile.name}" was successfully created`,
          );
          FieldMappingProfileView.checkOrderFieldsConditions([
            { label: 'Prefix', conditions: { value: `"${poPrefix}"` } },
            { label: 'Suffix', conditions: { value: `"${poSuffix}"` } },
          ]);

          // Step 4: Close the detail view of the field mapping profile
          FieldMappingProfileView.closeViewMode(mappingProfile.name);
          FieldMappingProfiles.checkMappingProfilePresented(mappingProfile.name);

          // Steps 5-7: Create the action profile linked to the mapping profile
          SettingsDataImport.selectSettingsTab(SETTINGS_TABS.ACTION_PROFILES);
          SettingsActionProfiles.create(actionProfile, mappingProfile.name);
          SettingsActionProfiles.checkCalloutMessage(
            `The action profile "${actionProfile.name}" was successfully created`,
          );
          SettingsActionProfiles.verifyActionProfileOpened();
          SettingsActionProfiles.checkActionProfilePresented(actionProfile.name);

          // Steps 8-10: Create the job profile with the action profile
          SettingsDataImport.selectSettingsTab(SETTINGS_TABS.JOB_PROFILES);
          JobProfiles.createJobProfile(jobProfile);
          NewJobProfile.linkActionProfile(actionProfile);
          NewJobProfile.saveAndClose();
          JobProfiles.checkCalloutMessage(
            `The job profile "${jobProfile.profileName}" was successfully created`,
          );
          JobProfileView.verifyJobProfileOpened();
          JobProfiles.checkJobProfilePresented(jobProfile.profileName);

          // Step 11: Go to the Data import app
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.DATA_IMPORT);
          DataImport.verifyUploadState();

          // Step 12: Upload the MARC file
          DataImport.uploadFile(filePathForCreateOrder, marcFileName);
          JobProfiles.waitFileIsUploaded();

          // Step 13: Run the import with the created job profile and check it is completed
          JobProfiles.search(jobProfile.profileName);
          JobProfiles.runImportFile();
          Logs.waitFileIsImported(marcFileName);
          Logs.checkJobStatus(marcFileName, JOB_STATUS_NAMES.COMPLETED);

          // Step 14: Open the log details
          Logs.openFileDetails(marcFileName);
          FileDetails.checkStatusInColumn(
            RECORD_STATUSES.CREATED,
            FileDetails.columnNameInResultList.order,
          );

          // Step 15: Open the created order
          FileDetails.openOrder(RECORD_STATUSES.CREATED);
          OrderLines.waitLoading();

          // Step 16: Check the prefix and suffix around the PO number in the PO line title
          // The UI shows them as <prefix><PO number><suffix>-<line number>, e.g. pref12345suff-1
          OrderLines.getAssignedPOLNumber().then((polNumber) => {
            // The imported order is stored with the prefix and suffix in its PO number
            orderNumber = polNumber.replace(/-\d+$/, '');
            const poNumberDigits = orderNumber.replace(poPrefix, '').replace(poSuffix, '');

            OrderLines.verifyOrderTitlePOL(
              `${poPrefix}${poNumberDigits}${poSuffix}${poLineNumber}`,
            );
          });
        },
      );
    });
  });
});
