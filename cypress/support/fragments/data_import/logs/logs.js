import { HTML, including } from '@interactors/html';
import { recurse } from 'cypress-recurse';
import {
  Accordion,
  Button,
  Checkbox,
  Link,
  MultiColumnList,
  MultiColumnListCell,
  MultiColumnListHeader,
  MultiColumnListRow,
  Selection,
  SelectionList,
} from '../../../../../interactors';
import FileDetails from './fileDetails';

const anyProfileAccordion = Accordion({ id: 'profileIdAny' });
const runningAccordion = Accordion('Running');
const actionsButton = Button('Actions');
const viewAllLogsButton = Button('View all logs');
const selectAllCheckbox = Checkbox({ name: 'selected-all' });
const searchResultList = MultiColumnList({ id: 'search-results-list' });
const deleteSelectedLogsButton = Button('Delete selected logs');
const times = Button({ icon: 'times' });
const visitedLinkColor = 'rgb(47, 96, 159)';

// Column headers of the logs list on the Data Import landing page, in the order they are sorted in the test cases
export const LOGS_LIST_COLUMNS = {
  FILE_NAME: 'File name',
  STATUS: 'Status',
  RECORDS: 'Records',
  JOB_PROFILE: 'Job profile',
  STARTED_RUNNING: 'Started running',
  ENDED_RUNNING: 'Ended running',
  RUN_BY: 'Run by',
  ID: 'ID',
};

// How the landing page sorts every column: by the text (case-insensitive, by character code),
// by the number or by the date
const JOB_LOG_WAIT_PREFIX = '[job log wait]';

// "authority C1/U0/D0/X0/E0" for every entity summary present in a jobSummary response
const formatJobSummary = (summary) =>
  Object.entries(summary || {})
    .filter(([key, value]) => key.endsWith('Summary') && value && typeof value === 'object')
    .map(
      ([key, s]) =>
        `${key.replace(/Summary$/, '')} C${s.totalCreatedEntities}/U${s.totalUpdatedEntities}` +
        `/D${s.totalDeletedEntities}/X${s.totalDiscardedEntities}/E${s.totalErrors}`,
    )
    .join(', ');

// statuses of one log record: { srs: 'UPDATED', instance: 'UPDATED', holdings: ... }
const getJobLogEntryStatuses = (entry) => ({
  srs: entry.sourceRecordActionStatus,
  ...Object.fromEntries(
    Object.entries(entry)
      .filter(([key, value]) => key.startsWith('related') && value?.actionStatus)
      .map(([key, value]) => [
        key.replace(/^related|Info$/g, '').toLowerCase(),
        value.actionStatus,
      ]),
  ),
});

// "record 0: SRS DISCARDED, authority DISCARDED" (first records only, to keep the log line short)
const formatJobLogEntries = (entries) =>
  entries
    .slice(0, 3)
    .map((entry) => {
      const { srs, ...related } = getJobLogEntryStatuses(entry);
      return [`record ${entry.sourceRecordOrder}: SRS ${srs || '-'}`]
        .concat(Object.entries(related).map(([name, status]) => `${name} ${status}`))
        .join(', ');
    })
    .join('; ');

// Checks the two requests the log details page loads: the record list and the summary table
const checkJobLogDetails = (job) => {
  const jobState = `job ${job.id} (${job.subordinationType}, ${job.status}/${job.uiStatus})`;
  return cy
    .okapiRequest({
      path: `metadata-provider/jobLogEntries/${job.id}`,
      searchParams: { limit: 100 },
      isDefaultSearchParamsRequired: false,
      failOnStatusCode: false,
    })
    .then(({ status: logStatus, body: log }) => {
      const entries = log?.entries || [];
      return cy
        .okapiRequest({
          path: `metadata-provider/jobSummary/${job.id}`,
          isDefaultSearchParamsRequired: false,
          failOnStatusCode: false,
        })
        .then(({ status: summaryStatus, body: summary }) => ({
          ready: entries.length > 0 && summaryStatus === 200,
          entries: entries.length,
          entryStatuses: entries.map(getJobLogEntryStatuses),
          text:
            `${jobState}: jobLogEntries ${logStatus}, ${entries.length} entries` +
            (entries.length ? ` [${formatJobLogEntries(entries)}]` : '') +
            `; jobSummary ${summaryStatus}` +
            (summaryStatus === 200 ? ` [${formatJobSummary(summary)}]` : ''),
        }));
    });
};

const logsListColumnTypes = {
  [LOGS_LIST_COLUMNS.FILE_NAME]: 'string',
  [LOGS_LIST_COLUMNS.STATUS]: 'string',
  [LOGS_LIST_COLUMNS.RECORDS]: 'number',
  [LOGS_LIST_COLUMNS.JOB_PROFILE]: 'string',
  [LOGS_LIST_COLUMNS.STARTED_RUNNING]: 'date',
  [LOGS_LIST_COLUMNS.ENDED_RUNNING]: 'date',
  [LOGS_LIST_COLUMNS.RUN_BY]: 'string',
  [LOGS_LIST_COLUMNS.ID]: 'number',
};

const quantityRecordsInInvoice = {
  firstQuantity: '18',
};

const actionsButtonClick = () => cy.do(actionsButton.click());
const viewAllLogsButtonClick = () => cy.do(viewAllLogsButton.click());
const selectAllLogs = () =>
  cy.do(MultiColumnList({ id: 'job-logs-list' }).find(selectAllCheckbox).click());
const deleteLogsButtonClick = () => cy.do(deleteSelectedLogsButton.click());

export default {
  quantityRecordsInInvoice,
  actionsButtonClick,
  viewAllLogsButtonClick,
  selectAllLogs,
  deleteLogsButtonClick,

  // The column headers of the logs list on the landing page (the checkbox column has no text)
  verifyLandingPageColumns: (expectedColumns) => {
    cy.then(() => MultiColumnList({ id: 'job-logs-list' }).columns()).then((columns) => {
      expect(columns.filter(Boolean)).to.deep.equal(expectedColumns);
    });
  },

  verifyLandingPageRowsCountNotMoreThan: (maxRows) => {
    cy.then(() => MultiColumnList({ id: 'job-logs-list' }).rowCount()).then((rowCount) => {
      expect(rowCount).to.be.within(1, maxRows);
    });
  },

  clickOnLogsListColumnHeader: (columnName) => {
    // The last columns ("Run by", "ID") are out of sight until the list is scrolled to them
    cy.do(MultiColumnList({ id: 'job-logs-list' }).scrollHeaderIntoView(columnName));
    cy.do(MultiColumnList({ id: 'job-logs-list' }).find(MultiColumnListHeader(columnName)).click());
  },

  verifyLogsListIsSortedByColumn: (columnName, { descending = false } = {}) => {
    const logsList = MultiColumnList({ id: 'job-logs-list' });
    const columnType = logsListColumnTypes[columnName];
    let values;

    // Waits until the sort is applied to the column
    cy.do(logsList.scrollHeaderIntoView(columnName));
    cy.expect(
      logsList
        .find(
          MultiColumnListHeader({
            content: columnName,
            sort: descending ? 'descending' : 'ascending',
          }),
        )
        .exists(),
    );
    // The list refreshes by itself (other imports), so all its rows are read at once
    cy.do(
      logsList.perform((list) => {
        const columnIndex = [...list.querySelectorAll('[role="columnheader"]')].findIndex(
          (header) => header.textContent.trim() === columnName,
        );

        values = [...list.querySelectorAll('[data-row-index]')]
          .map((row) =>
            row.querySelectorAll('[class*="mclCell-"]')[columnIndex]?.textContent.trim(),
          )
          .filter(Boolean)
          .map((value) => {
            if (columnType === 'number') return parseFloat(value.replace(/,/g, ''));
            if (columnType === 'date') return new Date(value).getTime();
            return value.toUpperCase();
          });
      }),
    );
    cy.then(() => {
      const expectedValues = [...values].sort((a, b) => {
        if (columnType === 'string') return a < b ? -1 : Number(a > b);
        return a - b;
      });

      if (descending) expectedValues.reverse();

      expect(values.length, `rows with a value in "${columnName}"`).to.be.greaterThan(1);
      expect(values, `"${columnName}" values`).to.deep.eq(expectedValues);
    });
  },

  openViewAllLogs: () => {
    cy.wait(1500);
    actionsButtonClick();
    viewAllLogsButtonClick();
  },

  checkImportFile(jobProfileName) {
    cy.do(actionsButton.click());
    cy.do(viewAllLogsButton.click());
    cy.do([
      anyProfileAccordion.clickHeader(),
      anyProfileAccordion.find(Selection({ value: including('Choose job profile') })).open(),
    ]);
    cy.do(SelectionList().select(jobProfileName));
    cy.expect(MultiColumnListCell(jobProfileName).exists());
  },

  checkStatusOfJobProfile: (status = 'Completed', rowNumber = 0) =>
    cy.do(MultiColumnListCell({ row: rowNumber, content: status }).exists()),

  checkJobStatus: (fileName, status) => {
    const newFileName = fileName.replace(/\.mrc$/i, '');

    // Find the row and check its status in one lookup: new jobs from parallel specs shift row numbers
    cy.expect(
      MultiColumnList({ id: 'job-logs-list' })
        .find(MultiColumnListRow({ content: including(newFileName), isContainer: false }))
        .find(MultiColumnListCell({ content: status }))
        .exists(),
    );
  },
  // The "ID" of the log of the file in the logs list - the Job ID of its log details header.
  // The list refreshes by itself (other imports), so the row is found and read at once
  getJobIdByFileName: (fileName) => {
    const newFileName = fileName.replace(/\.mrc$/i, '');
    const logsList = MultiColumnList({ id: 'job-logs-list' });
    let jobId;

    // The last columns ("Run by", "ID") are out of sight until the list is scrolled to them
    cy.do(logsList.scrollHeaderIntoView(LOGS_LIST_COLUMNS.ID));
    cy.do(
      logsList.perform((list) => {
        const columnIndex = [...list.querySelectorAll('[role="columnheader"]')].findIndex(
          (header) => header.textContent.trim() === LOGS_LIST_COLUMNS.ID,
        );
        const row = [...list.querySelectorAll('[data-row-index]')].find((listRow) =>
          listRow.textContent.includes(newFileName),
        );

        jobId = row?.querySelectorAll('[class*="mclCell-"]')[columnIndex]?.textContent.trim();
      }),
    );

    return cy.then(() => jobId);
  },
  checkJobStatusByUser: (fileName, username, status) => {
    const newFileName = fileName.replace(/\.mrc$/i, '');
    cy.do(
      MultiColumnListCell({ content: username }).perform((element) => {
        const rowNumber = element.parentElement.getAttribute('data-row-inner');

        cy.expect(
          MultiColumnList({ id: 'job-logs-list' })
            .find(MultiColumnListRow({ indexRow: `row-${rowNumber}` }))
            .find(MultiColumnListCell({ content: including(newFileName) }))
            .exists(),
        );
        cy.expect(
          MultiColumnList({ id: 'job-logs-list' })
            .find(MultiColumnListRow({ indexRow: `row-${rowNumber}` }))
            .find(MultiColumnListCell({ content: status }))
            .exists(),
        );
      }),
    );
  },
  openFileDetailsByRowNumber: (rowNumber = 0) => {
    cy.do(
      MultiColumnList({ id: 'list-data-import' })
        .find(MultiColumnListRow({ indexRow: `row-${rowNumber}` }))
        .find(Link({ href: including('/data-import/job-summary') }))
        .click(),
    );
  },
  // Number of logs the Data Import landing page can list (same filters as ui-data-import's logs request)
  getLandingPageLogsTotalCountViaApi: () => {
    const searchParams = [
      'limit=1',
      'statusAny=COMMITTED',
      'statusAny=ERROR',
      'statusAny=CANCELLED',
      // OCLC single record import job profiles (create / update instance)
      'profileIdNotAny=d0ebb7b0-2f0f-11eb-adc1-0242ac120002',
      'profileIdNotAny=91f9b8d6-d80e-4727-9783-73fb53e3c786',
      `excludeJobProfileName=${encodeURIComponent('Bulk operations data import job profile-*')}`,
      `fileNameNotAny=${encodeURIComponent('No file name')}`,
      'subordinationTypeNotAny=COMPOSITE_PARENT',
    ].join('&');

    return cy
      .okapiRequest({
        path: `metadata-provider/jobExecutions?${searchParams}`,
        isDefaultSearchParamsRequired: false,
      })
      .then(({ body }) => body.totalRecords);
  },
  // A job's status turns final before its record log entries are written, and the log details page
  // loads them only once - opened too early, it shows an empty record list. Call before openFileDetails.
  // Read-only and never fails: gives up quietly if the job is not found (e.g. other tenant) or has no entries.
  waitForJobLogEntriesViaApi: (fileName, { timeout = 30_000, delay = 2_000 } = {}) => {
    const baseName = fileName.replace(/\.[^.]+$/, '');
    const getQuietly = (path, searchParams) =>
      cy
        .okapiRequest({
          path,
          searchParams,
          isDefaultSearchParamsRequired: false,
          failOnStatusCode: false,
        })
        .then(({ status, body }) => (status === 200 ? body : null));
    const waitForEntries = (jobId, timeLeft) => {
      getQuietly(`metadata-provider/jobLogEntries/${jobId}`, { limit: 1 }).then((log) => {
        if (log?.entries?.length) return;
        if (timeLeft <= 0) {
          cy.log(`No job log entries for ${fileName} after ${timeout} ms`);
          return;
        }
        cy.wait(delay);
        waitForEntries(jobId, timeLeft - delay);
      });
    };

    getQuietly('metadata-provider/jobExecutions', {
      fileName: `*${baseName}*`,
      sortBy: 'completed_date,desc',
      limit: 10,
    }).then((body) => {
      // the newest finished job of this file; a split file's parent has no entries of its own
      const job = (body?.jobExecutions || []).find(
        ({ status, subordinationType }) =>
          ['COMMITTED', 'ERROR'].includes(status) && subordinationType !== 'COMPOSITE_PARENT',
      );
      if (job) waitForEntries(job.id, timeout);
    });
  },
  openFileDetails: (fileName) => {
    const newFileName = fileName.replace('.mrc', '');

    cy.do(Link(including(newFileName)).click());
    FileDetails.verifyLogDetailsPageIsOpened(newFileName);
    FileDetails.verifyResultsListIsVisible();
    // TODO need to wait until page is uploaded
    cy.wait(3500);
  },

  checkQuantityRecordsInFile: (quantityRecords) =>
    cy.do(MultiColumnListCell({ row: 0, content: quantityRecords }).exists()),

  clickOnHotLink: (row = 0, columnIndex = 3, status = 'Created') => {
    cy.do(
      searchResultList.find(MultiColumnListCell({ row, columnIndex })).find(Link(status)).click(),
    );
  },

  verifyInstanceStatus: (row = 0, columnIndex = 3, status = 'Created') => {
    cy.do(
      searchResultList.find(MultiColumnListCell({ row, columnIndex, content: status })).exists(),
    );
  },

  goToTitleLink: (title) => {
    cy.do(
      searchResultList.find(Link(title)).perform((element) => {
        // Remove target="_blank" attribute so it doesn't open in new tab
        if (element.hasAttribute('target') && element.getAttribute('target') === '_blank') {
          element.removeAttribute('target');
        }
        element.click();
      }),
    );
  },

  checkAuthorityLogJSON: (propertiesArray) => {
    cy.do(Button('Authority').click());
    cy.wait(1500);
    propertiesArray.forEach((property) => {
      cy.expect(HTML(property).exists());
    });
  },

  getCreatedItemsID: (rowIndex = 0) =>
    cy.then(() =>
      searchResultList
        .find(MultiColumnListRow({ indexRow: `row-${rowIndex}` }))
        .find(Link('Created'))
        .href(),
    ),

  getCreatedItemID(rowIndex = 0) {
    return cy.then(() => {
      searchResultList
        .find(MultiColumnListRow({ indexRow: `row-${rowIndex}` }))
        .find(Link('Created'))
        .href()
        .then((link) => {
          return cy.wrap(
            link.substring(link.indexOf('/inventory/view/') + '/inventory/view/'.length),
          );
        });
    });
  },

  checkFileIsRunning: (fileName) => {
    cy.wait(1500);
    cy.expect(runningAccordion.find(HTML(including(fileName))).exists());
  },
  verifyCheckboxForMarkingLogsAbsent: () =>
    cy.expect(MultiColumnList({ id: 'job-logs-list' }).find(selectAllCheckbox).absent()),
  verifyDeleteSelectedLogsButtonAbsent: () => cy.expect(deleteSelectedLogsButton.absent()),
  closePane: () => {
    cy.do(times.click());
  },

  verifyFirstFileNameStyle: () => {
    cy.get('#job-logs-list [class*="mclCell-"]:nth-child(1) a')
      .eq(0)
      .should('have.css', 'text-decoration')
      .and('include', 'underline');
  },

  verifyNoFileNameLogAbsent: () => {
    cy.do(
      MultiColumnList({ id: 'job-logs-list' })
        .find(MultiColumnListCell({ row: 0, columnIndex: 0, content: 'No file name' }))
        .absent(),
    );
  },

  verifyFirstFileNameInLogList: (username, fileName) => {
    const newFileName = fileName.replace(/\.mrc$/i, '');
    cy.do(
      MultiColumnListCell({ content: username }).perform((element) => {
        const rowNumber = element.parentElement.getAttribute('data-row-inner');

        cy.expect(
          MultiColumnList({ id: 'job-logs-list' })
            .find(MultiColumnListRow({ indexRow: `row-${rowNumber}` }))
            .find(MultiColumnListCell({ content: including(newFileName) }))
            .exists(),
        );
      }),
    );
  },

  clickFirstFileNameCell: () => {
    cy.do(
      MultiColumnList({ id: 'job-logs-list' })
        .find(MultiColumnListCell({ row: 0, columnIndex: 0 }))
        .hrefClick(),
    );
  },

  verifyVisitedLinkColor: () => {
    cy.get('#job-logs-list [class*="mclCell-"]:nth-child(1) a')
      .eq(0)
      .should('have.css', 'color', visitedLinkColor);
  },

  /**
   * Waits until the log details of an imported file can be shown: the record log (jobLogEntries)
   * has entries and the summary (jobSummary) exists. Both can lag behind the "Completed" status in
   * the logs list; the details page then shows "The list contains no items" (C423578).
   * Every attempt is logged as "[job log wait] ..." with the job status, the record statuses and
   * the summary counters, so a failure in the report shows what was missing.
   * @param {string} fileName - name of the imported file (with or without .mrc)
   * @param {object} [options]
   * @param {number} [options.timeout] - ms
   * @param {number} [options.minEntries] - records the log must have in total; pass the number of
   * records in the file when the test checks more than the first row (the log is written record by record)
   * @param {object} [options.recordStatuses] - statuses every record must have, e.g.
   * { srs: 'UPDATED', instance: 'UPDATED' }: after a match the log first shows the record as "No action"
   * and turns it into "Updated" only when the update is written; the details page does not refresh
   */
  waitJobLogDetailsReady: (
    fileName,
    { timeout = 30_000, minEntries = 1, recordStatuses = {} } = {},
  ) => {
    const name = fileName.replace(/\.mrc$/i, '');
    return recurse(
      () =>
        cy
          .okapiRequest({
            path: 'metadata-provider/jobExecutions',
            searchParams: { fileName: `*${name}*`, limit: 10 },
            isDefaultSearchParamsRequired: false,
          })
          .then(({ body }) => {
            const jobsList = body.jobExecutions || [];
            // the details page shows the record-level job: split chunks, or the single job without splitting
            const children = jobsList.filter((job) => job.subordinationType === 'COMPOSITE_CHILD');
            const jobs = children.length
              ? children
              : jobsList.filter((job) => job.subordinationType === 'PARENT_SINGLE');
            if (!jobs.length) {
              return {
                ready: false,
                text: `no record-level job yet (${jobsList.length} job(s) for the file)`,
              };
            }
            const results = [];
            jobs.forEach((job) => checkJobLogDetails(job).then((result) => results.push(result)));
            return cy.then(() => {
              const totalEntries = results.reduce((sum, result) => sum + result.entries, 0);
              const hasRecordStatuses = results.every((result) =>
                result.entryStatuses.every((statuses) =>
                  Object.entries(recordStatuses).every(
                    ([recordType, status]) => statuses[recordType] === status,
                  ),
                ),
              );
              return {
                ready:
                  results.every((result) => result.ready) &&
                  totalEntries >= minEntries &&
                  hasRecordStatuses,
                text:
                  `${totalEntries}/${minEntries} entries || ` +
                  results.map((result) => result.text).join(' || '),
              };
            });
          }),
      (result) => result.ready,
      {
        timeout,
        delay: 1_000,
        log: (result, { iteration, elapsedDuration }) => {
          cy.log(
            `${JOB_LOG_WAIT_PREFIX} ${name}: attempt ${iteration}, ${elapsedDuration}: ${result.text}`,
          );
        },
        error:
          `Log details of "${name}" are not ready after ${timeout / 1000} s ` +
          `(see the "${JOB_LOG_WAIT_PREFIX}" lines above)`,
      },
    );
  },

  // timeout (ms): for long imports - waits longer than the global interactor timeout
  waitFileIsImported: (fileName, timeout) => {
    const newFileName = fileName.replace(/\.mrc$/i, '');

    if (timeout) {
      // the landing page refreshes the logs list itself; the job row appears once the import has finished
      cy.contains('#job-logs-list', newFileName, { timeout });
    } else {
      cy.expect(
        MultiColumnList({ id: 'job-logs-list' })
          .find(Button(including(newFileName)))
          .exists(),
      );
    }
  },

  openJobProfile: (jobProfileName) => {
    cy.do(MultiColumnList({ id: 'job-logs-list' }).find(Link(jobProfileName)).click());
  },

  getCreatedItemsTitle: (rowIndex = 0) =>
    cy.then(() =>
      searchResultList
        .find(MultiColumnListRow({ indexRow: `row-${rowIndex}` }))
        .find(Link({ href: including('/data-import/log/') }))
        .text(),
    ),
};
