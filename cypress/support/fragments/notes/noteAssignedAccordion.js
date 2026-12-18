import { Accordion, including, Link, ListItem } from '../../../../interactors';

// "Assigned" accordion of the note form: used on the create, view and edit note pages
const assignedAccordion = Accordion({ id: 'assigned' });

export default {
  verifyAccordionClosed() {
    cy.expect(assignedAccordion.has({ open: false }));
  },

  expandAccordion() {
    cy.do(assignedAccordion.expand());
    cy.expect(assignedAccordion.has({ open: true }));
  },

  // Request referred record, e.g. "Request For: <instance title> (<item barcode>)"
  // Requester is matched by last name: the first-name part depends on the preferred name setting
  verifyRequestRecord({ instanceTitle, itemBarcode, requesterLastName, requestDate }) {
    cy.expect([
      assignedAccordion.has({ content: including('Request') }),
      assignedAccordion.has({ content: including(`For: ${instanceTitle} (${itemBarcode})`) }),
      assignedAccordion.find(Link(instanceTitle)).exists(),
      assignedAccordion.find(Link(itemBarcode)).exists(),
      assignedAccordion.has({ content: including('Requester: ') }),
      assignedAccordion.find(Link(including(requesterLastName))).exists(),
      assignedAccordion.has({ content: including(`Request date: ${requestDate}`) }),
    ]);
  },

  verifyInstanceLink(instanceId, instanceTitle) {
    cy.expect(
      assignedAccordion
        .find(Link({ text: instanceTitle, href: including(`/inventory/view/${instanceId}`) }))
        .exists(),
    );
  },

  verifyItemLink(itemId, itemBarcode) {
    cy.expect(
      assignedAccordion.find(Link({ text: itemBarcode, href: including(`/${itemId}`) })).exists(),
    );
  },

  verifyRequesterLink(userId, requesterLastName) {
    cy.expect(
      assignedAccordion
        .find(
          Link({ text: including(requesterLastName), href: including(`/users/view/${userId}`) }),
        )
        .exists(),
    );
  },

  // The total number of assignments is not shown on the "New note" form
  verifyNoAssignmentsCount() {
    cy.expect(assignedAccordion.find(ListItem()).absent());
  },

  // "<N> request(s)": total number of requests the note is assigned to
  verifyAssignmentsCount(count) {
    const text = `${count} ${count === 1 ? 'request' : 'requests'}`;

    cy.expect(assignedAccordion.find(ListItem(text)).exists());
  },
};
