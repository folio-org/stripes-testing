import { DEFAULT_FOLIO_AUTHORITY_FILES } from '../../../support/constants';
import Permissions from '../../../support/dictionary/permissions';
import MarcAuthorities from '../../../support/fragments/marcAuthority/marcAuthorities';
import MarcAuthority from '../../../support/fragments/marcAuthority/marcAuthority';
import ManageAuthorityFiles from '../../../support/fragments/settings/marc-authority/manageAuthorityFiles';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import DateTools from '../../../support/utils/dateTools';
import getRandomPostfix, { randomNDigitNumber } from '../../../support/utils/stringTools';

describe('MARC', () => {
  describe('MARC Authority', () => {
    describe('Settings', () => {
      const randomPostfix = getRandomPostfix();
      const title = `AT_C436861_MarcAuthority_${randomPostfix}`;
      const date = DateTools.getFormattedDateWithSlashes({ date: new Date() });
      // A default FOLIO authority file; the own authority record below is assigned to it
      const folioAuthorityFile = ManageAuthorityFiles.defaultFolioAuthorityFiles.find(
        (file) => file.name === DEFAULT_FOLIO_AUTHORITY_FILES.GSAFD_GENRE_TERMS,
      );
      // Step 2 changes the protocol only: https:// > http:// (the file has the https:// one by default)
      const baseUrlWithHttp = folioAuthorityFile.baseUrl.replace('https://', 'http://');
      const controlNumber = `436861${randomNDigitNumber(15)}`;
      const fields = [{ tag: '100', content: `$a ${title}`, indicators: ['\\', '\\'] }];
      let createdAuthorityId;
      let user;

      before('Create user and test data', () => {
        cy.getAdminToken();
        MarcAuthorities.deleteMarcAuthorityByTitleViaAPI('C436861_');

        cy.createTempUser([Permissions.uiSettingsManageAuthorityFiles.gui])
          .then((userProperties) => {
            user = userProperties;
          })
          .then(() => {
            MarcAuthorities.createMarcAuthorityViaAPI(
              folioAuthorityFile.prefix,
              controlNumber,
              fields,
            ).then((createdRecordId) => {
              createdAuthorityId = createdRecordId;
            });
          });
      });

      after('Delete user and test data', () => {
        cy.getAdminToken(false);
        // The known default value, whatever the state the test ended in
        ManageAuthorityFiles.updateBaseUrlInAuthorityFileViaApi(
          folioAuthorityFile.name,
          folioAuthorityFile.baseUrl,
        );
        ManageAuthorityFiles.unsetAuthorityFileAsActiveViaApi(folioAuthorityFile.name);
        Users.deleteViaApi(user.userId);
        MarcAuthority.deleteViaAPI(createdAuthorityId, true);
      });

      // Edit the Base URL of the file, save, and check the saved row: only the Base URL has
      // changed, only the "Edit" icon is in the "Actions" column
      const updateBaseUrlAndVerify = (newBaseUrl) => {
        ManageAuthorityFiles.clickEditButton(folioAuthorityFile.name);
        ManageAuthorityFiles.editBaseUrlInFolioFile(folioAuthorityFile.name, newBaseUrl);
        ManageAuthorityFiles.clickSaveButtonAfterEditingFile(folioAuthorityFile.name);
        ManageAuthorityFiles.checkAfterSaveEditedFile(folioAuthorityFile.name);
        ManageAuthorityFiles.checkSourceFileExists(
          folioAuthorityFile.name,
          folioAuthorityFile.prefix,
          folioAuthorityFile.startsWith,
          newBaseUrl,
          false,
          `${date} by ${user.lastName}, ${user.firstName}`,
          false,
          'FOLIO',
        );
      };

      it(
        'C436861 Edit "Base URL" field of FOLIO "Authority file" which has assigned "MARC authority" records (promin)',
        { tags: ['extendedPath', 'promin', 'nonParallel', 'C436861'] },
        () => {
          // Precondition: Settings > MARC authority > Manage authority files
          cy.login(user.username, user.password, {
            path: TopMenu.settingsAuthorityFilesPath,
            waiter: ManageAuthorityFiles.waitLoading,
          });
          ManageAuthorityFiles.checkManageAuthorityFilesPaneExists();
          ManageAuthorityFiles.checkAuthorityFilesTableExists();

          // Step 1: "Edit" of the FOLIO file with assigned records - only "Base URL" and "Active"
          // are editable, "Cancel" is active, "Save" and "+New" are disabled
          ManageAuthorityFiles.clickEditButton(folioAuthorityFile.name);
          ManageAuthorityFiles.checkRowEditableInEditModeInFolioFile(
            folioAuthorityFile.name,
            folioAuthorityFile.prefix,
            folioAuthorityFile.startsWith,
            folioAuthorityFile.baseUrl,
            false,
          );
          ManageAuthorityFiles.checkNewButtonEnabled(false);

          // Step 2: the protocol "https://" > "http://" - "Save" and "Cancel" are enabled; Save
          ManageAuthorityFiles.editBaseUrlInFolioFile(folioAuthorityFile.name, baseUrlWithHttp);
          ManageAuthorityFiles.checkSaveButtonEnabledInFile(folioAuthorityFile.name);
          ManageAuthorityFiles.checkCancelButtonEnabledInFile(folioAuthorityFile.name);

          // Step 3: Save - the success toast, the updated Base URL, only the "Edit" icon
          ManageAuthorityFiles.clickSaveButtonAfterEditingFile(folioAuthorityFile.name);
          ManageAuthorityFiles.checkAfterSaveEditedFile(folioAuthorityFile.name);
          ManageAuthorityFiles.checkSourceFileExists(
            folioAuthorityFile.name,
            folioAuthorityFile.prefix,
            folioAuthorityFile.startsWith,
            baseUrlWithHttp,
            false,
            `${date} by ${user.lastName}, ${user.firstName}`,
            false,
            'FOLIO',
          );

          // Step 4: the protocol "http://" > "https://" one more time
          updateBaseUrlAndVerify(folioAuthorityFile.baseUrl);

          // Step 5: "/testupdate2/" is added to the existing value
          updateBaseUrlAndVerify(`${folioAuthorityFile.baseUrl}testupdate2/`);

          // Step 6: "marc" is added in the middle of the URL
          updateBaseUrlAndVerify(
            `${folioAuthorityFile.baseUrl}testupdate2/`.replace('/gsafd/', '/marcgsafd/'),
          );

          // Step 7: the Base URL is cleared (blank)
          updateBaseUrlAndVerify('');

          // Step 8: the default value is returned
          updateBaseUrlAndVerify(folioAuthorityFile.baseUrl);
        },
      );
    });
  });
});
