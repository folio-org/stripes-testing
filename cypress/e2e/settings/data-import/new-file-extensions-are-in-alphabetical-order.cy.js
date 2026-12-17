import { APPLICATION_NAMES, INSTANCE_SOURCE_NAMES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import FileExtensionView from '../../../support/fragments/settings/dataImport/fileExtensions/fileExtensionView';
import FileExtensions from '../../../support/fragments/settings/dataImport/fileExtensions/fileExtensions';
import NewFileExtension from '../../../support/fragments/settings/dataImport/fileExtensions/newFileExtension';
import SettingsDataImport, {
  SETTINGS_TABS,
} from '../../../support/fragments/settings/dataImport/settingsDataImport';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import Users from '../../../support/fragments/users/users';
import { getRandomLetters } from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Settings', () => {
    const randomLetters = getRandomLetters(6);
    // Start with different letters, so that they interfile with the existing extensions; they are
    // created not in the alphabetical order
    const newExtensions = [`.m${randomLetters}`, `.z${randomLetters}`, `.a${randomLetters}`];
    let user;

    before('Create test user and login', () => {
      cy.getAdminToken();
      cy.createTempUser([
        Permissions.settingsDataImportEnabled.gui,
        Permissions.settingsDataImportView.gui,
      ]).then((userProperties) => {
        user = userProperties;

        cy.login(user.username, user.password);
      });
    });

    after('Delete test data', () => {
      cy.getAdminToken(false);
      newExtensions.forEach((extension) => FileExtensions.deleteByExtensionViaApi(extension));
      Users.deleteViaApi(user.userId);
    });

    it(
      'C17015 Bugfix: Newly-created file extension settings do not file in alphabetical order (promin)',
      { tags: ['edgeCases', 'promin', 'C17015'] },
      () => {
        // Step 1: Settings > Data import > File extensions
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.SETTINGS, APPLICATION_NAMES.DATA_IMPORT);
        SettingsDataImport.selectSettingsTab(SETTINGS_TABS.FILE_EXTENSIONS);
        FileExtensions.verifyListOfExistingFileExtensionsIsDisplayed();

        // Step 2: create several extensions; after each one is saved, the list is shown again
        // and the new extension is in its alphabetical place among the others
        newExtensions.forEach((extension, index) => {
          FileExtensions.openNewFileExtensionForm();
          NewFileExtension.verifyNewFileExtensionFormIsOpened();
          NewFileExtension.fill({ fileExtension: extension, dataType: INSTANCE_SOURCE_NAMES.MARC });
          NewFileExtension.save();
          FileExtensionView.verifyDetailsViewIsOpened();
          FileExtensions.verifyListOfExistingFileExtensionsIsDisplayed();
          FileExtensions.verifyCreateFileExtensionPresented(extension);
          FileExtensions.verifyListIsSortedInAlphabeticalOrder();
          FileExtensions.verifyExtensionsAreInOrder(
            newExtensions.slice(0, index + 1).sort((a, b) => (a < b ? -1 : 1)),
          );
        });
      },
    );
  });
});
