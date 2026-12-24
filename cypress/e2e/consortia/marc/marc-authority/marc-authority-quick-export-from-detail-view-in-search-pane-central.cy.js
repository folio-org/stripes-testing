import { APPLICATION_NAMES } from '../../../../support/constants';
import { getLongDelay } from '../../../../support/utils/cypressTools';
import { tenantNames } from '../../../../support/dictionary/affiliations';
import Permissions from '../../../../support/dictionary/permissions';
import DataExportLogs from '../../../../support/fragments/data-export/dataExportLogs';
import ExportFile from '../../../../support/fragments/data-export/exportFile';
import MarcAuthorities from '../../../../support/fragments/marcAuthority/marcAuthorities';
import MarcAuthority from '../../../../support/fragments/marcAuthority/marcAuthority';
import ConsortiumManager from '../../../../support/fragments/settings/consortium-manager/consortium-manager';
import TopMenu from '../../../../support/fragments/topMenu';
import TopMenuNavigation from '../../../../support/fragments/topMenuNavigation';
import Users from '../../../../support/fragments/users/users';
import FileManager from '../../../../support/utils/fileManager';
import getRandomPostfix, { randomNDigitNumber } from '../../../../support/utils/stringTools';

describe('MARC', () => {
  describe('MARC authority', () => {
    describe('Result list / sorting', () => {
      describe('Export records', () => {
        describe('Consortia', () => {
          const randomPostfix = getRandomPostfix();
          const testData = {
            naturalId: `C466306${randomNDigitNumber(15)}`,
            authorityHeading: `AT_C466306_MarcAuthority_${randomPostfix}`,
            expectedActions: ['Export (MARC)', 'Print'],
          };
          const permissions = [
            Permissions.uiMarcAuthoritiesAuthorityRecordView.gui,
            Permissions.dataExportUploadExportDownloadFileViewLogs.gui,
          ];
          const csvFileName = `AT_C466306_quickExportCSV_${randomPostfix}.csv`;
          let user;
          let createdRecordId;
          let exportedMarcFile;

          before('Create user and test data', () => {
            cy.resetTenant();
            cy.getAdminToken();
            MarcAuthorities.deleteMarcAuthorityByTitleViaAPI('C466306_');

            // The user is created in Central (its primary affiliation) with the permissions of the case
            cy.createTempUser(permissions).then((userProperties) => {
              user = userProperties;
            });

            // The Shared authority is created in Central
            MarcAuthorities.createMarcAuthorityViaAPI('', testData.naturalId, [
              {
                tag: '100',
                content: `$a ${testData.authorityHeading}`,
                indicators: ['1', '\\'],
              },
            ]).then((recordId) => {
              createdRecordId = recordId;
            });

            cy.then(() => {
              cy.resetTenant();
              cy.login(user.username, user.password, {
                path: TopMenu.marcAuthorities,
                waiter: MarcAuthorities.waitLoading,
              });
              ConsortiumManager.checkCurrentTenantInTopMenu(tenantNames.central);
            });
          });

          after('Delete test data', () => {
            cy.resetTenant();
            cy.getAdminToken(false);
            Users.deleteViaApi(user.userId);
            if (createdRecordId) MarcAuthority.deleteViaAPI(createdRecordId, true);
            FileManager.deleteFile(`cypress/fixtures/${csvFileName}`);
            FileManager.deleteFileFromDownloadsByMask('QuickAuthorityExport*');
            FileManager.deleteFileFromDownloadsByMask(exportedMarcFile);
          });

          it(
            'C466306 Download "MARC authority" record exported from authority detail view opened in the search pane of Central tenant (consortia) (promin)',
            { tags: ['extendedPathECS', 'promin', 'C466306'] },
            () => {
              // Step 1: Search which returns the record
              MarcAuthorities.searchBeats(testData.authorityHeading);

              // Step 2: Click the heading: the detail view opens in the third pane
              MarcAuthorities.selectIncludingTitle(testData.authorityHeading);
              MarcAuthority.waitLoading();

              // Step 3: Actions: "Export (MARC)" and "Print" options
              MarcAuthority.checkActionDropdownContent(testData.expectedActions);

              // Step 4: Export (MARC): the toast notification, the .csv with the record's UUID
              cy.intercept('/data-export/quick-export').as('quickExport');
              MarcAuthority.clickExportMarcOption();
              MarcAuthorities.verifyToastNotificationAfterExportAuthority();
              cy.wait('@quickExport', getLongDelay()).then(({ response }) => {
                const jobHrId = response.body.jobExecutionHrId;
                exportedMarcFile = `quick-export-${jobHrId}.mrc`;

                ExportFile.downloadCSVFile(csvFileName, 'QuickAuthorityExport*');
                FileManager.readFile(`cypress/fixtures/${csvFileName}`).then((fileContent) => {
                  const cleanContent = fileContent.trim().replace(/^"|"$/g, '');
                  expect(cleanContent).to.equal(createdRecordId);
                });

                // Steps 5-7: Data export app: the own export job is first in the logs, download the
                // .mrc file and check that it has the same record
                TopMenuNavigation.navigateToApp(APPLICATION_NAMES.DATA_EXPORT);
                DataExportLogs.waitLoading();
                DataExportLogs.clickButtonWithText(exportedMarcFile);
                ExportFile.verifyFileIncludes(
                  exportedMarcFile,
                  [testData.authorityHeading, createdRecordId],
                  true,
                );
              });
            },
          );
        });
      });
    });
  });
});
