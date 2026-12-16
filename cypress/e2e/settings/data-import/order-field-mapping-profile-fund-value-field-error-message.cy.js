import {
  ACQUISITION_METHOD_NAMES,
  APPLICATION_NAMES,
  FOLIO_RECORD_TYPE,
  JOB_STATUS_NAMES,
  ORDER_FORMAT_NAMES_IN_PROFILE,
  ORDER_STATUSES,
  RECORD_STATUSES,
} from '../../../support/constants';
import CapabilitySets from '../../../support/dictionary/capabilitySets';
import DataImport from '../../../support/fragments/data_import/dataImport';
import JobProfiles from '../../../support/fragments/data_import/job_profiles/jobProfiles';
import NewJobProfile from '../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../support/fragments/data_import/logs/logs';
import NewOrganization from '../../../support/fragments/organizations/newOrganization';
import Organizations from '../../../support/fragments/organizations/organizations';
import OrderLines from '../../../support/fragments/orders/orderLines';
import Orders from '../../../support/fragments/orders/orders';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
} from '../../../support/fragments/settings/dataImport';
import FieldMappingProfileView from '../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfileView';
import FieldMappingProfiles from '../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfiles';
import NewFieldMappingProfile from '../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import SettingsDataImport, {
  SETTINGS_TABS,
} from '../../../support/fragments/settings/dataImport/settingsDataImport';
import SettingsMenu from '../../../support/fragments/settingsMenu';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Settings', () => {
    let user;
    let vendorOrganizationId;
    let orderNumber;
    const randomPostfix = getRandomPostfix();
    const filePathForCreateOrder = 'marcBibC380469.mrc';
    const marcFileName = `AT_C380469_MarcFile_${randomPostfix}.mrc`;
    const vendorOrganization = {
      ...NewOrganization.getDefaultOrganization(),
      name: `AT_C380469_Organization_Vendor_${randomPostfix}`,
      code: `AT_C380469_V_${randomPostfix}`,
    };
    const fundValue = '100';
    const fundInformation = {
      fund: 'African History(AFRICAHIST)',
      expenseClass: RECORD_STATUSES.DASH,
      value: `${fundValue}%`,
      amount: '$28.31',
    };
    const mappingProfile = {
      name: `AT_C380469_FundValue_MappingProfile_${randomPostfix}`,
      typeValue: FOLIO_RECORD_TYPE.ORDER,
      orderStatus: ORDER_STATUSES.PENDING,
      vendor: vendorOrganization.name,
      title: '245$a',
      acquisitionMethod: ACQUISITION_METHOD_NAMES.PURCHASE_AT_VENDOR_SYSTEM,
      orderFormat: ORDER_FORMAT_NAMES_IN_PROFILE.PHYSICAL_RESOURCE,
      receiptStatus: 'Pending',
      paymentStatus: 'Pending',
      receivingWorkflow: 'Synchronized',
      physicalUnitPrice: '980$m',
      quantityPhysical: '980$q',
      currency: 'USD',
      createInventory: 'None',
      productId: '020$a',
      qualifier: '020$q',
      productIDType: 'ISBN',
      vendorReferenceNumber: '980$c',
      vendorReferenceType: 'Vendor order reference number',
      fundId: '980$s',
      expenseClass: '980$r',
      value: fundValue,
      quoteValue: false,
      type: '%',
    };
    const actionProfile = {
      name: `AT_C380469_FundValue_ActionProfile_${randomPostfix}`,
      typeValue: FOLIO_RECORD_TYPE.ORDER,
    };
    const jobProfile = {
      ...NewJobProfile.defaultJobProfile,
      profileName: `AT_C380469_FundValue_JobProfile_${randomPostfix}`,
    };

    before('Create vendor organization, user and login', () => {
      cy.getAdminToken();
      Organizations.createOrganizationViaApi(vendorOrganization).then((id) => {
        vendorOrganizationId = id;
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
        Orders.getOrdersApi({ limit: 1, query: `"poNumber"=="${orderNumber}"` }).then((orders) => {
          Orders.deleteOrderViaApi(orders[0].id);
        });
      }
      Organizations.deleteOrganizationViaApi(vendorOrganizationId);
    });

    // Fails on Umbrellaleaf due to the issue UIDATIMP-1800
    it(
      'C380469 Order field mapping profile: check UI fix and error message for the fund "Value" field (thunderjet)',
      { tags: ['extendedPath', 'thunderjet', 'C380469'] },
      () => {
        // Steps 1-5: Open the new field mapping profile form and populate the order fields,
        // including product ID, vendor reference number and fund distribution (Value without quotes)
        FieldMappingProfiles.openNewMappingProfileForm();
        NewFieldMappingProfile.fillOrderMappingProfile(mappingProfile);

        // Step 6: Save the profile and check the quotation marks error under the "Value" field
        NewFieldMappingProfile.save();
        NewFieldMappingProfile.verifyFundDistributionValueError(true);

        // Step 7: Add quotation marks in the "Value" field and check the error disappears
        NewFieldMappingProfile.fillFundDistributionValue(`"${fundValue}"`);
        NewFieldMappingProfile.verifyFundDistributionValueError(false);

        // Step 8: Save the profile and check its detail view
        NewFieldMappingProfile.save();

        FieldMappingProfileView.verifyMappingProfileOpened();
        FieldMappingProfileView.checkCalloutMessage(
          `The field mapping profile "${mappingProfile.name}" was successfully created`,
        );
        FieldMappingProfileView.verifyFundDistributionValue(` "${fundValue}"% `);

        // Step 9: Close the detail view of the field mapping profile
        FieldMappingProfileView.closeViewMode(mappingProfile.name);
        FieldMappingProfiles.checkMappingProfilePresented(mappingProfile.name);

        // Steps 10-12: Create the action profile linked to the mapping profile
        SettingsDataImport.selectSettingsTab(SETTINGS_TABS.ACTION_PROFILES);
        SettingsActionProfiles.create(actionProfile, mappingProfile.name);
        SettingsActionProfiles.checkActionProfilePresented(actionProfile.name);

        // Steps 13-15: Create the job profile with the action profile attached
        SettingsDataImport.selectSettingsTab(SETTINGS_TABS.JOB_PROFILES);
        JobProfiles.createJobProfile(jobProfile);
        NewJobProfile.linkActionProfile(actionProfile);
        NewJobProfile.saveAndClose();
        JobProfiles.checkJobProfilePresented(jobProfile.profileName);

        // Steps 16-17: Open Data import app and upload the MARC file
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.DATA_IMPORT);
        DataImport.verifyUploadState();
        DataImport.uploadFile(filePathForCreateOrder, marcFileName);
        JobProfiles.waitFileIsUploaded();

        // Step 18: Run the import with the created job profile and check it is completed
        JobProfiles.search(jobProfile.profileName);
        JobProfiles.runImportFile();
        Logs.waitFileIsImported(marcFileName);
        Logs.checkJobStatus(marcFileName, JOB_STATUS_NAMES.COMPLETED);

        // Step 19: Open the log details
        Logs.openFileDetails(marcFileName);

        // Step 20: Open the created order line via the "Created" hotlink
        FileDetails.openOrder(RECORD_STATUSES.CREATED);
        OrderLines.waitLoading();
        OrderLines.getAssignedPOLNumber().then((polNumber) => {
          orderNumber = polNumber.replace(/-\d+$/, '');
        });

        // Step 21: Check the fund "Value" on the "Fund distribution" section
        OrderLines.checkFundAndExpenseClassPopulated(fundInformation);
      },
    );
  });
});
