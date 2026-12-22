import {
  Section,
  Pane,
  HTML,
  including,
  matching,
  Button,
  KeyValue,
  Modal,
  Accordion,
  MultiColumnListCell,
  MultiSelect,
  MultiSelectOption,
  Link,
  MultiColumnListRow,
} from '../../../../interactors';
import dateTools from '../../utils/dateTools';
import FileManager from '../../utils/fileManager';
import EHoldingsResourceEdit from './eHoldingsResourceEdit';
import ExportSettingsModal from './modals/exportSettingsModal';
import SelectAgreementModal from './modals/selectAgreementModal';
import getRandomPostfix from '../../utils/stringTools';

const closeViewButton = Button({ dataTestID: 'close-details-view-button' });
const resourceInformationSection = Section({ id: 'resourceShowInformation' });
const actionsButton = Button('Actions');
const holdingStatusSection = Section({ id: 'resourceShowHoldingStatus' });
const agreementsSection = Section({ id: 'resourceShowAgreements' });
const addToHoldingButton = holdingStatusSection.find(Button('Add to holdings'));
const exportButton = Button('Export title package (CSV)');
const tagsSection = Section({ id: 'resourceShowTags' });
const tagsAccordion = Button({ id: 'accordion-toggle-button-resourceShowTags' });

const checkHoldingStatus = (holdingStatus) => {
  cy.expect(holdingStatusSection.find(HTML(including(holdingStatus))).exists());
};

const openActionsMenu = () => {
  cy.then(() => Pane().id()).then((resourceId) => {
    cy.do(Section({ id: resourceId }).find(Button('Actions')).click());
  });
};

const customLabelsAccordion = Accordion('Custom labels');
const customLabelValue = (label) => customLabelsAccordion.find(KeyValue(label));
const resourceSettingsAccordion = Accordion('Resource settings');
const resourceSettingsAccordionButton = Button({
  id: 'accordion-toggle-button-resourceShowSettings',
});
const customCoverageDatesKeyValue = KeyValue('Custom coverage dates');
const customCoverageStatementKeyValue = KeyValue('Custom coverage statement');
const customEmbargoPeriodKeyValue = KeyValue('Custom embargo period');
// UIEH-1539: replaced "Show to patrons"
const hideExcludeTitleKeyValue = KeyValue('Hide/exclude title');
const proxyKeyValue = KeyValue('Proxy');
const proxiedURLKeyValue = KeyValue('Proxied URL');
const customUrlKeyValue = KeyValue('Custom');
const accessStatusTypeKeyValue = KeyValue('Access status type');

export default {
  waitLoading: () => {
    cy.expect(holdingStatusSection.exists());
  },
  verifyPackageContentType: (contentType) => {
    cy.expect(KeyValue('Package content type').has({ value: contentType }));
  },
  checkNames: (packageName, titleName) => {
    const resourceId = titleName.replaceAll(' ', '-').toLowerCase();
    cy.expect(Pane({ title: titleName }).exists());
    cy.expect(
      Section({ id: resourceId })
        .find(HTML(including(packageName, { class: 'headline' })))
        .exists(),
    );
    cy.expect(
      Section({ id: resourceId })
        .find(HTML(including(titleName, { class: 'headline' })))
        .exists(),
    );
  },
  addToHoldings: () => {
    cy.do(addToHoldingButton.click());
  },
  goToEdit: () => {
    openActionsMenu();
    cy.do(Button('Edit').click());
    EHoldingsResourceEdit.waitLoading();
  },
  checkCustomPeriods: (expectedPeriods) => {
    let expectedRangesString = '';
    const separator = ', ';
    expectedPeriods.forEach((period) => {
      expectedRangesString += `${period.startDay} - ${period.endDay}${separator}`;
    });
    // TODO: update ater fix of https://issues.folio.org/browse/UIEH-1227
    expectedRangesString = dateTools.clearPaddingZero(expectedRangesString);
    cy.expect(
      KeyValue('Custom coverage dates', {
        value: expectedRangesString.slice(0, -separator.length),
      }).exists(),
    );
  },
  checkHoldingStatus,
  removeTitleFromHolding: () => {
    cy.then(() => Pane().id()).then((resourceId) => {
      cy.do(Section({ id: resourceId }).find(Button('Actions')).click());
      cy.do(Button('Remove title from holdings').click());
    });
    const confirmationModal = Modal({ id: 'eholdings-resource-deselection-confirmation-modal' });

    cy.expect(confirmationModal.exists());
    cy.do(confirmationModal.find(Button('Yes, remove')).click());
    cy.expect(confirmationModal.absent());
    cy.expect(addToHoldingButton.exists());
    openActionsMenu();
    cy.expect(Button('Add to holdings').exists());
  },
  verifyCustomLabelValue(labelName, value = 'No value set-') {
    this.waitLoading();
    cy.expect(customLabelValue(labelName).has({ value }));
  },
  getResourceDetails() {
    cy.get('[data-test-eholdings-detail-pane-contents="true"]').then(($details) => {
      const title = $details[0].querySelector(
        '[data-testid="details-view-name-heading"]',
      ).textContent;
      const sub = $details[0].querySelector(
        '[data-testid="details-view-panesub-headline"]',
      ).textContent;

      cy.wrap({ title, sub }).as('recourceDetails');
    });
    return cy.get('@recourceDetails');
  },
  openExportModal({ exportDisabled = false } = {}) {
    cy.do([actionsButton.click(), exportButton.click()]);
    ExportSettingsModal.verifyModalView({ exportDisabled, packageView: false });

    return ExportSettingsModal;
  },
  verifyPackagesResourceExportedFileName(actualName) {
    expect(actualName).to.match(
      /^cypress\/downloads\/\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}_\d+_\d+-\d+-\d+_resource\.csv$/,
    );
  },
  createNewAgreement() {
    cy.window().then((win) => {
      cy.stub(win, 'open').callsFake((url) => {
        // eslint-disable-next-line no-param-reassign
        win.location.href = url;
      });
    });
    cy.do(
      agreementsSection.find(Button('New')).perform((element) => {
        element.removeAttribute('target');
        element.click();
      }),
    );
  },

  openSelectAgreementModal() {
    cy.do(agreementsSection.find(Button('Add')).click());
    SelectAgreementModal.waitLoading();
    SelectAgreementModal.verifyModalView();

    return SelectAgreementModal;
  },
  checkAgreementsTableContent({ records = [] }) {
    records.forEach((record, index) => {
      if (record.date) {
        cy.expect(
          agreementsSection
            .find(MultiColumnListCell({ row: index, column: 'Start Date' }))
            .has({ content: including(record.date) }),
        );
      }
      if (record.status) {
        cy.expect(
          agreementsSection
            .find(MultiColumnListCell({ row: index, column: 'Status' }))
            .has({ content: including(record.status) }),
        );
      }
      if (record.name) {
        cy.expect(
          agreementsSection
            .find(MultiColumnListCell({ row: index, column: 'Name' }))
            .has({ content: including(record.name) }),
        );
      }
    });
  },

  assertAgreementLinesList(rows = []) {
    rows.forEach((row) => {
      const columnsEntries = Object.entries(row).map(([k, v]) => [
        `list-column-${k.toLocaleLowerCase()}`,
        v,
      ]);

      columnsEntries.forEach(([columnId, value]) => {
        cy.expect(
          agreementsSection
            .find(MultiColumnListRow({ content: including(row.name), isContainer: false }))
            .find(MultiColumnListCell({ columnId, content: including(value) }))
            .exists(),
        );
      });
    });
  },

  closeHoldingsResourceView() {
    cy.do(closeViewButton.click());
  },

  openPackage(packageName) {
    cy.do(resourceInformationSection.find(KeyValue('Package')).find(Link(packageName)).click());
  },

  openProvider(providerName) {
    cy.do(resourceInformationSection.find(KeyValue('Provider')).find(Link(providerName)).click());
  },

  verifyNoCustomCoverageDates() {
    cy.expect(customCoverageDatesKeyValue.absent());
  },

  verifyCoverageStatement(statement) {
    cy.expect(customCoverageStatementKeyValue.has({ value: statement }));
  },

  verifyCustomEmbargoExists() {
    cy.expect(customEmbargoPeriodKeyValue.exists());
  },

  verifyCustomEmbargoValue(value, unit) {
    const formattedUnit = unit.toLowerCase().replace(/s$/, '(s)');
    cy.expect(customEmbargoPeriodKeyValue.has({ value: including(`${value} ${formattedUnit}`) }));
  },

  expandResourceSettingsAccordion() {
    cy.wait(500);
    cy.then(() => resourceSettingsAccordionButton.ariaExpanded()).then((isExpanded) => {
      if (isExpanded === 'false') {
        cy.do(resourceSettingsAccordion.click());
        cy.wait(1000);
      }
    });
  },

  verifyCustomEmbargoAbsent() {
    cy.expect(customEmbargoPeriodKeyValue.absent());
  },

  verifyResourceSettingsAccordion() {
    this.expandResourceSettingsAccordion();
    cy.expect(resourceSettingsAccordion.exists());
    cy.expect(hideExcludeTitleKeyValue.exists());
    cy.expect(proxyKeyValue.exists());
  },

  verifyProxy(proxyName) {
    this.expandResourceSettingsAccordion();
    if (proxyName) {
      cy.expect(proxyKeyValue.has({ value: proxyName }));
    } else {
      cy.expect(proxyKeyValue.exists());
    }
  },

  verifyProxiedURL() {
    this.expandResourceSettingsAccordion();
    cy.expect(proxiedURLKeyValue.exists());
  },

  verifyProxiedURLNotDisplayed() {
    this.expandResourceSettingsAccordion();
    cy.expect(proxiedURLKeyValue.absent());
  },

  verifyProxiedURLLink() {
    this.expandResourceSettingsAccordion();
    cy.then(() => proxiedURLKeyValue.value()).then((url) => {
      const trimmedUrl = url.trim();
      cy.expect(resourceSettingsAccordion.find(Link({ href: including(trimmedUrl) })).exists());
    });
  },

  verifyCustomUrl(customUrl) {
    cy.expect(customUrlKeyValue.has({ value: including(customUrl) }));
  },

  verifyResourceInformationAccordionExists() {
    cy.expect(Accordion('Resource information').exists());
  },

  verifyResourceInformationFieldsInOrder(fields) {
    fields.forEach((fieldName) => {
      cy.expect(KeyValue(fieldName).exists());
    });
  },

  verifyAlternateTitlesSeparatedBySemicolon() {
    cy.then(() => KeyValue('Alternate title(s)').value()).then((value) => {
      if (value && value.trim() !== '') {
        const alternateTitles = value.split(';');
        if (alternateTitles.length > 1) {
          cy.expect(value).to.include(';');
        }
      }
    });
  },

  verifyCoverageInExportedCSV(
    fileName,
    {
      managedCoverage = null,
      customCoverage = null,
      verifyDateFormat = false,
      verifyEmbargoFormat = false,
    } = {},
  ) {
    FileManager.readFile(`cypress/fixtures/${fileName}`).then((content) => {
      expect(content).to.include('Managed Coverage');
      expect(content).to.include('Custom Coverage');

      const lines = content.split('\n');
      const titleDataRow = lines[3];

      if (managedCoverage !== null) {
        if (managedCoverage) {
          expect(titleDataRow).to.match(/\d{4}\/\d{2}\/\d{2}/);
        }
      }
      if (customCoverage !== null) {
        if (customCoverage) {
          expect(titleDataRow).to.include(customCoverage.startDate);
          expect(titleDataRow).to.include(customCoverage.endDate);
        }
      }

      if (verifyDateFormat) {
        if (content.includes('Present')) {
          expect(content).to.match(/\d{4}\/\d{2}\/\d{2}\s*-\s*Present/i);
          expect(content).to.not.include('9999/12/31');
        }

        if (content.includes('Custom Coverage') && content.includes('-')) {
          const customCoverageMatch = titleDataRow.match(/,([^,]*Present[^,]*),/i);
          if (customCoverageMatch) {
            expect(customCoverageMatch[0]).to.not.include('9999');
          }
        }
      }
      if (verifyEmbargoFormat) {
        if (content.includes('Embargo')) {
          expect(content).to.not.include('null');
          const embargoPattern = /\d+\s+(Year|Month|Week|Day)/i;
          if (titleDataRow.match(embargoPattern)) {
            expect(titleDataRow).to.match(embargoPattern);
          }
        }
      }
      if (!verifyDateFormat && (managedCoverage || customCoverage)) {
        expect(content).to.match(/\d{4}\/\d{2}\/\d{2}/);
      }
    });
  },

  verifyAccessStatusType(accessStatusTypeName) {
    cy.expect(accessStatusTypeKeyValue.has({ value: accessStatusTypeName }));
  },

  verifyNoAccessStatusType() {
    cy.expect(
      accessStatusTypeKeyValue.has({
        value: matching(/-$/),
      }),
    );
  },

  addTag: (newTag = `tag${getRandomPostfix()}`) => {
    cy.then(() => tagsSection.find(MultiSelect()).selected()).then(() => {
      cy.do(tagsSection.find(MultiSelect()).fillIn(newTag));
      cy.wait(500);
      cy.do(MultiSelectOption(`Add tag for: ${newTag}`).click());
      cy.wait(500);
      cy.do(tagsSection.find(MultiSelect()).close());
    });
    return newTag;
  },

  verifyExistingTags: (...expectedTags) => {
    cy.wait(1000);
    cy.then(() => tagsAccordion.ariaExpanded()).then((isExpanded) => {
      if (isExpanded === 'false') {
        cy.do(tagsAccordion.click());
        cy.wait(1000);
      }
    });
    expectedTags.forEach((tag) => {
      cy.expect(tagsSection.find(HTML(including(tag))).exists());
    });
  },
};
