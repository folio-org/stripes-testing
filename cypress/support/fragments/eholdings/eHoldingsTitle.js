import {
  Button,
  Section,
  ListItem,
  HTML,
  including,
  Pane,
  TextField,
  TextArea,
  KeyValue,
  Link,
  Modal,
  Selection,
  SelectionList,
} from '../../../../interactors';
import FilterPackagesModal from './modals/filterPackagesModal';
import EHoldingsResourceView from './eHoldingsResourceView';
import { FILTER_STATUSES } from './eholdingsConstants';

const closeViewButton = Button({ dataTestID: 'close-details-view-button' });
const packagesSection = Section({ id: 'titleShowPackages' });
const titleSearchField = TextArea({ id: 'eholdings-search' });
const titleSearchButton = Button('Search');
const actionsButton = Button('Actions');
const editTitleButton = Button('Edit');
const titleInformationSection = Section({ id: 'titleShowTitleInformation' });
const addToCustomPackageButton = Button('Add to custom package');
const addTitleToCustomPackageModal = Modal('Add title to custom package');
const packageDropdown = Selection({ value: including('Choose a package') });
const customUrlField = TextField('Custom URL');
const submitButton = Button('Submit');
const cancelButton = Button('Cancel');
const publisherKeyValue = KeyValue('Publisher');
const subjectKeyValue = KeyValue('Subjects');

export default {
  waitLoading: (specialTitle) => {
    cy.expect(Section({ id: specialTitle.replaceAll(' ', '-').toLowerCase() }).exists());
  },

  editTitle: () => {
    cy.do(actionsButton.click());
    cy.do(editTitleButton.click());
    cy.wait(1000);
  },

  filterPackages(selectionStatus = FILTER_STATUSES.NOT_SELECTED, packageName) {
    this.openFilterPackagesModal();
    cy.wait(1000);

    if (packageName) {
      FilterPackagesModal.selectPackageName(packageName);
    }
    cy.wait(1000);
    FilterPackagesModal.selectPackageStatus(selectionStatus);
    FilterPackagesModal.clickSearchButton();

    if (packageName) {
      cy.expect(packagesSection.find(ListItem({ h4Value: including(packageName) })).exists());
    }
  },
  openFilterPackagesModal() {
    // Wait is needed for modal to be loaded, element expectation didn't provide stable affect at this point (button is clicking modal doesn't open sometimes).
    cy.wait(2000);
    cy.do(packagesSection.find(Button({ icon: 'search' })).click());
    FilterPackagesModal.waitLoading();
    FilterPackagesModal.verifyModalView();

    return FilterPackagesModal;
  },
  waitPackagesLoading: () => {
    cy.expect(packagesSection.find(ListItem({ index: 0 }).find(Button())).exists());
  },

  openResource: (packageNumber = 0) => {
    cy.get('#titleShowPackages li')
      .eq(packageNumber)
      .find('h4')
      .invoke('text')
      .then((packageNameRaw) => {
        const packageName = packageNameRaw.trim();
        cy.then(() => Pane().title()).then((titleName) => {
          // eslint-disable-next-line cypress/no-force
          cy.get('#titleShowPackages li')
            .eq(packageNumber)
            .find('button, [role=button], a')
            .first()
            .click({ force: true });
          EHoldingsResourceView.waitLoading();
          EHoldingsResourceView.checkNames(packageName, titleName);
        });
      });
  },
  openPackage({ packageName, titleName }) {
    cy.do(
      packagesSection
        .find(ListItem({ h4Value: packageName }))
        .find(Link())
        .click(),
    );
    EHoldingsResourceView.waitLoading();
    EHoldingsResourceView.checkNames(packageName, titleName);

    return EHoldingsResourceView;
  },
  checkPackagesSectionContent({ packages = [] } = {}) {
    cy.expect(
      packagesSection.find(KeyValue('Records found')).has({ value: packages.length.toString() }),
    );

    packages.forEach(({ packageName }) => {
      cy.expect(packagesSection.find(ListItem({ h4Value: packageName })).exists());
    });
  },
  checkPackagesSelectionStatus: (expectedSelectionStatus) => {
    Object.values(FILTER_STATUSES)
      .filter((packageStatus) => packageStatus !== expectedSelectionStatus)
      .forEach((notExpectedStatus) =>
        cy.expect(
          packagesSection.find(HTML(including(FILTER_STATUSES[notExpectedStatus]))).absent(),
        ),
      );
  },

  searchTitle(title) {
    cy.do([titleSearchField.fillIn(title), titleSearchButton.click()]);
  },

  checkOnlySelectedPackagesInResults() {
    cy.expect([
      packagesSection.find(ListItem({ text: including(FILTER_STATUSES.SELECTED) })).exists(),
      packagesSection.find(ListItem({ text: including(FILTER_STATUSES.NOT_SELECTED) })).absent(),
      packagesSection.find(ListItem({ text: including(FILTER_STATUSES.ALL) })).absent(),
    ]);
  },

  checkTitleInformationField(fieldName, expectedValue) {
    cy.expect(titleInformationSection.find(KeyValue(fieldName)).has({ value: expectedValue }));
  },
  closeHoldingsTitleView() {
    cy.do(closeViewButton.click());
  },
  // Opens the title directly because the KB indexes new custom records too slowly to search them
  openViaUrl(titleId, titleName) {
    cy.visit(`/eholdings/titles/${titleId}`);
    this.waitLoading(titleName);
  },
  verifyPublisherIncludesValue(publisher) {
    cy.expect(publisherKeyValue.has({ value: including(publisher) }));
  },
  verifySubjectIncludesValue(subject) {
    cy.expect(subjectKeyValue.has({ value: including(subject) }));
  },
  verifyContentTypeIncludesValue(contentType) {
    cy.expect(
      titleInformationSection.find(KeyValue('Content Type')).has({ value: including(contentType) }),
    );
  },

  getTitleIdFromUrl() {
    return cy.location('pathname').then((path) => {
      const titleId = path.split('/').pop();
      return titleId;
    });
  },

  changePackageStatusViaApi({ isSelected = true, packageName = '' } = {}) {
    this.getTitleIdFromUrl().then((id) => {
      cy.okapiRequest({
        method: 'GET',
        path: `eholdings/titles/${id}`,
        searchParams: {
          include: 'resources',
        },
      }).then((response) => {
        const resources = response.body.included.filter(
          (resource) =>
            resource.attributes.isSelected === !isSelected &&
            // visibilityData.isHidden was replaced by per-category visibility (MODKBEKBJ-872)
            !(resource.attributes.visibility || []).some((category) => category.hidden),
        );
        // If packageName is not set, pick first suitable resource
        const selectedResource = packageName
          ? resources.find((r) => r.attributes.packageName === packageName)
          : resources[0];
        if (selectedResource) {
          const resourceId = selectedResource.id;
          // an unselected managed resource must have no visibility (422 "Invalid visibility")
          const { visibility, ...attributes } = selectedResource.attributes;
          const payload = {
            data: {
              id: resourceId,
              type: 'resources',
              attributes: {
                ...attributes,
                ...(isSelected ? { visibility } : {}),
                isSelected,
              },
            },
          };
          cy.okapiRequest({
            method: 'PUT',
            path: `eholdings/resources/${resourceId}`,
            body: payload,
            contentTypeHeader: 'application/vnd.api+json',
          });
        }
      });
    });
  },

  verifyAddToCustomPackageButtonDisplayed: () => {
    cy.expect(titleInformationSection.find(addToCustomPackageButton).exists());
  },

  clickAddToCustomPackage: () => {
    cy.do(titleInformationSection.find(addToCustomPackageButton).click());
    cy.expect(addTitleToCustomPackageModal.exists());
  },

  verifyAddTitleToCustomPackageModalView: () => {
    cy.expect([
      addTitleToCustomPackageModal.exists(),
      packageDropdown.exists(),
      customUrlField.exists(),
      cancelButton.exists(),
      submitButton.exists(),
    ]);
  },

  openPackageDropdownInModal: () => {
    cy.do(packageDropdown.open());
  },

  verifyPackageDropdownExpanded: () => {
    cy.expect(SelectionList().exists());
  },

  selectPackageInModal: (packageName) => {
    cy.do([SelectionList().filter(packageName), SelectionList().select(packageName)]);
  },

  verifyPackageSelectedInModal: (packageName) => {
    cy.expect(Selection({ value: including(packageName) }).exists());
  },

  fillInCustomUrl: (customUrl) => {
    cy.do(customUrlField.fillIn(customUrl));
  },

  verifyCustomUrlFilled: (customUrl) => {
    cy.expect(customUrlField.has({ value: customUrl }));
  },

  submitAddTitleToCustomPackageModal: () => {
    cy.do(submitButton.click());
  },

  verifyAddTitleToCustomPackageModalClosed: () => {
    cy.expect(addTitleToCustomPackageModal.absent());
  },

  addTitleToCustomPackage: (packageName, customUrl) => {
    cy.expect(addTitleToCustomPackageModal.exists());

    cy.do(packageDropdown.open());
    cy.expect(SelectionList().exists());
    cy.do([SelectionList().filter(packageName), SelectionList().select(packageName)]);
    cy.expect(Selection({ value: including(packageName) }).exists());

    if (customUrl) {
      cy.do(customUrlField.fillIn(customUrl));
      cy.expect(customUrlField.has({ value: customUrl }));
    }

    cy.do(submitButton.click());
    cy.expect(addTitleToCustomPackageModal.absent());
  },

  removeTitleFromPackageViaApi(resourceId) {
    cy.okapiRequest({
      method: 'GET',
      path: `eholdings/resources/${resourceId}`,
      isDefaultSearchParamsRequired: false,
    }).then((response) => {
      const updatedBody = { ...response.body };
      updatedBody.data.attributes.isSelected = false;
      delete updatedBody.data.relationships;
      delete updatedBody.included;
      delete updatedBody.data.included;
      delete updatedBody.jsonapi;

      cy.okapiRequest({
        method: 'PUT',
        path: `eholdings/resources/${resourceId}`,
        body: updatedBody,
        isDefaultSearchParamsRequired: false,
        contentTypeHeader: 'application/vnd.api+json',
      });
    });
  },

  changeResourceSelectionStatusViaApi({ resourceId, isSelected = true } = {}) {
    cy.okapiRequest({
      method: 'GET',
      path: `/eholdings/resources/${resourceId}`,
    }).then((response) => {
      const resourceData = response.body.data;
      if (resourceData) {
        // an unselected managed resource must have no visibility (422 "Invalid visibility")
        const { visibility, ...attributes } = resourceData.attributes;
        const payload = {
          data: {
            id: resourceId,
            type: 'resources',
            attributes: {
              ...attributes,
              ...(isSelected ? { visibility } : {}),
              customCoverages: [],
              isSelected,
            },
          },
        };
        cy.okapiRequest({
          method: 'PUT',
          path: `/eholdings/resources/${resourceId}`,
          body: payload,
          contentTypeHeader: 'application/vnd.api+json',
        });
      }
    });
  },
};
