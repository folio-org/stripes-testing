import moment from 'moment';
import uuid from 'uuid';
import {
  Button,
  HTML,
  Modal,
  MultiColumnListCell,
  MultiColumnListRow,
  Pane,
  TextField,
  including,
} from '../../../../interactors';
import { REQUEST_METHOD } from '../../constants';
import Tenant from '../../tenant';

const itemDetailsButton = Button('Item details');

export default {
  waitLoading: () => {
    cy.expect(Pane('Scan patron card').exists());
    cy.expect(Pane('Scan items').exists());
    cy.wait(10000);
  },
  fillUserBarcode(barcode) {
    cy.do([
      TextField({ id: 'input-patron-identifier' }).fillIn(barcode),
      Button({ id: 'clickable-find-patron' }).click(),
    ]);
  },
  checkUserOpenLoans({ barcode, id }) {
    this.fillUserBarcode(barcode);
    // TODO: investigate why "schedule-does-not-cover-the-test-date" test fails without this cy.wait
    // eslint-disable-next-line cypress/no-unnecessary-waiting
    cy.wait(5000);
    cy.do(Button({ href: `/users/${id}/loans/open` }).click());
  },
  checkoutItemViaApi({
    id = uuid(),
    loanDate = moment.utc().format(),
    itemBarcode,
    servicePointId,
    userBarcode,
  }) {
    const useBff = Cypress.env('ecsEnabled') && Tenant.get() !== Cypress.env('OKAPI_TENANT');
    return cy
      .okapiRequest({
        method: REQUEST_METHOD.POST,
        path: useBff
          ? 'circulation-bff/loans/check-out-by-barcode'
          : 'circulation/check-out-by-barcode',
        body: {
          ...(useBff ? {} : { id }),
          loanDate,
          itemBarcode,
          servicePointId,
          userBarcode,
        },
      })
      .then((checkedOutItem) => {
        return checkedOutItem.body;
      });
  },

  checkoutThroughOverrideViaApi({
    id = uuid(),
    overrideBlocks = {
      itemNotLoanableBlock: {
        dueDate: moment().add(2, 'hours').format(),
      },
      comment: 'comment',
    },
    itemBarcode,
    servicePointId,
    userBarcode,
  }) {
    return cy
      .okapiRequest({
        method: REQUEST_METHOD.POST,
        path: 'circulation/check-out-by-barcode',
        body: {
          id,
          overrideBlocks,
          itemBarcode,
          servicePointId,
          userBarcode,
        },
      })
      .then((checkedOutItem) => {
        return checkedOutItem.body;
      });
  },

  openItemRecordInInventory: (barcode) => {
    cy.expect(
      MultiColumnListRow({ indexRow: 'row-0' })
        .find(HTML(including(barcode)))
        .exists(),
    );
    cy.do(Button({ id: 'available-item-actions-button' }).click());
    cy.expect(itemDetailsButton.exists());
    // test fails without this cy.wait
    cy.wait(1500);
    cy.do(itemDetailsButton.click());
  },

  verifyResultsInTheRow: (allContentToCheck, rowIndex = 0) => {
    return allContentToCheck.forEach((contentToCheck) =>
      cy.expect(
        MultiColumnListRow({ indexRow: `row-${rowIndex}` })
          .find(MultiColumnListCell({ content: including(contentToCheck) }))
          .exists(),
      ),
    );
  },

  verifyModal(header, content) {
    cy.wait(1000);
    cy.expect(
      Modal(including(header)).has({
        message: including(content),
      }),
    );
  },

  verifyModalAbsent(header) {
    cy.wait(3000);
    cy.expect(Modal(including(header)).absent());
  },

  viewBlockDetails() {
    cy.do(Button('View block details').click());
  },
};
