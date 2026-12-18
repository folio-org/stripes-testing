import { matching, HTML, including } from '@interactors/html';
import { Button, MultiColumnListCell, MultiColumnListRow } from '../../../../interactors';
import DateTools from '../../utils/dateTools';

export default {
  verifyResultCells(verifyDate = false) {
    const dateRegEx = /\d{1,2}:\d{2}\s\w{2}/gm;

    function getResultRowByRowNumber(rowNumber) {
      return {
        '#list-column-timereturned': MultiColumnListCell({
          row: rowNumber,
          columnIndex: 0,
          content: matching(dateRegEx),
        }),
        '#list-column-title': MultiColumnListCell({
          row: rowNumber,
          columnIndex: 1,
          content: matching(/((\d|\w)\s*)/),
        }),
        '#list-column-barcode': MultiColumnListCell({
          row: rowNumber,
          columnIndex: 2,
          content: matching(/\d|-/),
        }),
        '#list-column-effectivecallnumber': MultiColumnListCell({
          row: rowNumber,
          columnIndex: 3,
          content: matching(/\w|/),
        }),
        '#list-column-location': MultiColumnListCell({
          row: rowNumber,
          columnIndex: 4,
          content: matching(/\w/),
        }),
        '#list-column-inhouseuse': MultiColumnListCell({
          row: rowNumber,
          columnIndex: 5,
          content: matching(/\w|/),
        }),
        '#list-column-status': MultiColumnListCell({
          row: rowNumber,
          columnIndex: 6,
          content: matching(/\w\s*-*\d*/),
        }),
      };
    }

    // TODO: rework with interactor (now we don't have interactor for this)
    return cy.get('#list-items-checked-in').then((element) => {
      // only 30 records shows on every page
      const resultCount =
        element.attr('aria-rowcount') > 29 ? 29 : element.attr('aria-rowcount') - 1;

      // verify every string in result table
      for (let i = 0; i < resultCount; i++) {
        const resultRow = getResultRowByRowNumber(i);

        // eslint-disable-next-line guard-for-in
        for (const prop in resultRow) {
          cy.expect(resultRow[prop].exists());
        }

        if (verifyDate) {
          cy.do(
            resultRow.date.perform((el) => {
              const actualDate = new Date(el.textContent);
              const lastWeek = DateTools.getLastWeekDateObj();
              const today = new Date();

              const isActualDateCorrect = lastWeek <= actualDate <= today;
              // eslint-disable-next-line no-unused-expressions
              expect(isActualDateCorrect).to.be.true;
            }),
          );
        }
      }
    });
  },

  checkResultsInTheRow(allContentToCheck, rowNumber = 0) {
    allContentToCheck.forEach((contentToCheck) =>
      cy.expect(
        MultiColumnListCell({
          row: rowNumber,
          content: contentToCheck,
        }).exists(),
      ),
    );
  },

  checkResultsInTheRowByIncludes(allContentToCheck, rowNumber = 0) {
    allContentToCheck.forEach((contentToCheck) =>
      cy.expect(
        MultiColumnListCell({
          row: rowNumber,
          content: including(contentToCheck),
        }).exists(),
      ),
    );
  },

  checkItemIsNotCheckedIn(itemBarcode) {
    cy.expect([
      MultiColumnListRow(including(itemBarcode)).absent(),
      HTML(including('No items have been entered yet')),
    ]);
  },

  checkInHouseUseIcon(exists = true, rowNumber = 0) {
    if (exists) {
      cy.expect(
        MultiColumnListCell({ row: rowNumber, column: 'In-house use' })
          .find(HTML({ className: including('icon-') }))
          .exists(),
      );
    } else {
      cy.expect(
        MultiColumnListCell({ row: rowNumber, column: 'In-house use' })
          .find(HTML({ className: including('icon-') }))
          .absent(),
      );
    }
  },

  verifyInHouseUseAriaLabel(rowNumber = 0) {
    cy.get(
      `#list-items-checked-in [data-row-index="row-${rowNumber}"] [aria-label="In-house use, Yes"]`,
    ).should('exist');
  },

  clickActionsForRow(rowNumber = 0) {
    cy.do(Button({ id: `available-actions-button-${rowNumber}` }).click());
  },

  verifyActionsMenuContainsOnlyItemDetails() {
    cy.expect([
      Button('Item details').exists(),
      Button('Loan details').absent(),
      Button('Patron details').absent(),
      Button('New Fee/Fine').absent(),
    ]);
  },

  verifyActionsMenuContainsCheckedOutOptions() {
    cy.expect([
      Button('Loan details').exists(),
      Button('Patron details').exists(),
      Button('Item details').exists(),
      Button('New Fee/Fine').exists(),
    ]);
  },

  clickItemDetailsFromOpenMenu() {
    cy.do(Button('Item details').click());
  },

  verifyItemBarcodeAbsentInResults(itemBarcode) {
    cy.expect(MultiColumnListRow(including(itemBarcode)).absent());
  },
};
