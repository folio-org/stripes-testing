import { recurse } from 'cypress-recurse';
import {
  APPLICATION_NAMES,
  CLAIMING_CALLOUT_MESSAGES,
  CLAIMING_FILTER_LABELS,
  EXPORT_MANAGER_CLAIMING_CSV_JOB_FIELD_LABELS,
  EXPORT_MANAGER_JOBS_INTEGRATION_TYPE_FILTER_OPTION_LABELS,
  EXPORT_MANAGER_JOBS_STATUS_LABELS,
  NO_VALUE,
  RECEIVING_PIECE_FORM_ACCORDIONS_LABELS,
  RECEIVING_PIECE_STATUSES,
} from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import Claiming from '../../support/fragments/claiming/claiming';
import ClaimingTestData from '../../support/fragments/claiming/claimingTestData';
import { ExportManagerSearchPane } from '../../support/fragments/exportManager';
import SelectOrganizationModal from '../../support/fragments/orders/modals/selectOrganizationModal';
import EditPieceModal from '../../support/fragments/receiving/modals/editPieceModal';
import Receiving from '../../support/fragments/receiving/receiving';
import ReceivingDetails from '../../support/fragments/receiving/receivingDetails';
import TopMenuNavigation from '../../support/fragments/topMenuNavigation';
import { ExecutionFlowManager } from '../../support/utils';
import { createAcquisitionUnit } from '../../support/utils/acquisitionUnitsFlow';
import { formatDate, getFieldRelativeDateForLocale } from '../../support/utils/acquisitions';
import InteractorsTools from '../../support/utils/interactorsTools';
import getRandomPostfix from '../../support/utils/stringTools';

const CASE_ID = 'C1621373';
const RUN = getRandomPostfix();
const TAG = `at_c1621373_${RUN}`;
const [piece1, piece2, piece3, piece4] = [1, 2, 3, 4].map(
  (number) => `AT_C1621373_piece${number}_${RUN}`,
);
const R = {
  ...ClaimingTestData.KEYS,
  AU1: 'au1',
  AU2: 'au2',
  ORG_A: 'organizationA',
  ORG_B: 'organizationB',
  INTEGRATION_A: 'integrationA',
  INTEGRATION_B: 'integrationB',
  ORDER_1: 'order1',
  ORDER_2: 'order2',
  LINE_1: 'line1',
  LINE_2: 'line2',
};

const { LATE, CLAIM_SENT } = RECEIVING_PIECE_STATUSES;
const MESSAGES = CLAIMING_CALLOUT_MESSAGES;
const CAPABILITY_SETS = [
  CapabilitySets.uiClaimsClaimingView,
  CapabilitySets.uiReceivingEdit,
  CapabilitySets.uiExportManagerExportManagerManage,
];

const log = (message) => cy.task('log', `${CASE_ID} | ${message}`);
const summarize = (pieces, organizationB) =>
  pieces.map((displaySummary) => ({
    displaySummary,
    status: LATE,
    checked: false,
    organizationCode: displaySummary === piece4 ? organizationB.code : NO_VALUE,
    organizationName: displaySummary === piece4 ? organizationB.name : NO_VALUE,
  }));

// Use the configured downloads folder, including isolated evidence-run folders. A unique integration
// name ensures that no stale download can satisfy the CSV assertion.
const getCsvMask = ({ code }, { integrationName }) =>
  `${Cypress.config('downloadsFolder')}/csv_claims_${code}_${integrationName}_*.csv`;

const readClaimingCsv = (mask) =>
  recurse(
    () => cy.task('findFiles', mask),
    (files) => Array.isArray(files) && files.length === 1,
    { delay: 500, timeout: 60_000, error: 'Exactly one generated claim CSV was not downloaded' },
  )
    .then(([file]) => cy.readFile(file))
    .then((contents) => cy.task('convertCsvToJson', contents));

describe('Claiming', () => {
  const flow = new ExecutionFlowManager();

  before('Create C1621373 preconditions', () => {
    cy.getAdminToken();
    log(
      'Precondition 1. Create view-protected AU1 and edit/create/delete-only AU2, assign admin to both',
    );
    flow
      .step((f) => ClaimingTestData.loadReferenceData(f, TAG))
      .step((f) => createAcquisitionUnit(f, R.AU1, true))
      .step((f) => createAcquisitionUnit(f, R.AU2, false))
      .step((f) => ClaimingTestData.assignAdminToAcquisitionUnits(f, [R.AU1, R.AU2]));

    log(
      'Preconditions 2-3. Create vendors restricted by the respective acquisition units and CSV File download integrations',
    );
    flow
      .step((f) =>
        ClaimingTestData.createOrganizationWithClaimingIntegration(f, {
          organizationKey: R.ORG_A,
          integrationKey: R.INTEGRATION_A,
          acqUnitIds: [f.get(R.AU1).id],
        }),
      )
      .step((f) =>
        ClaimingTestData.createOrganizationWithClaimingIntegration(f, {
          organizationKey: R.ORG_B,
          integrationKey: R.INTEGRATION_B,
          acqUnitIds: [f.get(R.AU2).id],
        }),
      );

    log(
      'Preconditions 4-5. Create and open orders with synchronized claiming-active PO lines, quantities 3 and 1',
    );
    flow
      .step((f) => ClaimingTestData.createOrder(f, R.ORDER_1, f.get(R.ORG_A).id))
      .step((f) =>
        ClaimingTestData.createOrderLine(f, {
          orderKey: R.ORDER_1,
          orderLineKey: R.LINE_1,
          organizationKey: R.ORG_A,
          title: `AT_C1621373_C1_${RUN}`,
          quantity: 3,
        }),
      )
      .step((f) => ClaimingTestData.openOrder(f, R.ORDER_1))
      .step((f) => ClaimingTestData.createOrder(f, R.ORDER_2, f.get(R.ORG_B).id))
      .step((f) =>
        ClaimingTestData.createOrderLine(f, {
          orderKey: R.ORDER_2,
          orderLineKey: R.LINE_2,
          organizationKey: R.ORG_B,
          title: `AT_C1621373_C2_${RUN}`,
          quantity: 1,
        }),
      )
      .step((f) => ClaimingTestData.openOrder(f, R.ORDER_2));

    log('Precondition 6. Assign display summaries and mark all four pieces Late');
    flow
      .step((f) => ClaimingTestData.markPiecesLate(f.get(R.LINE_1).id, [piece1, piece2, piece3]))
      .step((f) => ClaimingTestData.markPiecesLate(f.get(R.LINE_2).id, [piece4]));

    log(
      'Precondition 7. Log in with specified capability sets; user is not a member of either new AU',
    );
    flow
      .step((f) => ClaimingTestData.createUserWithCapabilitySets(f, CAPABILITY_SETS))
      .step((f) => ClaimingTestData.loginAsUser(f));
  });

  after('Delete exact C1621373 fixtures and downloaded CSV', () => {
    cy.getAdminToken();
    cy.then(() => {
      const orgA = flow.get(R.ORG_A);
      const integrationA = flow.get(R.INTEGRATION_A);
      if (orgA && integrationA) {
        cy.task('findFiles', getCsvMask(orgA, integrationA)).then((files) => {
          files?.forEach((file) => cy.task('deleteFile', file));
        });
      }
    });
    flow.cleanup();
  });

  it(
    'C1621373 Pieces are displayed and can be claimed in "Claiming" app when one vendor organization is restricted by acquisition unit (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', CASE_ID] },
    () => {
      const {
        locale,
        user,
        organizationA,
        organizationB,
        line1,
        line2,
        integrationA,
        integrationB,
      } = flow.ctx();
      const date = (offset) => getFieldRelativeDateForLocale(locale, offset);

      // Step 1: Load all pieces, even when the vendor is hidden by the view restriction.
      log('Step 1. Verify all four Late pieces and masked Organization A columns');
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.CLAIMING);
      Claiming.checkClaimingPaneIsDisplayed();
      Claiming.assertCheckboxFilterValues(CLAIMING_FILTER_LABELS.RECEIVING_STATUS, [LATE]);
      Claiming.setTagsFilter([TAG]);
      Claiming.assertPiecesBySummary(summarize([piece1, piece2, piece3, piece4], organizationB));
      Claiming.verifyNoErrorCallout();

      // Step 2: Group the entire list by the vendor ID, including the hidden organization.
      log('Step 2. Group visible and hidden vendor pieces');
      Claiming.clickActionsButton();
      Claiming.clickGroupByOrganizationOption();
      Claiming.assertPiecesBySummary(summarize([piece1, piece2, piece3, piece4], organizationB));
      Claiming.assertGroupedByOrganization(Array(3).fill(line1.poLineNumber), [line2.poLineNumber]);

      // Step 3: Vendor lookup must not disclose the view-protected organization.
      log('Step 3. Search the vendor lookup for restricted Organization A');
      Claiming.clickVendorLookUp();
      Claiming.searchOrganizationInLookUp(organizationA.name);
      Claiming.assertOrganizationNotInLookUpResults(organizationA.name);

      // Step 4: Select the readable organization and verify only its piece is displayed.
      log('Step 4. Search and select readable Organization B');
      Claiming.searchOrganizationInLookUp(organizationB.name);
      SelectOrganizationModal.verifyOrganizationInResultsList(organizationB.name);
      SelectOrganizationModal.selectOrganizationByName(organizationB.name);
      SelectOrganizationModal.verifyClosed();
      Claiming.assertPiecesBySummary(summarize([piece4], organizationB));

      // Step 5: Clearing the vendor filter must restore all test pieces.
      log('Step 5. Clear the Vendor filter');
      Claiming.clearFilter(CLAIMING_FILTER_LABELS.VENDOR);
      Claiming.assertPiecesBySummary(summarize([piece1, piece2, piece3, piece4], organizationB));

      // Step 6: Claim one piece from each vendor; organization visibility does not restrict pieces.
      log('Step 6. Send claims for pieces 1 and 4 with expiry day + 2');
      Claiming.selectPieceBySummary(piece1);
      Claiming.selectPieceBySummary(piece4);
      Claiming.clickActionsButton();
      Claiming.clickSendClaimOption();
      Claiming.fillClaimExpiryDate(date(2));
      Claiming.interceptGetClaimingPieces('claimingRefresh6');
      Claiming.clickSaveAndCloseInSendClaimModal();
      InteractorsTools.checkCalloutMessage(MESSAGES.CLAIMS_PROCESSING);
      cy.wait('@claimingRefresh6').its('response.statusCode').should('eq', 200);
      Claiming.assertPiecesBySummary(summarize([piece2, piece3], organizationB));

      // Step 7: Confirm the first claimed piece and its latest status-history row in Receiving.
      log('Step 7. Verify Claim sent status and actor/interval/date in Status log');
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.RECEIVING);
      Receiving.searchByParameter({ value: line1.titleOrPackage });
      Receiving.selectFromResultsList(line1.titleOrPackage);
      ReceivingDetails.checkTitlePaneIsDisplayed(line1.titleOrPackage);
      ReceivingDetails.checkExpectedPieceStatus(piece1, CLAIM_SENT);
      ReceivingDetails.openEditPieceModal({ displaySummary: piece1 });
      EditPieceModal.waitLoading();
      EditPieceModal.expandAccordion(RECEIVING_PIECE_FORM_ACCORDIONS_LABELS.STATUS_LOG);
      EditPieceModal.checkStatusLogContent(
        [
          {
            status: CLAIM_SENT,
            date: formatDate(locale, new Date()),
            interval: '2',
            updatedBy: `${user.personal.lastName}, ${user.personal.firstName}`,
          },
        ],
        { exactCount: false },
      );
      EditPieceModal.clickCancelButton();

      // Step 8: Both integrations must produce successful claiming export jobs for this user.
      log('Step 8. Verify the two successful export jobs from this run');
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.EXPORT_MANAGER);
      ExportManagerSearchPane.waitLoading();
      ExportManagerSearchPane.selectOrganizationsSearch();
      ExportManagerSearchPane.interceptClaimingJobsList('claimingJobsC1621373');
      ExportManagerSearchPane.filterByIntegrationTypes([
        EXPORT_MANAGER_JOBS_INTEGRATION_TYPE_FILTER_OPTION_LABELS.CLAIMS,
      ]);
      ExportManagerSearchPane.waitForJobs();
      ExportManagerSearchPane.verifyClaimingJobsForVendors('claimingJobsC1621373', user.username, [
        {
          vendorId: organizationA.id,
          integrationName: integrationA.integrationName,
          expectedCount: 1,
        },
        {
          vendorId: organizationB.id,
          integrationName: integrationB.integrationName,
          expectedCount: 1,
        },
      ]);

      // Step 9: The protected vendor name remains masked in its export-job detail pane.
      log('Step 9. Open Organization A job and verify masked Organization and correct method');
      ExportManagerSearchPane.selectJobByIntegrationInList(integrationA.integrationName, {
        waitMs: 0,
      });
      ExportManagerSearchPane.verifyJobOrganizationInDetailView({ name: NO_VALUE });
      ExportManagerSearchPane.verifyJobExportMethodInDetailView(integrationA.integrationName);
      ExportManagerSearchPane.verifyJobStatusInDetailView(
        EXPORT_MANAGER_JOBS_STATUS_LABELS.SUCCESSFUL,
      );

      // Step 10: Download via the actual Job ID link and verify the one selected piece in CSV.
      log('Step 10. Download the Organization A claim CSV');
      ExportManagerSearchPane.clickJobIdInThirdPane({ waitMs: 0, downloadWaitMs: 0 });
      readClaimingCsv(getCsvMask(organizationA, integrationA)).then((rows) => {
        const FIELDS = EXPORT_MANAGER_CLAIMING_CSV_JOB_FIELD_LABELS;
        expect(rows, 'one selected piece for Organization A').to.have.lengthOf(1);
        expect(rows[0][FIELDS.DISPLAY_SUMMARY]).to.equal(piece1);
        expect(rows[0][FIELDS.POL_NUMBER]).to.equal(line1.poLineNumber);
      });

      // Step 11: Delay another piece of the hidden vendor, preserving the remaining Late piece.
      log('Step 11. Delay piece2 until day + 2');
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.CLAIMING);
      Claiming.checkClaimingPaneIsDisplayed();
      Claiming.setTagsFilter([TAG]);
      Claiming.assertPiecesBySummary(summarize([piece2, piece3], organizationB));
      Claiming.selectPieceBySummary(piece2);
      Claiming.clickActionsButton();
      Claiming.clickDelayClaimOption();
      Claiming.fillDelayToDate(date(2));
      Claiming.interceptGetClaimingPieces('claimingRefresh11');
      Claiming.clickSaveAndCloseInDelayClaimModal();
      InteractorsTools.checkCalloutMessage(MESSAGES.CLAIMS_DELAYED);
      cy.wait('@claimingRefresh11').its('response.statusCode').should('eq', 200);
      Claiming.assertPiecesBySummary(summarize([piece3], organizationB));

      // Step 12: Mark the final Late piece unreceivable and verify it leaves the list.
      log('Step 12. Mark piece3 unreceivable');
      Claiming.selectPieceBySummary(piece3);
      Claiming.clickActionsButton();
      Claiming.clickUnreceivableOption();
      Claiming.interceptGetClaimingPieces('claimingRefresh12');
      Claiming.clickSaveAndCloseInUnreceivableModal();
      InteractorsTools.checkCalloutMessage(MESSAGES.CLAIMS_MARKED_UNRECEIVABLE);
      cy.wait('@claimingRefresh12').its('response.statusCode').should('eq', 200);
      Claiming.assertNoResultsFound();
    },
  );
});
