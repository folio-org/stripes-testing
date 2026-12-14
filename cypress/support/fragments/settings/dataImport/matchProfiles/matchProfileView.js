/* eslint-disable cypress/no-unnecessary-waiting */
import moment from 'moment';
import { HTML, including } from '@interactors/html';
import {
  Button,
  DropdownMenu,
  KeyValue,
  MultiColumnList,
  MultiColumnListHeader,
  MultiSelect,
  MultiSelectMenu,
  MultiSelectOption,
  Pane,
  Accordion,
  ValueChipRoot,
} from '../../../../../../interactors';
import ResultsPane from '../resultsPane';

const viewPane = Pane({ id: 'view-match-profile-pane' });
const actionsButton = Button('Actions');
const accordionProfileDetails = Accordion({ id: 'view-match-profile-details' });
const associatedJobProfilesList = MultiColumnList({ id: 'associated-jobProfiles-list' });
const tagsAccordion = Accordion({ id: 'tag-accordion' });
const tagSelect = MultiSelect({ id: 'input-tag' });
const addTagForSelectOption = MultiSelectOption(including('Add tag for:'));

// Each tag change saves the whole profile (PUT): wait for it, so that the next change starts from
// the saved state
const saveAndWait = (changeTags) => {
  cy.intercept('PUT', '/data-import-profiles/matchProfiles/*').as('saveMatchProfileTags');
  changeTags();
  cy.wait('@saveMatchProfileTags').its('response.statusCode').should('eq', 200);
};

export default {
  openTagsAccordion: () => {
    cy.do(tagsAccordion.clickHeader());
    cy.expect(tagSelect.exists());
  },

  addExistingTag: (tag) => saveAndWait(() => cy.do(tagSelect.choose(tag))),

  // types a tag that is not in the list yet and picks "Add tag for: <tag>"
  addNewTag: (newTag) => {
    cy.do(tagSelect.fillIn(newTag));
    cy.expect(addTagForSelectOption.exists());
    saveAndWait(() => cy.do(addTagForSelectOption.click()));
  },

  removeTag: (tag) => {
    saveAndWait(() => {
      cy.do(
        ValueChipRoot(tag)
          .find(Button({ icon: 'times' }))
          .click(),
      );
    });
    cy.expect(ValueChipRoot(tag).absent());
  },

  verifyAssignedTags: (tags) => {
    cy.expect(tagSelect.has({ selectedCount: tags.length }));
    tags.forEach((tag) => cy.expect(ValueChipRoot(tag).exists()));
  },

  verifyTagIsAbsent: (tag) => cy.expect(ValueChipRoot(tag).absent()),

  // In the opened dropdown the options of the assigned tags are marked as selected
  verifyTagOptionsSelectedInDropdown: ({ selected = [], notSelected = [] }) => {
    cy.do(tagSelect.open());
    selected.forEach((tag) => {
      cy.expect(
        MultiSelectMenu()
          .find(MultiSelectOption(including(tag), { selected: true }))
          .exists(),
      );
    });
    notSelected.forEach((tag) => {
      cy.expect(
        MultiSelectMenu()
          .find(MultiSelectOption(including(tag), { selected: false }))
          .exists(),
      );
    });
    cy.do(tagSelect.close());
  },

  verifyAssociatedJobProfileIsTextLink: (jobProfileName) => {
    ResultsPane.verifyAssociatedProfileIsTextLink(associatedJobProfilesList, jobProfileName);
  },

  edit: () => {
    // wait is needed to avoid so fast robot clicks
    cy.wait(1500);
    cy.do(viewPane.find(actionsButton).click());
    cy.do(Button('Edit').click());
    // need to wait until the page will be laoded
    cy.wait(1000);
    cy.expect(Accordion('Match criterion').exists());
  },

  duplicate() {
    cy.wait(2000);
    cy.do(viewPane.find(actionsButton).click());
    cy.do(Button('Duplicate').click());
  },

  delete() {
    cy.do(viewPane.find(actionsButton).click());
    cy.do(Button('Delete').click());
  },

  closeViewMode: () => cy.do(viewPane.find(Button({ icon: 'times' })).click()),

  verifyExistingInstanceRecordField: (option = 'Admin data: Instance UUID') => {
    cy.expect(viewPane.find(HTML(including(option))).exists());
  },
  verifyMatchProfileOpened: () => {
    cy.expect(Pane({ id: 'pane-results' }).exists());
    cy.expect(viewPane.exists());
  },
  checkSummaryFieldsConditions(fields) {
    fields.forEach(({ label, conditions }) => {
      if (label === 'Name') {
        this.verifyMatchProfileTitleName(conditions.value);
      } else {
        cy.expect(viewPane.find(KeyValue(label)).has(conditions));
      }
    });
  },
  verifyActionsMenuOptionsDisabled(optionNames, { isDisabled = true, openMenu = true } = {}) {
    if (openMenu) cy.do(viewPane.find(actionsButton).click());
    const options = Array.isArray(optionNames) ? optionNames : [optionNames];
    cy.expect(
      options.map((option) => DropdownMenu().find(Button(option)).has({ disabled: isDisabled })),
    );
  },

  verifyActionMenuAbsent: () => cy.expect(viewPane.find(actionsButton).absent()),
  verifyMatchProfileTitleName: (profileName) => {
    cy.wait(2000);
    cy.get('#view-match-profile-pane-content h2').should('have.text', profileName);
  },
  verifyMatchProfileWithIncomingAndExistingValue(
    { profileName, incomingRecordFields, existingRecordFields, existingRecordType },
    recordType,
  ) {
    this.verifyMatchProfileTitleName(profileName);
    cy.get(`[data-id="${existingRecordType}"]`).should('contain', recordType);
    cy.contains(`Incoming ${recordType} record`)
      .parent()
      .should('include.text', incomingRecordFields.field);
    cy.contains(`Incoming ${recordType} record`)
      .parent()
      .should('include.text', incomingRecordFields.in1);
    cy.contains(`Incoming ${recordType} record`)
      .parent()
      .should('include.text', incomingRecordFields.in2);
    cy.contains(`Incoming ${recordType} record`)
      .parent()
      .should('include.text', incomingRecordFields.subfield);
    cy.contains(`Existing ${recordType} record`)
      .parent()
      .should('include.text', existingRecordFields.field);
    cy.contains(`Existing ${recordType} record`)
      .parent()
      .should('include.text', existingRecordFields.in1);
    cy.contains(`Existing ${recordType} record`)
      .parent()
      .should('include.text', existingRecordFields.in2);
    cy.contains(`Existing ${recordType} record`)
      .parent()
      .should('include.text', existingRecordFields.subfield);
  },
  verifyMatchProfileWithFolioRecordValue(
    { profileName, incomingRecordFields, instanceOption },
    recordType,
  ) {
    this.verifyMatchProfileTitleName(profileName);
    cy.contains(`Incoming ${recordType} record`)
      .parent()
      .should('include.text', incomingRecordFields.field);
    cy.contains('Existing Instance record field').parent().should('include.text', instanceOption);
  },

  verifyMatchProfileWithStaticValueAndFolioRecordValue({
    profileName,
    incomingStaticValue,
    incomingStaticRecordValue,
    existingRecordOption,
  }) {
    this.verifyMatchProfileTitleName(profileName);
    cy.contains('Incoming Static value (submatch only) record')
      .parent()
      .should('include.text', incomingStaticRecordValue);
    if (incomingStaticRecordValue === 'Date') {
      cy.contains('Incoming Static value (submatch only) record')
        .parent()
        .should('include.text', moment(new Date()).format('M/D/YYYY'));
    }
    if (incomingStaticRecordValue === 'Date range') {
      cy.contains('Incoming Static value (submatch only) record')
        .parent()
        .invoke('text')
        .then((text) => {
          const startDate = moment(new Date()).format('M/D/YYYY');
          const endDate = moment(new Date()).format('M/D/YYYY');
          const expectedText = `From${startDate}To${endDate}`;

          cy.wrap(text).should('include', expectedText);
        });
    }
    if (incomingStaticRecordValue === 'Text' || incomingStaticRecordValue === 'Number') {
      cy.contains('Incoming Static value (submatch only) record')
        .parent()
        .should('include.text', incomingStaticValue);
    }
    cy.contains('Existing Holdings record field')
      .parent()
      .should('include.text', existingRecordOption);
  },

  verifyExistingDetails: (recordItem) => {
    cy.expect(accordionProfileDetails.find(Button({ dataId: recordItem })).exists());
  },

  verifyAssociatedJobProfileShownColumns: (columns) => {
    cy.get('#associated-jobProfiles-list').find('div[class*="mclScrollable"]').scrollTo('right');
    cy.wait(300);

    columns.forEach((column) => {
      cy.expect(
        associatedJobProfilesList.find(MultiColumnListHeader({ content: column })).exists(),
      );
    });
  },

  verifyAssociatedJobProfileHiddenColumns: (columns) => {
    cy.get('#associated-jobProfiles-list').find('div[class*="mclScrollable"]').scrollTo('left');
    cy.wait(300);

    columns.forEach((column) => {
      cy.expect(
        associatedJobProfilesList.find(MultiColumnListHeader({ content: column })).absent(),
      );
    });
  },
};
