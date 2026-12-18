import CapabilitySets from '../../support/dictionary/capabilitySets';
import CheckInActions from '../../support/fragments/check-in-actions/checkInActions';
import CheckInPane from '../../support/fragments/check-in-actions/checkInPane';
import ConfirmItemInModal from '../../support/fragments/check-in-actions/confirmItemInModal';
import ClaimedReturned from '../../support/fragments/checkin/modals/checkInClaimedReturnedItem';
import CheckInDeclareLostItem from '../../support/fragments/checkin/modals/checkInDeclareLostItem';
import InTransit from '../../support/fragments/checkin/modals/inTransit';
import Checkout from '../../support/fragments/checkout/checkout';
import InventoryInstances from '../../support/fragments/inventory/inventoryInstances';
import NewFeeFine from '../../support/fragments/users/newFeeFine';
import ServicePoints from '../../support/fragments/settings/tenant/servicePoints/servicePoints';
import SwitchServicePoint from '../../support/fragments/settings/tenant/servicePoints/switchServicePoint';
import UsersOwners from '../../support/fragments/settings/users/usersOwners';
import TopMenu from '../../support/fragments/topMenu';
import UserEdit from '../../support/fragments/users/userEdit';
import Users from '../../support/fragments/users/users';
import UserLoans from '../../support/fragments/users/loans/userLoans';
import { LOCATION_NAMES } from '../../support/constants';
import getRandomPostfix from '../../support/utils/stringTools';

describe('Check in', () => {
  const testData = {
    folioInstances: InventoryInstances.generateFolioInstances({ itemsCount: 4 }),
  };
  let item1; // Claimed returned
  let item2; // Declared lost (proxy for Aged to lost — real aging requires timer manipulation)
  let item3; // Declared lost
  let item4; // Missing (via claimed returned → declare as missing)
  let effectiveSP;
  let differentSP;

  before('Create test data', () => {
    item1 = testData.folioInstances[0].items[0];
    item2 = testData.folioInstances[0].items[1];
    item3 = testData.folioInstances[0].items[2];
    item4 = testData.folioInstances[0].items[3];

    cy.getAdminToken().then(() => {
      ServicePoints.getCircDesk1ServicePointViaApi().then((sp1) => {
        effectiveSP = sp1;
      });
      ServicePoints.getCircDesk2ServicePointViaApi().then((sp2) => {
        differentSP = sp2;
      });
      cy.getLocations({ query: `name="${LOCATION_NAMES.MAIN_LIBRARY_UI}"` }).then((res) => {
        testData.mainLibraryLocationId = res.id;
        InventoryInstances.createFolioInstancesViaApi({
          folioInstances: testData.folioInstances,
          location: { id: testData.mainLibraryLocationId },
        });
      });
      cy.createTempUser([]).then((borrowerProps) => {
        testData.borrower = borrowerProps;
        UserEdit.addServicePointsViaApi([effectiveSP.id], testData.borrower.userId, effectiveSP.id);
        UsersOwners.createViaApi({
          owner: `AT_C1602435_Owner_${getRandomPostfix()}`,
          servicePointOwner: [{ value: effectiveSP.id, label: effectiveSP.name }],
        }).then((ownerResponse) => {
          testData.ownerId = ownerResponse.id;
        });
        Checkout.checkoutItemViaApi({
          itemBarcode: item1.barcode,
          servicePointId: effectiveSP.id,
          userBarcode: testData.borrower.barcode,
        });
        Checkout.checkoutItemViaApi({
          itemBarcode: item2.barcode,
          servicePointId: effectiveSP.id,
          userBarcode: testData.borrower.barcode,
        });
        Checkout.checkoutItemViaApi({
          itemBarcode: item3.barcode,
          servicePointId: effectiveSP.id,
          userBarcode: testData.borrower.barcode,
        });
        Checkout.checkoutItemViaApi({
          itemBarcode: item4.barcode,
          servicePointId: effectiveSP.id,
          userBarcode: testData.borrower.barcode,
        });
        UserLoans.getUserLoansIdViaApi(testData.borrower.userId).then(({ loans }) => {
          const loanByBarcode = (barcode) => loans.find((l) => l.item.barcode === barcode);
          UserLoans.claimItemReturnedViaApi({}, loanByBarcode(item1.barcode).id);
          UserLoans.declareLoanLostViaApi(
            { servicePointId: effectiveSP.id },
            loanByBarcode(item2.barcode).id,
          );
          UserLoans.declareLoanLostViaApi(
            { servicePointId: effectiveSP.id },
            loanByBarcode(item3.barcode).id,
          );
          UserLoans.claimItemReturnedViaApi({}, loanByBarcode(item4.barcode).id);
          UserLoans.declareClaimedReturnedItemMissingViaApi({
            loanId: loanByBarcode(item4.barcode).id,
          });
        });
      });
    });

    cy.createTempUser([]).then((createdUserProperties) => {
      testData.user = createdUserProperties;
      cy.assignCapabilitiesToExistingUser(testData.user.userId, [], [CapabilitySets.uiCheckin]);
      UserEdit.addServicePointsViaApi(
        [effectiveSP.id, differentSP.id],
        testData.user.userId,
        effectiveSP.id,
      );
      cy.login(testData.user.username, testData.user.password, {
        path: TopMenu.checkInPath,
        waiter: CheckInActions.waitLoading,
      });
    });
  });

  after('Delete test data', () => {
    cy.getAdminToken();
    if (testData.user) Users.deleteViaApi(testData.user.userId);
    if (testData.ownerId) UsersOwners.deleteViaApi(testData.ownerId);
    if (testData.borrower) {
      ['open', 'closed'].forEach((status) => {
        NewFeeFine.getUserFeesFines(testData.borrower.userId, status).then(({ accounts }) => {
          accounts.forEach(({ id }) => NewFeeFine.deleteFeeFineAccountViaApi(id));
        });
      });
      Users.deleteViaApi(testData.borrower.userId);
    }
    InventoryInstances.deleteInstanceViaApi({
      instance: testData.folioInstances[0],
      servicePoint: effectiveSP,
      shouldCheckIn: true,
    });
  });

  it(
    'C1602435 Log not available items for in-house use during the check-in process (vega)',
    { tags: ['extendedPath', 'vega', 'C1602435'] },
    () => {
      // Step 1: Select service point different from effective SP
      // "In-house use" checkbox is displayed to the right of "Enter" button unchecked by default
      SwitchServicePoint.switchServicePoint(differentSP.name);
      SwitchServicePoint.checkIsServicePointSwitched(differentSP.name);
      CheckInActions.verifyInHouseUseCheckbox(false);

      // Step 2: Check "In-house use" checkbox — checkbox becomes checked
      CheckInActions.checkInHouseUseCheckbox();
      CheckInActions.verifyInHouseUseCheckbox(true);

      // Step 3: Check in Item 1 (Claimed returned) — confirmation popup appears
      CheckInActions.checkInItemGui(item1.barcode);
      // Intercept is set after the initial scan triggers the modal; captures only the decisive request
      cy.intercept('POST', 'circulation/check-in-by-barcode').as('checkIn');

      // Step 4: Click "Found by library" button — "In transit" popup appears
      ClaimedReturned.chooseItemReturnedByLibrary();
      InTransit.verifyModalTitle();

      // Step 5: Close "In transit" popup — checkbox remains checked, in-house use icon appears, inHouseUse: true
      InTransit.unselectCheckboxPrintSlip();
      InTransit.closeModal();
      CheckInActions.verifyInHouseUseCheckbox(true);
      CheckInPane.checkInHouseUseIcon(true);
      cy.wait('@checkIn').its('request.body.inHouseUse').should('eq', true);

      // Step 6: Check in Item 2 (Aged to lost) — confirmation popup appears
      CheckInActions.checkInItemGui(item2.barcode);
      cy.intercept('POST', 'circulation/check-in-by-barcode').as('checkIn');

      // Step 7: Click "Confirm" button — Item 2 is checked in, "In transit" popup appears
      CheckInDeclareLostItem.confirm();
      InTransit.verifyModalTitle();

      // Step 8: Close "In transit" popup — checkbox remains checked, in-house use icon appears, inHouseUse: true
      InTransit.unselectCheckboxPrintSlip();
      InTransit.closeModal();
      CheckInActions.verifyInHouseUseCheckbox(true);
      CheckInPane.checkInHouseUseIcon(true);
      cy.wait('@checkIn').its('request.body.inHouseUse').should('eq', true);

      // Step 9: Check in Item 3 (Declared lost) — confirmation popup appears
      CheckInActions.checkInItemGui(item3.barcode);
      cy.intercept('POST', 'circulation/check-in-by-barcode').as('checkIn');

      // Step 10: Click "Confirm" button — Item 3 is checked in, "In transit" popup appears
      CheckInDeclareLostItem.confirm();
      InTransit.verifyModalTitle();

      // Step 11: Close "In transit" popup — checkbox remains checked, in-house use icon appears, inHouseUse: true
      InTransit.unselectCheckboxPrintSlip();
      InTransit.closeModal();
      CheckInActions.verifyInHouseUseCheckbox(true);
      CheckInPane.checkInHouseUseIcon(true);
      cy.wait('@checkIn').its('request.body.inHouseUse').should('eq', true);

      // Step 12: Uncheck "In-house use" checkbox — checkbox becomes unchecked
      CheckInActions.checkInHouseUseCheckbox();
      CheckInActions.verifyInHouseUseCheckbox(false);

      // Step 13: Check in Item 4 (Missing) — confirmation popup appears
      CheckInActions.checkInItemGui(item4.barcode);
      cy.intercept('POST', 'circulation/check-in-by-barcode').as('checkIn');

      // Step 14: Click "Confirm" button — Item 4 is checked in, "In transit" popup appears
      ConfirmItemInModal.confirmMissingModal();
      InTransit.verifyModalTitle();

      // Step 15: Close "In transit" popup — checkbox remains unchecked, no in-house use icon, inHouseUse: false
      InTransit.unselectCheckboxPrintSlip();
      InTransit.closeModal();
      CheckInActions.verifyInHouseUseCheckbox(false);
      CheckInPane.checkInHouseUseIcon(false);
      cy.wait('@checkIn').its('request.body.inHouseUse').should('eq', false);
    },
  );
});
