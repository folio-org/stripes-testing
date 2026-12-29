/* eslint-disable no-dupe-keys */
import { including, matching } from '@interactors/html';
import {
  Accordion,
  AppIcon,
  Button,
  Link,
  MultiColumnList,
  MultiColumnListCell,
  MultiColumnListHeader,
  MultiColumnListRow,
  MultiSelect,
  MultiSelectMenu,
  MultiSelectOption,
  Pane,
  Section,
  Select,
  TextArea,
  TextInput,
  ValueChipRoot,
} from '../../../../../interactors';
import { escapeRegex } from '../../../utils/stringTools';
import InventorySearchAndFilter from '../inventorySearchAndFilter';

let clickedSubjectId = null;

const searchButton = Button('Search', { type: 'submit' });
const browseInventoryPane = Pane('Browse inventory');
const inventoryPane = Pane('Inventory');
const searchFilterPane = Pane('Search & filter');
const inventorySearchResultsPane = Section({ id: 'browse-inventory-results-pane' });
const nextButton = Button({ id: 'browse-results-list-browseSubjects-next-paging-button' });
const previousButton = Button({ id: 'browse-results-list-browseSubjects-prev-paging-button' });
const mclhSubjectTitle = MultiColumnListHeader({ id: 'list-column-subject' });
const mclhNumberOfTTitle = MultiColumnListHeader({ id: 'list-column-numberoftitles' });
const recordSearch = TextInput({ id: 'input-record-search' });
const browseOptionSelect = Select('Search field index');
const resultTable = MultiColumnList({ id: 'browse-results-list-browseSubjects' });

function getColumnsResults(columnName) {
  const cells = [];
  let index;

  switch (columnName) {
    case 'Subject source':
      index = 2;
      break;
    case 'Subject type':
      index = 3;
      break;
    default:
      index = 2;
      break;
  }

  return cy
    .get('#browse-results-list-browseSubjects')
    .find('[data-row-index]')
    .each(($row) => {
      cy.get(`[class*="mclCell-"]:nth-child(${index})`, { withinSubject: $row })
        // extract its text content
        .invoke('text')
        .then((cellValue) => {
          cells.push(cellValue);
        });
    })
    .then(() => cells);
}

function getRowIndexesBySubjectName(subject) {
  const rowIndexes = [];

  return cy
    .get('#browse-results-list-browseSubjects')
    .find('[data-row-index]')
    .each(($row) => {
      const trimmedText = $row.find('[class*="mclCell-"]:nth-child(1)').first().text().trim();

      if (trimmedText.includes(subject)) {
        const rowIndex = $row.attr('data-row-index');
        rowIndexes.push(rowIndex);
      }
    })
    .then(() => rowIndexes);
}

function getRowIndexesBySubjectAndSource(subject, subjectSource) {
  const rowIndexes = [];
  return cy
    .get('#browse-results-list-browseSubjects')
    .find('[data-row-index]')
    .each(($row) => {
      const subjectText = $row.find('[class*="mclCell-"]:nth-child(1)').first().text().trim();
      const sourceText = $row.find('[class*="mclCell-"]:nth-child(2)').first().text().trim();
      if (subjectText === subject && sourceText === subjectSource) {
        rowIndexes.push($row.attr('data-row-index'));
      }
    })
    .then(() => rowIndexes);
}

export default {
  getColumnsResults,
  getRowIndexesBySubjectAndSource,
  verifyNonExistentSearchResult(searchString) {
    cy.expect(
      MultiColumnListCell({
        content: including(searchString),
        content: including('would be here'),
      }).exists(),
    );
  },

  verifyBrowseInventoryPane() {
    cy.expect([browseInventoryPane.exists(), searchFilterPane.exists()]);
  },

  verifyInventoryPane() {
    cy.expect(inventoryPane.exists());
  },

  verifyClickTakesNowhere(text) {
    this.verifyBrowseInventoryPane();
    cy.do(
      MultiColumnListCell({
        content: including(text),
        content: including('would be here'),
      }).click(),
    );
    this.verifyBrowseInventoryPane();
  },

  verifyClickTakesToInventory(text) {
    this.verifyBrowseInventoryPane();
    cy.do(
      MultiColumnListCell({ content: including(text) })
        .find(Link())
        .click(),
    );
    InventorySearchAndFilter.waitLoading();
    InventorySearchAndFilter.verifySearchResult(text);
  },

  checkSearchResultsTable() {
    cy.expect([
      mclhSubjectTitle.has({ content: 'Subject' }),
      mclhNumberOfTTitle.has({ content: 'Number of titles' }),
    ]);
  },

  checkResultAndItsRow(rowIndex, value) {
    cy.expect(
      MultiColumnListRow({ indexRow: `row-${rowIndex}` }).has({ content: including(value) }),
    );
    cy.expect(
      MultiColumnListRow({ indexRow: `row-${rowIndex}` }).has({ content: including(value) }),
    );
  },

  checkAbsenceOfResultAndItsRow(rowIndex, value) {
    cy.expect(MultiColumnListRow({ indexRow: `row-${rowIndex}`, content: value }).absent());
  },

  checkPaginationButtons(
    state = {
      prev: { isVisible: true, isDisabled: false },
      next: { isVisible: true, isDisabled: false },
    },
  ) {
    cy.expect([
      previousButton.is({ visible: state.prev.isVisible, disabled: state.prev.isDisabled }),
      nextButton.is({ visible: state.next.isVisible, disabled: state.next.isDisabled }),
    ]);
  },

  clickNextPaginationButton() {
    cy.do(inventorySearchResultsPane.find(nextButton).click());
  },

  clickPreviousPaginationButton() {
    cy.do(inventorySearchResultsPane.find(previousButton).click());
  },

  navigateToFirstPage() {
    cy.wait(1000);
    cy.get('#browse-results-list-browseSubjects-prev-paging-button').then(($btn) => {
      if (!$btn.prop('disabled')) {
        cy.wrap($btn).click();
        this.navigateToFirstPage();
      }
    });
  },

  navigateToLastPage() {
    cy.wait(1000);
    cy.get('#browse-results-list-browseSubjects-next-paging-button').then(($btn) => {
      if (!$btn.prop('disabled')) {
        cy.wrap($btn).click();
        this.navigateToLastPage();
      }
    });
  },

  clearSearchTextfield() {
    cy.do(TextArea({ id: 'input-record-search' }).fillIn(''));
  },

  verifySearchTextFieldEmpty() {
    cy.get('#input-record-search').then((element) => {
      const searchText = element.attr('value');
      if (searchText) this.clearSearchTextfield();
    });
  },

  verifySearchValue(value) {
    cy.expect(recordSearch.has({ value }));
  },

  searchBrowseSubjects(searchString) {
    InventorySearchAndFilter.selectBrowseSubjects();
    this.verifySearchTextFieldEmpty();
    InventorySearchAndFilter.browseSearch(searchString);
    cy.wait(2000);
  },

  checkAuthorityIconAndValueDisplayedForRow(rowIndex, value) {
    cy.expect([
      MultiColumnListCell({ row: rowIndex, columnIndex: 0 }).has({ content: including(value) }),
      MultiColumnListCell({ row: rowIndex, columnIndex: 0 }).has({ innerHTML: including('<img') }),
      MultiColumnListCell({ row: rowIndex, columnIndex: 0 }).has({
        innerHTML: including('alt="MARC Authorities module">'),
      }),
    ]);
  },

  checkNoAuthorityIconDisplayedForRow(rowIndex, value) {
    cy.expect([
      MultiColumnListCell({ row: rowIndex, columnIndex: 0 }).has({ content: including(value) }),
      MultiColumnListCell({
        row: rowIndex,
        columnIndex: 0,
        innerHTML: including('alt="MARC Authorities module">'),
      }).absent(),
    ]);
  },

  checkRowValueIsBold(rowNumber, value) {
    cy.expect(
      MultiColumnListCell({ row: rowNumber, columnIndex: 0 }).has({
        innerHTML: including(`<strong>${value}</strong>`),
      }),
    );
  },

  checkValueIsBold(value) {
    cy.expect(MultiColumnListCell({ innerHTML: including(`<strong>${value}</strong>`) }).exists());
  },

  browse(subjectName) {
    cy.do(recordSearch.fillIn(subjectName));
    cy.expect([recordSearch.has({ value: subjectName }), searchButton.has({ disabled: false })]);
    cy.do(searchButton.click());
  },

  select() {
    // cypress can't draw selected option without wait
    cy.wait(1000);
    cy.do(browseOptionSelect.choose('Subjects'));
    cy.expect(browseOptionSelect.has({ value: 'browseSubjects' }));
  },

  checkValueAbsentInRow(rowIndex, value) {
    cy.expect(
      MultiColumnListCell({ row: rowIndex, columnIndex: 0, content: including(value) }).absent(),
    );
  },

  checkRowWithValueAndNoAuthorityIconExists(value) {
    cy.expect(MultiColumnListCell({ columnIndex: 0, content: value }).exists());
  },

  checkRowWithValueAndAuthorityIconExists(value) {
    cy.expect(
      MultiColumnListCell({
        columnIndex: 0,
        content: 'Linked to MARC authority' + value,
      }).exists(),
    );
  },

  selectInstanceWithAuthorityIcon(value) {
    cy.do(
      MultiColumnListCell({
        columnIndex: 0,
        content: 'Linked to MARC authority' + value,
      })
        .find(Button(value))
        .click(),
    );
  },

  verifyNumberOfTitlesForRowWithValueAndAuthorityIcon(value, itemCount) {
    cy.expect(
      MultiColumnListRow({
        isContainer: true,
        content: including(`Linked to MARC authority${value}`),
      })
        .find(MultiColumnListCell({ column: 'Number of titles', content: itemCount.toString() }))
        .exists(),
    );
  },

  verifyNumberOfTitlesForRowWithValueAndNoAuthorityIcon(value, itemCount) {
    cy.expect(
      MultiColumnListRow({
        isContainer: true,
        content: matching(new RegExp('^' + escapeRegex(value))),
      })
        .find(MultiColumnListCell({ column: 'Number of titles', content: itemCount.toString() }))
        .exists(),
    );
  },

  verifyNumberOfTitlesForRow(rowIndex, itemCount) {
    cy.expect(
      MultiColumnListCell({ row: rowIndex, columnIndex: 3 }).has({ content: itemCount.toString() }),
    );
  },

  verifyNoAccordionsOnPane() {
    cy.expect(Accordion().absent());
  },

  selectRecordByTitle(subjectValue) {
    cy.do(MultiColumnListCell(subjectValue).find(Link()).click());
  },

  checkSearchResultRecord(record) {
    cy.expect(
      MultiColumnListCell(record).has({ innerHTML: including(`<strong>${record}</strong>`) }),
    );
  },

  checkResultIsAbsent(subjectValue) {
    cy.expect(
      inventorySearchResultsPane.find(MultiColumnListRow({ content: subjectValue })).absent(),
    );
  },

  // quantity = number of separate browse entries sharing this exact value (e.g. same value
  // under different authority links). numberOfTitles = each matching entry's own totalRecords
  // (number of instances aggregated into that entry) - omit either to skip that condition
  // Redirect from browse to search uses the id of the clicked browse item
  // (query=(subjectId=="<id>")), which only the backend response knows.
  // Remembers the id of the browse item with exactly this value (and source/type, if given)
  // isLinked (true/false) selects among rows with the same value by the authority link
  // id of a settings record (subject source or type) by its name; the given id is returned
  // as is when no name is passed
  getSettingsRecordIdByName(path, collection, name, defaultId) {
    if (!name) return cy.wrap(defaultId, { log: false });

    return cy
      .okapiRequest({
        path,
        searchParams: { limit: 100, query: 'cql.allRecords=1' },
        isDefaultSearchParamsRequired: false,
      })
      .then(({ body }) => {
        const record = body[collection].find((item) => item.name === name);

        expect(Boolean(record), `${path} record "${name}"`).to.equal(true);
        return record.id;
      });
  },

  // sourceName/typeName (e.g. "Library of Congress Subject Headings", "Personal name") and
  // numberOfTitles additionally select among rows with the same value
  storeSubjectBrowseId(
    subjectValue,
    { sourceId, typeId, isLinked, sourceName, typeName, numberOfTitles } = {},
  ) {
    cy.then(() =>
      this.getSettingsRecordIdByName('subject-sources', 'subjectSources', sourceName, sourceId),
    )
      .then((resolvedSourceId) => {
        return this.getSettingsRecordIdByName(
          'subject-types',
          'subjectTypes',
          typeName,
          typeId,
        ).then((resolvedTypeId) => ({ resolvedSourceId, resolvedTypeId }));
      })
      .then(({ resolvedSourceId, resolvedTypeId }) => {
        cy.okapiRequest({
          path: 'browse/subjects/instances',
          // backslash is the CQL escape character - it must be doubled to search for a literal one
          searchParams: {
            query: `(value>="${subjectValue.replace(/\\/g, '\\\\').replace(/"/g, '""')}")`,
          },
          isDefaultSearchParamsRequired: false,
        }).then(({ body }) => {
          const match = body.items.find(
            (item) =>
              item.id &&
              item.value === subjectValue &&
              (!resolvedSourceId || item.sourceId === resolvedSourceId) &&
              (!resolvedTypeId || item.typeId === resolvedTypeId) &&
              (isLinked === undefined || Boolean(item.authorityId) === isLinked) &&
              (numberOfTitles === undefined || item.totalRecords === numberOfTitles),
          );

          expect(Boolean(match), `browse item with subject "${subjectValue}"`).to.equal(true);
          clickedSubjectId = match.id;
          cy.log(`Clicked subject id: ${clickedSubjectId}`);
        });
      });
  },

  // row = { isLinked, source, type, numberOfTitles } (as for getRowByValues)
  storeSubjectBrowseIdByRow(subjectValue, { isLinked, source, type, numberOfTitles } = {}) {
    this.storeSubjectBrowseId(subjectValue, {
      isLinked,
      sourceName: source,
      typeName: type,
      numberOfTitles,
    });
  },

  // Row of the browse result list found by its cells (not by its position): authority link,
  // source, type and number of titles. Columns: subject, source, type, number of titles
  getRowByValues(value, { isLinked = false, source = '', type = '', numberOfTitles } = {}) {
    const prefix = isLinked ? 'Linked to MARC authority' : '';
    const titles = numberOfTitles === undefined ? '\\d+' : numberOfTitles;

    return MultiColumnListRow({
      isContainer: true,
      content: matching(
        new RegExp(
          `^${prefix}${escapeRegex(value)}${escapeRegex(source)}${escapeRegex(type)}${titles}$`,
        ),
      ),
    });
  },

  // rows = array of { isLinked, source, type, numberOfTitles }; every one must be shown (bold)
  checkRowsExist(value, rows) {
    rows.forEach((row) => {
      cy.expect(
        this.getRowByValues(value, row)
          .find(MultiColumnListCell({ columnIndex: 0 }))
          .has({ innerHTML: including(`<strong>${value}</strong>`) }),
      );
    });
  },

  selectRecordByRowValues(value, row) {
    cy.do(
      this.getRowByValues(value, row)
        .find(row.isLinked ? Button(value) : Link())
        .click(),
    );
  },

  verifyRedirectQueryUsesClickedSubjectId(querySearchOption = 'Query search') {
    cy.then(() => {
      expect(clickedSubjectId, 'stored subject id').to.be.a('string');
      InventorySearchAndFilter.verifySearchOptionAndQuery(
        querySearchOption,
        `subjectId=="${clickedSubjectId}"`,
      );
    });
  },

  waitForSubjectToAppear(
    subjectName,
    isPresent = true,
    isLinked = false,
    { allUnlinked = false, allLinked = false, quantity = null, numberOfTitles = null } = {},
  ) {
    const hasLinkedItem = (items) => {
      return items.some((item) => {
        return item.authorityId && item.authorityId !== '';
      });
    };
    const hasNotLinkedItem = (items) => {
      return items.some((item) => {
        return !item.authorityId || item.authorityId === '';
      });
    };
    return cy.recurse(
      () => {
        return cy.okapiRequest({
          method: 'GET',
          path: 'browse/subjects/instances',
          searchParams: {
            query: `(value>="${subjectName.replace(/"/g, '""')}")`,
          },
          isDefaultSearchParamsRequired: false,
        });
      },
      (response) => {
        const foundSubjects = response.body.items.filter((item) => {
          return item.value === subjectName;
        });
        const numberOfTitlesCondition =
          numberOfTitles !== null
            ? foundSubjects.some((item) => item.totalRecords === numberOfTitles)
            : true;

        if (isPresent) {
          if (isLinked) {
            if (allLinked) {
              return (
                (quantity !== null
                  ? foundSubjects.length === quantity
                  : foundSubjects.length > 0) &&
                !hasNotLinkedItem(foundSubjects) &&
                hasLinkedItem(foundSubjects) &&
                numberOfTitlesCondition
              );
            }
            return (
              (quantity !== null ? foundSubjects.length === quantity : foundSubjects.length > 0) &&
              hasLinkedItem(foundSubjects) &&
              numberOfTitlesCondition
            );
          } else {
            if (allUnlinked) {
              return (
                (quantity !== null
                  ? foundSubjects.length === quantity
                  : foundSubjects.length > 0) &&
                hasNotLinkedItem(foundSubjects) &&
                !hasLinkedItem(foundSubjects) &&
                numberOfTitlesCondition
              );
            }
            return (
              (quantity !== null ? foundSubjects.length === quantity : foundSubjects.length > 0) &&
              hasNotLinkedItem(foundSubjects) &&
              numberOfTitlesCondition
            );
          }
        } else {
          return foundSubjects.length === 0;
        }
      },
      {
        limit: 20,
        delay: 5000,
        timeout: 120_000,
      },
    );
  },

  expandAccordion(accordionName) {
    cy.do(searchFilterPane.find(Accordion(accordionName)).clickHeader());
    cy.expect(searchFilterPane.find(Accordion(accordionName)).has({ open: true }));
  },

  selectSubjectSource(subjectSource) {
    cy.do(MultiSelect({ id: 'subjectSource-multiselect' }).fillIn(subjectSource));
    // need to wait until data will be loaded
    cy.wait(1000);
    cy.do(
      MultiSelectMenu()
        .find(MultiSelectOption(including(subjectSource)))
        .click(),
    );
    cy.wait(4000);
  },

  selectSubjectType(subjectType) {
    cy.do(MultiSelect({ id: 'subjectType-multiselect' }).fillIn(subjectType));
    // need to wait until data will be loaded
    cy.wait(1000);
    cy.do(
      MultiSelectMenu()
        .find(MultiSelectOption(including(subjectType)))
        .click(),
    );
    cy.wait(4000);
  },

  verifySubjectTypeSelected(subjectType) {
    cy.expect(
      MultiSelect({ id: 'subjectType-multiselect' }).find(ValueChipRoot(subjectType)).exists(),
    );
  },

  openInstance: (subject) => {
    getRowIndexesBySubjectName(subject.name).then((rowIndexes) => {
      cy.do(
        resultTable
          .find(MultiColumnListRow({ indexRow: rowIndexes[0] }))
          .find(MultiColumnListCell({ columnIndex: 0, content: subject.name }))
          .find(Link())
          .click(),
      );
    });
  },

  verifySearchResult: (cellContent, columnName) => {
    getColumnsResults(columnName).then((cells) => {
      cells.forEach((cell) => {
        if (cell !== 'No value set-') {
          if (Array.isArray(cellContent)) {
            cellContent.forEach((content) => {
              cy.expect(content).to.satisfy((cellValue) =>
                cellContent.some((val) => cellValue.includes(val)),
              );
            });
          } else {
            cy.expect(cell).to.include(cellContent);
          }
        }
      });
    });
  },

  verifyDuplicateSubjectsWithDifferentSources: (subject) => {
    cy.wait(2000);
    getRowIndexesBySubjectAndSource(subject.name, subject.source).then((rowIndexes) => {
      rowIndexes.forEach((index) => {
        cy.expect([
          resultTable
            .find(MultiColumnListRow({ indexRow: index }))
            .find(MultiColumnListCell({ columnIndex: 0, content: subject.name }))
            .exists(),
          resultTable
            .find(MultiColumnListRow({ indexRow: index }))
            .find(MultiColumnListCell({ columnIndex: 1, content: subject.source }))
            .exists(),
          resultTable
            .find(MultiColumnListRow({ indexRow: index }))
            .find(MultiColumnListCell({ columnIndex: 2, content: subject.type }))
            .exists(),
          resultTable
            .find(MultiColumnListRow({ indexRow: index }))
            .find(MultiColumnListCell({ columnIndex: 3, content: '1' }))
            .exists(),
        ]);
      });
    });
  },

  verifyAccordionStatusByName(accordionName, status = true) {
    cy.expect(searchFilterPane.find(Accordion(accordionName)).has({ open: status }));
  },

  verifySubjectTypeDropdownOptions(types) {
    const targetMultiselect = MultiSelect({ id: 'subjectType-multiselect' });
    cy.expect(searchFilterPane.find(targetMultiselect).exists());
    cy.do(targetMultiselect.open());
    cy.expect(MultiSelectMenu().exists());
    cy.wait(1500);
    types.forEach((option) => {
      cy.expect(targetMultiselect.find(MultiSelectOption(including(option))).exists());
    });
  },

  verifySubjectSourceDropdownOptions(sources) {
    const targetMultiselect = MultiSelect({ id: 'subjectSource-multiselect' });
    cy.expect(searchFilterPane.find(targetMultiselect).exists());
    cy.do(targetMultiselect.open());
    cy.expect(MultiSelectMenu().exists());
    cy.wait(2000);
    sources.forEach((option) => {
      cy.expect(targetMultiselect.find(MultiSelectOption(including(option))).exists());
    });
  },

  clickOnAuthorityIcon(value) {
    cy.window().then((win) => {
      cy.stub(win, 'open').as('windowOpen');
    });
    cy.do(
      MultiColumnListCell({ content: `Linked to MARC authority${value}` })
        .find(AppIcon({ dataLink: 'authority-app' }))
        .click(),
    );
    cy.get('@windowOpen')
      .should('have.been.called')
      .then((stub) => {
        const openedUrl = stub.args[0][0];
        expect(openedUrl).to.include('/marc-authorities/authorities/');
        cy.visit(openedUrl);
        cy.url().should('include', '/marc-authorities/authorities');
      });
  },

  verifyRowShownAsSelected(subjectValue) {
    cy.expect(
      MultiColumnListRow({
        content: including(subjectValue),
        selected: true,
      }).exists(),
    );
  },

  checkResultsWithSameSubject(
    subjectValue,
    expectedCount,
    {
      isHighlighted,
      subjectSourceValues = [],
      subjectTypeValues = [],
      numberOfTitlesValues = [],
    } = {},
  ) {
    cy.wait(1500);
    cy.do(
      resultTable.perform((el) => {
        const rows = [...el.querySelectorAll('[data-row-inner]')];
        const matchingRows = rows.filter((row) => {
          const cells = row.querySelectorAll('[class*="mclCell"]');
          return cells[0]?.textContent.replace('Linked to MARC authority', '') === subjectValue;
        });
        expect(matchingRows.length).to.equal(expectedCount);

        const actualSourceValues = [];
        const actualTypeValues = [];
        const actualTitleCounts = [];

        matchingRows.forEach((row) => {
          if (isHighlighted) {
            const strong = row.querySelector('strong');
            expect(strong === null).to.equal(false);
            expect(strong.textContent).to.equal(subjectValue);
          }
          const cells = row.querySelectorAll('[class*="mclCell"]');
          actualSourceValues.push(cells[1]?.textContent);
          actualTypeValues.push(cells[2]?.textContent);
          actualTitleCounts.push(cells[3]?.textContent);
        });

        if (subjectSourceValues.length) {
          expect(actualSourceValues.sort()).to.deep.equal([...subjectSourceValues].sort());
        }
        if (subjectTypeValues.length) {
          expect(actualTypeValues.sort()).to.deep.equal([...subjectTypeValues].sort());
        }
        if (numberOfTitlesValues.length) {
          expect(actualTitleCounts.sort()).to.deep.equal(
            [...numberOfTitlesValues].map(String).sort(),
          );
        }
      }),
    );
  },
};
