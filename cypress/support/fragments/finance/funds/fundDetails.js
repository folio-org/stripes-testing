import {
  Button,
  HTML,
  MultiColumnListCell,
  PaneHeader,
  Section,
  including,
} from '../../../../../interactors';
import { DEFAULT_WAIT_TIME } from '../../../constants';
import BudgetDetails from '../budgets/budgetDetails';
import FinanceDetails from '../financeDetails';
import AddBudgetModal from '../modals/addBudgetModal';
import Transactions from '../transactions/transactions';
import FundEditForm from './fundEditForm';

const fundDetailsPane = Section({ id: 'pane-fund-details' });

// fund details header
const fundDetailsPaneHeader = fundDetailsPane.find(
  PaneHeader({ id: 'paneHeaderpane-fund-details' }),
);
const actionsButton = Button('Actions');

const currentBudgetSection = fundDetailsPane.find(Section({ id: 'currentBudget' }));
const currentExpenseClassesSection = fundDetailsPane.find(Section({ id: 'currentExpenseClasses' }));
const plannedBudgetSection = fundDetailsPane.find(Section({ id: 'plannedBudget' }));
const previousBudgetsSection = fundDetailsPane.find(Section({ id: 'previousBudgets' }));
const donorInformationSection = fundDetailsPane.find(Section({ id: 'donorInformation' }));

export default {
  ...FinanceDetails,
  waitLoading: (ms = DEFAULT_WAIT_TIME) => {
    cy.wait(ms);
    cy.expect(fundDetailsPane.exists());
  },
  expandActionsDropdown() {
    cy.do(fundDetailsPaneHeader.find(actionsButton).click());
  },
  checkAddPlannedBudgetButtonEnabled() {
    cy.expect(plannedBudgetSection.find(Button('New')).is({ disabled: false }));
  },
  openFundEditForm() {
    this.expandActionsDropdown();
    cy.do(Button('Edit').click());
    FundEditForm.waitLoading();
    FundEditForm.verifyFormView();

    return FundEditForm;
  },
  viewTransactionsForCurrentBudget() {
    this.expandActionsDropdown();

    cy.do(Button('View transactions for current budget').click());

    Transactions.waitLoading();

    return Transactions;
  },
  clickAddCurrentBudget() {
    return this.clickAddNewBudget({ section: currentBudgetSection, modalHeader: 'Current budget' });
  },
  clickAddPlannedBudget() {
    return this.clickAddNewBudget({ section: plannedBudgetSection, modalHeader: 'Planned budget' });
  },
  clickAddNewBudget({ section, modalHeader }) {
    cy.do(section.find(Button('New')).click());
    AddBudgetModal.verifyModalView(modalHeader);

    return AddBudgetModal;
  },
  openCurrentBudgetDetails(index = 0) {
    return this.openBudgetDetails({ index, section: currentBudgetSection });
  },
  openPlannedBudgetDetails(index = 0) {
    return this.openBudgetDetails({ index, section: plannedBudgetSection });
  },
  openPreviousBudgetDetails(index = 0) {
    return this.openBudgetDetails({ index, section: previousBudgetsSection });
  },
  openBudgetDetails({ index = 0, section } = {}) {
    cy.do(section.find(MultiColumnListCell({ row: index, column: 'Name' })).click());
    BudgetDetails.waitLoading();

    return BudgetDetails;
  },
  checkFundDetails({
    information,
    currentBudget,
    currentExpenseClasses,
    plannedBudgets,
    previousBudgets,
  } = {}) {
    if (information) {
      FinanceDetails.checkInformation(information);
    }

    if (currentBudget) {
      this.checkCurrentBudget(currentBudget);
    }
    if (currentExpenseClasses) {
      this.checkCurrentExpenseClasses(currentExpenseClasses);
    }
    if (plannedBudgets) {
      this.checkPlannedBudgets(plannedBudgets);
    }

    if (previousBudgets) {
      this.checkPreviousBudgets(previousBudgets);
    }
  },
  checkCurrentBudget(budget) {
    const budgets = budget ? [budget] : [];
    FinanceDetails.checkTableContent({ section: currentBudgetSection, items: budgets });
  },
  checkPlannedBudgets(budgets = []) {
    FinanceDetails.checkTableContent({ section: plannedBudgetSection, items: budgets });
  },
  checkPreviousBudgets(budgets = []) {
    FinanceDetails.checkTableContent({ section: previousBudgetsSection, items: budgets });
  },
  checkCurrentExpenseClasses(expenseClasses) {
    FinanceDetails.checkExpenseClassesTableContent({
      section: currentExpenseClassesSection,
      items: expenseClasses,
    });
  },
  closeFundDetails() {
    cy.do(fundDetailsPaneHeader.find(Button({ icon: 'times' })).click());
  },
  checkDonorInformationSection({ donors = [], visible = true } = {}) {
    if (!visible) {
      cy.expect(donorInformationSection.absent());
      return;
    }

    cy.expect(donorInformationSection.exists());

    donors.forEach((donor, index) => {
      cy.expect([
        donorInformationSection
          .find(MultiColumnListCell({ row: index, column: 'Name' }))
          .has({ content: including(donor.name) }),
        donorInformationSection
          .find(MultiColumnListCell({ row: index, column: 'Code' }))
          .has({ content: including(donor.code) }),
      ]);
    });

    if (!donors.length) {
      cy.expect(
        donorInformationSection.find(HTML(including('The list contains no items'))).exists(),
      );
    }
  },

  verifyFundName: (title) => {
    cy.expect(fundDetailsPaneHeader.has({ text: including(title) }));
  },
};
