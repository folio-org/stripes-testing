import {
  KeyValue,
  Button,
  Checkbox,
  DropdownMenu,
  Modal,
  MultiColumnList,
  MultiColumnListCell,
  MultiColumnListRow,
  Pane,
  HTML,
  Section,
  including,
  Accordion,
  Badge,
} from '../../../../../interactors';
import InteractorsTools from '../../../utils/interactorsTools';
import { pluralize } from '../../../utils/stringTools';
import ItemRecordView from '../item/itemRecordView';

const confirmMoveModal = Modal('Confirm move');
const confirmMoveButton = confirmMoveModal.find(Button('Continue'));
const cancelMoveButton = confirmMoveModal.find(Button('Cancel'));
const purchaseOrderLineWarningText =
  'This holdings is linked to a purchase order line. Moving this holdings to a new instance will move any other holdings and items that are linked to this purchase order line to the new instance as well. The purchase order line will also be linked to the new instance. Do you want to continue?';
const purchaseOrderLineWarning = confirmMoveModal.find(
  HTML(including('This holdings is linked to a purchase order line')),
);
export const inventoryInstancesMovementPaneFrom = Section({ id: 'movement-from-instance-details' });
export const inventoryInstancesMovementPaneTo = Section({ id: 'movement-to-instance-details' });

export default {
  waitLoading(currentinstanceHrId, instanceHrIdNew) {
    cy.expect(KeyValue('Instance HRID', { value: currentinstanceHrId }).exists());
    cy.expect(KeyValue('Instance HRID', { value: instanceHrIdNew }).exists());
  },
  // TODO: redesign to elements attributes with id
  move() {
    cy.do([
      Button('Move to').click(),
      DropdownMenu().find(Button()).click(),
      confirmMoveButton.click(),
    ]);
    cy.expect(HTML({ id: 'inventory-module-display' }).exists());
  },
  clickConfirmMoveButton() {
    cy.do(confirmMoveButton.click());
  },
  moveFromMultiple(holdingName, moveToTitle, { confirm = true } = {}) {
    cy.do([
      Accordion({ label: including(`Holdings: ${holdingName}`) })
        .find(Button('Move to'))
        .click(),
      DropdownMenu().find(Button(moveToTitle)).click(),
    ]);

    if (confirm) cy.do(confirmMoveButton.click());
  },
  closeInLeftForm() {
    cy.do(inventoryInstancesMovementPaneFrom.find(Button({ icon: 'times' })).click());
  },
  closeInRightForm() {
    cy.do(inventoryInstancesMovementPaneTo.find(Button({ icon: 'times' })).click());
  },
  // Expands the holdings in the left (source) pane, selects the item and opens the "Move to"
  // dropdown without choosing a destination
  selectItemAndOpenMoveToInLeftForm(holdingName, { itemIndex = 0 } = {}) {
    const holdingsAccordion = inventoryInstancesMovementPaneFrom.find(
      Accordion({ label: including(`Holdings: ${holdingName}`) }),
    );

    cy.do(holdingsAccordion.clickHeader());
    cy.expect(holdingsAccordion.has({ open: true }));
    cy.do(
      holdingsAccordion
        .find(MultiColumnListRow({ index: itemIndex }))
        .find(Checkbox())
        .click(),
    );
    cy.do(holdingsAccordion.find(Button('Move to')).click());
    cy.expect(DropdownMenu().exists());
  },
  openDestinationHolding(holdingName) {
    const targetAccordion = inventoryInstancesMovementPaneTo.find(
      Accordion({ label: including(`Holdings: ${holdingName}`) }),
    );

    cy.expect(targetAccordion.exists());
    cy.do(targetAccordion.clickHeader());
    cy.expect(targetAccordion.has({ open: true }));
  },
  openItemInDestinationHolding(holdingName, barcode) {
    const targetAccordion = inventoryInstancesMovementPaneTo.find(
      Accordion({ label: including(`Holdings: ${holdingName}`) }),
    );

    cy.expect(targetAccordion.has({ open: true }));
    cy.do(
      targetAccordion
        .find(MultiColumnListCell({ columnIndex: 3, content: barcode }))
        .find(Button(including(barcode)))
        .click(),
    );
    ItemRecordView.waitLoading();
  },
  verifyHoldingsMoved(holdingName, itemCount, { instancePaneIndex = null } = {}) {
    const holdingsAccordion = Accordion({ label: including(`Holdings: ${holdingName}`) });
    const targetAccordion =
      typeof instancePaneIndex === 'number'
        ? [inventoryInstancesMovementPaneFrom, inventoryInstancesMovementPaneTo][
            instancePaneIndex
          ].find(holdingsAccordion)
        : holdingsAccordion;
    cy.expect(targetAccordion.find(Badge()).has({ text: itemCount }));
  },

  verifyItemBarcodeInHoldings(barcode, holdingsLocation, isExist = true) {
    const targetCell = Accordion({ label: including(`Holdings: ${holdingsLocation}`) }).find(
      MultiColumnListCell({ content: barcode }),
    );
    if (isExist) cy.expect(targetCell.exists());
    else cy.expect(targetCell.absent());
  },

  checkHoldingsMoveSuccessCallout(holdingsCount) {
    const message =
      holdingsCount === 1
        ? '1 holding has been successfully moved.'
        : `${holdingsCount} holdings have been successfully moved.`;
    InteractorsTools.checkCalloutMessage(message);
  },

  verifyHoldingsLocationInInstancePane(holdingsLocation, instanceTitle, isExist = true) {
    const targetAccordion = Pane(including(instanceTitle)).find(
      Accordion({ label: including(`Holdings: ${holdingsLocation}`) }),
    );
    if (isExist) cy.expect(targetAccordion.exists());
    else cy.expect(targetAccordion.absent());
  },

  verifyConfirmMovePopupDisplayed() {
    cy.expect([
      confirmMoveModal.exists(),
      confirmMoveModal.find(HTML(including(purchaseOrderLineWarningText))).exists(),
      cancelMoveButton.has({ disabled: false }),
      confirmMoveButton.has({ disabled: false }),
    ]);
  },

  // The holding accordions in the popup are collapsed by default, so the method expands the one checked.
  // items: [{ barcode (optional), status }] - number of rows and the cells of each item are checked
  verifyConfirmMovePopupHoldingItems(holdingName, items = []) {
    const holdingAccordion = confirmMoveModal.find(
      Accordion({ label: including(`Holdings: ${holdingName}`) }),
    );

    cy.do(holdingAccordion.clickHeader());
    cy.expect([
      holdingAccordion.has({ open: true }),
      holdingAccordion.find(MultiColumnList()).has({ rowCount: items.length }),
    ]);
    items.forEach(({ barcode, status }) => {
      cy.expect(
        holdingAccordion.find(MultiColumnListCell({ content: including(status) })).exists(),
      );
      if (barcode) {
        cy.expect(
          holdingAccordion.find(MultiColumnListCell({ content: including(barcode) })).exists(),
        );
      }
    });
  },

  verifyConfirmMovePopupContent(holdingsCount, instanceTitle) {
    const message = `${holdingsCount} ${pluralize(holdingsCount, 'holding')} will be moved to ${instanceTitle}`;

    cy.expect([
      confirmMoveModal.exists(),
      confirmMoveModal.find(HTML(message)).exists(),
      purchaseOrderLineWarning.absent(),
      cancelMoveButton.has({ disabled: false }),
      confirmMoveButton.has({ disabled: false }),
    ]);
  },
};
