import { DEFAULT_JOB_PROFILE_NAMES } from '../../../support/constants';
import { Permissions } from '../../../support/dictionary';
import DataImport from '../../../support/fragments/data_import/dataImport';
import Logs from '../../../support/fragments/data_import/logs/logs';
import LogsViewAll from '../../../support/fragments/data_import/logs/logsViewAll';
import InventoryInstance from '../../../support/fragments/inventory/inventoryInstance';
import TopMenu from '../../../support/fragments/topMenu';
import Users from '../../../support/fragments/users/users';
import FileManager from '../../../support/utils/fileManager';
import getRandomPostfix from '../../../support/utils/stringTools';

describe('Data Import', () => {
  describe('Log details', () => {
    const postfix = getRandomPostfix();
    const filePrefix = `AT_C356826_${postfix}`;
    const testData = {
      files: ['A', 'B'].map((letter) => ({
        title: `AT_C356826_MarcBibInstance_${letter}_${postfix}`,
        fileName: `${filePrefix}_${letter}.mrc`,
        instanceId: null,
        logId: null,
        storedFileName: null,
      })),
      user: {},
    };
    const [optionKeyword, optionId, optionFileName] = LogsViewAll.options;
    let searchCounter = 0;

    // Runs a search in "View all" and yields the rows of the result list ([] when nothing is found).
    // The rows are read in one go (the list refreshes by itself) and only after the response of
    // this very search is shown
    const searchLogs = (option, term) => {
      const alias = `searchLogs${(searchCounter += 1)}`;
      // the search field gets the file name without the extension
      const searchedTerm = term.replace('.mrc', '');

      cy.intercept({ method: 'GET', pathname: '/metadata-provider/jobExecutions' }, (req) => {
        const { searchParams } = new URL(req.url);

        if (
          searchParams.get('hrId') === searchedTerm ||
          searchParams.get('fileName') === `*${searchedTerm}*`
        ) {
          req.alias = alias;
        }
      });
      LogsViewAll.selectOption(option);
      LogsViewAll.searchWithTerm(term);

      return cy.wait(`@${alias}`).then(({ response }) => {
        const expectedRows = Math.min(response.body.jobExecutions.length, 100);

        return cy.recurse(
          () => LogsViewAll.getLogRowsSnapshot(),
          (rows) => rows.length === expectedRows,
          { limit: 20, delay: 500, timeout: 15_000 },
        );
      });
    };

    before('Create test data and login', () => {
      cy.getAdminToken();

      // Precondition: 2 own logs - the second import is run (and finished) after the first one
      testData.files.forEach((file) => {
        DataImport.createMarcFile({
          fileName: file.fileName,
          fields: [{ tag: '245', content: `$a ${file.title}`, indicators: ['1', '0'] }],
        });
        DataImport.uploadFileViaApi(
          file.fileName,
          file.fileName,
          DEFAULT_JOB_PROFILE_NAMES.CREATE_INSTANCE_AND_SRS,
        ).then((response) => {
          file.instanceId = response[0].instance.id;
        });
        LogsViewAll.getLogByFileNameViaApi(file.fileName).then(({ id, storedFileName }) => {
          file.logId = id;
          file.storedFileName = storedFileName;
        });
      });

      // "Data import: Can view only" is the lowest of the permissions of the case
      cy.createTempUser([Permissions.settingsDataImportView.gui]).then((userProperties) => {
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
      testData.files.forEach(({ instanceId, fileName }) => {
        InventoryInstance.deleteInstanceViaApi(instanceId);
        FileManager.deleteFile(`cypress/fixtures/${fileName}`);
      });
    });

    it(
      'C356826 Check for problems with searching Data import logs (promin)',
      { tags: ['edgeCases', 'promin', 'C356826'] },
      () => {
        const [fileA, fileB] = testData.files;
        const nameA = fileA.fileName;
        const nameB = fileB.fileName;
        const baseNameA = nameA.replace('.mrc', '');
        const baseNameB = nameB.replace('.mrc', '');
        // the most recent own log; the ID numbers of the search are taken from it
        const ownId = fileB.logId;
        // shorter numbers that are the beginning of the own ID: "begins with" searches would find it
        const shorterIds = [ownId.slice(0, -1), ownId.slice(0, -2)].filter(Boolean);

        // Step 1: Actions > View all - the logs, search and filter options in the first pane
        Logs.openViewAllLogs();
        LogsViewAll.viewAllIsOpened();
        cy.recurse(
          () => LogsViewAll.getLogRowsSnapshot(),
          (rows) => rows.length > 0,
          { limit: 20, delay: 500, timeout: 15_000 },
        ).then((rows) => {
          expect(rows.length).to.be.within(1, 100);
        });

        // Step 2: search by the Job ID number is an exact number search, not a "Begins" search
        searchLogs(optionId, ownId).then((rows) => {
          expect(rows.map(({ id }) => id)).to.deep.equal([ownId]);
          // the log of an API import has the name "<timestamp>-<file name>_1.mrc"
          expect(rows[0].fileName).to.include(baseNameB);
        });
        shorterIds.forEach((shorterId) => {
          searchLogs(optionId, shorterId).then((rows) => {
            // the logs of the shorter number only (if there is one), never the own one
            rows.forEach(({ id }) => expect(id).to.equal(shorterId));
          });
        });
        // the number in the Keyword search: the logs with this ID or with the number in the file name
        // (the stored name has a timestamp prefix that can contain the number as well)
        searchLogs(optionKeyword, ownId).then((rows) => {
          expect(rows.some((row) => row.id === ownId)).to.equal(true, 'the log is found by its ID');
        });
        shorterIds.forEach((shorterId) => {
          searchLogs(optionKeyword, shorterId).then((rows) => {
            // the ID is not searched by "begins with": the own log is found by the stored name only
            expect(rows.some((row) => row.id === ownId)).to.equal(
              fileB.storedFileName.includes(shorterId),
            );
          });
        });

        // Step 3: the file name search (complete name or a portion of it, in the Keyword and in the
        // File name search) finds the logs of the files that contain the string; the most recent
        // one is at the top
        [nameA, nameB, filePrefix, `C356826_${postfix}`, postfix].forEach((term) => {
          [optionKeyword, optionFileName].forEach((option) => {
            searchLogs(option, term).then((rows) => {
              const searchedTerm = term.replace('.mrc', '');

              rows.forEach((row) => {
                // the Keyword search finds the logs by the ID as well (when the term is a number)
                const isFoundByName = row.fileName.includes(searchedTerm);
                const isFoundById = option === optionKeyword && row.id === searchedTerm;

                expect(isFoundByName || isFoundById).to.equal(
                  true,
                  `the log ${row.id} (${row.fileName}) doesn't match ${searchedTerm}`,
                );
              });
              const expectedBaseName = term === nameA ? baseNameA : baseNameB;

              expect(rows.some((row) => row.fileName.includes(expectedBaseName))).to.equal(
                true,
                `the log of ${expectedBaseName} is found`,
              );
            });
          });
        });
        searchLogs(optionFileName, filePrefix).then((rows) => {
          expect(rows).to.have.length(2);
          expect(rows[0].fileName).to.include(baseNameB);
          expect(rows[1].fileName).to.include(baseNameA);
        });
        // the results can be re-sorted by the column header
        LogsViewAll.verifyColumnIsSorted('File name', false);
        LogsViewAll.verifyColumnIsSorted('File name', true);
      },
    );
  });
});
