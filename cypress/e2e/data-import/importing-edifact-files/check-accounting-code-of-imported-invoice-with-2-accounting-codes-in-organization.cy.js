import {
  ACCEPTED_DATA_TYPE_NAMES,
  APPLICATION_NAMES,
  FOLIO_RECORD_TYPE,
  JOB_STATUS_NAMES,
  PAYMENT_METHOD,
  RECORD_STATUSES,
} from '../../../support/constants';
import { including } from '@interactors/html';
import Permissions from '../../../support/dictionary/permissions';
import DataImport from '../../../support/fragments/data_import/dataImport';
import JobProfiles from '../../../support/fragments/data_import/job_profiles/jobProfiles';
import NewJobProfile from '../../../support/fragments/data_import/job_profiles/newJobProfile';
import FileDetails from '../../../support/fragments/data_import/logs/fileDetails';
import Logs from '../../../support/fragments/data_import/logs/logs';
import InvoiceEditForm from '../../../support/fragments/invoices/invoiceEditForm';
import InvoiceLineDetails from '../../../support/fragments/invoices/invoiceLineDetails';
import InvoiceView from '../../../support/fragments/invoices/invoiceView';
import Invoices from '../../../support/fragments/invoices/invoices';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
} from '../../../support/fragments/settings/dataImport';
import FieldMappingProfiles from '../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfiles';
import FieldMappingProfileView from '../../../support/fragments/settings/dataImport/fieldMappingProfile/fieldMappingProfileView';
import NewFieldMappingProfile from '../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import SettingsDataImport, {
  SETTINGS_TABS,
} from '../../../support/fragments/settings/dataImport/settingsDataImport';
import SettingsMenu from '../../../support/fragments/settingsMenu';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix, { randomNDigitNumber } from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Importing EDIFACT files', () => {
    const postfix = getRandomPostfix();
    const invoiceNumbersPrefix = randomNDigitNumber(7);
    const testData = {
      organizationName: `AT_C434078_Vendor_${postfix}`,
      // The invoice number of the fixture, replaced with the unique ones in the files of the test
      fixtureFileName: 'ediFileForC434078.edi',
      fixtureInvoiceNumber: '434078434078',
      imports: [
        {
          invoiceNumber: `${invoiceNumbersPrefix}1`,
          editedFileName: `AT_C434078_EdifactFile1_${postfix}.edi`,
          fileName: `AT_C434078_UploadedFile1_${postfix}.edi`,
        },
        {
          invoiceNumber: `${invoiceNumbersPrefix}2`,
          editedFileName: `AT_C434078_EdifactFile2_${postfix}.edi`,
          fileName: `AT_C434078_UploadedFile2_${postfix}.edi`,
        },
      ],
      account1: {
        name: `AT_C434078_Acc1_${postfix}`,
        accountNo: `ACC1_${postfix}`,
        accountingCode: `CODE1_${postfix}`,
      },
      account2: {
        name: `AT_C434078_Acc2_${postfix}`,
        accountNo: `ACC2_${postfix}`,
        accountingCode: `CODE2_${postfix}`,
      },
      mappingProfile: {
        name: `AT_C434078_MappingProfile_${postfix}`,
        incomingRecordType: NewFieldMappingProfile.incomingRecordType.edifact,
        typeValue: FOLIO_RECORD_TYPE.INVOICE,
        batchGroup: null,
        paymentMethod: PAYMENT_METHOD.CASH,
      },
      actionProfile: {
        name: `AT_C434078_ActionProfile_${postfix}`,
        typeValue: FOLIO_RECORD_TYPE.INVOICE,
      },
      jobProfile: {
        ...NewJobProfile.defaultJobProfile,
        profileName: `AT_C434078_JobProfile_${postfix}`,
        acceptedType: ACCEPTED_DATA_TYPE_NAMES.EDIFACT,
      },
      // The profile to duplicate: its search finds more than one profile on some envs
      defaultMappingProfileName: 'Default - GOBI monograph invoice',
      organizationId: null,
      user: {},
    };

    const deleteInvoicesViaApi = () => {
      testData.imports.forEach(({ invoiceNumber }) => {
        Invoices.getInvoiceViaApi({ query: `vendorInvoiceNo="${invoiceNumber}"` }).then(
          ({ invoices }) => {
            if (invoices?.length) {
              invoices.forEach(({ id }) =>
                Invoices.deleteInvoiceViaApi(id, { failOnStatusCode: false }),
              );
            }
          },
        );
      });
    };

    // Opens the log of the file, the invoice line from its "Invoice" column ("Created" hotlink),
    // closes the invoice line and opens the invoice for editing; checks the "Accounting code"
    const verifyAccountingCodeOfImportedInvoice = ({ fileName, invoiceNumber }, accountingCode) => {
      // Step 9: the job is completed, the invoice is created
      Logs.checkJobStatus(fileName, JOB_STATUS_NAMES.COMPLETED);
      // The log entries are written a bit after the job is completed: a log opened earlier may fail
      // to load its details
      Logs.waitForJobLogEntriesViaApi(fileName);
      Logs.openFileDetails(fileName);
      FileDetails.verifyLogDetailsPageIsOpened(fileName);
      FileDetails.checkStatusInColumn(
        RECORD_STATUSES.CREATED,
        FileDetails.columnNameInResultList.invoice,
      );

      // Step 10: the "Created" hotlink of the "Invoice" column - the invoice line details
      FileDetails.openInvoiceLine(RECORD_STATUSES.CREATED);
      InvoiceLineDetails.waitLoading();

      // Step 11: "X" of the invoice line details - the invoice details
      InvoiceLineDetails.closeInvoiceLineDetailsPane();
      InvoiceView.waitLoading();
      InvoiceView.checkInvoiceDetails({ title: invoiceNumber });

      // Steps 12-13: Actions > Edit - "Accounting code" is the one of the mapping profile
      InvoiceView.openInvoiceEditForm();
      InvoiceEditForm.verifyAccountingCode(accountingCode);
      // The edit form is closed, otherwise leaving the Invoices app asks about unsaved changes
      InvoiceEditForm.clickCancelButton();
    };

    const importFile = ({ fileName, editedFileName }) => {
      // Steps 7-8: upload the file, run the import with the job profile
      // The first click on "Data import" reopens the last visited page of the app (a log of the
      // previous import), the second one opens the landing page
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.DATA_IMPORT);
      cy.wait(1000); // eslint-disable-line cypress/no-unnecessary-waiting
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.DATA_IMPORT);
      DataImport.verifyUploadState();
      DataImport.uploadFile(editedFileName, fileName);
      JobProfiles.waitFileIsUploaded();
      JobProfiles.search(testData.jobProfile.profileName);
      JobProfiles.selectJobProfile();
      JobProfiles.runImportFile();
      Logs.waitFileIsImported(fileName);
    };

    before('Create test data and login', () => {
      cy.getAdminToken();
      cy.getBatchGroups({ query: 'name<>"AT_*" and name<>"*auto*"' }).then((batchGroup) => {
        testData.mappingProfile.batchGroup = `"${batchGroup.name}"`;
      });

      // The files with the unique invoice numbers (the same invoice number can't be imported twice)
      FileManager.readFile(`cypress/fixtures/${testData.fixtureFileName}`).then((content) => {
        testData.imports.forEach(({ editedFileName, invoiceNumber }) => {
          FileManager.createFile(
            `cypress/fixtures/${editedFileName}`,
            content.replace(
              `BGM+380+${testData.fixtureInvoiceNumber}+`,
              `BGM+380+${invoiceNumber}+`,
            ),
          );
        });
      });

      // The organization with 2 accounts (different accounting codes) and without the default
      // "Accounting code" in the "Summary" accordion
      Organizations.createOrganizationViaApi({
        ...NewOrganization.getDefaultOrganization(),
        name: testData.organizationName,
        erpCode: undefined,
        accounts: [testData.account1, testData.account2].map((account) => ({
          name: account.name,
          accountNo: account.accountNo,
          appSystemNo: account.accountingCode,
          paymentMethod: 'Cash',
          accountStatus: 'Active',
          acqUnitIds: [],
        })),
      }).then((id) => {
        testData.organizationId = id;
      });

      cy.createTempUser([
        Permissions.dataImportUploadAll.gui,
        Permissions.moduleDataImportEnabled.gui,
        Permissions.settingsDataImportEnabled.gui,
        Permissions.uiOrganizationsView.gui,
        Permissions.viewEditDeleteInvoiceInvoiceLine.gui,
      ]).then((userProperties) => {
        testData.user = userProperties;
        cy.login(userProperties.username, userProperties.password, {
          path: SettingsMenu.mappingProfilePath,
          waiter: FieldMappingProfiles.waitLoading,
        });
      });
    });

    after('Delete test data', () => {
      // The files first: they don't depend on the API calls below
      testData.imports.forEach(({ editedFileName }) => {
        FileManager.deleteFile(`cypress/fixtures/${editedFileName}`);
      });
      cy.getAdminToken(false).then(() => {
        SettingsJobProfiles.deleteJobProfileByNameViaApi(testData.jobProfile.profileName);
        SettingsActionProfiles.deleteActionProfileByNameViaApi(testData.actionProfile.name);
        SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(testData.mappingProfile.name);
        deleteInvoicesViaApi();
        Organizations.deleteOrganizationViaApi(testData.organizationId);
        Users.deleteViaApi(testData.user.userId);
      });
    });

    it(
      'C434078 Check the accounting code of imported invoice with 2 different accounting codes in vendor organization (promin)',
      { tags: ['edgeCases', 'promin', 'C434078'] },
      () => {
        // Steps 1-2: duplicate the GOBI mapping profile; name, batch group, vendor, accounting
        // code of the first account, payment method
        FieldMappingProfiles.waitLoading();
        FieldMappingProfiles.createInvoiceMappingProfile(
          {
            ...testData.mappingProfile,
            organizationName: testData.organizationName,
            accountingCode: `"${testData.account1.accountingCode}"`,
          },
          FieldMappingProfiles.mappingProfileForDuplicate.gobi,
          { exactNameToSelect: testData.defaultMappingProfileName },
        );
        FieldMappingProfiles.checkMappingProfilePresented(testData.mappingProfile.name);

        // Steps 3-4: the action profile linked to the mapping profile
        SettingsDataImport.selectSettingsTab(SETTINGS_TABS.ACTION_PROFILES);
        SettingsActionProfiles.create(testData.actionProfile, testData.mappingProfile.name);
        SettingsActionProfiles.checkActionProfilePresented(testData.actionProfile.name);

        // Steps 5-6: the job profile with the action profile
        SettingsDataImport.selectSettingsTab(SETTINGS_TABS.JOB_PROFILES);
        JobProfiles.createJobProfile(testData.jobProfile);
        NewJobProfile.linkActionProfile(testData.actionProfile);
        NewJobProfile.saveAndClose();
        JobProfiles.checkJobProfilePresented(testData.jobProfile.profileName);

        // Steps 7-13: the first import - "Accounting code" of the invoice = the first account's
        importFile(testData.imports[0]);
        verifyAccountingCodeOfImportedInvoice(
          testData.imports[0],
          testData.account1.accountingCode,
        );

        // Step 14: Settings > Data import > Field mapping profiles - the mapping profile
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.SETTINGS, APPLICATION_NAMES.DATA_IMPORT);
        SettingsDataImport.selectSettingsTab(SETTINGS_TABS.FIELD_MAPPING_PROFILES);
        FieldMappingProfiles.search(testData.mappingProfile.name);
        FieldMappingProfiles.selectMappingProfileFromList(testData.mappingProfile.name);

        // Steps 15-16: Actions > Edit - "Accounting code" of the second account, save
        FieldMappingProfileView.checkInvoiceVendorInformationFieldsConditions([
          {
            label: 'Accounting code',
            conditions: { value: including(testData.account1.accountingCode) },
          },
        ]);
        // The edit form re-initializes if it is opened before the profile view is fully loaded,
        // an "unsaved changes" confirmation then covers the form (as in C434076)
        cy.wait(2000); // eslint-disable-line cypress/no-unnecessary-waiting
        FieldMappingProfileView.edit();
        NewFieldMappingProfile.fillInvoiceMappingProfile({
          name: testData.mappingProfile.name,
          incomingRecordType: testData.mappingProfile.incomingRecordType,
          typeValue: testData.mappingProfile.typeValue,
          batchGroup: testData.mappingProfile.batchGroup,
          organizationName: testData.organizationName,
          accountingCode: `"${testData.account2.accountingCode}"`,
          paymentMethod: testData.mappingProfile.paymentMethod,
        });
        FieldMappingProfileView.closeViewMode(testData.mappingProfile.name);

        // Step 17: the steps 7-13 again - "Accounting code" of the invoice = the second account's
        importFile(testData.imports[1]);
        verifyAccountingCodeOfImportedInvoice(
          testData.imports[1],
          testData.account2.accountingCode,
        );
      },
    );
  });
});
