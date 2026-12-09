import {
  ACQUISITION_METHOD_NAMES,
  ACTION_NAMES_IN_ACTION_PROFILE,
  APPLICATION_NAMES,
  DEFAULT_ACTION_PROFILE_NAMES,
  EXISTING_RECORD_NAMES,
  FOLIO_RECORD_TYPE,
  INSTANCE_STATUS_TERM_NAMES,
  JOB_STATUS_NAMES,
  LOCATION_NAMES,
  ORDER_FORMAT_NAMES_IN_PROFILE,
  ORDER_STATUSES,
  ORDER_SYSTEM_CLOSING_REASONS,
  RECORD_STATUSES,
} from '../../../../support/constants';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import DataImport from '../../../../support/fragments/data_import/dataImport';
import JobProfiles from '../../../../support/fragments/data_import/job_profiles/jobProfiles';
import NewJobProfile from '../../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../../support/fragments/data_import/logs/logs';
import { InventoryInstances } from '../../../../support/fragments/inventory';
import InstanceRecordView from '../../../../support/fragments/inventory/instanceRecordView';
import OrderLines from '../../../../support/fragments/orders/orderLines';
import Orders from '../../../../support/fragments/orders/orders';
import NewOrganization from '../../../../support/fragments/organizations/newOrganization';
import Organizations from '../../../../support/fragments/organizations/organizations';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
  MatchProfiles as SettingsMatchProfiles,
} from '../../../../support/fragments/settings/dataImport';
import FieldMappingProfileView from '../../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfileView';
import FieldMappingProfiles from '../../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfiles';
import NewFieldMappingProfile from '../../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import MatchProfiles from '../../../../support/fragments/settings/dataImport/matchProfiles/matchProfiles';
import NewMatchProfile from '../../../../support/fragments/settings/dataImport/matchProfiles/newMatchProfile';
import SettingsDataImport, {
  SETTINGS_TABS,
} from '../../../../support/fragments/settings/dataImport/settingsDataImport';
import SettingsMenu from '../../../../support/fragments/settingsMenu';
import TopMenuNavigation from '../../../../support/fragments/topMenuNavigation';
import Users from '../../../../support/fragments/users/users';
import FileManager from '../../../../support/utils/fileManager';
import getRandomPostfix, { randomNDigitNumber } from '../../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing MARC Bib files', () => {
    describe('Orders', () => {
      let preconditionUser;
      let user;
      let organizationId;
      let orderId;
      let instanceId;
      const randomPostfix = getRandomPostfix();
      const organization = {
        ...NewOrganization.getDefaultOrganization(),
        name: `AT_C436866_Organization_${randomPostfix}`,
        code: `AT_C436866_${randomPostfix}`,
      };
      const userCapabilitySets = [
        CapabilitySets.uiDataImportSettingsManage,
        CapabilitySets.uiDataImport,
        CapabilitySets.uiOrganizationsView,
        CapabilitySets.uiInventory,
        CapabilitySets.uiOrdersOrdersView,
      ];
      // The instance keeps the title from the 245 field of the imported file
      const instanceTitle = 'AT_C436866_Capitalism and the camera';
      const vendorReferenceNumber = `AT436866${randomNDigitNumber(8)}`;
      const filePath = 'marcBibC436866.mrc';
      const editedMarcFileNameForCreate = `AT_C436866_EditedMarcFileForCreate_${randomPostfix}.mrc`;
      const editedMarcFileNameForUpdate = `AT_C436866_EditedMarcFileForUpdate_${randomPostfix}.mrc`;
      const marcFileNameForCreate = `AT_C436866_MarcFileForCreate_${randomPostfix}.mrc`;
      const marcFileNameForUpdate = `AT_C436866_MarcFileForUpdate_${randomPostfix}.mrc`;
      // Profiles for the precondition: import of the file creates an open order with an instance
      const orderMappingProfile = {
        name: `AT_C436866_OpenOrder_MappingProfile_${randomPostfix}`,
        typeValue: FOLIO_RECORD_TYPE.ORDER,
        orderStatus: ORDER_STATUSES.OPEN,
        approved: true,
        vendor: organization.name,
        title: '245$a',
        acquisitionMethod: ACQUISITION_METHOD_NAMES.PURCHASE_AT_VENDOR_SYSTEM,
        orderFormat: ORDER_FORMAT_NAMES_IN_PROFILE.PHYSICAL_RESOURCE,
        receivingWorkflow: 'Synchronized',
        physicalUnitPrice: '"20"',
        quantityPhysical: '"1"',
        currency: 'USD',
        vendorReferenceNumber: '980$c',
        vendorReferenceType: 'Vendor order reference number',
        locationName: `"${LOCATION_NAMES.ANNEX}"`,
        locationQuantityPhysical: '"1"',
      };
      const orderActionProfile = {
        typeValue: FOLIO_RECORD_TYPE.ORDER,
        name: `AT_C436866_OpenOrder_ActionProfile_${randomPostfix}`,
      };
      const jobProfileForCreate = {
        ...NewJobProfile.defaultJobProfile,
        profileName: `AT_C436866_OpenOrderWithInstance_JobProfile_${randomPostfix}`,
      };
      // Profiles for the test: update of the instance using POL and VRN matches
      const mappingProfile = {
        name: `AT_C436866_UpdateInstanceForOrder_MappingProfile_${randomPostfix}`,
        typeValue: FOLIO_RECORD_TYPE.INSTANCE,
        catalogedDate: '###TODAY###',
        instanceStatusTerm: INSTANCE_STATUS_TERM_NAMES.OTHER,
        // statisticalCode (value for the mapping profile) and statisticalCodeUI (name shown in the
        // instance) are taken from an existing statistical code in the "before" hook
      };
      const actionProfile = {
        typeValue: FOLIO_RECORD_TYPE.INSTANCE,
        name: `AT_C436866_UpdateInstanceForOrder_ActionProfile_${randomPostfix}`,
        action: ACTION_NAMES_IN_ACTION_PROFILE.UPDATE,
      };
      const vrnMatchProfile = {
        profileName: `AT_C436866_VRNSubmatch_MatchProfile_${randomPostfix}`,
        incomingRecordFields: {
          field: '980',
          subfield: 'c',
        },
        matchCriterion: 'Exactly matches',
        existingRecordType: EXISTING_RECORD_NAMES.INSTANCE,
        instanceOption: NewMatchProfile.optionsList.vrn,
      };
      const polMatchProfile = {
        profileName: `AT_C436866_POLMatch_MatchProfile_${randomPostfix}`,
        incomingRecordFields: {
          field: '980',
          subfield: 'a',
        },
        matchCriterion: 'Exactly matches',
        existingRecordType: EXISTING_RECORD_NAMES.INSTANCE,
        instanceOption: NewMatchProfile.optionsList.pol,
      };
      const jobProfile = {
        ...NewJobProfile.defaultJobProfile,
        profileName: `AT_C436866_UpdateInstanceVRNAndPOL_JobProfile_${randomPostfix}`,
      };

      before('Create open order with instance by import, cancel it, create user and login', () => {
        cy.getAdminToken();
        // Take an existing statistical code for the instance mapping profile
        cy.getStatisticalCodes({ limit: 1 }).then((statisticalCodes) => {
          const statisticalCode = statisticalCodes[0];

          cy.getStatisticalCodeTypes({ limit: 200 }).then((statisticalCodeTypes) => {
            const typeName = statisticalCodeTypes.find(
              (type) => type.id === statisticalCode.statisticalCodeTypeId,
            ).name;

            mappingProfile.statisticalCode = `${typeName}: ${statisticalCode.code} - ${statisticalCode.name}`;
            mappingProfile.statisticalCodeUI = statisticalCode.name;
          });
        });

        // Precondition file: unique 980$c (VRN) and 980$a values
        Organizations.createOrganizationViaApi(organization).then((response) => {
          organizationId = response;
        });
        DataImport.editMarcFieldsInAllRecords(filePath, editedMarcFileNameForCreate, {
          editFields: [
            {
              tag: '980',
              content: `$a ${randomNDigitNumber(5)}-1 $c ${vendorReferenceNumber}`,
            },
          ],
        });

        // Import the file to create an open order with an instance
        cy.createTempUser([]).then((userProperties) => {
          preconditionUser = userProperties;
          cy.assignCapabilitiesToExistingUser(preconditionUser.userId, [], userCapabilitySets);

          cy.login(preconditionUser.username, preconditionUser.password, {
            path: SettingsMenu.mappingProfilePath,
            waiter: FieldMappingProfiles.waitLoading,
          });

          FieldMappingProfiles.createOrderMappingProfile(orderMappingProfile);
          FieldMappingProfiles.checkMappingProfilePresented(orderMappingProfile.name);

          SettingsDataImport.selectSettingsTab(SETTINGS_TABS.ACTION_PROFILES);
          SettingsActionProfiles.create(orderActionProfile, orderMappingProfile.name);
          SettingsActionProfiles.checkActionProfilePresented(orderActionProfile.name);

          SettingsDataImport.selectSettingsTab(SETTINGS_TABS.JOB_PROFILES);
          JobProfiles.createJobProfile(jobProfileForCreate);
          NewJobProfile.linkActionProfile(orderActionProfile);
          NewJobProfile.linkActionProfileByName(DEFAULT_ACTION_PROFILE_NAMES.CREATE_INSTANCE);
          NewJobProfile.saveAndClose();
          JobProfiles.checkJobProfilePresented(jobProfileForCreate.profileName);

          DataImport.uploadFileViaApi(
            editedMarcFileNameForCreate,
            marcFileNameForCreate,
            jobProfileForCreate.profileName,
          ).then((response) => {
            instanceId = response[0].instance.id;
          });
        });

        // Find the POL of the imported order, cancel the order and put the POL number into 980$a
        cy.getAdminToken();
        cy.then(() => {
          OrderLines.getOrderLineViaApi({ query: `instanceId=="${instanceId}"` }).then(
            (orderLines) => {
              orderId = orderLines[0].purchaseOrderId;

              Orders.getOrderByIdViaApi(orderId).then((order) => {
                Orders.updateOrderViaApi({
                  ...order,
                  // The imported order can come back without a vendor, which the update rejects
                  vendor: order.vendor || organizationId,
                  workflowStatus: ORDER_STATUSES.CLOSED,
                  closeReason: { reason: ORDER_SYSTEM_CLOSING_REASONS.CANCELLED },
                });
              });

              DataImport.editMarcFieldsInAllRecords(
                editedMarcFileNameForCreate,
                editedMarcFileNameForUpdate,
                {
                  editFields: [
                    {
                      tag: '980',
                      content: `$a ${orderLines[0].poLineNumber} $c ${vendorReferenceNumber}`,
                    },
                  ],
                },
              );
            },
          );
        });

        cy.createTempUser([]).then((userProperties) => {
          user = userProperties;
          cy.assignCapabilitiesToExistingUser(user.userId, [], userCapabilitySets);

          cy.login(user.username, user.password, {
            path: SettingsMenu.mappingProfilePath,
            waiter: FieldMappingProfiles.waitLoading,
          });
        });
      });

      after('Delete test data', () => {
        cy.getAdminToken(false);
        if (preconditionUser) {
          Users.deleteViaApi(preconditionUser.userId);
        }
        if (user) {
          Users.deleteViaApi(user.userId);
        }
        SettingsJobProfiles.deleteJobProfileByNameViaApi(jobProfile.profileName);
        SettingsJobProfiles.deleteJobProfileByNameViaApi(jobProfileForCreate.profileName);
        SettingsMatchProfiles.deleteMatchProfileByNameViaApi(vrnMatchProfile.profileName);
        SettingsMatchProfiles.deleteMatchProfileByNameViaApi(polMatchProfile.profileName);
        SettingsActionProfiles.deleteActionProfileByNameViaApi(actionProfile.name);
        SettingsActionProfiles.deleteActionProfileByNameViaApi(orderActionProfile.name);
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(mappingProfile.name);
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(orderMappingProfile.name);

        if (orderId) {
          Orders.deleteOrderViaApi(orderId);
        }
        Organizations.deleteOrganizationViaApi(organizationId);
        if (instanceId) {
          InventoryInstances.deleteInstanceAndItsHoldingsAndItemsViaApi(instanceId);
        }
        FileManager.deleteFile(`cypress/fixtures/${editedMarcFileNameForCreate}`);
        FileManager.deleteFile(`cypress/fixtures/${editedMarcFileNameForUpdate}`);
      });

      it(
        'C436866 Check the update of Orders Instance using match by POL and VRN (thunderjet)',
        { tags: ['extendedPath', 'thunderjet', 'C436866'] },
        () => {
          // Steps 1-2: Create the field mapping profile for updating the instance
          FieldMappingProfiles.openNewMappingProfileForm();
          NewFieldMappingProfile.fillSummaryInMappingProfile(mappingProfile);
          NewFieldMappingProfile.fillCatalogedDate(mappingProfile.catalogedDate);
          NewFieldMappingProfile.fillInstanceStatusTerm(mappingProfile.instanceStatusTerm);
          NewFieldMappingProfile.addStatisticalCode(mappingProfile.statisticalCode, 8);
          NewFieldMappingProfile.save();
          FieldMappingProfileView.closeViewMode(mappingProfile.name);
          FieldMappingProfiles.checkMappingProfilePresented(mappingProfile.name);

          // Steps 3-4: Create the action profile linked to the mapping profile
          SettingsDataImport.selectSettingsTab(SETTINGS_TABS.ACTION_PROFILES);
          SettingsActionProfiles.create(actionProfile, mappingProfile.name);
          SettingsActionProfiles.checkActionProfilePresented(actionProfile.name);

          // Steps 5-7: Create the VRN and POL match profiles
          SettingsDataImport.selectSettingsTab(SETTINGS_TABS.MATCH_PROFILES);
          MatchProfiles.createMatchProfile(vrnMatchProfile);
          MatchProfiles.checkMatchProfilePresented(vrnMatchProfile.profileName);
          cy.wait(1000);
          MatchProfiles.createMatchProfile(polMatchProfile);
          MatchProfiles.checkMatchProfilePresented(polMatchProfile.profileName);

          // Steps 8-9: Create the job profile: POL match -> VRN submatch -> update instance
          SettingsDataImport.selectSettingsTab(SETTINGS_TABS.JOB_PROFILES);
          JobProfiles.createJobProfile(jobProfile);
          NewJobProfile.linkMatchProfile(polMatchProfile.profileName);
          NewJobProfile.linkMatchProfileForMatches(vrnMatchProfile.profileName);
          NewJobProfile.linkActionProfileForMatches(actionProfile.name);
          NewJobProfile.saveAndClose();
          JobProfiles.checkJobProfilePresented(jobProfile.profileName);

          // Step 10: Upload the MARC file with the POL number and the VRN of the imported order
          TopMenuNavigation.navigateToApp(APPLICATION_NAMES.DATA_IMPORT);
          DataImport.verifyUploadState();
          DataImport.uploadFile(editedMarcFileNameForUpdate, marcFileNameForUpdate);
          JobProfiles.waitFileIsUploaded();

          // Step 11: Run the import with the created job profile
          JobProfiles.search(jobProfile.profileName);
          JobProfiles.runImportFile();

          // Step 12: Check the job is completed, the instance has status "Updated" and no errors
          Logs.waitFileIsImported(marcFileNameForUpdate);
          Logs.checkJobStatus(marcFileNameForUpdate, JOB_STATUS_NAMES.COMPLETED);
          Logs.openFileDetails(marcFileNameForUpdate);
          FileDetails.checkStatusInColumn(
            RECORD_STATUSES.UPDATED,
            FileDetails.columnNameInResultList.instance,
          );
          // Summary table: 1 instance in the "Updated" row, 0 in the "Error" row, no errors
          FileDetails.checkInstanceQuantityInSummaryTable('1', 1);
          FileDetails.checkInstanceQuantityInSummaryTable('0', 3);
          FileDetails.checkErrorQuantityInSummaryTable('0', 3);

          // Step 13: Open the updated instance from the log and check the mapped values
          FileDetails.openInstanceInInventory(RECORD_STATUSES.UPDATED);
          InstanceRecordView.verifyInstanceIsOpened(instanceTitle);
          InstanceRecordView.verifyStatisticalCode(mappingProfile.statisticalCodeUI);
        },
      );
    });
  });
});
