import {
  APPLICATION_NAMES,
  CLAIMING_CALLOUT_MESSAGES,
  CLAIMING_FILTER_LABELS,
  EXPORT_MANAGER_JOBS_INTEGRATION_TYPE_FILTER_OPTION_LABELS,
  NO_VALUE,
  RECEIVING_PIECE_FORM_ACCORDIONS_LABELS,
  RECEIVING_PIECE_STATUSES,
} from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import Claiming from '../../support/fragments/claiming/claiming';
import ClaimingTestData from '../../support/fragments/claiming/claimingTestData';
import { ExportManagerSearchPane } from '../../support/fragments/exportManager';
import EditPieceModal from '../../support/fragments/receiving/modals/editPieceModal';
import Receiving from '../../support/fragments/receiving/receiving';
import ReceivingDetails from '../../support/fragments/receiving/receivingDetails';
import TopMenuNavigation from '../../support/fragments/topMenuNavigation';
import { ExecutionFlowManager } from '../../support/utils';
import {
  assignUserToAcquisitionUnit,
  createAcquisitionUnit,
} from '../../support/utils/acquisitionUnitsFlow';
import { formatDate, getFieldRelativeDateForLocale } from '../../support/utils/acquisitions';
import InteractorsTools from '../../support/utils/interactorsTools';
import Tenant from '../../support/tenant';
import getRandomPostfix from '../../support/utils/stringTools';

const CASE_ID = 'C1602554';
const RUN = getRandomPostfix();
const TAG = `at_c1602554_${RUN}`;
const [piece1, piece2, piece3] = [1, 2, 3].map((number) => `AT_C1602554_piece${number}_${RUN}`);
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
  LINE_3: 'line3',
};

const { LATE, CLAIM_SENT, CLAIM_DELAYED } = RECEIVING_PIECE_STATUSES;
const MESSAGES = CLAIMING_CALLOUT_MESSAGES;
const CAPABILITY_SETS = [
  CapabilitySets.uiClaimsClaimingView,
  CapabilitySets.uiOrdersOrdersView,
  CapabilitySets.uiReceivingEdit,
  CapabilitySets.uiExportManagerExportManagerManage,
];

const log = (message) => cy.task('log', `${CASE_ID} | ${message}`);
const summarize = (pieces, checked = []) =>
  pieces.map((displaySummary) => ({
    displaySummary,
    status: LATE,
    checked: checked.includes(displaySummary),
  }));

const verifyDenied = (message, checked, alias) => {
  InteractorsTools.checkCalloutErrorMessage(message);
  cy.wait(`@${alias}`).its('response.statusCode').should('eq', 200);
  Claiming.assertPiecesBySummary(summarize([piece1, piece2, piece3], checked));
  InteractorsTools.dismissCallout(message);
};

const openReceivingTitle = (line, summary, status) => {
  // Observe the actual Expected-list fetch before asserting the rendered row. A successful response
  // containing the correct piece distinguishes a display/enrichment defect from missing fixture data.
  const alias = Cypress._.uniqueId('claimingReceivingExpected');
  cy.intercept('GET', '**/orders/pieces?*', (request) => {
    const query = new URL(request.url).searchParams.get('query') || '';
    if (query.includes(line.id) && query.includes(LATE)) request.alias = alias;
  });
  Receiving.searchByParameter({ value: line.titleOrPackage });
  Receiving.selectFromResultsList(line.titleOrPackage);
  ReceivingDetails.checkTitlePaneIsDisplayed(line.titleOrPackage);
  cy.wait(`@${alias}`).then(({ response }) => {
    expect(response.statusCode, 'expected pieces query').to.equal(200);
    const matching = response.body.pieces.filter(
      ({ displaySummary }) => displaySummary === summary,
    );
    expect(matching, 'exact fixture piece in Expected response').to.have.lengthOf(1);
    expect(matching[0].receivingStatus).to.equal(status);
    if (Cypress.env('ecsEnabled'))
      expect(matching[0].receivingTenantId, 'item receiving tenant').to.equal(Tenant.get());
  });
  ReceivingDetails.checkExpectedPieceStatus(summary, status);
};

describe('Claiming', () => {
  const flow = new ExecutionFlowManager();

  before('Create C1602554 preconditions', () => {
    cy.getAdminToken();
    log('Precondition 1. Ensure purchase order lines limit is greater than one');
    flow.step((f) => ClaimingTestData.ensureMultipleOrderLinesAllowed(f));

    log(
      'Precondition 2. Create AU1 and AU2 with only Edit, Create and Delete restrictions; assign admin',
    );
    flow
      .step((f) => ClaimingTestData.loadReferenceData(f, TAG))
      .step((f) => createAcquisitionUnit(f, R.AU1, false))
      .step((f) => createAcquisitionUnit(f, R.AU2, false))
      .step((f) => ClaimingTestData.assignAdminToAcquisitionUnits(f, [R.AU1, R.AU2]));

    log(
      'Preconditions 3-4. Create two active vendors, each with a CSV File download claiming integration',
    );
    flow
      .step((f) =>
        ClaimingTestData.createOrganizationWithClaimingIntegration(f, {
          organizationKey: R.ORG_A,
          integrationKey: R.INTEGRATION_A,
        }),
      )
      .step((f) =>
        ClaimingTestData.createOrganizationWithClaimingIntegration(f, {
          organizationKey: R.ORG_B,
          integrationKey: R.INTEGRATION_B,
        }),
      );

    log('Preconditions 5-6. Open two orders with synchronized, claiming-active physical PO lines');
    flow
      .step((f) => ClaimingTestData.createOrder(f, R.ORDER_1, f.get(R.ORG_A).id))
      .step((f) =>
        ClaimingTestData.createOrderLine(f, {
          orderKey: R.ORDER_1,
          orderLineKey: R.LINE_1,
          organizationKey: R.ORG_A,
          title: `AT_C1602554_C1_${RUN}`,
          quantity: 1,
        }),
      )
      .step((f) =>
        ClaimingTestData.createOrderLine(f, {
          orderKey: R.ORDER_1,
          orderLineKey: R.LINE_2,
          organizationKey: R.ORG_A,
          title: `AT_C1602554_C2_${RUN}`,
          quantity: 1,
        }),
      )
      .step((f) => ClaimingTestData.openOrder(f, R.ORDER_1))
      .step((f) => ClaimingTestData.createOrder(f, R.ORDER_2, f.get(R.ORG_B).id))
      .step((f) =>
        ClaimingTestData.createOrderLine(f, {
          orderKey: R.ORDER_2,
          orderLineKey: R.LINE_3,
          organizationKey: R.ORG_B,
          title: `AT_C1602554_C3_${RUN}`,
          quantity: 1,
        }),
      )
      .step((f) => ClaimingTestData.openOrder(f, R.ORDER_2));

    log(
      'Precondition 7. Assign AU1 and AU2 to the respective titles of Order #1, not to the order',
    );
    flow
      .step((f) =>
        ClaimingTestData.assignAcquisitionUnitsToTitle(f.get(R.LINE_1).id, [f.get(R.AU1).id]),
      )
      .step((f) =>
        ClaimingTestData.assignAcquisitionUnitsToTitle(f.get(R.LINE_2).id, [f.get(R.AU2).id]),
      );

    log('Precondition 8. Mark the three fixture pieces Late through the status API');
    flow
      .step((f) => ClaimingTestData.markPiecesLate(f.get(R.LINE_1).id, [piece1]))
      .step((f) => ClaimingTestData.markPiecesLate(f.get(R.LINE_2).id, [piece2]))
      .step((f) => ClaimingTestData.markPiecesLate(f.get(R.LINE_3).id, [piece3]));

    log(
      'Preconditions 9-10. Sign in with the specified capability sets and membership of AU2 only',
    );
    flow
      .step((f) => ClaimingTestData.createUserWithCapabilitySets(f, CAPABILITY_SETS))
      .step((f) => assignUserToAcquisitionUnit(f, 'actorMembership', f.get(R.USER).userId, R.AU2))
      .step((f) => ClaimingTestData.loginAsUser(f))
      .step(() => {
        TopMenuNavigation.navigateToApp(APPLICATION_NAMES.CLAIMING);
        Claiming.checkClaimingPaneIsDisplayed();
        Claiming.assertCheckboxFilterValues(CLAIMING_FILTER_LABELS.RECEIVING_STATUS, [LATE]);
        Claiming.setTagsFilter([TAG]);
        Claiming.assertPiecesBySummary(summarize([piece1, piece2, piece3]));
      });
  });

  after('Restore tenant setting and delete C1602554 fixture records', () => {
    cy.getAdminToken();
    const cleanupErrors = [];
    cy.then(() => ClaimingTestData.restoreOrderLinesLimit(flow, cleanupErrors));
    flow.cleanup();
    cy.then(() =>
      expect(cleanupErrors, 'independent PO lines limit restoration').to.deep.equal([]),
    );
  });

  it(
    'C1602554 Acquisition unit restrictions of a title are applied to piece actions in “Claiming” app (thunderjet)',
    { tags: ['extendedPath', 'thunderjet', CASE_ID, 'nonParallel'] },
    () => {
      const { locale, admin, user, line1, line2, line3, integrationA } = flow.ctx();
      const date = (offset) => getFieldRelativeDateForLocale(locale, offset);

      // Step 1: Delay claim for restricted piece1; status and checkbox are retained.
      log('Step 1. Reject delay of AU1 piece');
      Claiming.selectPieceBySummary(piece1);
      Claiming.clickActionsButton();
      Claiming.clickDelayClaimOption();
      Claiming.fillDelayToDate(date(3));
      Claiming.interceptGetClaimingPieces('claimingRefresh1');
      Claiming.clickSaveAndCloseInDelayClaimModal();
      verifyDenied(MESSAGES.FAILURE_DELAY_CLAIMS, [piece1], 'claimingRefresh1');

      // Step 2: Mark the same restricted piece unreceivable.
      log('Step 2. Reject marking the AU1 piece unreceivable');
      Claiming.clickActionsButton();
      Claiming.clickUnreceivableOption();
      Claiming.interceptGetClaimingPieces('claimingRefresh2');
      Claiming.clickSaveAndCloseInUnreceivableModal();
      verifyDenied(MESSAGES.FAILURE_MARK_UNRECEIVABLE, [piece1], 'claimingRefresh2');

      // Step 3: Sending a claim for the protected piece must also fail.
      log('Step 3. Reject sending the AU1 claim');
      Claiming.clickActionsButton();
      Claiming.clickSendClaimOption();
      Claiming.fillClaimExpiryDate(date(2));
      Claiming.interceptGetClaimingPieces('claimingRefresh3');
      Claiming.clickSaveAndCloseInSendClaimModal();
      verifyDenied(MESSAGES.FAILURE_SEND_CLAIMS, [piece1], 'claimingRefresh3');

      // Step 4: A mixed AU1/AU2 selection must not partially succeed.
      log('Step 4. Reject delay for mixed AU1 and AU2 pieces');
      Claiming.selectPieceBySummary(piece2);
      Claiming.clickActionsButton();
      Claiming.clickDelayClaimOption();
      Claiming.fillDelayToDate(date(3));
      Claiming.interceptGetClaimingPieces('claimingRefresh4');
      Claiming.clickSaveAndCloseInDelayClaimModal();
      verifyDenied(MESSAGES.FAILURE_DELAY_CLAIMS, [piece1, piece2], 'claimingRefresh4');

      // Step 5: Mix the restricted piece with an unrestricted vendor's piece.
      log('Step 5. Reject send claim for mixed AU1 and unrestricted pieces');
      Claiming.selectPieceBySummary(piece2, false);
      Claiming.selectPieceBySummary(piece3);
      Claiming.clickActionsButton();
      Claiming.clickSendClaimOption();
      Claiming.fillClaimExpiryDate(date(2));
      Claiming.interceptGetClaimingPieces('claimingRefresh5');
      Claiming.clickSaveAndCloseInSendClaimModal();
      verifyDenied(MESSAGES.FAILURE_SEND_CLAIMS, [piece1, piece3], 'claimingRefresh5');

      // Step 6: Send the AU2 claim successfully and verify it leaves the Late list.
      log('Step 6. Send claim for AU2 member piece');
      Claiming.selectPieceBySummary(piece1, false);
      Claiming.selectPieceBySummary(piece3, false);
      Claiming.selectPieceBySummary(piece2);
      Claiming.clickActionsButton();
      Claiming.clickSendClaimOption();
      Claiming.fillClaimExpiryDate(date(2));
      Claiming.interceptGetClaimingPieces('claimingRefresh6');
      Claiming.clickSaveAndCloseInSendClaimModal();
      InteractorsTools.checkCalloutMessage(MESSAGES.CLAIMS_PROCESSING);
      cy.wait('@claimingRefresh6').its('response.statusCode').should('eq', 200);
      Claiming.assertPiecesBySummary(summarize([piece1, piece3]));

      // Step 7: Delay the unrestricted piece successfully.
      log('Step 7. Delay the unrestricted piece until day + 3');
      Claiming.selectPieceBySummary(piece3);
      Claiming.clickActionsButton();
      Claiming.clickDelayClaimOption();
      Claiming.fillDelayToDate(date(3));
      Claiming.interceptGetClaimingPieces('claimingRefresh7');
      Claiming.clickSaveAndCloseInDelayClaimModal();
      InteractorsTools.checkCalloutMessage(MESSAGES.CLAIMS_DELAYED);
      cy.wait('@claimingRefresh7').its('response.statusCode').should('eq', 200);
      Claiming.assertPiecesBySummary(summarize([piece1]));

      // Step 8: Receiving must still show the rejected AU1 piece as Late.
      log('Step 8. Verify restricted piece in Receiving');
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.RECEIVING);
      openReceivingTitle(line1, piece1, LATE);

      // Step 9: The latest status log is still the admin's original Mark late action.
      log('Step 9. Verify original Late status-log entry');
      ReceivingDetails.openEditPieceModal({ displaySummary: piece1 });
      EditPieceModal.waitLoading();
      EditPieceModal.expandAccordion(RECEIVING_PIECE_FORM_ACCORDIONS_LABELS.STATUS_LOG);
      EditPieceModal.checkStatusLogContent(
        [
          {
            status: LATE,
            date: formatDate(locale, new Date()),
            interval: NO_VALUE,
            updatedBy: `${admin.personal.lastName}, ${admin.personal.firstName}`,
          },
        ],
        { exactCount: false },
      );

      // Step 10: AU2 piece must be Claim sent, independently of the unsuccessful mixed operation.
      log('Step 10. Verify the AU2 piece is Claim sent');
      EditPieceModal.clickCancelButton();
      openReceivingTitle(line2, piece2, CLAIM_SENT);

      // Step 11: Unrestricted piece must be Claim delayed.
      log('Step 11. Verify unrestricted piece is Claim delayed');
      openReceivingTitle(line3, piece3, CLAIM_DELAYED);

      // Step 12: Only one successful claim job for this user's run, belonging to Organization A.
      log('Step 12. Verify exactly one successful export job for Organization A and none for B');
      TopMenuNavigation.navigateToApp(APPLICATION_NAMES.EXPORT_MANAGER);
      ExportManagerSearchPane.waitLoading();
      ExportManagerSearchPane.selectOrganizationsSearch();
      ExportManagerSearchPane.interceptClaimingJobsList('claimingJobsC1602554');
      ExportManagerSearchPane.filterByIntegrationTypes([
        EXPORT_MANAGER_JOBS_INTEGRATION_TYPE_FILTER_OPTION_LABELS.CLAIMS,
      ]);
      ExportManagerSearchPane.waitForJobs();
      ExportManagerSearchPane.verifyClaimingJobsForVendors('claimingJobsC1602554', user.username, [
        {
          vendorId: flow.get(R.ORG_A).id,
          integrationName: integrationA.integrationName,
          expectedCount: 1,
        },
        {
          vendorId: flow.get(R.ORG_B).id,
          integrationName: flow.get(R.INTEGRATION_B).integrationName,
          expectedCount: 0,
        },
      ]);
    },
  );
});
