import { Heading, Modal, including } from '../../../../interactors';
import {
  APPLICATION_NAMES,
  EXISTING_RECORD_NAMES,
  FOLIO_RECORD_TYPE,
  ORDER_TYPES,
} from '../../../support/constants';
import Permissions from '../../../support/dictionary/permissions';
import JobProfileEdit from '../../../support/fragments/data_import/job_profiles/jobProfileEdit';
import JobProfiles from '../../../support/fragments/data_import/job_profiles/jobProfiles';
import JobProfileView from '../../../support/fragments/data_import/job_profiles/jobProfileView';
import NewJobProfile from '../../../support/fragments/data_import/job_profiles/newJobProfile';
import { Lists } from '../../../support/fragments/lists/lists';
import { NewOrder, OrderEditForm, Orders } from '../../../support/fragments/orders';
import { NewOrganization, Organizations } from '../../../support/fragments/organizations';
import {
  ActionProfiles as SettingsActionProfiles,
  FieldMappingProfiles as SettingsFieldMappingProfiles,
  JobProfiles as SettingsJobProfiles,
} from '../../../support/fragments/settings/dataImport';
import NewActionProfile from '../../../support/fragments/settings/dataImport/actionProfiles/newActionProfile';
import NewFieldMappingProfile from '../../../support/fragments/settings/dataImport/fieldMappingProfile/newFieldMappingProfile';
import SettingsDataImport, {
  SETTINGS_TABS,
} from '../../../support/fragments/settings/dataImport/settingsDataImport';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import UserEdit from '../../../support/fragments/users/userEdit';
import Users from '../../../support/fragments/users/users';
import UsersSearchPane from '../../../support/fragments/users/usersSearchPane';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Eureka', () => {
  describe('Login', () => {
    const randomPostfix = getRandomPostfix();
    const newUsername = `at_c1621418_new_${randomPostfix}`;
    const changedPreferredFirstName = `AT_C1621418_Pref_${randomPostfix}`;
    const changedOrderNotes = `AT_C1621418_Notes_${randomPostfix}`;
    const existingListName = `AT_C1621418_List_${randomPostfix}`;
    // TO DO: uncomment with the Lists steps
    // const newListName = `AT_C1621418_NewList_${randomPostfix}`;
    // const changedListName = `AT_C1621418_ChangedList_${randomPostfix}`;
    const newJobProfileName = `AT_C1621418_NewJobProfile_${randomPostfix}`;
    const existingJobProfileName = `AT_C1621418_JobProfile_${randomPostfix}`;
    const changedJobProfileName = `AT_C1621418_ChangedJobProfile_${randomPostfix}`;
    // a job profile can be saved only with a linked profile: mapping profile > action profile
    const mappingProfile = {
      name: `AT_C1621418_MappingProfile_${randomPostfix}`,
      typeValue: FOLIO_RECORD_TYPE.INSTANCE,
    };
    const actionProfile = {
      name: `AT_C1621418_ActionProfile_${randomPostfix}`,
      action: 'CREATE',
      folioRecordType: EXISTING_RECORD_NAMES.INSTANCE,
    };
    const organization = NewOrganization.getDefaultOrganization();
    organization.name = `AT_C1621418_Org_${randomPostfix}`;
    // Create and edit the records in the apps of the test; "Organizations: View" - for the vendor
    // look-up of an order
    const userPermissions = [
      Permissions.uiUsersCreate.gui,
      Permissions.uiOrdersCreate.gui,
      Permissions.uiOrdersEdit.gui,
      Permissions.uiOrganizationsView.gui,
      Permissions.settingsDataImportEnabled.gui,
      Permissions.uieHoldingsAppView.gui,
      Permissions.uieHoldingsTitlesPackagesCreateDelete.gui,
      Permissions.listsEdit.gui,
    ];
    // testData.user - the staff user whose record is edited, testData.loginUser - the user who
    // logs in and out
    const testData = {};

    // The user is logged out at once: the page is the login one, "Are you sure?" and the like
    // modals about the unsaved changes do not appear
    const logoutWithoutConfirmation = () => {
      cy.logout();
      cy.expect(Modal().absent());
    };

    // "Log in again" and the same user: the welcome page opens, the form is not restored
    const loginAgain = () => {
      cy.clickLoginAgainButton();
      cy.inputCredentialsAndLogin(testData.loginUser.username, testData.loginUser.password);
      cy.expect(Heading(including('Welcome')).exists());
    };

    before('Create test data and login', () => {
      cy.getAdminToken();

      // A record to edit in each app (the precondition): a staff user, an order, a list, a job
      // profile
      cy.createTempUser([]).then((userProperties) => {
        testData.user = userProperties;
      });
      NewFieldMappingProfile.createInstanceMappingProfileViaApi(mappingProfile).then(
        (mappingProfileResponse) => {
          NewActionProfile.createActionProfileViaApi(
            actionProfile,
            mappingProfileResponse.body.id,
          ).then((actionProfileResponse) => {
            NewJobProfile.createJobProfileWithLinkedActionProfileViaApi(
              existingJobProfileName,
              actionProfileResponse.body.id,
            );
          });
        },
      );
      Organizations.createOrganizationViaApi(organization);
      Orders.createOrderViaApi(NewOrder.getDefaultOngoingOrder({ vendorId: organization.id })).then(
        (createdOrder) => {
          testData.order = createdOrder;
        },
      );
      Lists.createViaApi({
        name: existingListName,
        description: 'AT_C1621418',
        recordType: 'Users',
        fqlQuery: '',
        isActive: true,
        isPrivate: false,
      });

      // The user with the permissions to create and edit the records (the precondition)
      cy.createTempUser(userPermissions).then((userProperties) => {
        testData.loginUser = userProperties;

        cy.login(testData.loginUser.username, testData.loginUser.password);
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken(false);
      Orders.deleteOrderViaApi(testData.order.id);
      Organizations.deleteOrganizationViaApi(organization.id);
      Users.deleteViaApi(testData.user.userId);
      Users.deleteViaApi(testData.loginUser.userId);
      Lists.deleteListByNameViaApi(existingListName);
      SettingsJobProfiles.deleteJobProfileByNameViaApi(existingJobProfileName);
      SettingsActionProfiles.deleteActionProfileByNameViaApi(actionProfile.name);
      SettingsFieldMappingProfiles.deleteMappingProfileByNameViaApi(mappingProfile.name);
    });

    it(
      'C1621418 User is logged out without "unsaved changes" confirmation when logging out manually from new and edit forms with unsaved data (eureka)',
      { tags: ['extendedPath', 'eureka', 'C1621418'] },
      () => {
        // Users app: the new record form
        // Step 1: Users > Actions > New; "Create user" form
        TopMenuNavigation.navigateToAppAdaptive(APPLICATION_NAMES.USERS);
        UsersSearchPane.waitLoading();
        Users.clickNewButton();
        Users.checkCreateUserPaneOpened();

        // Step 2: data in several fields without saving; "Save & close" is enabled
        UserEdit.changeLastName(newUsername);
        UserEdit.editUsername(newUsername);
        UserEdit.verifySaveButtonEnabled();

        // Step 3: profile > "Log out"; logged out at once, no confirmation
        logoutWithoutConfirmation();

        // Step 4: "Log in again" and log in with the same user; the welcome page
        loginAgain();

        // Step 5: the user with the entered username is not saved
        cy.getUsers({ query: `username=="${newUsername}"` }).then((users) => {
          expect(users).to.have.length(0);
        });

        // Users app: the edit form
        // Step 6: open the existing user > Actions > Edit
        TopMenuNavigation.navigateToAppAdaptive(APPLICATION_NAMES.USERS);
        UsersSearchPane.waitLoading();
        UsersSearchPane.openUserCard(testData.user.username);
        UserEdit.openEdit();

        // Step 7: change the "Preferred first name" without saving; "Save & close" is enabled
        UserEdit.changePreferredFirstName(changedPreferredFirstName);
        UserEdit.verifySaveButtonEnabled();

        // Step 8: "Log out"; logged out at once, no confirmation
        logoutWithoutConfirmation();

        // Step 9: "Log in again", the same user; the welcome page
        loginAgain();

        // Step 10: the changed value is not saved, the original one is there
        cy.getUsers({ query: `id=="${testData.user.userId}"` }).then((users) => {
          expect(users[0].personal.preferredFirstName).to.equal(
            testData.user.personal.preferredFirstName,
          );
        });

        // Step 11: the same in the other apps. Orders (the new form, the edit form)
        TopMenuNavigation.navigateToAppAdaptive(APPLICATION_NAMES.ORDERS);
        Orders.selectOrdersPane();
        Orders.waitLoading();
        Orders.clickCreateNewOrder();
        OrderEditForm.fillOrderInfoSectionFields({
          organizationName: organization.name,
          orderType: ORDER_TYPES.ONE_TIME,
        });
        logoutWithoutConfirmation();
        loginAgain();
        // only the order of the precondition has the organization as the vendor
        Orders.getOrdersApi({ query: `vendor=="${organization.id}"`, limit: 10 }).then((orders) => {
          expect(orders).to.have.length(1);
        });

        TopMenuNavigation.navigateToAppAdaptive(APPLICATION_NAMES.ORDERS);
        Orders.selectOrdersPane();
        Orders.waitLoading();
        Orders.selectOrderByPONumber(testData.order.poNumber);
        Orders.editOrder();
        OrderEditForm.waitLoading();
        OrderEditForm.fillOngoingInformationSectionFields({ notes: changedOrderNotes });
        logoutWithoutConfirmation();
        loginAgain();
        Orders.getOrderByIdViaApi(testData.order.id).then((order) => {
          expect(order.ongoing.notes).to.not.equal(changedOrderNotes);
        });

        // Step 11: Data import (Settings > Data import > Job profiles: the new form, the edit form)
        TopMenuNavigation.navigateToAppAdaptive(
          APPLICATION_NAMES.SETTINGS,
          APPLICATION_NAMES.DATA_IMPORT,
        );
        SettingsDataImport.selectSettingsTab(SETTINGS_TABS.JOB_PROFILES);
        JobProfiles.waitLoadingList();
        JobProfiles.createJobProfile({
          ...NewJobProfile.defaultJobProfile,
          profileName: newJobProfileName,
        });
        logoutWithoutConfirmation();
        loginAgain();
        SettingsJobProfiles.getJobProfilesViaApi({ query: `name=="${newJobProfileName}"` }).then(
          ({ jobProfiles }) => {
            expect(jobProfiles).to.have.length(0);
          },
        );

        TopMenuNavigation.navigateToAppAdaptive(
          APPLICATION_NAMES.SETTINGS,
          APPLICATION_NAMES.DATA_IMPORT,
        );
        SettingsDataImport.selectSettingsTab(SETTINGS_TABS.JOB_PROFILES);
        JobProfiles.waitLoadingList();
        JobProfiles.select(existingJobProfileName);
        JobProfileView.edit();
        JobProfileEdit.changeProfileName(changedJobProfileName);
        logoutWithoutConfirmation();
        loginAgain();
        SettingsJobProfiles.getJobProfilesViaApi({
          query: `name=="${changedJobProfileName}"`,
        }).then(({ jobProfiles }) => {
          expect(jobProfiles).to.have.length(0);
        });

        // TO DO: uncomment steps below when https://folio-org.atlassian.net/browse/STRIPES-1026 is done
        // Step 11: Lists (the app is in the list of the apps for which the confirmation modal is
        // TopMenuNavigation.navigateToAppAdaptive(APPLICATION_NAMES.LISTS);
        // Lists.waitLoading();
        // Lists.openNewListPane();
        // Lists.setName(newListName);
        // logoutWithoutConfirmation();
        // loginAgain();
        // Lists.getViaApi().then(({ body }) => {
        //   expect(body.content.find((list) => list.name === newListName)).to.equal(undefined);
        // });

        // TopMenuNavigation.navigateToAppAdaptive(APPLICATION_NAMES.LISTS);
        // Lists.waitLoading();
        // Lists.selectList(existingListName);
        // Lists.editList();
        // Lists.setName(changedListName);
        // logoutWithoutConfirmation();
        // loginAgain();
        // Lists.getViaApi().then(({ body }) => {
        //   expect(body.content.find((list) => list.name === changedListName)).to.equal(undefined);
        // });
      },
    );
  });
});
