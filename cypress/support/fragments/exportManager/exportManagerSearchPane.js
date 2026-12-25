import { HTML, including, Link } from '@interactors/html';
import {
  and,
  or,
  Pane,
  Button,
  Callout,
  TextField,
  MultiColumnListCell,
  Accordion,
  Checkbox,
  Modal,
  SelectionOption,
  SelectionList,
  MultiColumnList,
  PaneHeader,
  KeyValue,
  MultiColumnListRow,
} from '../../../../interactors';
import FiltersPaneHelper from '../filtersPane';
import MCLHelper from '../multiColumnList';
import ExportDetails from './exportDetails';
import {
  COMMON_BUTTON_LABELS,
  EXPORT_MANAGER_CALLOUT_MESSAGES,
  EXPORT_MANAGER_JOBS_FILTER_LABELS,
} from '../../constants';

const RESEND = 'Resend';

const searchPane = Pane('Search & filter');
const searchButton = Button({ type: 'submit' });
const searchField = TextField({ id: 'input-record-search' });
const userSearchResults = Pane('User Search Results');
const startTimeAccordion = Accordion('Start time');
const endTimeAccordion = Accordion('End time');
const systemAccordion = Accordion('System');
const sourceAccordion = Accordion({ id: 'createdByUserId' });
const jobTypeAccordion = Accordion({ id: 'type' });
const statusAccordion = Accordion('Status');
const integrationTypeAccordion = Accordion('Integration type');
const exportMethodAccordion = Accordion('Export method');
const organizationAccordion = Accordion('Organization');
const startDateTextfield = TextField({ name: 'startDate' });
const endDateTextfield = TextField({ name: 'endDate' });
const applyButton = Button('Apply');
const exportMethodDropdownButton = Button({ id: 'exportConfigId-selection' });
const getSearchResult = (row = 0, col = 0) => MultiColumnListCell({ row, columnIndex: col });

const jobDetailsPane = Pane('Export job ');
const jobsDetailsPane = Pane('Export jobs');
const exportJobsList = MultiColumnList({ id: 'export-jobs-list' });
const exportEdiJobsList = MultiColumnList({ id: 'export-edi-jobs-list' });

const statusFilters = {
  Scheduled: statusAccordion.find(Checkbox({ id: 'clickable-filter-status-scheduled' })),
  'In progress': statusAccordion.find(Checkbox({ id: 'clickable-filter-status-in-progress' })),
  Successful: statusAccordion.find(Checkbox({ id: 'clickable-filter-status-successful' })),
  Failed: statusAccordion.find(Checkbox({ id: 'clickable-filter-status-failed' })),
};
const jobTypeFilters = {
  'Authority control': jobTypeAccordion.find(
    Checkbox({ id: 'clickable-filter-type-auth-headings-updates' }),
  ),
  Bursar: jobTypeAccordion.find(Checkbox({ id: 'clickable-filter-type-bursar-fees-fines' })),
  'Circulation log': jobTypeAccordion.find(
    Checkbox({ id: 'clickable-filter-type-circulation-log' }),
  ),
  eHoldings: jobTypeAccordion.find(Checkbox({ id: 'clickable-filter-type-e-holdings' })),
  'Orders (EDI)': jobTypeAccordion.find(Checkbox({ id: 'clickable-filter-type-orders-edi' })),
  'Orders (CSV)': jobTypeAccordion.find(Checkbox({ id: 'clickable-filter-type-orders-csv' })),
  'Bulk edit': jobTypeAccordion.find(Checkbox({ id: 'clickable-filter-type-bulk-edit' })),
  'EDIFACT orders export': jobTypeAccordion.find(
    Checkbox({ id: 'clickable-filter-type-orders-edi' }),
  ),
  'CSV orders export': jobTypeAccordion.find(Checkbox({ id: 'clickable-filter-type-orders-csv' })),
};
const exportFilters = {
  'Reset all': Button({ id: 'reset-job-exports-filters' }),
  ...statusFilters,
  ...jobTypeFilters,
};
// Cypress clicks before the UI loads, use when there is no way to attach waiter to element
const waitClick = () => {
  cy.wait(2000);
};
const exportJob = (jobId) => {
  // TODO: redesign to interactors
  cy.get(`a:contains(${jobId})`).first().click();
};

export default {
  getSearchResult,
  exportJob,
  exportJobRecursively({ jobId, timeout = 900000 }) {
    cy.recurse(
      () => {
        // Re-check right after a reload (in the same iteration) instead of waiting out the
        // full "delay" below - otherwise a job that finishes just after reload still sits idle
        // until the next iteration's delay elapses, even though its fresh status is already
        // visible on the page
        return cy.contains('[class^=mclRow-]', jobId).then(($el) => {
          if ($el[0].textContent.includes('In progress')) {
            cy.reload();
            return cy.contains('[class^=mclRow-]', jobId);
          }
          return cy.wrap($el);
        });
      },
      ($el) => !$el[0].textContent.includes('In progress'),
      {
        delay: 30000,
        limit: timeout / 30000, // max number of iterations
        timeout,
      },
    ).then(() => {
      this.exportJob(jobId);
    });
  },
  waitLoading() {
    cy.expect([
      jobsDetailsPane.exists(),
      HTML('Choose a filter or enter a search query to show results.').exists(),
    ]);
  },
  waitFiltersLoading() {
    cy.expect([
      Accordion({ id: 'isSystemSource' }).exists(),
      Accordion({ id: 'createdByUserId' }).exists(),
    ]);
  },
  waitForJobs() {
    cy.expect(MultiColumnList().exists());
    MCLHelper.waitLoadingComplete(MultiColumnList());
  },
  checkDefaultView() {
    this.checkTabHighlighted({ tabName: 'All' });
    this.checkNoResultsMessage();
  },
  checkTabHighlighted({ tabName }) {
    cy.expect(searchPane.find(Button(tabName)).has({ className: including('primary') }));
  },
  checkNoResultsMessage() {
    cy.expect(HTML('Choose a filter or enter a search query to show results.').exists());
  },
  selectJob(content) {
    cy.do(MultiColumnListCell(including(content)).click());
  },

  sortByJobID() {
    cy.do(exportEdiJobsList.find(Button({ id: 'clickable-list-column-jobid' })).click());
  },

  verifyResultAndClick(content) {
    cy.expect(MultiColumnListCell(including(content)).exists());
    cy.do(MultiColumnListRow({ index: 0 }).click());
  },

  openJobDetailView(jobId) {
    cy.then(() => exportJobsList.find(MultiColumnListCell(jobId)).row()).then((rowIndex) => {
      cy.do(exportJobsList.find(MultiColumnListRow({ index: rowIndex })).click());
    });
  },

  verifyJobRowHasNoLinkInList(jobId) {
    cy.expect(exportJobsList.find(MultiColumnListCell(jobId)).exists());
    cy.then(() => exportJobsList.find(MultiColumnListCell(jobId)).row()).then((rowIndex) => {
      cy.expect(
        exportJobsList
          .find(MultiColumnListRow({ index: rowIndex }))
          .find(MultiColumnListCell({ column: 'Job ID' }))
          .find(Link.selector('a')())
          .absent(),
      );
    });
  },

  getElementByTextAndVerify(content, amount, index) {
    const matchingElements = [];
    cy.get('div[class*=mclRow-]')
      .each((element) => {
        if (Cypress.$(element).text().includes(content)) {
          matchingElements.push(element);
        }
      })
      .then(() => {
        cy.get(matchingElements[index]).click();
        cy.expect(matchingElements.length).to.eq(amount);
      });
  },

  searchById(id) {
    cy.do([TextField().fillIn(id), searchButton.click()]);
  },

  selectSearchResultItem(indexRow = 0) {
    return cy.do(this.getSearchResult(indexRow, 0).click());
  },

  selectJobByIntegrationInList(integrationName, { waitMs = 6_000 } = {}) {
    if (waitMs) cy.wait(waitMs);
    cy.do(exportEdiJobsList.find(MultiColumnListCell(integrationName)).click());

    ExportDetails.waitLoading();

    return ExportDetails;
  },

  clickJobLinkByIntegrationInList(integrationName, { isEdiJobsList = false } = {}) {
    const jobsList = isEdiJobsList ? exportEdiJobsList : exportJobsList;

    cy.do(
      jobsList
        .find(MultiColumnListRow({ isContainer: true, content: including(integrationName) }))
        .find(MultiColumnListCell({ column: 'Job ID' }))
        .find(Link.selector('a')())
        .click(),
    );
  },

  closeExportJobPane() {
    cy.do(Button({ ariaLabel: 'Close Export job ' }).click());
  },

  resetAll() {
    cy.do(Button('Reset all').click());
    waitClick();
  },

  resetJobType() {
    cy.do(jobTypeAccordion.find(Button({ icon: 'times-circle-solid' })).click());
    waitClick();
  },

  searchByScheduled() {
    waitClick();
    this.checkFilterOption({ filterName: 'Scheduled' });
  },

  searchByInProgress() {
    waitClick();
    this.checkFilterOption({ filterName: 'In progress' });
  },

  searchBySuccessful() {
    waitClick();
    this.checkFilterOption({ filterName: 'Successful' });
    cy.wait(4000);
  },

  searchByFailed() {
    waitClick();
    this.checkFilterOption({ filterName: 'Failed' });
  },

  searchByAuthorityControl() {
    waitClick();
    this.checkFilterOption({ filterName: 'Authority control' });
  },

  searchByBursar() {
    waitClick();
    this.checkFilterOption({ filterName: 'Bursar' });
  },

  searchByCirculationLog() {
    waitClick();
    this.checkFilterOption({ filterName: 'Circulation log' });
  },

  searchByEHoldings() {
    waitClick();
    this.checkFilterOption({ filterName: 'eHoldings' });
  },

  searchByBulkEdit() {
    waitClick();
    this.checkFilterOption({ filterName: 'Bulk edit' });
  },

  verifyBulkEditCheckboxAbsent() {
    cy.expect(jobTypeAccordion.find(Checkbox({ label: 'Bulk edit' })).absent());
  },

  searchByEdifactOrders() {
    waitClick();
    this.checkFilterOption({ filterName: 'EDIFACT orders export' });
  },

  searchByCsvOrders() {
    waitClick();
    this.checkFilterOption({ filterName: 'CSV orders export' });
  },

  filterByCheckboxes(filterLabel, checkboxLabels) {
    FiltersPaneHelper.filterByCheckboxes(searchPane, filterLabel, checkboxLabels);
  },

  filterBySelection(filterLabel, checkboxLabels) {
    FiltersPaneHelper.filterBySelection(searchPane, filterLabel, checkboxLabels);
  },

  filterByIntegrationTypes(types) {
    this.filterByCheckboxes(EXPORT_MANAGER_JOBS_FILTER_LABELS.INTEGRATION_TYPE, types);
  },

  filterByExportMethod(exportMethod) {
    this.filterBySelection(EXPORT_MANAGER_JOBS_FILTER_LABELS.EXPORT_METHOD, exportMethod);
  },

  checkFilterOption({ filterName, resetAll = false }) {
    if (resetAll) {
      cy.do(exportFilters['Reset all'].click());
    }
    cy.do(exportFilters[filterName].click());

    // wait filter to be applied
    cy.wait(1000);
  },
  checkFilterOptions({ jobTypeFilterOption = [] } = {}) {
    jobTypeFilterOption.forEach((filterOption) => {
      cy.expect(jobTypeFilters[filterOption].exists());
      cy.expect([jobTypeAccordion.find(Checkbox(filterOption)).has({ checked: false })]);
    });
  },

  checkColumnInResultsTable({ status, jobType } = {}) {
    if (status) {
      this.checkColumnValues({ columnIndex: 1, value: status });
    }
    if (jobType) {
      this.checkColumnValues({ columnIndex: 2, value: jobType });
    }
  },
  checkColumnValues({ columnIndex, value }) {
    cy.then(() => jobsDetailsPane.find(MultiColumnList()).rowCount()).then((rowsCount) => {
      [...Array(rowsCount).keys()].forEach((index) => {
        cy.expect(
          jobsDetailsPane
            .find(MultiColumnList())
            .find(MultiColumnListRow({ index }))
            .find(MultiColumnListCell({ columnIndex }))
            // Supports both single and multiple values for the column, e.g. jobType can be "EDIFACT orders export" or ["EDIFACT orders export", "CLAIMS"]
            .has({
              content: Array.isArray(value)
                ? or(...value.map((v) => including(v)))
                : including(value),
            }),
        );
      });
    });
  },
  verifyResult(content) {
    cy.expect(MultiColumnListCell(including(content)).exists());
  },

  verifyNoResultsFound() {
    cy.expect(jobsDetailsPane.find(HTML('No results found. Please check your filters.')).exists());
  },

  verifyThirdPaneExportJobExist({ waitMs = 10_000 } = {}) {
    cy.wait(waitMs);
    cy.expect(PaneHeader('Export job ').exists());
  },

  /**
   * Downloads the file through the Job ID text link. Callers polling the resulting file may
   * explicitly suppress the legacy fixed waits without changing existing tests.
   */
  clickJobIdInThirdPane({ waitMs = 10_000, downloadWaitMs = 5_000 } = {}) {
    if (waitMs) this.verifyThirdPaneExportJobExist({ waitMs });
    else ExportDetails.waitLoading();
    cy.do(KeyValue('Job ID').clickLink());
    if (downloadWaitMs) cy.wait(downloadWaitMs);
  },

  verifyJobIdInThirdPaneHasNoLink() {
    this.verifyThirdPaneExportJobExist();
    cy.expect(KeyValue('Job ID').has({ hasLink: false }));
  },

  enterStartTime(fromDate, toDate) {
    cy.do([
      startTimeAccordion.clickHeader(),
      startTimeAccordion.find(startDateTextfield).fillIn(fromDate),
      startTimeAccordion.find(endDateTextfield).fillIn(toDate),
      startTimeAccordion.find(applyButton).click(),
    ]);
  },

  resetStartTime() {
    cy.do(
      startTimeAccordion.find(Button({ ariaLabel: 'Clear selected Start time filters' })).click(),
    );
  },

  enterEndTime(fromDate, toDate) {
    waitClick();
    cy.do([
      endTimeAccordion.clickHeader(),
      endTimeAccordion.find(startDateTextfield).fillIn(fromDate),
      endTimeAccordion.find(endDateTextfield).fillIn(toDate),
      endTimeAccordion.find(applyButton).click(),
    ]);
  },

  resetEndTime() {
    cy.do(endTimeAccordion.find(Button({ ariaLabel: 'Clear selected End time filters' })).click());
  },

  searchBySystemNo() {
    waitClick();
    cy.do([systemAccordion.clickHeader(), systemAccordion.find(Checkbox({ label: 'No' })).click()]);
  },

  searchBySourceUserName(username) {
    cy.expect(sourceAccordion.exists());
    cy.do(sourceAccordion.clickHeader());

    const findUserBtn = sourceAccordion.find(Button({ id: 'undefined-button' }));

    cy.expect(findUserBtn.exists());
    cy.do([
      findUserBtn.click(),
      Modal('Select User').find(TextField()).fillIn(username),
      searchButton.click(),
    ]);
  },

  downloadLastCreatedJob(jobId) {
    // TODO: redesign to interactors
    cy.get(`a:contains(${jobId})`).first().click();
  },

  verifyUserSearchResult(username) {
    cy.expect(userSearchResults.has({ text: including(username) }));
  },

  selectUserAsSourceInSearchResult(username) {
    cy.do(
      userSearchResults
        .find(MultiColumnListCell({ column: 'Username', content: including(username) }))
        .click(),
    );
  },

  selectOrganizationsSearch() {
    cy.do(searchPane.find(Button('Organizations')).click());
  },

  selectExportMethod(integrationName) {
    cy.do([
      Button({ id: 'accordion-toggle-button-exportConfigId' }).click(),
      exportMethodDropdownButton.click(),
      SelectionOption(integrationName).click(),
    ]);
  },

  downloadJob() {
    // Need to wait while Button will be loaded for click
    cy.wait(7000);
    cy.do(Button('Actions').click());
    // Need to wait while Button will be loaded for click
    cy.wait(7000);
    cy.do(Button('Download').click());
  },

  rerunJob({ waitMs = 7_000 } = {}) {
    // Need to wait while Button will be loaded for click
    cy.wait(7000);
    cy.do(Button('Actions').click());
    // Need to wait while Button will be loaded for click
    cy.wait(7000);
    cy.do(Button('Rerun').click());
    cy.wait(waitMs);
  },

  resendJob({ waitMs = 7_000 } = {}) {
    cy.wait(waitMs);
    cy.do(Button(COMMON_BUTTON_LABELS.ACTIONS).click());
    cy.wait(waitMs);
    cy.do(Button(RESEND).click());
    cy.wait(waitMs);
  },

  verifyResendFileUploadStarted() {
    cy.expect(Callout(EXPORT_MANAGER_CALLOUT_MESSAGES.RESEND_FILE_SUCCESS).exists());
  },

  verifyNoPermissionWarning() {
    cy.expect(HTML("You don't have permission to view this app/record").exists());
  },

  /**
   * Assert the actual CLAIMS list response and rendered rows for this run's unique vendors.
   * The Source filter queries createdByUserId, which is the integration creator on ECS, rather
   * than the staff member who submitted the claim. Use the actual source and exact vendor IDs
   * from the job record instead; unrelated historical jobs must not affect the assertion.
   * @param {string} alias - Alias of the real Claims-filter GET request.
   * @param {string} username - Claim submitter expected on each job.
   * @param {Array<{vendorId: string, integrationName: string, expectedCount: number}>} vendors - Exact run scope.
   */
  verifyClaimingJobsForVendors(alias, username, vendors) {
    cy.wait(`@${alias}`).then(({ response }) => {
      expect(response.statusCode, 'real Claims list response').to.equal(200);
      const records = response.body.jobRecords;
      expect(records, 'Claims jobs response').to.be.an('array');
      vendors.forEach(({ vendorId, integrationName, expectedCount }) => {
        const matching = records.filter((job) => {
          const config = job.exportTypeSpecificParameters?.vendorEdiOrdersExportConfig;
          // Integration provisioning can create a scheduled placeholder. Every submitted
          // or terminal job for the generated vendor must be accounted for, even if its source is wrong.
          return (
            config?.vendorId === vendorId && (job.status !== 'SCHEDULED' || job.source === username)
          );
        });
        expect(matching, `exact submitted claims for ${integrationName}`).to.have.lengthOf(
          expectedCount,
        );
        matching.forEach((job) => {
          expect(job.type).to.equal('CLAIMS');
          expect(job.source, 'claim submitter').to.equal(username);
          expect(job.status).to.equal('SUCCESSFUL');
          expect(job.exportTypeSpecificParameters.vendorEdiOrdersExportConfig.configName).to.equal(
            integrationName,
          );
          this.verifyJobDataInResults([job.name, integrationName, 'Successful'], true);
        });
      });
    });
  },

  /** Observe the real Claims filter query, excluding unrelated initial-list requests. */
  interceptClaimingJobsList(alias) {
    cy.intercept('GET', '**/data-export-spring/jobs?*', (request) => {
      const query = new URL(request.url).searchParams.get('query') || '';
      if (
        query.includes('CLAIMS') &&
        query.includes('integrationType') &&
        query.includes('Claiming')
      )
        request.alias = alias;
    });
  },

  verifyJobDataInResults(expectedValuesArray, useEdiJobsList = false) {
    const jobsList = useEdiJobsList ? exportEdiJobsList : exportJobsList;
    cy.expect(
      jobsList
        .find(
          MultiColumnListRow({
            content: and(...expectedValuesArray.map((value) => including(value))),
          }),
        )
        .exists(),
    );
  },

  verifyJobDataInDetailView(expectedValuesObject) {
    cy.expect([
      jobDetailsPane.find(KeyValue('Job ID')).has({ value: expectedValuesObject.jobID }),
      jobDetailsPane.find(KeyValue('Status')).has({ value: expectedValuesObject.status }),
      jobDetailsPane.find(KeyValue('Job type')).has({ value: expectedValuesObject.jobType }),
      jobDetailsPane.find(KeyValue('Description')).has({ value: expectedValuesObject.description }),
      jobDetailsPane.find(KeyValue('Output type')).has({ value: expectedValuesObject.outputType }),
      jobDetailsPane.find(KeyValue('Source')).has({ value: expectedValuesObject.source }),
      jobDetailsPane
        .find(KeyValue('Start time'))
        .has({ value: including(expectedValuesObject.startDate) }),
      jobDetailsPane
        .find(KeyValue('End time'))
        .has({ value: including(expectedValuesObject.endDate) }),
    ]);
  },

  verifyJobStatusInDetailView(status) {
    cy.expect(jobDetailsPane.find(KeyValue('Status')).has({ value: status }));
  },

  verifyJobOrganizationInDetailView(organization) {
    cy.expect(jobDetailsPane.find(KeyValue('Organization')).has({ value: organization.name }));
  },

  verifyJobExportMethodInDetailView(integrationName) {
    cy.expect(jobDetailsPane.find(KeyValue('Export method')).has({ value: integrationName }));
  },

  verifyExportedFileName(actualName) {
    // valid name example: 2023-10-05_10-34-45_1166_123355-3551879_package
    expect(actualName).to.match(
      /^cypress\/downloads\/\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}_\d+_\d+-\d+_package\.csv$/,
    );
  },

  verifyContentOfExportFile(actual, ...expectedArray) {
    expectedArray.forEach((expectedItem) => expect(actual).to.include(expectedItem));
  },

  clickJobId(jobId) {
    cy.window()
      .document()
      .then((doc) => {
        doc.addEventListener('click', () => {
          // this adds a listener that reloads your page
          // after 5 seconds from clicking the download button
          setTimeout(() => {
            doc.location.reload();
          }, 5000);
        });
        cy.get("[data-testid='text-link']").contains(jobId).click();
      });
    waitClick();
  },

  verifyJobsCountInResults(expectedCount) {
    cy.expect(exportEdiJobsList.has({ rowCount: expectedCount }));
  },

  verifySearchButtonDisabled(isDisabled = true) {
    cy.expect(searchButton.has({ disabled: isDisabled }));
  },

  verifySearchField(value = '') {
    cy.expect(searchPane.find(searchField).has({ value }));
  },

  verifyResetAllButtonDisabled() {
    cy.expect(exportFilters['Reset all'].has({ disabled: true }));
  },

  verifyStatusAccordion() {
    cy.expect([
      statusAccordion.has({ open: true }),
      statusFilters.Scheduled.has({ checked: false }),
      statusFilters['In progress'].has({ checked: false }),
      statusFilters.Successful.has({ checked: false }),
      statusFilters.Failed.has({ checked: false }),
    ]);
  },

  verifyJobTypeAccordion() {
    cy.expect([jobTypeAccordion.exists(), jobTypeAccordion.has({ open: true })]);
    this.checkFilterOptions({
      jobTypeFilterOption: [
        'Authority control',
        'Bursar',
        'Circulation log',
        'eHoldings',
        'Orders (EDI)',
        'Orders (CSV)',
      ],
    });
  },

  verifySystemAccordion() {
    cy.do(systemAccordion.clickHeader());
    cy.expect([
      systemAccordion.has({ open: true }),
      systemAccordion.find(Checkbox({ label: 'Yes' })).exists(),
      systemAccordion.find(Checkbox({ label: 'No' })).exists(),
    ]);
  },

  verifySourceAccordion() {
    cy.do(sourceAccordion.clickHeader());
    cy.expect([
      sourceAccordion.has({ open: true }),
      sourceAccordion.find(TextField()).exists(),
      sourceAccordion.find(Button('Find User')).has({ disabled: false }),
    ]);
  },

  verifyStartTimeAccordion() {
    cy.do(startTimeAccordion.clickHeader());
    cy.expect([
      startTimeAccordion.has({ open: true }),
      startTimeAccordion.find(startDateTextfield).exists(),
      startTimeAccordion.find(endDateTextfield).exists(),
      startTimeAccordion.find(applyButton).has({ disabled: false }),
    ]);
  },

  verifyEndTimeAccordion() {
    cy.do(endTimeAccordion.clickHeader());
    cy.expect([
      endTimeAccordion.has({ open: true }),
      endTimeAccordion.find(startDateTextfield).exists(),
      endTimeAccordion.find(endDateTextfield).exists(),
      endTimeAccordion.find(applyButton).has({ disabled: false }),
    ]);
  },

  verifyIntegrationTypeAccordion() {
    cy.expect([
      integrationTypeAccordion.has({ open: true }),
      integrationTypeAccordion.find(Checkbox({ label: 'Claims' })).has({ checked: false }),
      integrationTypeAccordion.find(Checkbox({ label: 'Orders' })).has({ checked: false }),
    ]);
  },

  verifyExportMethodAccordion({ verifyEmpty = false } = {}) {
    cy.do(exportMethodAccordion.clickHeader());
    cy.expect([
      exportMethodAccordion.has({ open: true }),
      exportMethodAccordion
        .find(exportMethodDropdownButton)
        .has(verifyEmpty ? { text: 'Select control' } : {}),
    ]);
  },

  openExportMethodDropdown() {
    cy.do(exportMethodAccordion.find(exportMethodDropdownButton).click());
    cy.expect(SelectionList().exists());
  },

  verifyExportMethodDropdownContainsIntegrations(integrationNames) {
    integrationNames.forEach((name) => {
      cy.expect(SelectionList().find(SelectionOption(name)).exists());
    });
  },

  verifyOrganizationAccordion() {
    cy.do(organizationAccordion.clickHeader());
    cy.expect([
      organizationAccordion.has({ open: true }),
      organizationAccordion.find(TextField()).exists(),
      organizationAccordion.find(Button('Organization look-up')).has({ disabled: false }),
    ]);
  },
};
