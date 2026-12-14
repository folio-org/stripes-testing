import uuid from 'uuid';
import { including, HTML } from '@interactors/html';
import {
  Button,
  MultiColumnListCell,
  TextField,
  Pane,
  MultiColumnListRow,
  PaneContent,
  Form,
  MultiColumnList,
  DropdownMenu,
  Checkbox,
} from '../../../../../../interactors';
import mappingDetails from './mappingDetails';
import ResultsPane from '../resultsPane';
import FieldMappingProfileEditForm from './fieldMappingProfileEditForm';
import FieldMappingProfileView from './fieldMappingProfileView';
import getRandomPostfix from '../../../../utils/stringTools';
import { getLongDelay } from '../../../../utils/cypressTools';
import NewFieldMappingProfile from './newFieldMappingProfile';
import Callout from '../../../../../../interactors/callout';

const actionsButton = Button('Actions');
const searchButton = Button('Search');
const resultsPane = Pane({ id: 'pane-results' });
const mappingProfilesList = MultiColumnList({ id: 'mapping-profiles-list' });
const searchField = TextField({ id: 'input-search-mapping-profiles-field' });
const deleteButton = Button('Delete');
const editButton = Button('Edit');
const dublicateButton = Button('Duplicate');

const marcAuthorityUpdateMappingProfile = {
  profile: {
    name: `Update MARC authority records mapping profile${getRandomPostfix()}`,
    incomingRecordType: 'MARC_AUTHORITY',
    existingRecordType: 'MARC_AUTHORITY',
    description: '',
    mappingDetails: mappingDetails.MARC_AUTHORITY,
  },
  addedRelations: [],
  deletedRelations: [],
};
const openNewMappingProfileForm = () => {
  cy.wait(2000);
  cy.do(resultsPane.find(actionsButton).click());
  cy.wait(1000);
  cy.do(Button('New field mapping profile').click());
};
const mappingProfileForDuplicate = {
  gobi: 'GOBI monograph invoice',
  harrassowitz: 'Default - Harrassowitz serials invoice',
  ebsco: 'Default - EBSCO serials invoice',
  erasmus: 'Default - Erasmus monograph invoice',
  hein: 'Default - Hein serials invoice',
};

const search = (nameForSearch) => {
  cy.wait(1000);
  cy.do([searchField.focus(), searchField.fillIn(nameForSearch)]);
  cy.wait(1000);
  cy.expect(searchButton.has({ disabled: false }));
  cy.do(searchButton.click(), getLongDelay());
};

const duplicate = () => {
  cy.do([
    Pane({ id: 'full-screen-view' }).find(actionsButton).click(),
    Button('Duplicate').click(),
  ]);
};

export default {
  openNewMappingProfileForm,
  search,
  duplicate,
  mappingProfileForDuplicate,
  clearSearchField: () => {
    cy.do(searchField.focus());
    cy.do(Button({ id: 'input-mapping-profiles-search-field-clear-button' }).click());
  },
  waitLoading: () => cy.expect(mappingProfilesList.find(MultiColumnListRow({ index: 0 })).exists()),
  createMappingProfile: (mappingProfile) => {
    openNewMappingProfileForm();
    NewFieldMappingProfile.fillMappingProfile(mappingProfile);
    FieldMappingProfileView.closeViewMode(mappingProfile.name);
    cy.expect(actionsButton.exists());
  },
  createInstanceMappingProfile: (mappingProfile) => {
    openNewMappingProfileForm();
    NewFieldMappingProfile.fillInstanceMappingProfile(mappingProfile);
    FieldMappingProfileView.closeViewMode(mappingProfile.name);
    cy.expect(actionsButton.exists());
  },
  createHoldingsMappingProfile: (mappingProfile) => {
    openNewMappingProfileForm();
    NewFieldMappingProfile.fillHoldingsMappingProfile(mappingProfile);
    FieldMappingProfileView.closeViewMode(mappingProfile.name);
    cy.expect(actionsButton.exists());
  },
  createItemMappingProfile: (mappingProfile) => {
    openNewMappingProfileForm();
    NewFieldMappingProfile.fillItemMappingProfile(mappingProfile);
    FieldMappingProfileView.closeViewMode(mappingProfile.name);
    cy.expect(actionsButton.exists());
  },
  verifyActionMenu: () => {
    cy.do([Pane({ id: 'full-screen-view' }).find(actionsButton).click()]);
    cy.expect([editButton.exists(), deleteButton.exists(), dublicateButton.exists()]);
  },
  closeActionMenu: () => {
    cy.do([Pane({ id: 'full-screen-view' }).find(actionsButton).click()]);
    cy.expect(DropdownMenu().absent());
  },
  // exactNameToSelect: the full name of the profile to duplicate. The profile found by the search is
  // opened automatically only when it is the single result; when the search finds several
  // (e.g. an extra "Default - GOBI monograph invoice - 07-022" on an env), the profile is selected by its name
  createInvoiceMappingProfile: (mappingProfile, defaultProfile, { exactNameToSelect } = {}) => {
    search(defaultProfile);
    if (exactNameToSelect) {
      cy.do(MultiColumnListCell(exactNameToSelect).click());
    }
    duplicate();
    cy.wait(3000);
    NewFieldMappingProfile.fillInvoiceMappingProfile(mappingProfile);
    FieldMappingProfileView.closeViewMode(mappingProfile.name);
    cy.expect(actionsButton.exists());
  },
  createOrderMappingProfile: (mappingProfile) => {
    openNewMappingProfileForm();
    NewFieldMappingProfile.fillOrderMappingProfile(mappingProfile);
    NewFieldMappingProfile.save();
    FieldMappingProfileView.closeViewMode(mappingProfile.name);
  },
  createMappingProfileForMatch: (mappingProfile) => {
    openNewMappingProfileForm();
    NewFieldMappingProfile.fillMappingProfileForMatch(mappingProfile);
    FieldMappingProfileView.closeViewMode(mappingProfile.name);
    cy.expect(actionsButton.exists());
  },
  createMappingProfileForUpdatesMarc: (mappingProfile) => {
    openNewMappingProfileForm();
    NewFieldMappingProfile.fillMappingProfileForUpdatesMarc(mappingProfile);
    NewFieldMappingProfile.save();
  },
  createMappingProfileForUpdatesMarcAuthority: (mappingProfile) => {
    openNewMappingProfileForm();
    NewFieldMappingProfile.fillMappingProfileForUpdatesMarcAuthority(mappingProfile);
    NewFieldMappingProfile.save();
  },
  createMappingProfileForUpdatesAndOverrideMarc: (
    mappingProfile,
    firstProtectedField,
    secondProtectedField,
  ) => {
    openNewMappingProfileForm();
    NewFieldMappingProfile.fillMappingProfileForUpdatesMarc(mappingProfile);
    FieldMappingProfileEditForm.markFieldForProtection(firstProtectedField);
    FieldMappingProfileEditForm.markFieldForProtection(secondProtectedField);
    NewFieldMappingProfile.save();
  },
  createMappingProfileWithNotes: (mappingProfile, note) => {
    openNewMappingProfileForm();
    NewFieldMappingProfile.fillSummaryInMappingProfile(mappingProfile);
    NewFieldMappingProfile.addAdministrativeNote(note, 9);
    NewFieldMappingProfile.save();
    FieldMappingProfileView.closeViewMode(mappingProfile.name);
    cy.expect(actionsButton.exists());
  },
  selectMappingProfileFromList: (profileName) => cy.do(MultiColumnListCell(profileName).click()),
  checkMappingProfilePresented: (mappingProfileName, { closeView = true } = {}) => {
    search(mappingProfileName);
    cy.expect(MultiColumnListCell(mappingProfileName).exists());
    if (closeView) {
      FieldMappingProfileView.closeViewMode(mappingProfileName);
      cy.wait(1500);
    }
  },
  checkListOfExistingProfilesIsDisplayed: () => {
    cy.wait(2000);
    cy.expect(PaneContent({ id: 'pane-results-content' }).find(mappingProfilesList).exists());
  },
  checkNewMappingProfileFormIsOpened: () =>
    cy.expect(Form({ id: 'mapping-profiles-form' }).exists()),
  verifyActionMenuAbsent: () => cy.expect(resultsPane.find(actionsButton).absent()),
  verifyNoCheckboxesInList: () => {
    cy.expect(mappingProfilesList.find(Checkbox()).absent());
  },
  // Only "New field mapping profile" is in the "Actions" menu - no selecting and exporting of the profiles
  verifyActionsMenuOptions: () => {
    cy.do(resultsPane.find(actionsButton).click());
    cy.expect([
      Button('New field mapping profile').exists(),
      Button('Export selected').absent(),
      Button('Select all').absent(),
      Button('Deselect all').absent(),
    ]);
    cy.do(resultsPane.find(actionsButton).click());
    cy.expect(DropdownMenu().absent());
  },
  verifyMappingProfileAbsent: () =>
    cy.expect(resultsPane.find(HTML(including('The list contains no items'))).exists()),
  verifySearchFieldIsEmpty: () => cy.expect(searchField.has({ value: '' })),
  verifySearchResult: (profileName) => {
    cy.expect(resultsPane.find(MultiColumnListCell({ row: 0, content: profileName })).exists());
  },
  verifyProfileAbsentFromList: (profileName) => {
    cy.expect(resultsPane.find(MultiColumnListCell(profileName)).absent());
  },
  checkSuccessDelitionCallout: (profileName) => {
    cy.expect(
      Callout({
        textContent: including(
          `The field mapping profile "${profileName}" was successfully deleted`,
        ),
      }).exists(),
    );
  },

  ...ResultsPane,
  clickCreateNewFieldMappingProfile() {
    ResultsPane.expandActionsDropdown();
    cy.do(Button('New field mapping profile').click());
    FieldMappingProfileEditForm.waitLoading();
    FieldMappingProfileEditForm.verifyFormView();

    return FieldMappingProfileEditForm;
  },
  openFieldMappingProfileView({ name, type }) {
    ResultsPane.searchByName(name);
    FieldMappingProfileView.waitLoading();
    FieldMappingProfileView.verifyFormView({ type });

    return FieldMappingProfileView;
  },
  marcAuthorityUpdateMappingProfile,
  getDefaultMappingProfile({
    incomingRecordType = 'MARC_AUTHORITY',
    existingRecordType = 'MARC_AUTHORITY',
    mappingFieldsData = [],
    id = uuid(),
    name,
    isDeleteProfile = false,
  } = {}) {
    const mappingFieldsNames = mappingFieldsData.map(({ name: fieldName }) => fieldName);
    const updatedMappingFields = mappingDetails[existingRecordType].mappingFields.reduce(
      (acc, it) => {
        if (mappingFieldsNames.includes(it.name)) {
          const field = mappingFieldsData.find(({ name: fieldName }) => fieldName === it.name);
          return [...acc, { ...it, ...field }];
        }
        return [...acc, it];
      },
      [],
    );

    return {
      profile: {
        id,
        name:
          name ||
          `autotest_${existingRecordType.toLowerCase()}_mapping_profile_${getRandomPostfix()}`,
        incomingRecordType,
        existingRecordType,
        description: '',
        mappingDetails: isDeleteProfile
          ? {
              // eslint-disable-next-line no-unused-vars
              ...(({ marcMappingOption, mappingFields, ...rest }) => rest)(
                mappingDetails[existingRecordType],
              ),
            }
          : {
              ...mappingDetails[existingRecordType],
              mappingFields: updatedMappingFields,
            },
      },
      addedRelations: [],
      deletedRelations: [],
    };
  },
  // Order mapping profile (MARC Bibliographic -> Order) built on the default ORDER details. Every
  // parameter except name is optional; values are plain (the quotes of the mapping syntax are added
  // here), only `title` is a MARC reference as typed in the form (e.g. '245$a').
  //  - vendorId: id of the vendor organization
  //  - location: { name: 'Name (code)', quantityElectronic, quantityPhysical } - one location row
  // The "Receiving workflow" stays the default one (Synchronized). The shapes of the fields were
  // captured from the UI form (NewFieldMappingProfile.fillOrderMappingProfile).
  getOrderMappingProfile({
    name,
    orderStatus,
    approved,
    vendorId,
    title,
    acquisitionMethod,
    orderFormat,
    currency,
    electronicUnitPrice,
    quantityElectronic,
    location,
  } = {}) {
    const quoted = (value) => `"${value}"`;
    const locationField = (fieldName, value) => ({
      name: fieldName,
      enabled: true,
      path: `order.poLine.locations[].${fieldName}`,
      value: value === undefined ? '' : quoted(value),
    });
    const mappingFieldsData = [
      orderStatus && { name: 'workflowStatus', value: quoted(orderStatus) },
      approved !== undefined && {
        name: 'approved',
        booleanFieldAction: approved ? 'ALL_TRUE' : 'ALL_FALSE',
      },
      vendorId && { name: 'vendor', value: quoted(vendorId) },
      title && { name: 'title', value: title },
      // the accepted values list is the UI's help only: it's not sent by the form
      acquisitionMethod && {
        name: 'acquisitionMethod',
        value: quoted(acquisitionMethod),
        acceptedValues: undefined,
      },
      orderFormat && { name: 'orderFormat', value: quoted(orderFormat) },
      currency && { name: 'currency', value: quoted(currency) },
      electronicUnitPrice && { name: 'electronicUnitPrice', value: quoted(electronicUnitPrice) },
      quantityElectronic && { name: 'quantityElectronic', value: quoted(quantityElectronic) },
      location && {
        name: 'locations',
        repeatableFieldAction: 'EXTEND_EXISTING',
        subfields: [
          {
            order: 0,
            path: 'order.poLine.locations[]',
            fields: [
              locationField('locationId', location.name),
              locationField('quantityPhysical', location.quantityPhysical),
              locationField('quantityElectronic', location.quantityElectronic),
            ],
          },
        ],
      },
    ].filter(Boolean);

    return this.getDefaultMappingProfile({
      incomingRecordType: 'MARC_BIBLIOGRAPHIC',
      existingRecordType: 'ORDER',
      mappingFieldsData,
      name,
    });
  },
  getMappingProfilesViaApi(searchParams) {
    return cy
      .okapiRequest({
        method: 'GET',
        path: 'data-import-profiles/mappingProfiles',
        isDefaultSearchParamsRequired: false,
        searchParams,
      })
      .then(({ body }) => body);
  },
  createMappingProfileViaApi(mappingProfile = marcAuthorityUpdateMappingProfile) {
    return cy.okapiRequest({
      method: 'POST',
      path: 'data-import-profiles/mappingProfiles',
      body: mappingProfile,
    });
  },
  unlinkMappingProfileFromActionProfileApi(id, linkedMappingProfile) {
    return cy.okapiRequest({
      method: 'PUT',
      path: `data-import-profiles/mappingProfiles/${id}`,
      body: linkedMappingProfile,
    });
  },
  deleteMappingProfileViaApi(profileId) {
    return cy.okapiRequest({
      method: 'DELETE',
      path: `data-import-profiles/mappingProfiles/${profileId}`,
      failOnStatusCode: false,
    });
  },
  deleteMappingProfileByNameViaApi(profileName) {
    this.getMappingProfilesViaApi({ query: `name="${profileName}"` }).then(
      ({ mappingProfiles }) => {
        mappingProfiles.forEach((mappingProfile) => {
          this.deleteMappingProfileViaApi(mappingProfile.id);
        });
      },
    );
  },
};
