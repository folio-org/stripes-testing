import { recurse } from 'cypress-recurse';
import {
  Button,
  HTML,
  Icon,
  List,
  ListItem,
  Modal,
  Section,
  including,
  matching,
  or,
  TextField,
  KeyValue,
  Select,
  Pane,
  Link,
  PaneHeader,
  Tooltip,
  MultiColumnListRow,
} from '../../../../interactors';
import { FILTER_STATUSES } from './eholdingsConstants';
import getRandomPostfix from '../../utils/stringTools';
import eHoldingsNewCustomPackage from './eHoldingsNewCustomPackage';
import eHoldingsPackage from './eHoldingsPackage';

const resultSection = Section({ id: 'search-results' });
const searchResultsList = resultSection.find(List({ testId: 'scroll-view-list' }));
const selectedText = "#packageShowHoldingStatus div[class^='headline']";
const actionButton = Button('Actions');
const createNewPackageButton = Button('New');
const deletePackageButton = Button('Delete package');
const confirmModal = Modal('Delete custom package');
const addNewPackageButton = Button({ href: '/eholdings/packages/new' });

const subjectKeyValue = KeyValue('Subjects');
const proxySelect = Select('Proxy');
const customCoverageDate = KeyValue('Custom coverage dates');
const startDateInput = TextField({ id: 'begin-coverage-0' });
const endDateInput = TextField({ id: 'end-coverage-0' });
const hiddenIcon = Icon({ eyeClosed: true });
const hiddenTooltipTextParts = {
  pf: 'Publication Finder',
  ftf: 'Full Text Finder',
  marc: 'MARC export',
};

// Tooltip of the "Hidden" indicator, listing the categories the package is hidden/excluded in
const getHiddenIndicatorTooltipText = ({ pf = true, ftf = true, marc = true } = {}) => {
  const options = { pf, ftf, marc };
  const parts = Object.keys(hiddenTooltipTextParts)
    .filter((key) => options[key])
    .map((key) => hiddenTooltipTextParts[key]);
  let joinedParts;
  if (parts.length <= 1) {
    joinedParts = parts.join('');
  } else if (parts.length === 2) {
    joinedParts = parts.join(' and ');
  } else {
    joinedParts = `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}`;
  }
  return `Package is set to hide/exclude in ${joinedParts}`;
};

const verifyHiddenIndicatorTooltip = (icon, categories) => {
  cy.do(icon.hoverMouse());
  cy.expect(Tooltip({ text: getHiddenIndicatorTooltipText(categories) }).exists());
  cy.do(icon.unhoverMouse());
};

const defaultPackage = {
  data: {
    type: 'packages',
    attributes: { name: `AT_EHoldingsPackage_${getRandomPostfix()}`, contentType: 'E-Book' },
  },
};

const getdefaultPackage = () => {
  return defaultPackage;
};

// Mirrors the way ui-eholdings builds the PUT eholdings/packages/{id} body for a managed package:
// - populatePackageAttributesFromForm (src/utils/populate-package-attributes-from-form.js)
//   formats editable values
// - serialize() of the package model (src/redux/package.js) adds "isFullPackage" and drops
//   read-only/managed attributes (isAvailableForSelection, managedDescription, selectedCount, ...)
// "url" and "isFreeAccess" are editable for custom packages only: BE rejects them for managed ones
// ("Can not update url for a managed package"), so they must not be sent even if unchanged
const PACKAGE_PUT_ATTRIBUTES = [
  'name',
  'isSelected',
  'allowKbToAddTitles',
  'contentType',
  'customCoverage',
  'visibility',
  'isCustom',
  'proxy',
  'packageToken',
  'accessTypeId',
  'customAltNames',
  'customDisplayName',
  'customDescription',
];

// Custom packages are updated by the UI with a different set of attributes (see CustomPackageEdit and
// populatePackageAttributesFromForm in ui-eholdings): "url" and "isFreeAccess" are editable, while
// "allowKbToAddTitles" and "packageToken" are not part of the custom package edit form
const CUSTOM_PACKAGE_PUT_ATTRIBUTES = [
  'name',
  'isSelected',
  'contentType',
  'customCoverage',
  'visibility',
  'isCustom',
  'proxy',
  'accessTypeId',
  'customAltNames',
  'customDisplayName',
  'customDescription',
  'url',
  'isFreeAccess',
];

// same rule as the "isPartiallySelected" getter of the package model in ui-eholdings
const isPackagePartiallySelected = ({ selectedCount, titleCount }) => {
  return selectedCount > 0 && selectedCount !== titleCount;
};

const populatePackageAttributes = (currentAttributes, attributeOverrides) => {
  const attributes = { ...currentAttributes, ...attributeOverrides };

  // proxy is always sent as explicitly set, never as inherited
  if (attributeOverrides.proxy) {
    attributes.proxy = {
      ...currentAttributes.proxy,
      ...attributeOverrides.proxy,
      inherited: false,
    };
  }

  return attributes;
};

const serializePackageAttributes = (attributes, attributeNames = PACKAGE_PUT_ATTRIBUTES) => {
  const serialized = {};
  attributeNames.forEach((attributeName) => {
    if (attributes[attributeName] !== undefined) {
      serialized[attributeName] = attributes[attributeName];
    }
  });
  serialized.isFullPackage =
    Boolean(attributes.isSelected) && !isPackagePartiallySelected(attributes);

  return serialized;
};

// Body of the request the UI sends when a package is removed from holdings:
// only name, contentType, isCustom and proxy are taken from the package record
const buildDeselectPackageBody = ({ id, attributes }) => ({
  data: {
    id,
    type: 'packages',
    attributes: {
      name: attributes.name,
      isSelected: false,
      allowKbToAddTitles: false,
      contentType: attributes.contentType,
      customCoverage: {},
      visibility: null,
      isCustom: attributes.isCustom,
      proxy: attributes.proxy,
      isFullPackage: false,
      accessTypeId: null,
      customAltNames: [],
    },
  },
});

// Builds the package PUT body the way ui-eholdings does (serializePackageAttributes,
// populatePackageAttributesFromForm, deselectPackage in usePackageModel): only the editable
// attributes, taken from the package data (GET response) with the caller's changes.
// undefined drops a field (cy.request() uses JSON.stringify); the backend rejects empty
// customDisplayName, customDescription and url values.
const generatePackageBodyForUpdate = (updatedPackageData) => {
  const packageAttributes = updatedPackageData.attributes;
  const { isSelected, isCustom, selectedCount, titleCount } = packageAttributes;
  const isPartiallySelected = selectedCount > 0 && selectedCount !== titleCount;
  const attributes = {
    name: packageAttributes.name,
    isSelected,
    allowKbToAddTitles: packageAttributes.allowKbToAddTitles,
    contentType: packageAttributes.contentType,
    customCoverage: packageAttributes.customCoverage,
    visibility: packageAttributes.visibility,
    isCustom,
    proxy: packageAttributes.proxy,
    packageToken: packageAttributes.packageToken,
    // true selects all titles of the package
    isFullPackage: isSelected && !isPartiallySelected,
    accessTypeId: packageAttributes.accessTypeId,
    customAltNames: packageAttributes.customAltNames,
    customDisplayName: packageAttributes.customDisplayName || undefined,
    customDescription: packageAttributes.customDescription || undefined,
    // editable on custom packages only (a managed package PUT with them gets 403 from HoldingsIQ)
    url: (isCustom && packageAttributes.url) || undefined,
    isFreeAccess: isCustom ? packageAttributes.isFreeAccess : undefined,
  };
  if (!isSelected && !isCustom) {
    // an unselected managed package keeps no customizations (ManagedPackagePutBodyValidator)
    Object.assign(attributes, {
      allowKbToAddTitles: false,
      visibility: null,
      customCoverage: {},
      accessTypeId: null,
      packageToken: undefined,
      url: undefined,
      isFreeAccess: undefined,
    });
  }
  return {
    data: {
      id: updatedPackageData.id,
      type: updatedPackageData.type,
      attributes,
    },
  };
};

export default {
  defaultPackage,
  getdefaultPackage,
  create: (packageName = `package_${getRandomPostfix()}`) => {
    cy.do(Button('New').click());
    eHoldingsNewCustomPackage.fillInRequiredProperties(packageName);
    eHoldingsNewCustomPackage.saveAndClose();
    return packageName;
  },

  createNewPackage() {
    cy.do(createNewPackageButton.click());
  },

  verifyNewPackageButtonExists: () => {
    cy.expect(addNewPackageButton.exists());
  },

  deletePackage: () => {
    cy.do([
      PaneHeader().find(actionButton).click(),
      deletePackageButton.click(),
      confirmModal.find(Button('Yes, delete')).click(),
    ]);
  },

  waitLoading: () => {
    cy.expect(
      or(
        resultSection
          .find(ListItem({ className: including('list-item-'), index: 1 }).find(Button()))
          .exists(),
        resultSection.find(HTML(including('Enter a query to show search results.'))).exists(),
      ),
    );
  },

  verifyListOfExistingPackagesIsDisplayed: () => {
    cy.expect(resultSection.find(List()).exists());
  },
  sortPackagesByTitlesCount({ minTitlesCount = 100 } = {}) {
    cy.then(() => searchResultsList.links()).then((links) => {
      const prefix = 'data-test-eholdings-package-list-item';
      const sortedPackages = (links?.length ? [...links] : [])
        .map((link) => {
          const totalTitlesEl = link.querySelector(`[${prefix}-num-titles="true"]`);
          const nameEl = link.querySelector(`[${prefix}-name="true"]`);
          const selectedEl = link.querySelector(
            '[data-test-eholdings-provider-list-item-num-packages-selected="true"]',
          );
          const countTotalTitles = totalTitlesEl.innerText || '0';
          const countSelected = selectedEl ? selectedEl.innerText : '0';
          return {
            id: link.getAttribute('href')?.replace('/eholdings/packages/', '') || '',
            name: nameEl.innerText,
            countTotalTitles: parseFloat(countTotalTitles.replace(/,/g, '')),
            countSelected: parseFloat(countSelected.replace(/,/g, '')),
          };
        })
        .filter((item) => item && item.id && item.name)
        .filter((item) => item.countTotalTitles >= minTitlesCount)
        .sort((a, b) => a.countTotalTitles - b.countTotalTitles);

      cy.wrap(sortedPackages).as('selectedPackages');
    });

    return cy.get('@selectedPackages');
  },
  openPackageWithExpectedName(packageName) {
    cy.do(resultSection.find(Link({ text: including(`${packageName}\n`) })).click());
  },
  openPackageWithExpectedTitels: (totalTitlesNumber) => {
    cy.wait(1000);
    cy.get('#search-results')
      .contains('[class^="list-item--"]', `Total titles: ${totalTitlesNumber}`)
      .first()
      .find('a[data-test-eholdings-package-list-item="true"]')
      .click();
  },

  openPackage: (rowNumber = 0) => {
    const specialRow = resultSection.find(
      ListItem({ className: including('list-item-'), index: rowNumber }),
    );
    cy.then(() => specialRow.h3Value()).then((specialPackage) => {
      cy.do(
        resultSection
          .find(ListItem({ className: including('list-item-'), index: rowNumber }).find(Button()))
          .click(),
      );
      cy.wrap(specialPackage).as('selectedPackage');
    });
    return cy.get('@selectedPackage');
  },

  openPackageByName: (packageName) => {
    const targetRow = resultSection.find(
      ListItem({ className: including('list-item-'), h3Value: packageName }),
    );
    cy.do(targetRow.find(Button()).click());
  },

  getCustomPackageViaApi: () => {
    cy.okapiRequest({
      path: 'eholdings/packages',
      // count: 10, pageSize: 10 parameters were removed since empty list is returned with such values
      searchParams: { 'filter[custom]': true },
      isDefaultSearchParamsRequired: false,
    }).then(({ body }) => {
      const initialPackageNames = body.data
        .filter((specialPackage) => specialPackage?.attributes?.isCustom)
        .map((customePackage) => customePackage.attributes?.name)
        .filter((name) => name);
      cy.wrap([...new Set(initialPackageNames)][0]).as('customePackageName');
    });
    return cy.get('@customePackageName');
  },

  verifyContentType: (contentType) => {
    cy.expect(KeyValue('Content type').has({ value: contentType }));
  },

  verifyPackageHoldingStatus: (status) => {
    cy.get(selectedText).should('have.text', status);
  },

  getNotCustomSelectedPackageIdViaApi: () => {
    cy.okapiRequest({
      path: 'eholdings/packages',
      searchParams: { 'filter[selected]': true, count: 100, pageSize: 100 },
      isDefaultSearchParamsRequired: false,
    }).then(({ body }) => {
      const initialPackageIds = body.data
        .filter(
          (specialPackage) =>
            !specialPackage?.attributes?.isCustom &&
            specialPackage?.attributes?.name &&
            // TODO: can't see not complete package in response now
            // && specialPackage.attributes?.packageType !== 'Complete'
            // TODO: potencial issue with this package
            !['123Library eBooks', '19th Century Literature and Culture'].includes(
              specialPackage?.attributes?.name,
            ),
        )
        .map((customePackage) => ({ id: customePackage.id, name: customePackage.attributes.name }));
      cy.wrap([...new Set(initialPackageIds)][0]).as('packageId');
    });
    return cy.get('@packageId');
  },

  getNotSelectedPackageIdViaApi: () => {
    cy.okapiRequest({
      path: 'eholdings/packages',
      searchParams: { 'filter[selected]': false, count: 100, pageSize: 100 },
      isDefaultSearchParamsRequired: false,
    }).then(({ body }) => {
      const initialPackageIds = body.data
        .filter(
          (specialPackage) =>
            !specialPackage?.attributes?.isCustom &&
            specialPackage?.attributes?.name &&
            specialPackage.attributes?.packageType !== 'Complete' &&
            // TODO: potencial issue with this package
            !['123Library eBooks', '19th Century Literature and Culture'].includes(
              specialPackage?.attributes?.name,
            ),
        )
        .map((customePackage) => ({ id: customePackage.id, name: customePackage.attributes.name }));
      cy.wrap([...new Set(initialPackageIds)][0]).as('packageId');
    });
    return cy.get('@packageId');
  },

  verifyPackageInResults(packageName, rowNumber = 0) {
    cy.expect(
      resultSection
        .find(ListItem({ className: including('list-item-'), index: rowNumber }))
        .has({ h3Value: packageName }),
    );
  },

  verifyPackageExistsInResults(packageName) {
    cy.expect(
      resultSection
        .find(ListItem({ className: including('list-item-'), h3Value: packageName }))
        .exists(),
    );
  },

  verifyPackagesExistInResults(packageNames) {
    packageNames.forEach((packageName) => this.verifyPackageExistsInResults(packageName));
  },

  verifyPackageAbsentInResults(packageName) {
    cy.expect(
      resultSection
        .find(ListItem({ className: including('list-item-'), h3Value: packageName }))
        .absent(),
    );
  },

  verifyPackagesAbsentInResults(packageNames) {
    packageNames.forEach((packageName) => this.verifyPackageAbsentInResults(packageName));
  },

  verifyHiddenIndicatorShown(packageName, isShown = true) {
    const icon = resultSection
      .find(ListItem({ className: including('list-item-'), h3Value: packageName }))
      .find(hiddenIcon);
    if (isShown) cy.expect(icon.exists());
    else cy.expect(icon.absent());
  },

  getHiddenIndicatorTooltipText,

  verifyHiddenIndicatorTooltipInResultRow({
    packageName,
    pf = true,
    ftf = true,
    marc = true,
  } = {}) {
    const icon = resultSection
      .find(ListItem({ className: including('list-item-'), h3Value: packageName }))
      .find(hiddenIcon);

    verifyHiddenIndicatorTooltip(icon, { pf, ftf, marc });
  },

  // Title row in a package's titles list - same tooltip text as in package search results
  verifyHiddenIndicatorTooltipForTitle({ titleName, pf = true, ftf = true, marc = true } = {}) {
    const icon = MultiColumnListRow({
      innerText: including(`\n${titleName}\n`),
      isContainer: false,
    }).find(hiddenIcon);

    verifyHiddenIndicatorTooltip(icon, { pf, ftf, marc });
  },

  verifyHiddenIconForTitleShown(titleName, isShown = true) {
    const targetTitlRow = MultiColumnListRow({
      innerText: including(`\n${titleName}\n`),
      isContainer: false,
    });
    // The list shows only the icon: the "Hidden" text label was removed in UIEH-1592
    if (isShown) cy.expect(targetTitlRow.find(hiddenIcon).exists());
    else cy.expect(targetTitlRow.find(hiddenIcon).absent());
  },

  verifyPackageWithPackageDisplayNameExistsInResults(packageName, packageDisplayName) {
    cy.expect(
      resultSection
        .find(
          ListItem({
            className: including('list-item-'),
            h3Value: `${packageName} (${packageDisplayName})`,
          }),
        )
        .exists(),
    );
  },

  verifyCustomPackage(packageName, contentType = undefined, calloutMessage, alternateName) {
    cy.do(addNewPackageButton.click());
    eHoldingsNewCustomPackage.waitLoading();
    eHoldingsNewCustomPackage.fillInRequiredProperties(packageName);
    if (contentType !== undefined) eHoldingsNewCustomPackage.chooseContentType(contentType);
    if (alternateName !== undefined) eHoldingsNewCustomPackage.addAlternateName(alternateName);
    eHoldingsNewCustomPackage.saveAndClose();
    eHoldingsNewCustomPackage.checkPackageCreatedCallout(calloutMessage);
  },

  verifyPackageExistsViaAPI(packageName, isCustom = false, timeOutSeconds = 30) {
    return recurse(
      () => this.getPackageViaApi(packageName),
      (response) => response.body.data.length > 0,
      {
        validate: (response) => {
          cy.expect(response.body.data[0].attributes.isCustom).equals(isCustom);
        },
        timeout: timeOutSeconds * 1000,
        delay: 1000,
      },
    );
  },

  deletePackageViaAPI(packageName, throwOnFailure = false) {
    this.getPackageViaApi(packageName).then(({ body }) => {
      cy.okapiRequest({
        method: 'DELETE',
        path: `eholdings/packages/${body?.data[0]?.id}`,
        isDefaultSearchParamsRequired: false,
        failOnStatusCode: throwOnFailure,
      });
    });
  },

  deletePackageByIdViaAPI(packageId, { failOnStatusCode = false } = {}) {
    return cy.okapiRequest({
      method: 'DELETE',
      path: `eholdings/packages/${packageId}`,
      isDefaultSearchParamsRequired: false,
      failOnStatusCode,
    });
  },

  deleteAllPackagesByNameViaAPI(packageName) {
    this.getPackageViaApi(packageName).then(({ body }) => {
      const foundPackages = body?.data || [];
      foundPackages.forEach((foundPackage) => {
        cy.okapiRequest({
          method: 'DELETE',
          path: `eholdings/packages/${foundPackage.id}`,
          isDefaultSearchParamsRequired: false,
          failOnStatusCode: false,
        });
      });
    });
  },

  getPackageViaApi(packageName) {
    return cy.okapiRequest({
      method: 'GET',
      path: 'eholdings/packages',
      searchParams: { q: packageName, include: 'resources' },
      isDefaultSearchParamsRequired: false,
    });
  },

  getPackageByIdViaApi(packageId, { searchParams } = {}) {
    return cy.okapiRequest({
      method: 'GET',
      path: `eholdings/packages/${packageId}`,
      searchParams,
      isDefaultSearchParamsRequired: false,
    });
  },

  getPackagesViaApi(searchParams) {
    return cy
      .okapiRequest({
        method: 'GET',
        path: 'eholdings/packages',
        contentTypeHeader: 'application/vnd.api+json',
        searchParams,
        isDefaultSearchParamsRequired: false,
      })
      .then(({ body }) => body);
  },

  getPackageDataViaApi(packageId, { searchParams } = {}) {
    return cy.okapiRequest({
      method: 'GET',
      path: `eholdings/packages/${packageId}`,
      isDefaultSearchParamsRequired: false,
      searchParams,
    });
  },

  updatePackageViaApi(updatedPackageData) {
    const packageId = updatedPackageData.id;
    const packageBody = generatePackageBodyForUpdate(updatedPackageData);
    return cy.okapiRequest({
      method: 'PUT',
      path: `eholdings/packages/${packageId}`,
      contentTypeHeader: 'application/vnd.api+json',
      body: packageBody,
      isDefaultSearchParamsRequired: false,
    });
  },

  // Returns the package's previous "customAltNames" value, so a caller mutating a shared/live
  // (non-test-owned) package can restore it afterward instead of leaving the change in place
  setCustomAltNamesViaApi(packageId, customAltNames) {
    return this.getPackageDataViaApi(packageId).then(({ body: { data } }) => {
      const previousCustomAltNames = data.attributes.customAltNames;
      data.attributes.customAltNames = customAltNames;
      return this.updatePackageViaApi(data).then(() => previousCustomAltNames);
    });
  },

  unassignPackageViaAPI(packageName) {
    this.getPackageViaApi(packageName).then((searchResponse) => {
      const targetPackage = searchResponse.body.data.filter(
        (pkg) => pkg.attributes.name === packageName,
      )[0];
      this.setPackageSelectionViaApi(targetPackage.id, false);
    });
  },

  // Selects or deselects a package like the "Add to holdings" / "Remove from holdings" actions;
  // a package already in that state is not updated (HoldingsIQ rejects updates of an unselected package)
  setPackageSelectionViaApi(packageId, isSelected = true) {
    return this.getPackageDataViaApi(packageId).then(({ body: { data } }) => {
      if (data.attributes.isSelected === isSelected) return;
      data.attributes.isSelected = isSelected;
      if (isSelected) {
        // whole package, with the KB adding its new titles (selectPackage in ui-eholdings)
        data.attributes.selectedCount = data.attributes.titleCount;
        data.attributes.allowKbToAddTitles = true;
        data.attributes.customCoverage = {};
      }
      this.updatePackageViaApi(data);
    });
  },

  // Assigns an access status type to a package (null clears it); a package that already has
  // the requested value is not updated
  setPackageAccessStatusTypeViaApi(packageId, accessTypeId = null) {
    return this.getPackageDataViaApi(packageId).then(({ body: { data } }) => {
      if ((data.attributes.accessTypeId || null) === accessTypeId) return;
      data.attributes.accessTypeId = accessTypeId;
      this.updatePackageViaApi(data);
    });
  },

  // Returns the package (exact name match) from the search results
  getPackageByExactNameViaApi(packageName) {
    return this.getPackageViaApi(packageName).then(({ body }) => {
      return body.data.find((pkg) => pkg.attributes.name === packageName);
    });
  },

  // Updates a package the same way the UI does: merges "attributeOverrides" (real package record
  // attribute names/shapes, e.g. customDescription, accessTypeId, visibility, proxy) into the
  // current attributes of the package, formats them and sends only the editable attributes.
  updatePackageAttributesViaApi(packageId, attributeOverrides = {}) {
    return this.getPackageDataViaApi(packageId).then(({ body: { data } }) => {
      const attributes = serializePackageAttributes(
        populatePackageAttributes(data.attributes, attributeOverrides),
      );

      return cy.okapiRequest({
        method: 'PUT',
        path: `eholdings/packages/${packageId}`,
        contentTypeHeader: 'application/vnd.api+json',
        body: { data: { id: packageId, type: 'packages', attributes } },
        isDefaultSearchParamsRequired: false,
      });
    });
  },

  // Same as updatePackageAttributesViaApi, but for a custom package: besides the common custom fields
  // it can set "url" and "isFreeAccess" (Package access: true = Public, false = Controlled)
  updateCustomPackageAttributesViaApi(packageId, attributeOverrides = {}) {
    return this.getPackageDataViaApi(packageId).then(({ body: { data } }) => {
      const attributes = serializePackageAttributes(
        populatePackageAttributes(data.attributes, attributeOverrides),
        CUSTOM_PACKAGE_PUT_ATTRIBUTES,
      );

      return cy.okapiRequest({
        method: 'PUT',
        path: `eholdings/packages/${packageId}`,
        contentTypeHeader: 'application/vnd.api+json',
        body: { data: { id: packageId, type: 'packages', attributes } },
        isDefaultSearchParamsRequired: false,
      });
    });
  },

  // Selects a managed package and sets the given custom attributes (see updatePackageAttributesViaApi)
  setManagedPackageCustomFieldsViaApi(packageId, attributeOverrides = {}) {
    return this.updatePackageAttributesViaApi(packageId, {
      ...attributeOverrides,
      isSelected: true,
    });
  },

  // Removes a managed package from holdings, sending the same body as the UI does when deselecting.
  // The KB drops all custom fields of an unselected package, so no other attributes are sent.
  removeManagedPackageFromHoldingsViaApi(packageId) {
    return this.getPackageDataViaApi(packageId).then(({ body: { data } }) => {
      return cy.okapiRequest({
        method: 'PUT',
        path: `eholdings/packages/${packageId}`,
        contentTypeHeader: 'application/vnd.api+json',
        body: buildDeselectPackageBody(data),
        isDefaultSearchParamsRequired: false,
      });
    });
  },

  // Polls the package until the KB reports the given selection status
  waitForPackageSelectionViaApi(packageId, isSelected = true) {
    return recurse(
      () => this.getPackageDataViaApi(packageId),
      ({ body: { data } }) => data.attributes.isSelected === isSelected,
      {
        timeout: 3 * 60_000,
        delay: 5_000,
        log: true,
        error: `Package ${packageId} is not ${isSelected ? 'selected' : 'unselected'} in the KB after 3 minutes`,
      },
    );
  },

  // Set waitForSearchIndex to false where the KB indexes new custom packages too slowly to search them
  createPackageViaAPI(packageBody = defaultPackage, { waitForSearchIndex = true } = {}) {
    packageBody.data.type = 'packages';
    return cy
      .okapiRequest({
        method: 'POST',
        path: 'eholdings/packages',
        contentTypeHeader: 'application/vnd.api+json',
        body: packageBody,
        isDefaultSearchParamsRequired: false,
      })
      .then((response) => {
        if (!waitForSearchIndex) {
          return response.body;
        }

        return recurse(
          () => this.getPackageViaApi(packageBody.data.attributes.name),
          (getPackageResponse) => getPackageResponse.body.data.length > 0,
          {
            timeout: 60_000,
            delay: 1_000,
          },
        ).then(() => {
          return response.body;
        });
      });
  },

  updateProxy() {
    cy.get(selectedText)
      .invoke('text')
      .then((text) => {
        if (text === 'Selected') {
          eHoldingsPackage.editProxyActions();
          eHoldingsPackage.changeProxy();
          eHoldingsPackage.saveAndClose();
        } else {
          eHoldingsPackage.addToHoldings();
          eHoldingsPackage.editProxyActions();
          eHoldingsPackage.changeProxy();
          eHoldingsPackage.saveAndClose();
        }
      });
  },

  verifyOnlySelectedPackagesInResults() {
    cy.expect([
      resultSection.find(ListItem({ text: including(FILTER_STATUSES.SELECTED) })).exists(),
      resultSection.find(ListItem({ text: including(FILTER_STATUSES.NOT_SELECTED) })).absent(),
    ]);
  },

  // Every result row has the "Not selected" holding status (a row without it is a selected package)
  verifyOnlyNotSelectedPackagesInResults() {
    cy.expect([
      resultSection
        .find(
          ListItem({
            className: including('list-item-'),
            text: including(FILTER_STATUSES.NOT_SELECTED),
          }),
        )
        .exists(),
      resultSection
        .find(
          ListItem({
            className: including('list-item-'),
            text: matching(new RegExp(`^(?![\\s\\S]*${FILTER_STATUSES.NOT_SELECTED})`)),
          }),
        )
        .absent(),
    ]);
  },

  subjectsAssertion() {
    cy.expect(subjectKeyValue.exists());
  },

  changePackageRecordProxy: () => {
    return cy
      .then(() => proxySelect.checkedOptionText())
      .then((selectedProxy) => {
        cy.getEholdingsProxyNamesViaAPI().then((existingProxies) => {
          const notSelectedProxy = existingProxies.filter(
            (existingProxy) => existingProxy !== selectedProxy,
          )[0];
          cy.do(proxySelect.choose(notSelectedProxy));
          cy.expect(proxySelect.find(HTML(including(notSelectedProxy))).exists());
          return cy.wrap(notSelectedProxy);
        });
      });
  },

  verifyPackageRecordProxy: (proxyName) =>
    cy.expect(KeyValue('Proxy', { value: including(proxyName) }).exists()),

  verifyDetailsPaneAbsent: (packageName) => {
    cy.expect(Pane(including(packageName)).absent());
  },

  verifyPackageNotInSearchResults: (packageName) => {
    cy.expect(resultSection.find(Link({ text: including(packageName) })).absent());
  },

  verifyCustomCoverageDates(startDate, endDate) {
    cy.expect([
      customCoverageDate.has({ value: including(startDate) }),
      customCoverageDate.has({ value: including(endDate) }),
    ]);
  },

  fillDateCoverage(startDate, endDate) {
    cy.do([startDateInput.fillIn(startDate), endDateInput.fillIn(endDate)]);
  },

  setCustomCoverageForPackageViaAPI(packageName, beginDate, endDate) {
    this.getPackageViaApi(packageName).then((searchResponse) => {
      this.getPackageDataViaApi(searchResponse.body.data[0].id).then(({ body: { data } }) => {
        data.attributes.customCoverage = {
          beginCoverage: beginDate,
          endCoverage: endDate,
        };
        this.updatePackageViaApi(data);
      });
    });
  },

  setPackageCustomDisplayNameViaAPI(packageName, customDisplayName) {
    this.getPackageViaApi(packageName).then((searchResponse) => {
      const targetPackage = searchResponse.body.data.filter(
        (pkg) => pkg.attributes.name === packageName,
      )[0];
      this.getPackageDataViaApi(targetPackage.id).then(({ body: { data } }) => {
        // nothing to change (e.g. clearing the name of a package that has none, often unselected)
        if ((data.attributes.customDisplayName || '') === (customDisplayName || '')) return;
        data.attributes.customDisplayName = customDisplayName;
        this.updatePackageViaApi(data);
      });
    });
  },

  checkNoResultsFound(query) {
    cy.expect(
      HTML(
        including(`No packages found for "${query}". Please check your spelling and filters.`),
      ).exists(),
    );
  },
};
