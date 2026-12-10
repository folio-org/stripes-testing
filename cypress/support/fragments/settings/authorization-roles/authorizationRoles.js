import moment from 'moment';
import { recurse } from 'cypress-recurse';
import {
  Button,
  Checkbox,
  MultiColumnListHeader,
  MultiColumnListRow,
  Pane,
  TextField,
  including,
  Modal,
  TextArea,
  Accordion,
  MultiColumnList,
  MultiColumnListCell,
  HTML,
  Spinner,
  KeyValue,
  and,
  or,
  PaneHeader,
  matching,
  DropdownMenu,
  Callout,
  Link,
} from '../../../../../interactors';
import DateTools from '../../../utils/dateTools';
import InteractorsTools from '../../../utils/interactorsTools';
import {
  AUTHORIZATION_ROLES_COLUMNS,
  AUTHORIZATION_ROLES_COLUMNS_CM,
  CAPABILITY_ACTIONS,
  CAPABILITY_TYPES,
} from '../../../constants';

const rolesPane = Pane('Authorization roles');
// Panes of Settings > Authorization roles which are measured in the browser (not in Consortium manager)
const rolesListingPaneSelector = '#settings-system-roles-list';
const roleDetailPaneSelector = '#role-detail-pane';
// px: tolerance for fractional widths, the smallest widths of panes which are not "collapsed"
const paneEdgeTolerance = 2;
const minListingPaneWidth = 100;
const minDetailPaneWidth = 200;
// "+ New" in Settings, "New" in Consortium manager:
const newButton = Button(or('+ New', 'New'));
const actionsButton = Button('Actions');
const editButton = Button('Edit');
const deleteButton = Button('Delete');
const cancelButton = Button('Cancel');
const resetAllButton = Button('Reset all');
const createRolePane = Pane('Create role');
const editRolePane = Pane('Edit role');
const roleNameInput = TextField('Name*');
const roleDescriptionInput = TextArea('Description');
const selectApplicationButton = Button({ id: 'find-application-trigger' });
const selectApplicationModal = Modal('Select application');
const selecAllAppsCheckbox = selectApplicationModal.find(
  Checkbox({ testId: 'select-all-applications' }),
);
const selectAppSearchInput = selectApplicationModal.find(
  TextField({ id: 'input-applications-search' }),
);
const selectAppSearchButton = selectApplicationModal.find(
  Button({ id: 'clickable-search-applications' }),
);
const selectAppResetAllButton = selectApplicationModal.find(Button({ id: 'clickable-reset-all' }));
const saveButtonInModal = selectApplicationModal.find(
  Button({ dataTestID: 'submit-applications-modal' }),
);
const appSelectionStatusAccordion = selectApplicationModal.find(
  Accordion('Application selection status'),
);
const cancelButtonInModal = selectApplicationModal.find(Button('Cancel'));
const capabilitiesAccordion = Accordion('Capabilities');
const capabilitySetsAccordion = Accordion('Capability sets');
const saveButton = Button('Save & close');
const roleNameInView = KeyValue('Name');
const roleDescriptionInView = KeyValue('Description');
const duplicateButton = Button('Duplicate');
const capabilityTables = {
  Data: MultiColumnList({ dataTestId: 'capabilities-data-type' }),
  Settings: MultiColumnList({ dataTestId: 'capabilities-settings-type' }),
  Procedural: MultiColumnList({ dataTestId: 'capabilities-procedural-type' }),
};
const roleSearchInputField = rolesPane.find(TextField({ testid: 'search-field' }));
const roleSearchButton = rolesPane.find(Button({ dataTestID: 'search-button' }));
const usersAccordion = Accordion('Assigned users');
const deleteRoleModal = Modal('Delete role');
const assignUsersButton = Button('Assign/Unassign');
const assignUsersModal = Modal('Select User');
const searchInputInAssignModal = TextField('user search');
const searchButtonInAssignModal = assignUsersModal.find(Button('Search'));
const saveButtonInAssignModal = assignUsersModal.find(Button('Save'));
const resultsPaneInAssignModal = Pane('User Search Results');
// The raw DOM read below is not retried: the interactor assertions wait for the rows first
const getRowIndexByPositionInAssignModal = (rowPosition) => {
  let rowIndex;
  cy.expect([
    resultsPaneInAssignModal.find(MultiColumnListRow({ isContainer: false })).exists(),
    resultsPaneInAssignModal.find(Spinner()).absent(),
  ]);
  cy.do(
    resultsPaneInAssignModal.find(MultiColumnList()).perform((el) => {
      const rows = el.querySelectorAll('[data-row-inner]');
      rowIndex = +rows[rowPosition].getAttribute('data-row-inner');
    }),
  );
  return cy.then(() => rowIndex);
};
// "disabled: or(true, false)": the Button interactor matches only enabled buttons by default
const previousPageButtonInAssignModal = assignUsersModal.find(
  Button({ id: 'list-plugin-find-user-prev-paging-button', disabled: or(true, false) }),
);
const nextPageButtonInAssignModal = assignUsersModal.find(
  Button({ id: 'list-plugin-find-user-next-paging-button', disabled: or(true, false) }),
);
const generalInformationAccordion = Accordion('General Information');
const recordLastUpdatedHeader = generalInformationAccordion.find(
  Button(including('Record last updated:')),
);
const unassignAllCapabilitiesButton = Button('Unassign all capabilities/sets');
const duplicateModal = Modal('Duplicate role?');
const duplicateCalloutSuccessText = (roleName) =>
  `The role ${roleName} has been successfully duplicated`;
const promoteUsersModal = Modal('Create user records in Keycloak');
const confirmButton = Button('Confirm');
const promoteUsersModalText =
  'This operation will create new records in Keycloak for the following users:';
const noUsernameCalloutText =
  'User assignment aborted.  This operation requires all users involved to have a username.';
const createAccessErrorText = 'Role could not be created: Access Denied';
const clearFieldButton = Button({ icon: 'times-circle-solid' });
const noAccessErrorText = or(
  'Could not load authorization roles. User does not have required permissions.',
  'Could not load users. User does not have required permissions.',
);
const successCreateText = 'Role has been created successfully';
const successUpdateText = 'Role has been updated successfully';
const shareToAllButton = Button('Share to all');
const shareToAllModal = Modal('Confirm share to all');
const submitButton = Button('Submit');
const successShareText = 'Role has been shared successfully';
const centrallyManagedKeyValue = KeyValue('Centrally managed');
const createNameErrorText = (name) =>
  `Role could not be created: Failed to create keycloak role: name = ${name}`;
const successDeleteText = 'Role has been deleted successfully';
const typeKeyValue = KeyValue('Type');
const generalInfoDateFormat = 'M/D/YYYY h:mm A';
const unselectAppConfirmationModal = Modal({ id: 'unselect-application-confirmation-modal' });
const continueButton = Button('Continue');
const unselectModalContentRegExp = (appNames, capabilitiesCount, setsCount) => {
  const capabCountText = capabilitiesCount === undefined ? '\\d+' : capabilitiesCount;
  const setCountText = setsCount === undefined ? '\\d+' : setsCount;
  const appPatterns = Array.isArray(appNames) ? appNames : [appNames];
  const lookaheads = appPatterns.map((appName) => `(?=.*${appName}-\\d\\..+)`).join('');
  const appAlternation = appPatterns.join('|');
  const appEntry = `(?:${appAlternation})-\\d+\\.[^, ]+`;
  return new RegExp(
    `By unselecting ${lookaheads}${appEntry}(?:, ${appEntry})*, ${capabCountText} capabilit(ies|y) and ${setCountText} capability sets* will also be unselected\\. Are you sure you'd like to proceed\\?`,
  );
};
const confirmShareModalText = (roleName) =>
  `Are you sure you want to share ${roleName} with ALL members?  Please note: Sharing a role with many capabilities or capability sets can take several minutes to complete, especially in systems with a large number of members. Avoid refreshing or closing this page during the process.`;
const shareNameErrorText = (tenantNames) =>
  `Role could not be shared: Name is already in use at one or more member libraries - ${tenantNames.join(', ')}.`;
const saveNameErrorText = (tenantNames) =>
  `Role could not be updated: Name is already in use at one or more member libraries - ${tenantNames.join(', ')}.`;
const descriptionTooLongErrorText = (isCreate) =>
  `Role could not be ${isCreate ? 'created' : 'updated'}: Description cannot be longer than 255 characters`;

const expectedCapabilityTableActions = {
  [CAPABILITY_TYPES.DATA]: [
    CAPABILITY_ACTIONS.VIEW,
    CAPABILITY_ACTIONS.EDIT,
    CAPABILITY_ACTIONS.CREATE,
    CAPABILITY_ACTIONS.DELETE,
    CAPABILITY_ACTIONS.MANAGE,
  ],
  [CAPABILITY_TYPES.SETTINGS]: [
    CAPABILITY_ACTIONS.VIEW,
    CAPABILITY_ACTIONS.EDIT,
    CAPABILITY_ACTIONS.CREATE,
    CAPABILITY_ACTIONS.DELETE,
    CAPABILITY_ACTIONS.MANAGE,
  ],
  [CAPABILITY_TYPES.PROCEDURAL]: [CAPABILITY_ACTIONS.EXECUTE],
};
const unselectSetConfirmModal = Modal({ id: 'unselect-capability-set-confirmation-modal' });
const unselectSetConfirmModalTitle = 'Warning';
const unselectSetModalTextRegexp = (resource, action, capabilitiesCount) =>
  new RegExp(
    `By unselecting ${resource} - ${action.toLowerCase()}, ${capabilitiesCount !== null ? capabilitiesCount : '\\d+'} capabilit(ies|y) will also be unselected\\.\\s+Are you sure you'd like to proceed\\?`,
  );
const unselectSetModalTextBottom =
  'If checked, this message will be automatically confirmed for the rest of the session.';
const unselectSetModalCheckbox = Checkbox('Do not display this message again.');
const showHiddenCapabilitiesCheckbox = Checkbox('Show hidden capabilities');

export const SELECT_APP_FILTER_OPTIONS = { SELECTED: 'Selected', UNSELECTED: 'Unselected' };
export const SELECT_APP_ASSIGNMENT_OPTIONS = { ASSIGNED: 'Assigned', UNASSIGNED: 'Unassigned' };
// Filters of the "Select User" modal (Assign/Unassign users)
export const ASSIGN_MODAL_FILTERS = {
  STATUS: 'Status',
  PATRON_GROUP: 'Patron group',
  USER_TYPE: 'User type',
  ASSIGNMENT_STATUS: 'User Assignment Status',
};
export const ASSIGN_MODAL_STATUS_OPTIONS = { ACTIVE: 'Active', INACTIVE: 'Inactive' };
export const ASSIGN_MODAL_ASSIGNMENT_OPTIONS = { ASSIGNED: 'Assigned', UNASSIGNED: 'Unassigned' };
export const ASSIGN_MODAL_RESULT_COLUMNS = {
  EMPTY: '',
  NAME: 'Name',
  STATUS: 'Status',
  BARCODE: 'Barcode',
  PATRON_GROUP: 'Patron group',
  USERNAME: 'Username',
  EMAIL: 'Email',
};
export const SETTINGS_SUBSECTION_AUTH_ROLES = 'Authorization roles';
export const defaultRoleCrudErrorMessage =
  'Default role cannot be created, updated or deleted via roles API.';
export const nameSlashErrorText = 'Role name cannot contain the "/" character';
export const nameRequiredErrorText = 'Please fill this in to continue';

export default {
  capabilitiesAccordion,
  capabilitySetsAccordion,
  capabilityTables,
  waitLoading: () => {
    cy.expect(rolesPane.exists());
  },

  waitContentLoading: (consortiumManager = false) => {
    const columnNames = consortiumManager
      ? AUTHORIZATION_ROLES_COLUMNS_CM
      : AUTHORIZATION_ROLES_COLUMNS;
    Object.values(columnNames).forEach((columnName) => {
      cy.expect(rolesPane.find(MultiColumnListHeader(columnName)).exists());
    });
    cy.expect([roleSearchInputField.exists(), roleSearchButton.exists()]);
  },

  clickNewButton: () => {
    cy.do(newButton.click());
    cy.expect([
      createRolePane.exists(),
      roleNameInput.exists(),
      capabilitiesAccordion.has({ open: true }),
      capabilitySetsAccordion.exists(),
      saveButton.has({ disabled: true }),
      cancelButton.exists(),
      selectApplicationButton.exists(),
      Spinner().absent(),
    ]);
    cy.wait(2000);
  },

  fillRoleNameDescription(roleName, roleDescription = '') {
    cy.do([
      roleNameInput.fillIn(roleName),
      roleDescriptionInput.fillIn(roleDescription),
      // the role form stores the description only on blur (UISAUTHCOM-70); without it, a later
      // re-render (e.g. a capability checkbox click) resets the field and the old description is saved
      roleDescriptionInput.blur(),
    ]);
    this.verifyNameDescriptionInEditForm(roleName, roleDescription);
  },

  verifyNameDescriptionInEditForm(roleName, roleDescription = '') {
    cy.expect([
      roleNameInput.has({ value: roleName }),
      roleDescriptionInput.has({ value: roleDescription }),
    ]);
  },

  clickSelectApplication: () => {
    cy.do(selectApplicationButton.click());
    cy.expect([
      selectApplicationModal.exists(),
      saveButtonInModal.exists(),
      cancelButtonInModal.exists(),
      selectAppSearchButton.has({ disabled: true }),
      selectAppResetAllButton.has({ disabled: true }),
      selectAppSearchInput.exists(),
      selectApplicationModal.find(MultiColumnListRow()).exists(),
    ]);
  },

  verifySelectApplicationModal() {
    cy.expect([
      saveButtonInModal.exists(),
      cancelButtonInModal.exists(),
      selectAppSearchInput.exists(),
      selecAllAppsCheckbox.exists(),
    ]);
    this.checkButtonsEnabledInSelectAppModal({ resetAll: false, search: false });
  },

  selectApplicationInModal(appName, isSelected = true) {
    const targetCheckbox = selectApplicationModal
      .find(
        MultiColumnListRow(matching(new RegExp(`${appName}-\\d\\..+`)), {
          isContainer: false,
        }),
      )
      .find(Checkbox());
    cy.do(targetCheckbox.click());
    cy.expect(targetCheckbox.has({ checked: isSelected }));
  },

  selectAllApplicationsInModal: (isSelected = true) => {
    cy.do(selecAllAppsCheckbox.click());
    cy.expect(selecAllAppsCheckbox.has({ checked: isSelected }));
  },

  clickSaveInModal({ confirmUnselect = null, checkModalClosed = true } = {}) {
    cy.do(saveButtonInModal.click());
    if (confirmUnselect === true) this.confirmAppUnselection();
    if (confirmUnselect === false) this.cancelAppUnselection();
    if (checkModalClosed) cy.expect(selectApplicationModal.absent());
  },

  clickSaveInModalAndCheckUnselectModal(appNames, capabiliesCount, setsCount) {
    this.clickSaveInModal({ checkModalClosed: false });
    this.verifyUnselectModal(appNames, capabiliesCount, setsCount);
  },

  clickCancelInModal() {
    cy.do(cancelButtonInModal.click());
    cy.expect(selectApplicationModal.absent());
  },

  verifyUnselectModal(appNames, capabiliesCount, setsCount) {
    cy.expect([
      unselectAppConfirmationModal.has({
        message: matching(unselectModalContentRegExp(appNames, capabiliesCount, setsCount)),
      }),
      unselectAppConfirmationModal.find(continueButton).exists(),
      unselectAppConfirmationModal.find(cancelButton).exists(),
    ]);
  },

  searchForAppInModal(appName) {
    cy.do([selectAppSearchInput.fillIn(appName), selectAppSearchButton.click()]);
    this.checkButtonsEnabledInSelectAppModal({ resetAll: true, search: true });
  },

  checkSaveButton: (enabled = true) => {
    cy.expect(saveButton.has({ disabled: !enabled }));
  },

  clickSaveButton: () => {
    cy.do(saveButton.click());
  },

  verifyAppNamesInCapabilityTables(appNamesArray) {
    const expectedAppNamesRegexp = new RegExp(`^(${appNamesArray.join('$|')}$)`);
    const notExpectedAppNamesRegexp = new RegExp(`^(?!${appNamesArray.join('$|')}$).*`);
    this.verifyResourceOrAppPresent(expectedAppNamesRegexp, 0);
    this.verifyResourceOrAppPresent(notExpectedAppNamesRegexp, 0, false);
  },

  selectCapabilitySetCheckbox: (
    { table, resource, action, type },
    { isSelected = true, confirmModal = false, dismissModal = false } = {},
  ) => {
    const targetTable = type && !table ? type : table;
    let targetRowIndex;
    cy.do(
      capabilitySetsAccordion
        .find(capabilityTables[targetTable])
        .find(MultiColumnListCell(resource, { column: 'Resource' }))
        .perform((el) => {
          targetRowIndex = +el.parentElement.getAttribute('data-row-inner');
        }),
    );
    cy.then(() => {
      const targetCheckbox = capabilitySetsAccordion
        .find(capabilityTables[targetTable])
        .find(MultiColumnListRow({ index: targetRowIndex, isContainer: false }))
        .find(MultiColumnListCell({ column: including(action) }))
        .find(Checkbox({ isWrapper: false }));
      cy.do(targetCheckbox.click());
      if (!isSelected && confirmModal) {
        cy.expect(unselectSetConfirmModal.exists());
        cy.do(continueButton.click());
        cy.expect(unselectSetConfirmModal.absent());
        cy.expect(targetCheckbox.has({ checked: isSelected }));
      } else if (!isSelected && dismissModal) {
        cy.expect(unselectSetConfirmModal.exists());
        cy.do(cancelButton.click());
        cy.expect(unselectSetConfirmModal.absent());
        cy.expect(targetCheckbox.has({ checked: !isSelected }));
      } else cy.expect(targetCheckbox.has({ checked: isSelected }));
      // wait for capabilities selection to be updated
      cy.wait(1000);
    });
  },

  selectCapabilityCheckbox: ({ table, resource, action, type }, isSelected = true) => {
    const targetTable = type && !table ? type : table;
    let targetRowIndex;
    cy.do(
      capabilitiesAccordion
        .find(capabilityTables[targetTable])
        .find(MultiColumnListCell(resource, { column: 'Resource' }))
        .perform((el) => {
          targetRowIndex = +el.parentElement.getAttribute('data-row-inner');
        }),
    );
    cy.then(() => {
      const targetCheckbox = capabilitiesAccordion
        .find(capabilityTables[targetTable])
        .find(MultiColumnListRow({ index: targetRowIndex, isContainer: false }))
        .find(MultiColumnListCell({ column: including(action) }))
        .find(Checkbox({ isWrapper: false }));
      cy.do(targetCheckbox.click());
      cy.expect(targetCheckbox.has({ checked: isSelected }));
    });
  },

  verifyCapabilityCheckboxCheckedAndDisabled: ({ table, resource, action, type }) => {
    const targetTable = type && !table ? type : table;
    const targetCheckbox = capabilitiesAccordion
      .find(capabilityTables[targetTable])
      .find(Checkbox({ ariaLabel: `${action} ${resource}`, isWrapper: false }));
    cy.expect(targetCheckbox.has({ checked: true, labelText: 'Read-only' }));
  },

  verifyCapabilityCheckboxUncheckedAndEnabled: ({ table, resource, action, type }) => {
    const targetTable = type && !table ? type : table;
    const targetCheckbox = capabilitiesAccordion
      .find(capabilityTables[targetTable])
      .find(Checkbox({ ariaLabel: `${action} ${resource}`, isWrapper: false }));
    cy.expect(targetCheckbox.has({ checked: false, disabled: false }));
  },

  clickOnRoleName: (roleName, capabilitiesShown = true) => {
    cy.do(rolesPane.find(HTML(roleName, { className: including('root') })).click());
    cy.wait(2000);
    cy.expect(Pane(roleName).exists());
    if (capabilitiesShown) {
      cy.expect([
        Pane(roleName).find(Spinner()).absent(),
        capabilitiesAccordion.has({ open: false }),
        capabilitySetsAccordion.has({ open: false }),
      ]);
    }
  },

  clickOnCapabilitiesAccordion: (checkOpen = true) => {
    cy.do(capabilitiesAccordion.clickHeader());
    if (checkOpen) cy.expect(capabilitiesAccordion.has({ open: true }));
  },

  clickOnCapabilitySetsAccordion: (checkOpen = true) => {
    cy.do(capabilitySetsAccordion.clickHeader());
    if (checkOpen) cy.expect(capabilitySetsAccordion.has({ open: true }));
  },

  checkCountOfCapabilityRows: (table, expectedCount) => {
    cy.expect(capabilitiesAccordion.find(capabilityTables[table]).has({ rowCount: expectedCount }));
  },

  checkCountOfCapabilitySetRows: (table, expectedCount) => {
    cy.expect(
      capabilitySetsAccordion.find(capabilityTables[table]).has({ rowCount: expectedCount }),
    );
  },

  checkAfterSaveCreate: (roleName, roleDescription = '') => {
    cy.expect([createRolePane.absent(), Callout(successCreateText).exists()]);
    cy.do(
      rolesPane.find(MultiColumnListCell(roleName)).perform((element) => {
        const rowNumber = +element.parentElement.getAttribute('data-row-inner');
        cy.expect(
          rolesPane.find(MultiColumnListCell(roleDescription, { row: rowNumber })).exists(),
        );
      }),
    );
  },

  verifyEmptyCapabilitiesAccordion: () => {
    cy.expect([Spinner().absent(), capabilitiesAccordion.find(MultiColumnListRow()).absent()]);
  },

  verifyEmptyCapabilitySetsAccordion: () => {
    cy.expect([Spinner().absent(), capabilitySetsAccordion.find(MultiColumnListRow()).absent()]);
  },

  verifyCapabilitySetCheckboxEnabled: ({ table, resource, action, type }, isEnabled = true) => {
    const targetTable = type && !table ? type : table;
    const targetCheckbox = capabilitySetsAccordion
      .find(capabilityTables[targetTable])
      .find(Checkbox({ ariaLabel: `${action} ${resource}`, isWrapper: false }));
    if (isEnabled) cy.expect(targetCheckbox.has({ disabled: !isEnabled }));
    else cy.expect(targetCheckbox.has({ checked: true, labelText: 'Read-only' }));
  },

  verifyCapabilitySetCheckboxChecked: ({ table, resource, action, type }, isSelected = true) => {
    const targetTable = type && !table ? type : table;
    const targetCheckbox = capabilitySetsAccordion
      .find(capabilityTables[targetTable])
      .find(Checkbox({ ariaLabel: `${action} ${resource}`, isWrapper: false }));
    cy.expect(targetCheckbox.has({ checked: isSelected }));
  },

  verifyCapabilitySetCheckboxAbsent: ({ table, resource, action, type }) => {
    const targetTable = type && !table ? type : table;
    cy.expect(
      capabilitySetsAccordion
        .find(capabilityTables[targetTable])
        .find(Checkbox({ ariaLabel: `${action} ${resource}`, isWrapper: false }))
        .absent(),
    );
  },

  clickOnCheckedDisabledCheckbox: ({ table, resource, action, type }) => {
    const targetTable = type && !table ? type : table;
    const targetCheckbox = capabilitiesAccordion.find(capabilityTables[targetTable]).find(
      Checkbox({
        ariaLabel: `${action} ${resource}`,
        isWrapper: false,
        checked: true,
        labelText: 'Read-only',
      }),
    );
    cy.do(targetCheckbox.click());
    cy.expect(targetCheckbox.has({ checked: true, labelText: 'Read-only' }));
  },

  openForEdit: (roleName = false) => {
    const targetActionsButton = roleName ? Pane(roleName).find(actionsButton) : actionsButton;
    cy.wait(1000);
    cy.do([targetActionsButton.click(), editButton.click()]);
    cy.expect([
      editRolePane.exists(),
      capabilitiesAccordion.has({ open: true }),
      capabilitySetsAccordion.exists(),
      saveButton.exists(),
      unassignAllCapabilitiesButton.exists(),
      selectApplicationButton.exists(),
      editRolePane.find(Spinner()).absent(),
    ]);
  },

  checkAfterSaveEdit: (roleName, roleDescription = '', { timeout = 72_000 } = {}) => {
    recurse(
      () =>
        cy.get('body').then(
          ($body) =>
            $body.find('[class^="paneTitleLabel"]').filter((_, el) => {
              return el.textContent.trim() === 'Edit role';
            }).length,
        ),
      (count) => count === 0,
      { timeout, delay: 1000, limit: Math.floor(timeout / 1000) },
    );
    cy.expect([
      editRolePane.absent(),
      Callout(successUpdateText).exists(),
      Pane(roleName).exists(),
      roleNameInView.has({ value: roleName }),
    ]);
    if (roleDescription) cy.expect(roleDescriptionInView.has({ value: roleDescription }));
  },

  verifyCapabilityCheckboxAbsent: ({ table, resource, action, type }) => {
    const targetTable = type && !table ? type : table;
    cy.expect(
      capabilitiesAccordion
        .find(capabilityTables[targetTable])
        .find(Checkbox({ ariaLabel: `${action} ${resource}`, isWrapper: false }))
        .absent(),
    );
  },

  verifyCapabilityCheckboxChecked: (
    { table, resource, action, type },
    isSelected = true,
    isEnabled = null,
  ) => {
    const targetTable = type && !table ? type : table;
    const targetCheckbox = capabilitiesAccordion
      .find(capabilityTables[targetTable])
      .find(Checkbox({ ariaLabel: `${action} ${resource}`, isWrapper: false }));
    cy.expect(targetCheckbox.has({ checked: isSelected }));
    if (isEnabled === true || isEnabled === false)
      cy.expect(targetCheckbox.has({ disabled: !isEnabled }));
  },

  verifyCapabilityTableAbsent(tableName) {
    cy.expect(capabilitiesAccordion.find(capabilityTables[tableName]).absent());
  },

  verifyCapabilitySetTableAbsent(tableName) {
    cy.expect(capabilitySetsAccordion.find(capabilityTables[tableName]).absent());
  },

  searchRole: (roleName) => {
    cy.expect(Spinner().absent());
    cy.do([roleSearchInputField.fillIn(roleName), roleSearchButton.click()]);
    cy.wait(1000);
  },

  checkCapabilitiesAccordionCounter: (
    expectedCount,
    regExp = false,
    { notLessThan = false } = {},
  ) => {
    if (regExp) cy.expect(capabilitiesAccordion.has({ counter: matching(expectedCount) }));
    else if (notLessThan) {
      cy.recurse(
        () => cy.then(() => capabilitiesAccordion.counter()),
        (counterText) => parseInt(counterText, 10) >= parseInt(expectedCount, 10),
        { limit: 50, timeout: 52000, delay: 1000 },
      );
    } else cy.expect(capabilitiesAccordion.has({ counter: expectedCount }));
  },

  checkCapabilitySetsAccordionCounter: (expectedCount, regExp = false) => {
    if (regExp) cy.expect(capabilitySetsAccordion.has({ counter: matching(expectedCount) }));
    else cy.expect(capabilitySetsAccordion.has({ counter: expectedCount }));
  },

  checkUsersAccordion: (expectedCount = false) => {
    cy.expect(usersAccordion.has({ open: true }));
    if (expectedCount)
      cy.expect(usersAccordion.find(MultiColumnList({ rowCount: expectedCount })).exists());
    else cy.expect(usersAccordion.find(MultiColumnList()).absent());
  },

  clickDeleteRole: (roleName = false) => {
    const actionsButtonToClick = roleName ? Pane(roleName).find(actionsButton) : actionsButton;
    cy.do([actionsButtonToClick.click(), deleteButton.click()]);
    cy.expect([
      deleteRoleModal.find(deleteButton).exists(),
      deleteRoleModal.find(cancelButton).exists(),
    ]);
  },

  cancelDeleteRole: (roleName) => {
    cy.do(deleteRoleModal.find(cancelButton).click());
    cy.expect([deleteRoleModal.absent(), Pane(roleName).exists()]);
  },

  confirmDeleteRole: (roleName, errorExpected = false, { timeout = 72_000 } = {}) => {
    cy.do(deleteRoleModal.find(deleteButton).click());
    if (!errorExpected) {
      recurse(
        () =>
          cy.get('body').then(($body) => $body.find('[class^="modal"][id^="confirmation"]').length),
        (count) => count === 0,
        { timeout, delay: 1000, limit: Math.floor(timeout / 1000) },
      );
      cy.expect([
        Callout(successDeleteText).exists(),
        deleteRoleModal.absent(),
        Pane(roleName).absent(),
        rolesPane.find(HTML(roleName, { className: including('root') })).absent(),
      ]);
    } else {
      cy.wait(2000);
      cy.expect([
        deleteRoleModal.exists(),
        Pane(roleName).exists(),
        rolesPane.find(HTML(roleName, { className: including('root') })).exists(),
      ]);
    }
  },

  clickOnUsersAccordion: (checkOpen = true) => {
    cy.do(usersAccordion.clickHeader());
    if (checkOpen) cy.expect(usersAccordion.has({ open: true }));
  },

  clickAssignUsersButton: () => {
    cy.do(assignUsersButton.click());
    cy.expect([
      assignUsersModal.exists(),
      searchButtonInAssignModal.has({ disabled: true }),
      saveButtonInAssignModal.has({ disabled: or(true, false) }),
    ]);
  },

  selectUserInModal: (username, isSelected = true) => {
    const targetCheckbox = resultsPaneInAssignModal.find(
      MultiColumnListRow(including(username), { isContainer: false }).find(Checkbox()),
    );
    cy.do([searchInputInAssignModal.fillIn(username), searchButtonInAssignModal.click()]);
    cy.wait(2000);
    cy.do(targetCheckbox.click());
    cy.expect([
      targetCheckbox.has({ checked: isSelected }),
      resultsPaneInAssignModal
        .find(MultiColumnList({ columns: Object.values(ASSIGN_MODAL_RESULT_COLUMNS) }))
        .exists(),
    ]);
    cy.wait(2000);
  },

  clickSaveInAssignModal: () => {
    cy.do(saveButtonInAssignModal.click());
    cy.expect(assignUsersModal.absent());
  },

  closeAssignModal: () => {
    cy.do(assignUsersModal.find(Button({ icon: 'times' })).click());
    cy.expect(assignUsersModal.absent());
  },

  verifyAssignedUser: (lastName, firstName = null, isAssigned = true, patronGroupName = '') => {
    const name = firstName ? `${lastName}, ${firstName}` : lastName;
    const userRow = usersAccordion.find(
      MultiColumnListRow(and(including(name), including(patronGroupName))),
    );
    if (isAssigned) cy.expect(userRow.exists());
    else cy.expect(userRow.absent());
  },

  verifyAssignedUsersAccordion: (viewOnly = false, userLink) => {
    cy.expect([
      usersAccordion.has({ open: true }),
      usersAccordion.find(MultiColumnListHeader('Name')).exists(),
      usersAccordion.find(MultiColumnListHeader('Patron group')).exists(),
    ]);
    if (viewOnly) {
      cy.expect(usersAccordion.find(assignUsersButton).absent());
    } else cy.expect(usersAccordion.find(assignUsersButton).exists());
    if (userLink === false) cy.expect(usersAccordion.find(Link()).absent());
    if (userLink === true) cy.expect(usersAccordion.find(Link()).exists());
  },

  verifyAssignedUsersAccordionEmpty: () => {
    cy.expect([
      usersAccordion.has({ open: true }),
      usersAccordion.find(MultiColumnListRow()).absent(),
    ]);
  },

  clickResetAllInAssignModal: () => {
    cy.do(assignUsersModal.find(resetAllButton).click());
    cy.expect([
      searchInputInAssignModal.has({ value: '' }),
      resultsPaneInAssignModal.find(MultiColumnListRow()).absent(),
    ]);
  },

  selectFilterOptionInAssignModal: (
    filterName,
    optionName,
    isChecked = true,
    resultsFound = null,
  ) => {
    const targetCheckbox = assignUsersModal.find(Accordion(filterName)).find(Checkbox(optionName));
    cy.do(targetCheckbox.click());
    cy.expect(targetCheckbox.has({ checked: isChecked }));
    if (resultsFound === true) {
      cy.expect([
        resultsPaneInAssignModal.find(MultiColumnListRow()).exists(),
        resultsPaneInAssignModal
          .find(MultiColumnList({ columns: Object.values(ASSIGN_MODAL_RESULT_COLUMNS) }))
          .exists(),
      ]);
    }
    if (resultsFound === false)
      cy.expect(resultsPaneInAssignModal.find(MultiColumnListRow()).absent());
  },

  verifyCheckboxesCountInCapabilityRow: ({ table, resource }, expectedCount) => {
    let targetRowIndex;
    cy.do(
      capabilitiesAccordion
        .find(capabilityTables[table])
        .find(MultiColumnListCell(resource, { column: 'Resource' }))
        .perform((el) => {
          targetRowIndex = +el.parentElement.getAttribute('data-row-inner');
        }),
    );
    cy.then(() => {
      const targetRow = capabilitiesAccordion
        .find(capabilityTables[table])
        .find(MultiColumnListRow({ index: targetRowIndex, isContainer: false }));
      cy.expect(targetRow.has({ checkboxCount: expectedCount }));
    });
  },

  verifyCheckboxesCountInCapabilitySetRow: ({ table, resource }, expectedCount) => {
    let targetRowIndex;
    cy.do(
      capabilitySetsAccordion
        .find(capabilityTables[table])
        .find(MultiColumnListCell(resource, { column: 'Resource' }))
        .perform((el) => {
          targetRowIndex = +el.parentElement.getAttribute('data-row-inner');
        }),
    );
    cy.then(() => {
      const targetRow = capabilitySetsAccordion
        .find(capabilityTables[table])
        .find(MultiColumnListRow({ index: targetRowIndex, isContainer: false }));
      cy.expect(targetRow.has({ checkboxCount: expectedCount }));
    });
  },

  waitCapabilitiesShown: () => {
    cy.expect([Spinner().absent(), capabilitiesAccordion.find(MultiColumnListRow()).exists()]);
  },

  verifyRoleViewPane(roleName, roleDescription) {
    cy.expect([
      Pane(roleName).exists(),
      Pane(roleName).find(Spinner()).absent(),
      capabilitiesAccordion.has({ open: false }),
      capabilitySetsAccordion.has({ open: false }),
      roleNameInView.has({ value: roleName }),
      typeKeyValue.exists(),
    ]);
    this.verifyGeneralInformationWhenCollapsed('');
    if (roleDescription) cy.expect(roleDescriptionInView.has({ value: roleDescription }));
  },

  // Lighter-weight than verifyRoleViewPane() - just confirms we landed on this role's own
  // detail pane, without the "last updated" time-window check (which assumes the check runs
  // right after creating/editing the role, not after unrelated navigation earlier in a test)
  verifyRoleDetailPaneOpened(roleName) {
    cy.expect([Pane(roleName).exists(), roleNameInView.has({ value: roleName })]);
  },

  closeRoleDetailView: (roleName) => {
    cy.do(
      PaneHeader(roleName)
        .find(Button({ icon: 'times' }))
        .click(),
    );
    cy.expect(Pane(roleName).absent());
  },

  // The widths of the panes are measured (getBoundingClientRect) and compared with the paneset
  // which holds them, the checks are retried until the panes settle after opening/closing/resizing
  // Only the listing pane is shown and it fills the whole paneset: no blank space on the right
  verifyRolesListingPaneFillsAvailableWidth() {
    cy.get(roleDetailPaneSelector).should('not.exist');
    cy.get(rolesListingPaneSelector)
      .closest('[class*=paneset]')
      .should(($paneset) => {
        const paneset = $paneset[0].getBoundingClientRect();
        const listing = $paneset.find(rolesListingPaneSelector)[0].getBoundingClientRect();

        expect(listing.left, 'left edge of the listing pane').to.be.closeTo(
          paneset.left,
          paneEdgeTolerance,
        );
        expect(
          listing.right,
          'right edge of the listing pane (blank space otherwise)',
        ).to.be.closeTo(paneset.right, paneEdgeTolerance);
      });
  },

  // Listing and detail panes are next to each other, together they fill the whole paneset
  // and none of them is collapsed
  verifyRolesListingAndDetailPanesFitWidth() {
    cy.get(rolesListingPaneSelector)
      .closest('[class*=paneset]')
      .should(($paneset) => {
        const paneset = $paneset[0].getBoundingClientRect();
        const $listingPane = $paneset.find(rolesListingPaneSelector);
        const $detailPane = $paneset.find(roleDetailPaneSelector);

        // assert on numbers only: a failed test makes the Allure plugin JSON.stringify the "actual"
        // of every assertion, and a DOM element there throws "Invalid string length" - the run hangs
        expect($detailPane.length, 'number of role detail panes').to.equal(1);
        const listing = $listingPane[0].getBoundingClientRect();
        const detail = $detailPane[0].getBoundingClientRect();

        expect(listing.width, 'width of the listing pane').to.be.greaterThan(minListingPaneWidth);
        expect(detail.width, 'width of the role detail pane').to.be.greaterThan(minDetailPaneWidth);
        expect(listing.left, 'left edge of the listing pane').to.be.closeTo(
          paneset.left,
          paneEdgeTolerance,
        );
        expect(detail.left, 'gap between the panes').to.be.closeTo(
          listing.right,
          paneEdgeTolerance,
        );
        expect(detail.right, 'right edge of the role detail pane').to.be.closeTo(
          paneset.right,
          paneEdgeTolerance,
        );
      });
  },

  // "Edit role" page is as wide as the window and is not collapsed
  verifyRoleEditPageFitsWindow() {
    cy.contains('h2', 'Edit role')
      .closest('section')
      .should(($editPane) => {
        const edit = $editPane[0].getBoundingClientRect();
        const windowWidth = $editPane[0].ownerDocument.defaultView.innerWidth;

        expect(edit.width, 'width of the "Edit role" page').to.be.greaterThan(minDetailPaneWidth);
        expect(edit.right, 'right edge of the "Edit role" page').to.be.closeTo(
          windowWidth,
          paneEdgeTolerance,
        );
      });
  },

  verifyGeneralInformationWhenCollapsed: (updatedDate) => {
    const momentDate = moment.utc(updatedDate, generalInfoDateFormat);
    const updatedDatePlus1Minute = momentDate.add(1, 'minute').format(generalInfoDateFormat);
    const updatedDateMinus1Minute = momentDate.subtract(1, 'minute').format(generalInfoDateFormat);
    cy.expect(
      generalInformationAccordion.has({
        content: or(
          including(`Record last updated: ${updatedDate}`),
          including(`Record last updated: ${updatedDatePlus1Minute}`),
          including(`Record last updated: ${updatedDateMinus1Minute}`),
        ),
      }),
    );
  },

  verifyGeneralInformationWhenExpanded: (updatedDate, updatedUser, createdDate, createdUser) => {
    const momentUpdatedDate = moment.utc(updatedDate, generalInfoDateFormat);
    const momentCreatedDate = moment.utc(createdDate, generalInfoDateFormat);
    const updatedDatePlus1Minute = momentUpdatedDate.add(1, 'minute').format(generalInfoDateFormat);
    const createdDatePlus1Minute = momentCreatedDate.add(1, 'minute').format(generalInfoDateFormat);
    const updatedDateMinus1Minute = momentUpdatedDate
      .subtract(1, 'minute')
      .format(generalInfoDateFormat);
    const createdDateMinus1Minute = momentCreatedDate
      .subtract(1, 'minute')
      .format(generalInfoDateFormat);
    cy.do(recordLastUpdatedHeader.click());
    cy.expect([
      generalInformationAccordion.has({
        content: and(
          or(
            including(`Record last updated: ${updatedDate}`),
            including(`Record last updated: ${updatedDatePlus1Minute}`),
            including(`Record last updated: ${updatedDateMinus1Minute}`),
          ),
          including(`Source: ${updatedUser}`),
          or(
            including(`Record created: ${createdDate}`),
            including(`Record created: ${createdDatePlus1Minute}`),
            including(`Record created: ${createdDateMinus1Minute}`),
          ),
          including(`Source: ${createdUser}`),
        ),
      }),
    ]);
  },

  checkUserInGeneralInformation(updateUser, createUser) {
    cy.do(recordLastUpdatedHeader.click());
    if (updateUser) {
      cy.expect(
        generalInformationAccordion.has({
          content: including(`Source: ${updateUser} Record created`),
        }),
      );
    }
    if (createUser) {
      cy.expect(
        generalInformationAccordion.has({
          content: including(`Source: ${createUser} Name`),
        }),
      );
    }
  },

  checkCapabilitySpinnersShown() {
    cy.expect([
      capabilitySetsAccordion.find(Spinner()).exists(),
      capabilitiesAccordion.find(Spinner()).exists(),
    ]);
  },

  checkCapabilitySpinnersAbsent() {
    cy.expect([
      capabilitiesAccordion.find(Spinner()).absent(),
      capabilitySetsAccordion.find(Spinner()).absent(),
      capabilitiesAccordion.find(MultiColumnListRow()).exists(),
      capabilitySetsAccordion.find(MultiColumnListRow()).exists(),
    ]);
  },

  openForEditWithoutChecks: () => {
    cy.wait(1000);
    cy.do([actionsButton.click(), editButton.click()]);
  },

  closeRoleEditView: () => {
    cy.do(editRolePane.find(Button({ icon: 'times' })).click());
    cy.expect(editRolePane.absent());
  },

  clickUnassignAllCapabilitiesButton: () => {
    cy.do(unassignAllCapabilitiesButton.click());
    cy.wait(3000);
  },

  clickActionsButton: (roleName = false) => {
    if (roleName) cy.do(Pane(roleName).find(actionsButton).click());
    else cy.do(actionsButton.click());
  },

  checkDuplicateOptionShown: (isShown = true) => {
    if (isShown) cy.expect(duplicateButton.exists());
    else cy.expect(duplicateButton.absent());
  },

  clickDuplicateButton: () => {
    cy.do(duplicateButton.click());
    cy.expect([
      duplicateModal.find(duplicateButton).exists(),
      duplicateModal.find(cancelButton).exists(),
    ]);
  },

  confirmDuplicateRole: () => {
    cy.do(duplicateModal.find(duplicateButton).click());
    cy.expect(duplicateModal.absent());
  },

  cancelDuplicateRole: () => {
    cy.do(duplicateModal.find(cancelButton).click());
    cy.expect(duplicateModal.absent());
  },

  duplicateRole(roleName, capabilitiesShown = true) {
    const currentDate = DateTools.getFormattedDateWithSlashes({ date: new Date() });
    const duplicatedTitleRegExp = new RegExp(
      `^${roleName} \\(duplicate\\) - ${currentDate.replace(/\//g, '-')}, \\d{1,2}:\\d{2}:\\d{2} (A|P)M$`,
    );
    this.clickActionsButton(roleName);
    this.clickDuplicateButton();
    this.confirmDuplicateRole();
    InteractorsTools.checkCalloutMessage(duplicateCalloutSuccessText(roleName));
    InteractorsTools.dismissCallout(duplicateCalloutSuccessText(roleName));
    cy.expect(Pane(matching(duplicatedTitleRegExp)).exists());
    if (capabilitiesShown) {
      cy.expect([
        Spinner().absent(),
        capabilitiesAccordion.has({ open: false }),
        capabilitySetsAccordion.has({ open: false }),
      ]);
    }
    this.checkUsersAccordion(0);
  },

  checkPromoteUsersModal(userIdsArray) {
    cy.expect([
      promoteUsersModal.find(cancelButton).exists(),
      promoteUsersModal.find(confirmButton).exists(),
      promoteUsersModal.has({ message: including(promoteUsersModalText) }),
    ]);
    userIdsArray.forEach((userId) => {
      cy.expect(promoteUsersModal.has({ message: including(userId) }));
    });
  },

  clickConfirmInPromoteUsersModal: () => {
    cy.do(promoteUsersModal.find(confirmButton).click());
    cy.expect(promoteUsersModal.absent());
  },

  clickCancelInPromoteUsersModal: () => {
    cy.do(promoteUsersModal.find(cancelButton).click());
    cy.expect(promoteUsersModal.absent());
  },

  closePromoteUsersModalWithEscapeKey: () => {
    cy.get('[class^="modal--"]').type('{esc}');
    cy.expect(promoteUsersModal.absent());
  },

  checkNoUsernameErrorCallout: () => {
    InteractorsTools.checkCalloutErrorMessage(including(noUsernameCalloutText));
    InteractorsTools.dismissCallout(including(noUsernameCalloutText));
  },

  checkNewButtonShown: (isShown = true) => {
    if (isShown) cy.expect(newButton.exists());
    else cy.expect(newButton.absent());
  },

  checkActionsOptionsAvailable: (
    editShown = true,
    duplicateShown = true,
    deleteShown = true,
    roleToCheck = false,
  ) => {
    const targetButton = roleToCheck ? Pane(roleToCheck).find(actionsButton) : actionsButton;
    cy.do(targetButton.click());
    if (editShown) cy.expect(editButton.exists());
    else cy.expect(editButton.absent());
    if (duplicateShown) cy.expect(duplicateButton.exists());
    else cy.expect(duplicateButton.absent());
    if (deleteShown) cy.expect(deleteButton.exists());
    else cy.expect(deleteButton.absent());
    cy.do(targetButton.click());
    cy.expect(DropdownMenu().absent());
  },

  checkActionsButtonShown: (isShown = true, roleToCheck) => {
    const targetButton = roleToCheck
      ? Pane(roleToCheck).find(actionsButton)
      : rolesPane.find(actionsButton);
    if (isShown) cy.expect(targetButton.exists());
    else cy.expect(targetButton.absent());
  },

  selectCapabilityColumn: (table, action, isSelected = true) => {
    const targetCheckbox = capabilitiesAccordion
      .find(capabilityTables[table])
      .find(MultiColumnListHeader(including(action)))
      .find(Checkbox());
    cy.do(targetCheckbox.click());
    cy.expect(targetCheckbox.has({ checked: isSelected }));
  },

  getCapabilityCheckboxCountInColumn: (table, action) => {
    cy.wait(2000);
    return cy
      .xpath(
        '//section[starts-with(@class, "accordion--")][.//div[starts-with(@class, "labelArea")][text()="Capabilities"]]',
      )
      .find(`div[data-testid="capabilities-${table.toLowerCase()}-type"]`)
      .find(`input[type="checkbox"][aria-label^="${action} "]`)
      .then((checkboxes) => {
        return checkboxes.length;
      });
  },

  selectCapabilitySetColumn: (
    table,
    action,
    { isSelected = true, confirmModal = false, dismissModal = false } = {},
  ) => {
    const targetCheckbox = capabilitySetsAccordion
      .find(capabilityTables[table])
      .find(MultiColumnListHeader(including(action)))
      .find(Checkbox());
    cy.do(targetCheckbox.click());
    if (!isSelected && confirmModal) {
      cy.expect(unselectSetConfirmModal.exists());
      cy.do(continueButton.click());
      cy.expect(unselectSetConfirmModal.absent());
      cy.expect(targetCheckbox.has({ checked: isSelected }));
    } else if (!isSelected && dismissModal) {
      cy.expect(unselectSetConfirmModal.exists());
      cy.do(cancelButton.click());
      cy.expect(unselectSetConfirmModal.absent());
      cy.expect(targetCheckbox.has({ checked: !isSelected }));
    } else cy.expect(targetCheckbox.has({ checked: isSelected }));
  },

  getCapabilitySetCheckboxCountInColumn: (table, action) => {
    cy.wait(2000);
    return cy
      .xpath(
        '//section[starts-with(@class, "accordion--")][.//div[starts-with(@class, "labelArea")][text()="Capability sets"]]',
      )
      .find(`div[data-testid="capabilities-${table.toLowerCase()}-type"]`)
      .find(`input[type="checkbox"][aria-label^="${action} "]`)
      .then((checkboxes) => {
        return checkboxes.length;
      });
  },

  verifyNoCheckboxesInCapabilitySetColumn: (table, action) => {
    const regExp = new RegExp(`^${action} `);
    cy.expect(
      capabilitySetsAccordion
        .find(capabilityTables[table])
        .find(Checkbox({ label: matching(regExp) }))
        .absent(),
    );
  },

  verifyNoCheckboxesInCapabilityColumn: (table, action) => {
    const regExp = new RegExp(`^${action} `);
    cy.expect(
      capabilitiesAccordion
        .find(capabilityTables[table])
        .find(Checkbox({ label: matching(regExp) }))
        .absent(),
    );
  },

  verifyRolesCount: (count, { plusMinus = 0 } = {}) => {
    if (count === 0) cy.expect(rolesPane.find(MultiColumnList()).absent());
    else if (plusMinus) {
      const range = Array.from({ length: 2 * plusMinus + 1 }, (_, i) => i - plusMinus);
      const rangeMatcher = or(...range.map((num) => count + num));
      cy.expect(rolesPane.find(MultiColumnList()).has({ rowCount: rangeMatcher }));
    } else cy.expect(rolesPane.find(MultiColumnList()).has({ rowCount: count }));
  },

  checkRoleFound: (roleName, isFound = true) => {
    const targetRow = rolesPane.find(HTML(roleName, { className: including('root') }));
    if (isFound) cy.expect(targetRow.exists());
    else cy.expect(targetRow.absent());
  },

  verifyRoleRow: (roleName, roleDescription, updated, updatedBy) => {
    cy.do(
      rolesPane.find(MultiColumnListCell(roleName)).perform((element) => {
        const rowNumber = +element.parentElement.getAttribute('data-row-inner');
        cy.expect([
          rolesPane.find(MultiColumnListCell(roleDescription, { row: rowNumber })).exists(),
        ]);
        if (updated)
          cy.expect(rolesPane.find(MultiColumnListCell(updated, { row: rowNumber })).exists());
        if (updatedBy) {
          cy.expect(
            rolesPane.find(MultiColumnListCell(including(updatedBy), { row: rowNumber })).exists(),
          );
        }
      }),
    );
  },

  verifyCreateAccessError: () => {
    cy.expect([Callout(createAccessErrorText).exists(), createRolePane.exists()]);
    InteractorsTools.dismissCallout(createAccessErrorText);
    cy.expect(Callout(createAccessErrorText).absent());
  },

  closeRoleCreateView: () => {
    cy.do(createRolePane.find(Button({ icon: 'times' })).click());
    cy.expect(createRolePane.absent());
  },

  clearSearchField: () => {
    cy.do([roleSearchInputField.focus(), roleSearchInputField.find(clearFieldButton).click()]);
    cy.wait(1000);
  },

  verifyAccessErrorShown: () => {
    cy.expect(Callout(noAccessErrorText).exists());
    InteractorsTools.dismissCallout(noAccessErrorText);
    cy.expect(Callout(noAccessErrorText).absent());
  },

  clickOnAssignedUserName: (lastName, firstName = null) => {
    const name = firstName ? `${lastName}, ${firstName}` : lastName;
    const userRow = usersAccordion.find(
      MultiColumnListRow(including(name), { isContainer: false }),
    );
    cy.do(userRow.find(Link()).click());
  },

  closeAllCalloutsIfShown: () => {
    cy.wait(2000);
    cy.document().then((doc) => {
      const callouts = Cypress.$('[class^="calloutBase-"]', doc);
      if (callouts.length > 0) {
        callouts.each(function closeCallout() {
          Cypress.$(this).find('button[icon="times"]').trigger('click');
        });
      }
      cy.expect(Callout().absent());
    });
  },

  verifyUserFoundInModal: (username, isFound = true) => {
    const targetRow = resultsPaneInAssignModal.find(
      MultiColumnListRow(including(username), { isContainer: false }),
    );
    cy.do([searchInputInAssignModal.fillIn(username), searchButtonInAssignModal.click()]);
    cy.wait(2000);
    if (isFound) cy.expect(targetRow.exists());
    else cy.expect(targetRow.absent());
  },

  checkShareToAllButtonShown: (isShown = true) => {
    if (isShown) cy.expect(shareToAllButton.exists());
    else cy.expect(shareToAllButton.absent());
  },

  checkRoleCentrallyManaged: (roleName, isCentrallyManaged = true) => {
    cy.expect(
      Pane(roleName)
        .find(centrallyManagedKeyValue)
        .has({ value: isCentrallyManaged ? 'Yes' : 'No' }),
    );
  },

  shareRole(roleName, { notShared = false, verifyModal = false, timeout = 72_000 } = {}) {
    cy.do([Pane(roleName).find(actionsButton).click(), shareToAllButton.click()]);
    if (verifyModal) this.verifyConfirmShareModal(roleName);
    cy.do(shareToAllModal.find(submitButton).click());
    if (!notShared) {
      recurse(
        () => cy.get('body').then(($body) => $body.find('[label="Confirm share to all"]').length),
        (count) => count === 0,
        { timeout, delay: 1000, limit: Math.floor(timeout / 1000) },
      );
      cy.expect([shareToAllModal.absent(), Callout(successShareText).exists()]);
      this.checkRoleCentrallyManaged(roleName, true);
    }
  },

  verifyConfirmShareModal(roleName) {
    cy.expect([
      shareToAllModal.has({ message: including(confirmShareModalText(roleName)) }),
      shareToAllModal.find(cancelButton).exists(),
      shareToAllModal.find(submitButton).exists(),
    ]);
  },

  verifyCreateNameError: (name) => {
    cy.expect([Callout(createNameErrorText(name)).exists(), createRolePane.exists()]);
    InteractorsTools.dismissCallout(createNameErrorText(name));
    cy.expect(Callout(createNameErrorText(name)).absent());
  },

  // The error toast of a save with a too long description: "Role could not be created|saved.
  // Description cannot be longer than 255 characters." The form stays open
  verifyDescriptionTooLongError: ({ isCreate = true } = {}) => {
    const errorText = descriptionTooLongErrorText(isCreate);
    cy.expect([
      Callout(including(errorText)).exists(),
      (isCreate ? createRolePane : editRolePane).exists(),
    ]);
    cy.do(Callout(including(errorText)).dismiss());
    cy.expect(Callout(including(errorText)).absent());
  },

  // "Cancel" of the "Create role" / "Edit role" form: the form is closed without saving
  clickCancelButton: () => {
    cy.do(cancelButton.click());
    cy.expect([createRolePane.absent(), editRolePane.absent()]);
  },

  verifyDescriptionInView: (roleDescription) => {
    cy.expect(roleDescriptionInView.has({ value: roleDescription }));
  },

  verifyResourceOrAppPresent: (expectedText, columnIndex = 0, isPresent = true) => {
    const matchingCell =
      expectedText instanceof RegExp
        ? MultiColumnListCell(matching(expectedText), { columnIndex })
        : MultiColumnListCell(expectedText, { columnIndex });
    if (isPresent) cy.expect(matchingCell.exists());
    else cy.expect(matchingCell.absent());
  },

  verifyRoleType: (roleName, roleType) => {
    cy.expect(Pane(roleName).find(typeKeyValue).has({ value: roleType }));
  },

  checkApplicationShownInModal: (appName, isShown = true, isSelected = null) => {
    const targetRow = selectApplicationModal.find(
      MultiColumnListRow(matching(new RegExp(`${appName}-\\d\\..+`)), { isContainer: false }),
    );
    const targetCheckbox = targetRow.find(Checkbox());
    if (isShown) cy.expect(targetCheckbox.exists());
    else cy.expect(targetRow.absent());
    if (isShown && isSelected !== null) cy.expect(targetCheckbox.has({ checked: isSelected }));
  },

  checkButtonsEnabledInSelectAppModal: ({ resetAll = true, search = true } = {}) => {
    cy.expect([
      selectAppResetAllButton.has({ disabled: !resetAll }),
      selectAppSearchButton.has({ disabled: !search }),
    ]);
  },

  toggleFilterOptionInSelectAppModal: (optionName, isChecked = true) => {
    const targetCheckbox = selectApplicationModal.find(Checkbox(optionName));
    cy.do(targetCheckbox.click());
    cy.expect(targetCheckbox.has({ checked: isChecked }));
  },

  clearFilterInSelectAppModal() {
    cy.do(selectApplicationModal.find(clearFieldButton).click());
    cy.expect(selectApplicationModal.find(clearFieldButton).absent());
    this.verifyFiltersResetInSelectAppModal({
      checkSelectionFilter: true,
      checkAssignmentFilter: false,
    });
  },

  toggleAppSelectionStatusAccordion: (isOpen = true) => {
    cy.do(appSelectionStatusAccordion.clickHeader());
    cy.expect(appSelectionStatusAccordion.has({ open: isOpen }));
  },

  checkApplicationStatusInModal: (appName, status) => {
    const targetRow = selectApplicationModal.find(
      MultiColumnListRow(matching(new RegExp(`${appName}-\\d\\..+`)), { isContainer: false }),
    );
    cy.expect(targetRow.find(MultiColumnListCell(status, { column: 'Status' })).exists());
  },

  verifyFiltersResetInSelectAppModal: ({
    checkSelectionFilter = true,
    checkAssignmentFilter = true,
  } = {}) => {
    if (checkSelectionFilter) {
      Object.values(SELECT_APP_FILTER_OPTIONS).forEach((option) => {
        cy.expect(selectApplicationModal.find(Checkbox(option)).has({ checked: false }));
      });
    }
    if (checkAssignmentFilter) {
      Object.values(SELECT_APP_ASSIGNMENT_OPTIONS).forEach((option) => {
        cy.expect(selectApplicationModal.find(Checkbox(option)).has({ checked: false }));
      });
    }
  },

  checkClearFilterButtonInSelectAppModal: (isShown = true) => {
    if (isShown) cy.expect(selectApplicationModal.find(clearFieldButton).exists());
    else cy.expect(selectApplicationModal.find(clearFieldButton).absent());
  },

  checkApplicationCountInModal: (count) => {
    if (count) {
      cy.expect(
        selectApplicationModal.find(MultiColumnList()).has({ ariaRowCount: `${count + 1}` }),
      );
    } else cy.expect(selectApplicationModal.find(MultiColumnListRow()).absent());
  },

  clickResetAllInSelectAppModal() {
    cy.do(selectAppResetAllButton.click());
    this.verifySelectApplicationModal();
  },

  confirmAppUnselection() {
    cy.do(unselectAppConfirmationModal.find(continueButton).click());
    cy.expect(unselectAppConfirmationModal.absent());
  },

  cancelAppUnselection() {
    cy.do(unselectAppConfirmationModal.find(cancelButton).click());
    cy.expect(unselectAppConfirmationModal.absent());
  },

  verifyCapabilityTableRowsSorted(table, { sets = false } = {}) {
    const targetAccordion = sets ? capabilitySetsAccordion : capabilitiesAccordion;
    cy.then(() =>
      targetAccordion
        .find(capabilityTables[table])
        .find(HTML({ className: including('mclRowContainer-') }))
        .text(),
    ).then((tableText) => {
      const rowTexts = tableText.split(/(?=app-)/);
      expect(rowTexts).to.deep.equal(rowTexts.toSorted());
    });
  },

  verifyCapabilityRowsSortedInMultipleTables({
    capabilitySetTableNames = Object.values(CAPABILITY_TYPES),
    capabilityTableNames = Object.values(CAPABILITY_TYPES),
  } = {}) {
    cy.wait(1000);
    capabilitySetTableNames.forEach((table) => {
      this.verifyCapabilityTableRowsSorted(table, { sets: true });
      cy.wait(1000);
    });
    capabilityTableNames.forEach((table) => {
      this.verifyCapabilityTableRowsSorted(table, { sets: false });
      cy.wait(1000);
    });
  },

  verifyHeadersForCapabilityTables({
    capabilitySetTableNames = Object.values(CAPABILITY_TYPES),
    capabilityTableNames = Object.values(CAPABILITY_TYPES),
  } = {}) {
    const expectedHeadersMatcher = (table) =>
      or(
        [
          'Application',
          'Resource',
          ...expectedCapabilityTableActions[table].map((text) => `${text} `),
        ],
        ['Application', 'Resource', ...expectedCapabilityTableActions[table]],
      );
    capabilitySetTableNames.forEach((table) => {
      cy.expect(
        capabilitySetsAccordion.find(capabilityTables[table]).has({
          columns: expectedHeadersMatcher(table),
        }),
      );
    });
    capabilityTableNames.forEach((table) => {
      cy.expect(
        capabilitiesAccordion.find(capabilityTables[table]).has({
          columns: expectedHeadersMatcher(table),
        }),
      );
    });
  },

  verifyShareNameError: (tenantNames) => {
    const tenantNamesArray = Array.isArray(tenantNames) ? tenantNames : [tenantNames];
    cy.expect([Callout(shareNameErrorText(tenantNamesArray)).exists(), shareToAllModal.exists()]);
    InteractorsTools.dismissCallout(shareNameErrorText(tenantNamesArray));
    cy.expect(Callout(shareNameErrorText(tenantNamesArray)).absent());
  },

  verifySaveNameError: (tenantNames) => {
    const tenantNamesArray = Array.isArray(tenantNames) ? tenantNames : [tenantNames];
    const errorText = saveNameErrorText(tenantNamesArray);
    cy.expect(Callout(errorText).exists());
    InteractorsTools.dismissCallout(errorText);
    cy.expect([Callout(errorText).absent(), editRolePane.exists()]);
  },

  closeConfirmShareModal: () => {
    cy.do(shareToAllModal.find(cancelButton).click());
    cy.expect(shareToAllModal.absent());
  },

  checkErrorForNameField({ isError = false, errorText = nameRequiredErrorText } = {}) {
    if (isError) cy.expect(roleNameInput.has({ error: errorText }));
    else cy.expect(roleNameInput.has({ error: undefined }));
  },

  focusOnNameField({ isFocused = true } = {}) {
    if (isFocused) cy.do(roleNameInput.focus());
    else cy.do(roleNameInput.blur());
    cy.expect(roleNameInput.has({ focused: isFocused }));
    cy.wait(500);
  },

  toggleShowHiddenCapabilities({ show = true } = {}) {
    if (show) cy.do(showHiddenCapabilitiesCheckbox.checkIfNotSelected());
    else cy.do(showHiddenCapabilitiesCheckbox.uncheckIfSelected());
    this.verifyShowHiddenCapabilitiesCheckbox({ isChecked: show, isDisabled: false });
    cy.wait(500);
  },

  verifyShowHiddenCapabilitiesCheckbox({ isChecked = false, isDisabled = false } = {}) {
    cy.expect(showHiddenCapabilitiesCheckbox.has({ checked: isChecked, disabled: isDisabled }));
  },

  verifyNoCapabilitiesOrSetsChecked: ({ noCheckedSets = true, noCheckedCapabs = true } = {}) => {
    if (noCheckedSets)
      cy.expect(capabilitySetsAccordion.find(Checkbox({ checked: true })).absent());
    else cy.expect(capabilitySetsAccordion.find(Checkbox({ checked: true })).exists());
    if (noCheckedCapabs)
      cy.expect(capabilitiesAccordion.find(Checkbox({ checked: true })).absent());
    else cy.expect(capabilitiesAccordion.find(Checkbox({ checked: true })).exists());
  },

  verifyUnselectSetConfirmModal(
    { resource, action } = {},
    capabilitiesCount = null,
    checkboxChecked = false,
  ) {
    const mainMessage = unselectSetModalTextRegexp(resource, action, capabilitiesCount);
    cy.expect([
      unselectSetConfirmModal.has({
        title: unselectSetConfirmModalTitle,
        message: matching(mainMessage),
      }),
      unselectSetConfirmModal.find(unselectSetModalCheckbox).has({ checked: checkboxChecked }),
      unselectSetConfirmModal.find(HTML(unselectSetModalTextBottom)).exists(),
      unselectSetConfirmModal.find(cancelButton).exists(),
      unselectSetConfirmModal.find(continueButton).exists(),
    ]);
    if (capabilitiesCount !== null) {
      cy.expect(
        unselectSetConfirmModal.has({
          innerHtml: including(`<strong>${capabilitiesCount}</strong>`),
        }),
      );
    }
  },

  clickContinueInUnselectSetConfirmModal: () => {
    cy.do(unselectSetConfirmModal.find(continueButton).click());
    cy.expect(unselectSetConfirmModal.absent());
  },

  clickCancelInUnselectSetConfirmModal: () => {
    cy.do(unselectSetConfirmModal.find(cancelButton).click());
    cy.expect(unselectSetConfirmModal.absent());
  },

  toggleCheckboxInUnselectSetConfirmModal: (isSelected = true) => {
    const targetCheckbox = unselectSetConfirmModal.find(unselectSetModalCheckbox);
    if (isSelected) cy.do(targetCheckbox.checkIfNotSelected());
    else cy.do(targetCheckbox.uncheckIfSelected());
    cy.wait(100);
    cy.expect(unselectSetConfirmModal.find(unselectSetModalCheckbox).has({ checked: isSelected }));
  },

  checkUnselectSetConfirmModalShown: (isShown = true) => {
    if (isShown) cy.expect(unselectSetConfirmModal.exists());
    else cy.expect(unselectSetConfirmModal.absent());
  },

  goBackWithWait({ waitTime = 4000, checkNoSpinner = true } = {}) {
    cy.go('back');
    cy.wait(waitTime);
    if (checkNoSpinner) cy.expect(Spinner().absent());
  },

  checkInitialTextInAssignModal: () => {
    cy.expect(
      resultsPaneInAssignModal
        .find(HTML(including('Choose a filter or enter a search query to show results.')))
        .exists(),
    );
  },

  checkTotalSelectedInAssignModal: (count) => {
    cy.expect(assignUsersModal.find(HTML(including(`Total selected: ${count}`))).exists());
  },

  checkPaginationBarPresentInAssignModal: (isPresent = true) => {
    if (isPresent) {
      cy.expect([previousPageButtonInAssignModal.exists(), nextPageButtonInAssignModal.exists()]);
    } else {
      cy.expect([previousPageButtonInAssignModal.absent(), nextPageButtonInAssignModal.absent()]);
    }
  },

  checkNextPageButtonEnabledInAssignModal: (isEnabled = true) => {
    cy.expect(nextPageButtonInAssignModal.has({ disabled: !isEnabled }));
  },

  checkPreviousPageButtonEnabledInAssignModal: (isEnabled = true) => {
    cy.expect(previousPageButtonInAssignModal.has({ disabled: !isEnabled }));
  },

  clickNextPageInAssignModal: () => {
    cy.do(nextPageButtonInAssignModal.click());
    cy.wait(1000); // eslint-disable-line cypress/no-unnecessary-waiting
  },

  clickPreviousPageInAssignModal: () => {
    cy.do(previousPageButtonInAssignModal.click());
    cy.wait(1000); // eslint-disable-line cypress/no-unnecessary-waiting
  },

  // rowPosition: position of the row on the current page of the results (0 = the first row).
  // The rows of the next pages keep counting from the offset, so the real row index is read first
  selectUserByRowPositionInAssignModal: (rowPosition = 0, isSelected = true) => {
    getRowIndexByPositionInAssignModal(rowPosition).then((rowIndex) => {
      const targetCheckbox = resultsPaneInAssignModal.find(
        MultiColumnListRow({ index: rowIndex, isContainer: false }).find(Checkbox()),
      );
      cy.do(targetCheckbox.click());
      cy.expect(targetCheckbox.has({ checked: isSelected }));
    });
  },

  getUsernameByRowPositionInAssignModal: (rowPosition = 0) => {
    let username;
    getRowIndexByPositionInAssignModal(rowPosition).then((rowIndex) => {
      cy.do(
        resultsPaneInAssignModal
          .find(MultiColumnListRow({ index: rowIndex, isContainer: false }))
          .find(MultiColumnListCell({ column: ASSIGN_MODAL_RESULT_COLUMNS.USERNAME }))
          .perform((el) => {
            username = el.textContent.trim();
          }),
      );
    });
    return cy.then(() => username);
  },

  // "N records found" in the header of the results: the results are updated after a filter is applied
  checkResultsFoundCountInAssignModal: (count) => {
    cy.expect(
      resultsPaneInAssignModal
        .find(HTML(including(`${count} ${count === 1 ? 'record' : 'records'} found`)))
        .exists(),
    );
  },

  checkResultsRowCountInAssignModal: (count) => {
    cy.expect(resultsPaneInAssignModal.find(MultiColumnList({ rowCount: count })).exists());
  },

  resetFilterByNameInAssignModal: (filterName) => {
    cy.do(
      assignUsersModal
        .find(Accordion(filterName))
        .find(Button({ icon: 'times-circle-solid' }))
        .click(),
    );
  },
};
