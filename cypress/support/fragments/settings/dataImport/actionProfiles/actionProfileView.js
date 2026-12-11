import { HTML, including } from '@interactors/html';
import {
  Button,
  DropdownMenu,
  Pane,
  MultiColumnList,
  MultiColumnListCell,
  MultiColumnListHeader,
  Link,
  KeyValue,
  Callout,
} from '../../../../../../interactors';
import ResultsPane from '../resultsPane';

const viewPane = Pane({ id: 'view-action-profile-pane' });
const resultsPane = Pane({ id: 'pane-results' });
const actionsButton = Button('Actions');
const closeButton = Button({ icon: 'times' });
const associatedMappingProfilesList = MultiColumnList({ id: 'associated-mappingProfiles-list' });
const associatedJobProfilesList = MultiColumnList({ id: 'associated-jobProfiles-list' });

export default {
  verifyAssociatedMappingProfileIsTextLink: (mappingProfileName) => {
    ResultsPane.verifyAssociatedProfileIsTextLink(
      associatedMappingProfilesList,
      mappingProfileName,
    );
  },

  verifyAssociatedJobProfileIsTextLink: (jobProfileName) => {
    ResultsPane.verifyAssociatedProfileIsTextLink(associatedJobProfilesList, jobProfileName);
  },

  waitLoading: () => {
    cy.wait(2000);
  },
  edit: () => {
    cy.do(viewPane.find(Button('Actions')).click());
    cy.do(Button('Edit').click());
  },

  delete: () => {
    cy.do(viewPane.find(Button('Actions')).click());
    cy.do(Button('Delete').click());
  },

  duplicate: () => {
    cy.wait(2000);
    cy.do(viewPane.find(Button('Actions')).click());
    cy.do(Button('Duplicate').click());
  },

  close: () => cy.do(viewPane.find(closeButton).click()),

  verifyLinkedFieldMappingProfile: (profileName) => {
    cy.expect(
      associatedMappingProfilesList.find(MultiColumnListCell({ content: profileName })).exists(),
    );
  },

  verifyLinkedFieldMappingProfileAbsent: (profileName) => {
    cy.expect(viewPane.find(HTML(including(profileName))).absent());
  },

  openFieldMappingProfileView: () => {
    cy.wait(1000);
    cy.do(
      viewPane
        .find(Link({ href: including('/settings/data-import/mapping-profiles/view') }))
        .perform((elem) => {
          if (elem.hasAttribute('target') && elem.getAttribute('target') === '_blank') {
            elem.removeAttribute('target');
          }
          elem.click();
        }),
    );
  },
  verifyActionProfileOpened: () => {
    cy.expect(resultsPane.exists());
    cy.expect(viewPane.exists());
  },
  verifyActionProfileTitleName: (profileName) => {
    cy.expect(viewPane.exists());
    cy.get('#view-action-profile-pane-content h2').should('have.text', profileName);
  },
  verifyAction: () => cy.expect(KeyValue('Action').has({ value: 'Update' })),
  closeViewModeForMatchProfile: () => cy.do(viewPane.find(Button({ icon: 'times' })).click()),
  verifyActionMenuAbsent: () => cy.expect(resultsPane.find(actionsButton).absent()),
  checkSummaryFieldsConditions(fields) {
    fields.forEach(({ label, conditions }) => {
      if (label === 'Name') {
        this.verifyActionProfileTitleName(conditions.value);
      } else cy.expect(viewPane.find(KeyValue(label)).has(conditions));
    });
  },
  verifyLinkedJobProfile(profileName) {
    cy.expect(
      viewPane
        .find(MultiColumnList({ id: 'associated-jobProfiles-list' }))
        .find(MultiColumnListCell({ content: profileName }))
        .exists(),
    );
  },
  verifyActionsMenuOptionsDisabled(optionNames, { isDisabled = true, openMenu = true } = {}) {
    if (openMenu) cy.do(viewPane.find(actionsButton).click());
    const options = Array.isArray(optionNames) ? optionNames : [optionNames];
    cy.expect(
      options.map((option) => DropdownMenu().find(Button(option)).has({ disabled: isDisabled })),
    );
  },
  checkCalloutMessage: (message) => {
    cy.expect(Callout({ textContent: including(message) }).exists());
  },
  verifyAssociatedMappingProfileShownColumns: (columns) => {
    cy.get('#associated-mappingProfiles-list')
      .find('div[class*="mclScrollable"]')
      .scrollTo('right');
    cy.wait(300);

    columns.forEach((column) => {
      cy.expect(
        associatedMappingProfilesList.find(MultiColumnListHeader({ content: column })).exists(),
      );
    });
  },
  verifyAssociatedMappingProfileHiddenColumns: (columns) => {
    cy.get('#associated-mappingProfiles-list').find('div[class*="mclScrollable"]').scrollTo('left');
    cy.wait(300);

    columns.forEach((column) => {
      cy.expect(
        associatedMappingProfilesList.find(MultiColumnListHeader({ content: column })).absent(),
      );
    });
  },
};
