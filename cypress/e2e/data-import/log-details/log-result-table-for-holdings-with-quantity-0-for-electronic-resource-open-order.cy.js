import {
  DEFAULT_ACTION_PROFILE_NAMES,
  EXISTING_RECORD_NAMES,
  JOB_STATUS_NAMES,
  ORDER_FORMAT_NAMES_IN_PROFILE,
  ORDER_STATUSES,
  RECORD_STATUSES,
} from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import DataImport from '../../../support/fragments/data_import/dataImport';
import JobProfiles from '../../../support/fragments/data_import/job_profiles/jobProfiles';
import NewJobProfile from '../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../support/fragments/data_import/logs/logs';
import InventoryInstances from '../../../support/fragments/inventory/inventoryInstances';
import OrderLines from '../../../support/fragments/orders/orderLines';
import Orders from '../../../support/fragments/orders/orders';
import Organizations from '../../../support/fragments/organizations/organizations';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
} from '../../../support/fragments/settings/dataImport';
import NewActionProfile from '../../../support/fragments/settings/dataImport/actionProfiles/newActionProfile';
import FieldMappingProfiles from '../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfiles';
import NewFieldMappingProfile from '../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Log details', () => {
    describe('Orders', () => {
      const postfix = getRandomPostfix();
      const quantityElectronic = '5';
      const testData = {
        instanceTitle: `AT_C451587_MarcBibInstance_${postfix}`,
        marcFileName: `AT_C451587_MarcFile_${postfix}.mrc`,
        uploadedFileName: `AT_C451587_Upload_${postfix}.mrc`,
        user: {},
      };
      const orderMappingProfileName = `AT_C451587_OrderMappingProfile_${postfix}`;
      const holdingsMappingProfileName = `AT_C451587_HoldingsMappingProfile_${postfix}`;
      const orderActionProfile = {
        name: `AT_C451587_OrderActionProfile_${postfix}`,
        action: 'CREATE',
        folioRecordType: EXISTING_RECORD_NAMES.ORDER,
      };
      const holdingsActionProfile = {
        name: `AT_C451587_HoldingsActionProfile_${postfix}`,
        action: 'CREATE',
        folioRecordType: EXISTING_RECORD_NAMES.HOLDINGS,
      };
      const jobProfile = { name: `AT_C451587_JobProfile_${postfix}` };

      before('Create test data and login', () => {
        cy.getAdminToken();
        InventoryInstances.deleteFullInstancesByTitleViaApi('C451587_');

        // Precondition: the MARC bib file for the open order
        DataImport.createMarcFile({
          fileName: testData.marcFileName,
          fields: [{ tag: '245', content: `$a ${testData.instanceTitle}`, indicators: ['1', '0'] }],
        });

        // The reference data is fetched from the env: the oldest location (an order can't map the
        // data created in the last hour, MODORDERS-1488), the reusable vendor, any acquisition method
        cy.getLocations({ limit: 1, query: 'isActive=true sortby metadata.createdDate' }).then(
          (location) => {
            testData.location = location;
          },
        );
        Organizations.getOrCreateVendorOrg(Cypress.env('OKAPI_TENANT')).then((organization) => {
          testData.vendorId = organization.id;
        });
        cy.getAcquisitionMethodsApi({ limit: 1 }).then(({ body }) => {
          testData.acquisitionMethod = body.acquisitionMethods[0].value;
        });

        // Steps 1-11: the profiles - Order (open, electronic resource, quantity 5), Holdings
        // and the job profile "Order -> Create instance -> Holdings"
        cy.then(() => {
          const orderMappingProfile = FieldMappingProfiles.getOrderMappingProfile({
            name: orderMappingProfileName,
            orderStatus: ORDER_STATUSES.OPEN,
            approved: true,
            vendorId: testData.vendorId,
            title: '245$a',
            acquisitionMethod: testData.acquisitionMethod,
            orderFormat: ORDER_FORMAT_NAMES_IN_PROFILE.ELECTRONIC_RESOURCE,
            currency: 'USD',
            electronicUnitPrice: '25',
            quantityElectronic,
            location: {
              name: `${testData.location.name} (${testData.location.code})`,
              quantityElectronic,
            },
          });

          FieldMappingProfiles.createMappingProfileViaApi(orderMappingProfile);
          NewActionProfile.createActionProfileViaApi(
            orderActionProfile,
            orderMappingProfile.profile.id,
          ).then((actionProfileResponse) => {
            testData.orderActionProfileId = actionProfileResponse.body.id;
          });
          NewFieldMappingProfile.createHoldingsMappingProfileViaApi({
            name: holdingsMappingProfileName,
            permanentLocation: testData.location.name,
          }).then((mappingProfileResponse) => {
            NewActionProfile.createActionProfileViaApi(
              holdingsActionProfile,
              mappingProfileResponse.body.id,
            ).then((actionProfileResponse) => {
              testData.holdingsActionProfileId = actionProfileResponse.body.id;
            });
          });
          SettingsActionProfiles.getActionProfilesViaApi({
            query: `name=="${DEFAULT_ACTION_PROFILE_NAMES.CREATE_INSTANCE}"`,
          }).then(({ actionProfiles }) => {
            testData.createInstanceActionProfileId = actionProfiles[0].id;
          });
        }).then(() => {
          NewJobProfile.createJobProfileWithLinkedThreeActionProfilesViaApi(
            jobProfile,
            testData.orderActionProfileId,
            testData.createInstanceActionProfileId,
            testData.holdingsActionProfileId,
          );
        });

        cy.createTempUser([
          Permissions.settingsDataImportEnabled.gui,
          Permissions.moduleDataImportEnabled.gui,
          Permissions.inventoryAll.gui,
          Permissions.uiOrdersView.gui,
        ]).then((userProperties) => {
          testData.user = userProperties;

          cy.login(testData.user.username, testData.user.password, {
            path: TopMenu.dataImportPath,
            waiter: DataImport.waitLoading,
          });
        });
      });

      after('Delete test data', () => {
        cy.getAdminToken(false);
        Users.deleteViaApi(testData.user.userId);
        SettingsJobProfiles.deleteJobProfileByNameViaApi(jobProfile.name);
        SettingsActionProfiles.deleteActionProfileByNameViaApi(orderActionProfile.name);
        SettingsActionProfiles.deleteActionProfileByNameViaApi(holdingsActionProfile.name);
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(orderMappingProfileName);
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(holdingsMappingProfileName);
        if (testData.orderId) Orders.deleteOrderViaApi(testData.orderId, false);
        InventoryInstances.deleteFullInstancesByTitleViaApi('C451587_');
        FileManager.deleteFile(`cypress/fixtures/${testData.marcFileName}`);
      });

      it(
        'C451587 Check the log result table for imported holdings with quantity 0 for Electronic resource open order (promin)',
        { tags: ['edgeCases', 'promin', 'C451587'] },
        () => {
          // Steps 12-13: upload the file, run the job profile
          DataImport.verifyUploadState();
          DataImport.uploadFile(testData.marcFileName, testData.uploadedFileName);
          JobProfiles.waitFileIsUploaded();
          JobProfiles.search(jobProfile.name);
          JobProfiles.runImportFile();

          // Step 14: the job is completed
          Logs.waitFileIsImported(testData.uploadedFileName);
          Logs.checkJobStatus(testData.uploadedFileName, JOB_STATUS_NAMES.COMPLETED);
          Logs.waitForJobLogEntriesViaApi(testData.uploadedFileName);
          Logs.openFileDetails(testData.uploadedFileName);

          // Step 15: SRS MARC, Instance, Holdings and Order are "Created"; Instance, Holdings and
          // Order statuses are hotlinks
          [
            FileDetails.columnNameInResultList.srsMarc,
            FileDetails.columnNameInResultList.instance,
            FileDetails.columnNameInResultList.holdings,
            FileDetails.columnNameInResultList.order,
          ].forEach((columnName) => {
            FileDetails.checkStatusInColumn(RECORD_STATUSES.CREATED, columnName);
          });
          FileDetails.verifyInstanceStatusIsHiperlink(RECORD_STATUSES.CREATED);
          FileDetails.verifyStatusIsHotlinkInColumn(RECORD_STATUSES.CREATED, 4);
          FileDetails.verifyStatusHasLinkToOrder(0);
          FileDetails.checkSrsRecordQuantityInSummaryTable('1');
          FileDetails.checkInstanceQuantityInSummaryTable('1');
          FileDetails.checkHoldingsQuantityInSummaryTable('1');
          FileDetails.checkOrderQuantityInSummaryTable('1');
          FileDetails.getOrderAndOrderLineIds(0).then(({ orderId }) => {
            testData.orderId = orderId;
          });

          // Step 16: the "Created" hotlink of the Order column - the PO line is opened
          FileDetails.openOrder(RECORD_STATUSES.CREATED);
          OrderLines.waitLoading();

          // Step 17: "Quantity electronic" in "Cost details" is the one from the mapping profile
          OrderLines.checkQuantityElectronic(quantityElectronic);

          // Step 18: the rows in "Location" match the number of created holdings (1)
          OrderLines.checkElectronicQuantityInLocation(1);
        },
      );
    });
  });
});
