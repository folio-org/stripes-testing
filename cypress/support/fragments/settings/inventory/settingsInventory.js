import { Pane, NavListItem, PaneHeader } from '../../../../../interactors';
import FastAddNewRecord from '../../inventory/fastAddNewRecord';

const inventoryPane = Pane('Inventory');

export const INVENTORY_SETTINGS_TABS = {
  FAST_ADD: 'Fast add',
  MATERIAL_TYPES: 'Material types',
  TARGET_PROFILES: 'Z39.50 target profiles',
  URL_RELATIONSHIP: 'URL relationship',
  INSTANCE_STATUS_TYPE: 'Instance status types',
  LOAN_TYPES: 'Loan types',
  STATISTICAL_CODES: 'Statistical codes',
  STATISTICAL_CODE_TYPES: 'Statistical code types',
  DISPLAY_SETTINGS: 'Display settings',
  HRID_HANDLING: 'HRID handling',
  SUBJECT_SOURCES: 'Subject sources',
  SUBJECT_TYPES: 'Subject types',
  FORMATS: 'Formats',
  RESOURCE_TYPES: 'Resource types',
  INSTANCE_STATUS_TYPES: 'Instance status types',
  CONTRIBUTOR_TYPES: 'Contributor types',
  HOLDINGS_TYPES: 'Holdings types',
  HOLDINGS_NOTE_TYPES: 'Holdings note types',
  ALTERNATIVE_TITLE_TYPES: 'Alternative title types',
  CUSTOM_LINKS: 'Custom links',
  RESOURCE_IDENTIFIER_TYPES: 'Resource identifier types',
  ITEM_NOTE_TYPES: 'Item note types',
  CALL_NUMBER_TYPES: 'Call number types',
  CLASSIFICATION_IDENTIFIER_TYPES: 'Classification identifier types',
  INSTANCE_NOTE_TYPES: 'Instance note types',
  MODES_OF_ISSUANCE: 'Modes of issuance',
  NATURE_OF_CONTENT: 'Nature of content',
};

export default {
  waitLoading() {
    cy.expect(inventoryPane.exists());
  },

  selectSettingsTab(settingsTab) {
    cy.do(NavListItem(settingsTab).click());

    switch (settingsTab) {
      case INVENTORY_SETTINGS_TABS.FAST_ADD:
        return FastAddNewRecord;
      default:
        return this;
    }
  },
  goToSettingsInventory() {
    cy.do(NavListItem('Inventory').click());
    cy.expect(inventoryPane.exists());
  },

  goToSettingsInventoryNoInteractors() {
    cy.xpath("//a[contains(@href, '/settings/inventory')]").click();
    cy.xpath("//div[@id='paneHeaderapp-settings-nav-pane']").should('be.visible');
  },

  selectz3950ProfilesNoInteractors() {
    cy.xpath("//a[contains(@href, '/settings/inventory/targetProfiles')]").click();
  },

  validateSettingsTab({ name, isPresent }) {
    cy.expect(inventoryPane.exists());
    if (isPresent) {
      cy.expect(inventoryPane.find(NavListItem(name)).exists());
    } else {
      cy.expect(inventoryPane.find(NavListItem(name)).absent());
    }
  },

  verifyGroupOptions(groupName, options) {
    cy.get('[data-test-nav-list-section]')
      .filter((_, section) => {
        const header = section.querySelector('[data-test-nav-list-section-header]');
        return header?.textContent.trim() === groupName;
      })
      .should('have.length', 1)
      .find('[data-test-nav-list-item]')
      .should(($items) => {
        expect([...$items].map((item) => item.textContent.trim())).to.have.members(options);
      });
  },

  // the tab is placed directly below the upper tab in the Inventory settings navigation
  verifyTabIsBelowTab(tabName, upperTabName) {
    cy.get('[data-test-nav-list-item]').should(($items) => {
      const tabNames = [...$items].map((item) => item.textContent.trim());
      expect(tabNames).to.include(upperTabName);
      expect(tabNames.indexOf(tabName)).to.eq(tabNames.indexOf(upperTabName) + 1);
    });
  },

  checkInventoryNavPaneFocused() {
    cy.expect(
      inventoryPane
        .find(PaneHeader({ id: 'paneHeaderapp-settings-nav-pane' }))
        .has({ focused: true }),
    );
  },
};
