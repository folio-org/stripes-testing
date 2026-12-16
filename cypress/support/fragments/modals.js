import { Button, Modal, Checkbox, including, matching } from '../../../interactors';
import { escapeRegex } from '../utils/stringTools';

const closeButton = Button('Close');

export default {
  // orderedGroups: [[textsShownFirst], [textsShownNext], ...]. Texts inside one group may come in any order,
  // but every text of a group must come before every text of the next group.
  // Every text of the groups must be in the modal.
  // absentTexts: texts that must not be in the modal at all
  verifyModalMessageOrder(header, orderedGroups, absentTexts = []) {
    const anything = '[\\s\\S]*';
    const presenceChecks = orderedGroups
      .flat()
      .map((text) => `(?=${anything}${escapeRegex(text)})`);
    const orderChecks = [];

    orderedGroups.slice(0, -1).forEach((group, index) => {
      group.forEach((first) => {
        orderedGroups[index + 1].forEach((next) => {
          orderChecks.push(`(?=${anything}${escapeRegex(first)}${anything}${escapeRegex(next)})`);
        });
      });
    });
    const absentChecks = absentTexts.map((text) => `(?!${anything}${escapeRegex(text)})`);

    cy.expect(
      Modal(including(header)).has({
        message: matching(
          new RegExp(`^${presenceChecks.join('')}${orderChecks.join('')}${absentChecks.join('')}`),
        ),
      }),
    );
  },

  confirmModalIfAny() {
    cy.wait(5000);
    cy.get('body').then(($body) => {
      if ($body.find('[class^=modal---]').length > 0) {
        cy.do(Modal().find(Button('Confirm')).click());
        cy.wait(1000);
      } else {
        cy.log("Modal didn't appear");
      }
    });
  },

  closeModalIfAny() {
    cy.wait(5000);
    cy.get('body').then(($body) => {
      if ($body.find('[class^=modal---]').length > 0) {
        cy.do(Modal().find(closeButton).click());
        cy.wait(1000);
      } else {
        cy.log("Modal didn't appear");
      }
    });
  },

  closeModalWithEscapeIfAny() {
    cy.wait(5000);
    cy.get('body').then(($body) => {
      if ($body.find('[class^=modal---]').length > 0) {
        cy.get('body').type('{esc}');
        cy.expect(Modal().absent());
      } else {
        cy.log("Modal didn't appear");
      }
    });
  },

  closeModalWithPrintSlipCheckboxIfAny() {
    cy.wait(5000);
    cy.get('body').then(($body) => {
      if ($body.find('[class^=modal---]').length > 0) {
        if ($body.find('[class^=modal---] [name="printSlip"]').length > 0) {
          cy.do(Modal().find(Checkbox('Print slip')).click());
          cy.wait(500);
        }
        cy.do(Modal().find(closeButton).click());
        cy.wait(1000);
      } else {
        cy.log("Modal didn't appear");
      }
    });
  },

  clickOutsideModal() {
    cy.wait(2000);
    cy.get('body').then(($body) => {
      if ($body.find('[class^=modal---]').length > 0) {
        cy.get('body').click(0, 0);
        cy.wait(1000);
      } else {
        cy.log("Modal didn't appear");
      }
    });
  },
};
