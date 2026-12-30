import { AUTHORITY_LISTS_COLUMNS } from '../../../../support/constants';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import QueryModal, {
  MARC_POSITION_RANGE_OPERATORS,
  QUERY_OPERATIONS,
} from '../../../../support/fragments/bulk-edit/query-modal';
import { Lists } from '../../../../support/fragments/lists/lists';
import MarcAuthorityPositionRecords, {
  AUTHORITY_008_RANGE_RECORDS,
  MARC_AUTHORITY_FIELD_OPTION,
} from '../../../../support/fragments/lists/marc-authority-position-records';
import MarcAuthorities from '../../../../support/fragments/marcAuthority/marcAuthorities';
import TopMenu from '../../../../support/fragments/topMenu';
import Users from '../../../../support/fragments/users/users';
import FileManager from '../../../../support/utils/fileManager';
import getRandomPostfix from '../../../../support/utils/stringTools';

const testCaseId = 'C1599862';
const listName = `AT_${testCaseId}_List_${getRandomPostfix()}`;
const prefix = MarcAuthorityPositionRecords.getPrefix(testCaseId);
const headings = MarcAuthorityPositionRecords.getHeadings(AUTHORITY_008_RANGE_RECORDS, prefix);
const headingColumn = AUTHORITY_LISTS_COLUMNS.AUTHORITY_HEADING;
// Narrows the results to the records of this run, the condition is kept as the second row
const headingCondition = `authority.heading contains ${prefix}`;
// A blank is written as '#' in the values, the UI takes and shows a backslash instead
const withBlanks = (value) => value.replace(/#/g, '\\');
const label = (position) => String(position).padStart(2, '0');
const rangeLabel = ([start, end]) => `${label(start)}-${label(end)}`;
const column = (range) => `MARC 008/${rangeLabel(range)}`;

// 008 of the records, positions are counted from 00. B3 has 30 characters only
const field008ByRecord = {
  B1: '240115n|#aznnnaabn##########|a#aaa######',
  B2: '240131n|#aznnnaabn##########|a#aaa######',
  B3: '240115n|#aznnnaabn##########|a',
  B4: '251101n|#bzannbban##########|a#abb######',
  B5: '240115n|#aabaaab|n##u#######|a#aac#u####',
  B6: '240115n|#aznnnaabnuuuuuuuuuu|a#aaa######',
};
// Value of the record in the range, a range which is not completely inside the 008 has no value
const valueAt = (key, [start, end]) => {
  const field = field008ByRecord[key];

  return field.length > end ? withBlanks(field.slice(start, end + 1)) : '';
};
// Result table rows of the given records: the heading followed by the values of the given ranges
const rowsOf = (keys, ...ranges) => {
  return Object.fromEntries(
    keys.map((key) => [headings[key], ranges.map((range) => valueAt(key, range))]),
  );
};
const allKeys = Object.keys(field008ByRecord);

const lengthHint = (range, width) => {
  return `Positions ${rangeLabel(range)} need ${width} characters (use \\ for each blank position)`;
};
const patternHint = (range, width) => {
  return `Positions ${rangeLabel(range)} hold ${width} characters (use \\ for each blank position)`;
};

// Row 1 and the rows 3-8 of step 4, each queried with "equals"
const dateEntered = { range: [0, 5], value: '240115' };
const rowsToAdd = [
  { range: [9, 11], value: 'AZN' },
  { range: [14, 16], value: 'aab' },
  { range: [18, 27], value: withBlanks('##########') },
  { range: [28, 37], value: withBlanks('|a#aaa####') },
  { range: [34, 37], value: withBlanks('####') },
  { range: [0, 39], value: withBlanks('240115N|#AZNNNAABN##########|A#AAA######') },
];
const firstAddedRow = 2;
const widthOf = ([start, end]) => end - start + 1;
const conditionOf = ({ range, value }, operator = '==') => {
  return `(${column(range)} ${operator} ${value})`;
};

const capabSetsToAssign = [
  CapabilitySets.moduleListsManage,
  CapabilitySets.uiMarcAuthoritiesAuthorityRecordView,
  CapabilitySets.uiQuickMarcQuickMarcAuthoritiesEditorManage,
];

let user;
let authorityIds;
// The range of the first row, kept to change the boxes in an order where the end is never lower than the start
let currentRange;

// Changes the range of the first row, the box which has to move away from the other one is changed first
const setRange = ([start, end]) => {
  if (start > currentRange[1]) {
    QueryModal.fillInMarcPositionEnd(label(end));
    QueryModal.fillInMarcPositionStart(label(start));
  } else {
    QueryModal.fillInMarcPositionStart(label(start));
    QueryModal.fillInMarcPositionEnd(label(end));
  }
  currentRange = [start, end];
};

describe('Lists', () => {
  describe('Query Builder', () => {
    describe('Authority', () => {
      before('Create test data', () => {
        cy.getAdminToken();
        MarcAuthorities.deleteMarcAuthorityByTitleViaAPI(`AT_${testCaseId}`);
        MarcAuthorityPositionRecords.importViaApi(AUTHORITY_008_RANGE_RECORDS, prefix).then(
          (ids) => {
            authorityIds = ids;
          },
        );

        cy.createTempUser([]).then((userProperties) => {
          user = userProperties;
          cy.assignCapabilitiesToExistingUser(user.userId, [], capabSetsToAssign);

          cy.login(user.username, user.password, {
            path: TopMenu.listsPath,
            waiter: Lists.waitLoading,
          });
        });
      });

      after('Delete test data', () => {
        cy.getAdminToken();
        Lists.deleteListByNameViaApi(listName, true);
        MarcAuthorityPositionRecords.deleteViaApi(authorityIds);
        Users.deleteViaApi(user.userId);
        FileManager.deleteFileFromDownloadsByMask(`*${listName}*`);
      });

      it(
        'C1599862 User can query MARC authority records by a range of positions of control field 008 (athena)',
        { tags: ['criticalPath', 'athena', 'C1599862'] },
        () => {
          // Step 1: Open the new list form and the query builder
          Lists.openNewListPane();
          Lists.setName(listName);
          Lists.selectRecordType(Lists.recordTypes.authority);
          Lists.buildQuery();
          QueryModal.verify();

          // Step 2: Select "MARC Authority — MARC" and enter 008 in "Tag"
          QueryModal.selectField(MARC_AUTHORITY_FIELD_OPTION);
          QueryModal.fillInMarcTag('008');
          QueryModal.verifyMarcTagValue('008');
          QueryModal.verifyMarcPositionFields();
          QueryModal.verifyMarcIndicatorsAndSubfieldAbsent();

          // Step 3: Enter 00 in "Start position" and 05 in "End position"
          QueryModal.fillInMarcPositionStart('00');
          QueryModal.fillInMarcPositionEnd('05');
          currentRange = dateEntered.range;
          QueryModal.verifyMarcPositionFields({ start: '00', end: '05' });
          QueryModal.verifyOperatorsList(MARC_POSITION_RANGE_OPERATORS);

          // Step 4: Search by "equals" in six ranges at once, with the heading row as the second one
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield(dateEntered.value);
          MarcAuthorityPositionRecords.addHeadingFilterRow(prefix);
          rowsToAdd.forEach(({ range, value }, index) => {
            const row = firstAddedRow + index;

            QueryModal.addNewRow(row - 1);
            QueryModal.selectField(MARC_AUTHORITY_FIELD_OPTION, row);
            QueryModal.fillInMarcTag('008', row);
            QueryModal.fillInMarcPositionStart(label(range[0]), row);
            QueryModal.fillInMarcPositionEnd(label(range[1]), row);
            QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL, row);
            QueryModal.fillInMarcValueTextfield(value, row);
          });
          QueryModal.verifyMarcPositionFieldsWithoutError();
          QueryModal.verifyMarcValueWithoutError();
          QueryModal.verifyMarcValueHint(lengthHint(dateEntered.range, 6));
          rowsToAdd.forEach(({ range }, index) => {
            QueryModal.verifyMarcValueHint(
              lengthHint(range, widthOf(range)),
              firstAddedRow + index,
            );
          });
          QueryModal.verifyQueryAreaContent(
            [
              conditionOf(dateEntered),
              `(${headingCondition})`,
              ...rowsToAdd.map((item) => conditionOf(item)),
            ].join(' AND '),
          );
          QueryModal.testQueryAndWaitForResults();
          // Every other record is left out by one of the ranges, the cells show the range only
          const rangesOfRows = [dateEntered.range, ...rowsToAdd.map(({ range }) => range)];
          QueryModal.verifyResultTableRows(
            headingColumn,
            rangesOfRows.map(column),
            rowsOf(['B1'], ...rangesOfRows),
          );

          // Step 5: Change the value of the row of 14-16 to one which no record has
          QueryModal.fillInMarcValueTextfield('zzz', firstAddedRow + 1);
          QueryModal.verifyQueryAreaContent(
            [
              conditionOf(dateEntered),
              `(${headingCondition})`,
              ...rowsToAdd.map((item, index) => {
                return conditionOf(index === 1 ? { ...item, value: 'zzz' } : item);
              }),
            ].join(' AND '),
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          // Step 6: Remove rows 3-8, search by "not equal to" in 18-27
          rowsToAdd.forEach((item, index) => {
            QueryModal.clickGarbage(firstAddedRow + rowsToAdd.length - 1 - index);
          });
          setRange([18, 27]);
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_EQUAL);
          QueryModal.fillInMarcValueTextfield(withBlanks('##########'));
          QueryModal.verifyMarcValueHint(lengthHint([18, 27], 10));
          QueryModal.verifyQueryAreaContent(
            `(MARC 008/18-27 != ${withBlanks('##########')}) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([18, 27])],
            rowsOf(['B5', 'B6'], [18, 27]),
          );

          // Step 7: Change the operator to "contains" with one blank
          QueryModal.selectOperator(QUERY_OPERATIONS.CONTAINS);
          QueryModal.fillInMarcValueTextfield(withBlanks('#'));
          QueryModal.verifyMarcValueHint(patternHint([18, 27], 10));
          QueryModal.verifyQueryAreaContent(
            `(MARC 008/18-27 contains ${withBlanks('#')}) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([18, 27])],
            rowsOf(['B1', 'B2', 'B3', 'B4', 'B5'], [18, 27]),
          );

          // Step 8: Search by "starts with" in 00-05
          setRange([0, 5]);
          QueryModal.selectOperator(QUERY_OPERATIONS.START_WITH);
          QueryModal.fillInMarcValueTextfield('2401');
          QueryModal.verifyMarcValueHint(patternHint([0, 5], 6));
          QueryModal.verifyQueryAreaContent(
            `(MARC 008/00-05 starts with 2401) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([0, 5])],
            rowsOf(['B1', 'B2', 'B3', 'B5', 'B6'], [0, 5]),
          );

          // Step 9: Search by "in" in 14-16 with upper case values
          setRange([14, 16]);
          QueryModal.selectOperator(QUERY_OPERATIONS.IN);
          QueryModal.fillInMarcValueTextfield('AAB, BBA');
          QueryModal.verifyMarcValueHint(lengthHint([14, 16], 3));
          QueryModal.verifyQueryAreaContent(
            `(MARC 008/14-16 in [AAB, BBA]) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([14, 16])],
            rowsOf(['B1', 'B2', 'B3', 'B4', 'B6'], [14, 16]),
          );

          // Step 10: Change the operator to "not in", the value stays
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_IN);
          QueryModal.fillInMarcValueTextfield('AAB, BBA');
          QueryModal.verifyQueryAreaContent(
            `(MARC 008/14-16 not in [AAB, BBA]) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([14, 16])],
            rowsOf(['B5'], [14, 16]),
          );

          // Step 11: Search by ranges which are partly or completely past the end of the 008
          setRange([36, 42]);
          QueryModal.selectOperator(QUERY_OPERATIONS.START_WITH);
          QueryModal.fillInMarcValueTextfield(withBlanks('####'));
          QueryModal.verifyMarcValueHint(patternHint([36, 42], 7));
          QueryModal.verifyMarcPositionFieldsWithoutError();
          QueryModal.verifyMarcValueWithoutError();
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          setRange([40, 45]);
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_IN);
          QueryModal.fillInMarcValueTextfield('zzzzzz');
          QueryModal.verifyMarcValueHint(lengthHint([40, 45], 6));
          QueryModal.verifyMarcPositionFieldsWithoutError();
          QueryModal.verifyMarcValueWithoutError();
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([40, 45])],
            rowsOf(allKeys, [40, 45]),
          );

          // Step 12: "not equal to" also returns the records where the range is only partly present
          setRange([36, 42]);
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_EQUAL);
          QueryModal.fillInMarcValueTextfield(withBlanks('#######'));
          QueryModal.verifyMarcValueHint(lengthHint([36, 42], 7));
          QueryModal.verifyMarcPositionFieldsWithoutError();
          QueryModal.verifyMarcValueWithoutError();
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([36, 42])],
            rowsOf(allKeys, [36, 42]),
          );

          // Step 13: Search by "is null/empty" with "True" in 34-37
          setRange([34, 37]);
          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.verifySelectedValue('Select value');
          QueryModal.verifyMarcValueHintAbsent();
          QueryModal.selectValueFromSelect('True');
          QueryModal.verifySelectedValue('True');
          QueryModal.verifyQueryAreaContent(
            `(MARC 008/34-37 is null/empty True) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([34, 37])],
            rowsOf(['B3'], [34, 37]),
          );

          // Step 14: Change the value to "False"
          const recordsWithRange = ['B1', 'B2', 'B4', 'B5', 'B6'];
          QueryModal.selectValueFromSelect('False');
          QueryModal.verifySelectedValue('False');
          QueryModal.verifyQueryAreaContent(
            `(MARC 008/34-37 is null/empty False) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([34, 37])],
            rowsOf(recordsWithRange, [34, 37]),
          );

          // Step 15: Click "Run query & save", then "View updated list"
          QueryModal.clickRunQueryAndSave();
          QueryModal.verifyClosed();
          Lists.verifyListSavedCalloutMessage(listName);
          Lists.verifyRefreshCompleteCallout(recordsWithRange.length);
          Lists.viewUpdatedList();
          Lists.verifyQuery(`MARC 008/34-37 is null/empty False) AND (${headingCondition}`);
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([34, 37])],
            rowsOf(recordsWithRange, [34, 37]),
            { inBuildQueryForm: false },
          );

          // Step 16: Export the selected columns and check the downloaded file
          Lists.openActions();
          Lists.exportListVisibleColumns();
          Lists.verifyExportCallouts(listName);
          Lists.verifyExportedCsvMatchesResultTable(
            listName,
            headingColumn,
            [column([34, 37])],
            rowsOf(recordsWithRange, [34, 37]),
          );
        },
      );
    });
  });
});
