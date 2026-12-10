import {
  Button,
  HTML,
  KeyValue,
  MultiColumnListCell,
  MultiColumnListRow,
  Section,
  Select,
  including,
} from '../../../../interactors';

const informationSection = Section({ id: 'information' });
const financialSummarySection = Section({ id: 'financial-summary' });

const ledgersSection = Section({ id: 'ledger' });
const groupsSection = Section({ id: 'group' });
const fundsSection = Section({ id: 'fund' });
const fiscalYearSelect = Select('Fiscal year');

const FISCAL_YEAR_OPTION_GROUPS = { CURRENT: 'Current:', PREVIOUS: 'Previous:' };

export default {
  checkEditActionEnabled() {
    cy.expect(Button('Edit').is({ disabled: false }));
  },
  checkDeleteActionEnabled() {
    cy.expect(Button('Delete').is({ disabled: false }));
  },
  checkEditActionAbsent() {
    cy.expect(Button('Edit').absent());
  },
  checkDeleteActionAbsent() {
    cy.expect(Button('Delete').absent());
  },
  checkInformation(information = []) {
    information.forEach(({ key, value }) => {
      if (key === 'Fiscal year') {
        cy.expect(
          informationSection
            .find(Select('Fiscal year'))
            .has({ checkedOptionText: including(String(value)) }),
        );
      } else {
        cy.expect(informationSection.find(KeyValue(key)).has({ value: including(String(value)) }));
      }
    });
  },
  checkFinancialSummary(financialSummary) {
    if (financialSummary.information) {
      financialSummary.information.forEach(({ key, value }) => {
        cy.expect(
          financialSummarySection
            .find(MultiColumnListRow({ isContainer: true, content: including(key) }))
            .find(MultiColumnListCell({ columnIndex: 1 }))
            .has({ content: including(value) }),
        );
      });
    }
    if (financialSummary.balance?.cash) {
      cy.expect(
        financialSummarySection
          .find(HTML(`Cash balance: ${financialSummary.balance.cash}`))
          .exists(),
      );
    }
    if (financialSummary.balance?.available) {
      cy.expect(
        financialSummarySection
          .find(HTML(`Available balance: ${financialSummary.balance.available}`))
          .exists(),
      );
    }
  },
  checkTableContent({ section, items }) {
    items.forEach((item, index) => {
      if (item.name) {
        cy.expect(
          section
            .find(MultiColumnListCell({ row: index, column: 'Name' }))
            .has({ content: including(item.name) }),
        );
      }
      if (item.code) {
        cy.expect(
          section
            .find(MultiColumnListCell({ row: index, column: 'Code' }))
            .has({ content: including(item.code) }),
        );
      }
      if (item.allocated) {
        cy.expect(
          section
            .find(MultiColumnListCell({ row: index, column: 'Allocated' }))
            .has({ content: including(item.allocated) }),
        );
      }
      if (item.unavailable) {
        cy.expect(
          section
            .find(MultiColumnListCell({ row: index, column: 'Unavailable' }))
            .has({ content: including(item.unavailable) }),
        );
      }
      if (item.available) {
        cy.expect(
          section
            .find(MultiColumnListCell({ row: index, column: 'Available' }))
            .has({ content: including(item.available) }),
        );
      }
    });

    if (!items.length) {
      cy.expect(section.find(HTML('The list contains no items')).exists());
    }
  },
  checkExpenseClassesTableContent({ section, items }) {
    const col = {
      name: 'Expense class',
      encumbered: 'Encumbered',
      awaitingPayment: 'Awaiting payment',
      expended: 'Expended',
      percentExpended: 'Percent of total expended',
      status: 'Status',
    };
    const list = Array.isArray(items) ? items : items ? [items] : [];

    list.forEach((item) => {
      let rowIndex;

      cy.do(
        section
          .find(
            MultiColumnListCell({
              column: col.name,
              content: including(item.name),
            }),
          )
          .perform((el) => {
            const attr = el.closest('[data-row-index]')?.getAttribute('data-row-index');
            rowIndex = Number(attr.replace('row-', ''));
          }),
      );

      cy.then(() => {
        Object.entries(item).forEach(([key, val]) => {
          if (val == null) return;
          const column = col[key];
          if (!column) return;

          cy.expect(
            section
              .find(MultiColumnListCell({ row: rowIndex, column }))
              .has({ content: including(String(val)) }),
          );
        });
      });
    });
  },
  checkUnassignedExpenseClassTooltip(sectionId) {
    const section = Section({ id: sectionId });
    const unassignedCell = section.find(
      MultiColumnListCell({ column: 'Expense class', content: including('Unassigned') }),
    );

    cy.do(unassignedCell.find(Button({ icon: 'info' })).click());
    cy.contains(
      'applies to transactions completed prior to the inclusion of expense classes on the budget, if there are any that exist',
    ).should('be.visible');
  },
  checkLedgersDetails(ledgers = []) {
    this.checkTableContent({ section: ledgersSection, items: ledgers });
  },
  checkGroupsDetails(groups = []) {
    this.checkTableContent({ section: groupsSection, items: groups });
  },
  checkFundsDetails(funds = []) {
    cy.expect(fundsSection.exists());
    if (funds.length) {
      this.checkTableContent({ section: fundsSection, items: funds });
    } else {
      cy.expect(fundsSection.find(HTML(including('The list contains no items'))).exists());
    }
  },
  checkFundAbsent(fundName) {
    cy.expect(fundsSection.find(MultiColumnListCell({ content: fundName })).absent());
  },
  openItemDetails({ section, name }) {
    cy.do(section.find(MultiColumnListCell({ content: name })).click());
  },
  openLedgerDetails(name) {
    this.openItemDetails({ section: ledgersSection, name });
  },
  openGroupDetails(name) {
    this.openItemDetails({ section: groupsSection, name });
  },
  openFundDetails(name) {
    this.openItemDetails({ section: fundsSection, name });
  },

  selectFiscalYear(fiscalYearCode) {
    cy.do(informationSection.find(fiscalYearSelect).choose(fiscalYearCode));
  },

  checkFiscalYearDropdownOptions({ current = [], previous = [] } = {}) {
    cy.then(() => informationSection.find(fiscalYearSelect).optionsByGroup()).then((groups) => {
      expect(groups[FISCAL_YEAR_OPTION_GROUPS.CURRENT]).to.deep.equal(current);
      expect(groups[FISCAL_YEAR_OPTION_GROUPS.PREVIOUS]).to.deep.equal(previous);
    });
  },
};
