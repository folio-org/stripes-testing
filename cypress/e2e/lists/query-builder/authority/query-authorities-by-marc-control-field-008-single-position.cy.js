import { AUTHORITY_LISTS_COLUMNS } from '../../../../support/constants';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import QueryModal, {
  QUERY_OPERATIONS,
  STRING_STORES_UUID_OPERATORS,
} from '../../../../support/fragments/bulk-edit/query-modal';
import { Lists } from '../../../../support/fragments/lists/lists';
import MarcAuthorityPositionRecords, {
  AUTHORITY_008_SINGLE_POSITION_RECORDS,
  MARC_AUTHORITY_FIELD_OPTION,
} from '../../../../support/fragments/lists/marc-authority-position-records';
import MarcAuthorities from '../../../../support/fragments/marcAuthority/marcAuthorities';
import TopMenu from '../../../../support/fragments/topMenu';
import Users from '../../../../support/fragments/users/users';
import FileManager from '../../../../support/utils/fileManager';
import getRandomPostfix from '../../../../support/utils/stringTools';

const testCaseId = 'C1599859';
const listName = `AT_${testCaseId}_List_${getRandomPostfix()}`;
const prefix = MarcAuthorityPositionRecords.getPrefix(testCaseId);
const headings = MarcAuthorityPositionRecords.getHeadings(
  AUTHORITY_008_SINGLE_POSITION_RECORDS,
  prefix,
);
const headingColumn = AUTHORITY_LISTS_COLUMNS.AUTHORITY_HEADING;
// Narrows the results to the records of this run, the condition is kept as the second row
const headingCondition = `authority.heading contains ${prefix}`;
// A blank is written as '#' in the values, the UI takes and shows a backslash instead
const withBlanks = (value) => value.replace(/#/g, '\\');
const positionLabel = (position) => String(position).padStart(2, '0');
const column = (position) => `MARC 008/${positionLabel(position)}`;

// 008 of the records, positions are counted from 00. A3 has 30 characters only
const field008ByRecord = {
  A1: '240115n|#azannaabn##########|a#aaa######',
  A2: '240115n|#azannaabn##########|a#aaa#####d',
  A3: '240115n|#azannaabn##########|a',
  A4: '251101n|#azannaabn##########|a#aaa######',
  A5: '240115n|#bznnnbban##########|a#abb######',
  A6: '240115n|#aabaaab|n##u#######|a#aac#u####',
};
// Value of the record at the position, empty when the 008 is shorter than the position
const valueAt = (key, position) => withBlanks(field008ByRecord[key].charAt(position));
// Result table rows of the given records: the heading followed by the values of the given positions
const rowsOf = (keys, ...positions) => {
  return Object.fromEntries(
    keys.map((key) => [headings[key], positions.map((position) => valueAt(key, position))]),
  );
};
const allKeys = Object.keys(field008ByRecord);

const hint = (position) =>
  `Position ${positionLabel(position)} needs 1 character (use \\ for a blank)`;

// The positions of rows 3-14 of step 4, each queried with "equals" and the value of record A2
const rowsToAdd = [
  { position: 10, value: 'z' },
  { position: 11, value: 'a' },
  { position: 12, value: 'n' },
  { position: 13, value: 'n' },
  { position: 14, value: 'a' },
  { position: 16, value: 'b' },
  { position: 2, value: '0' },
  { position: 20, value: withBlanks('#') },
  { position: 32, value: 'a' },
  { position: 33, value: 'a' },
  { position: 35, value: withBlanks('#') },
  { position: 39, value: 'd' },
];
const firstAddedRow = 2;

const capabSetsToAssign = [
  CapabilitySets.moduleListsManage,
  CapabilitySets.uiMarcAuthoritiesAuthorityRecordView,
  CapabilitySets.uiQuickMarcQuickMarcAuthoritiesEditorManage,
];

let user;
let authorityIds;

describe('Lists', () => {
  describe('Query Builder', () => {
    describe('Authority', () => {
      before('Create test data', () => {
        cy.getAdminToken();
        MarcAuthorities.deleteMarcAuthorityByTitleViaAPI(`AT_${testCaseId}`);
        MarcAuthorityPositionRecords.importViaApi(
          AUTHORITY_008_SINGLE_POSITION_RECORDS,
          prefix,
        ).then((ids) => {
          authorityIds = ids;
        });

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
        'C1599859 User can query MARC authority records by a single position of control field 008 (athena)',
        { tags: ['criticalPath', 'athena', 'C1599859'] },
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

          // Step 3: Enter 09 in "Start position", leave "End position" empty
          QueryModal.fillInMarcPositionStart('09');
          QueryModal.verifyMarcPositionFields({ start: '09' });
          QueryModal.verifyOperatorsList(STRING_STORES_UUID_OPERATORS);

          // Step 4: Search by "equals" with an upper case value, add the heading row and the rows of 12 more positions
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('A');
          MarcAuthorityPositionRecords.addHeadingFilterRow(prefix);
          rowsToAdd.forEach(({ position, value }, index) => {
            const row = firstAddedRow + index;

            QueryModal.addNewRow(row - 1);
            QueryModal.selectField(MARC_AUTHORITY_FIELD_OPTION, row);
            QueryModal.fillInMarcTag('008', row);
            QueryModal.fillInMarcPositionStart(positionLabel(position), row);
            QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL, row);
            QueryModal.fillInMarcValueTextfield(value, row);
          });
          QueryModal.verifyMarcPositionFieldsWithoutError();
          QueryModal.verifyMarcValueWithoutError();
          QueryModal.verifyMarcValueHint(hint(9));
          rowsToAdd.forEach(({ position }, index) => {
            QueryModal.verifyMarcValueHint(hint(position), firstAddedRow + index);
          });
          QueryModal.verifyQueryAreaContent(
            [
              '(MARC 008/09 == A)',
              `(${headingCondition})`,
              ...rowsToAdd.map(({ position, value }) => `(${column(position)} == ${value})`),
            ].join(' AND '),
          );
          QueryModal.testQueryAndWaitForResults();
          // Every other record is left out by one of the positions, the cells show the position only
          const positionsOfRows = [9, ...rowsToAdd.map(({ position }) => position)];
          QueryModal.verifyResultTableRows(
            headingColumn,
            positionsOfRows.map(column),
            rowsOf(['A2'], ...positionsOfRows),
          );

          // Step 5: Remove rows 3-14, search by "not equal to" at position 10
          rowsToAdd.forEach((item, index) => {
            QueryModal.clickGarbage(firstAddedRow + rowsToAdd.length - 1 - index);
          });
          QueryModal.fillInMarcPositionStart('10');
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_EQUAL);
          QueryModal.fillInMarcValueTextfield('z');
          QueryModal.verifyMarcValueHint(hint(10));
          QueryModal.verifyQueryAreaContent(`(MARC 008/10 != z) AND (${headingCondition})`);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(headingColumn, [column(10)], rowsOf(['A6'], 10));

          // Step 6: Search by "in" at position 16
          QueryModal.fillInMarcPositionStart('16');
          QueryModal.selectOperator(QUERY_OPERATIONS.IN);
          QueryModal.fillInMarcValueTextfield('a, b');
          QueryModal.verifyMarcValueHint(hint(16));
          QueryModal.verifyQueryAreaContent(`(MARC 008/16 in [a, b]) AND (${headingCondition})`);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column(16)],
            rowsOf(['A1', 'A2', 'A3', 'A4', 'A5'], 16),
          );

          // Step 7: Search by values which no record has
          QueryModal.fillInMarcValueTextfield('x, y');
          QueryModal.verifyMarcValueHint(hint(16));
          QueryModal.verifyQueryAreaContent(`(MARC 008/16 in [x, y]) AND (${headingCondition})`);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          // Step 8: Search by "not in" at position 33, A3 is shorter than the position
          QueryModal.fillInMarcPositionStart('33');
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_IN);
          QueryModal.fillInMarcValueTextfield('a, c');
          QueryModal.verifyMarcValueHint(hint(33));
          QueryModal.verifyQueryAreaContent(
            `(MARC 008/33 not in [a, c]) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(headingColumn, [column(33)], rowsOf(['A3', 'A5'], 33));

          // Step 9: Search by "not in" at positions 45 and 40, past the end of every 008
          // A change of the position resets the operator, so it is selected again
          QueryModal.fillInMarcPositionStart('45');
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_IN);
          QueryModal.fillInMarcValueTextfield('a, b');
          QueryModal.verifyMarcValueHint(hint(45));
          QueryModal.verifyMarcPositionFieldsWithoutError();
          QueryModal.verifyMarcValueWithoutError();
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(headingColumn, [column(45)], rowsOf(allKeys, 45));

          QueryModal.fillInMarcPositionStart('40');
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_IN);
          QueryModal.fillInMarcValueTextfield('a, b');
          QueryModal.verifyMarcValueHint(hint(40));
          QueryModal.verifyMarcPositionFieldsWithoutError();
          QueryModal.verifyMarcValueWithoutError();
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(headingColumn, [column(40)], rowsOf(allKeys, 40));

          // Step 10: Search by "is null/empty" with "True" at position 33
          QueryModal.fillInMarcPositionStart('33');
          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.verifySelectedValue('Select value');
          QueryModal.verifyMarcValueHintAbsent();
          QueryModal.selectValueFromSelect('True');
          QueryModal.verifySelectedValue('True');
          QueryModal.verifyQueryAreaContent(
            `(MARC 008/33 is null/empty True) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(headingColumn, [column(33)], rowsOf(['A3'], 33));

          // Step 11: Change the value to "False"
          const recordsWithPosition33 = ['A1', 'A2', 'A4', 'A5', 'A6'];
          QueryModal.selectValueFromSelect('False');
          QueryModal.verifySelectedValue('False');
          QueryModal.verifyQueryAreaContent(
            `(MARC 008/33 is null/empty False) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column(33)],
            rowsOf(recordsWithPosition33, 33),
          );

          // Step 12: Click "Run query & save", then "View updated list"
          QueryModal.clickRunQueryAndSave();
          QueryModal.verifyClosed();
          Lists.verifyListSavedCalloutMessage(listName);
          Lists.verifyRefreshCompleteCallout(recordsWithPosition33.length);
          Lists.viewUpdatedList();
          Lists.verifyQuery(`MARC 008/33 is null/empty False) AND (${headingCondition}`);
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column(33)],
            rowsOf(recordsWithPosition33, 33),
            { inBuildQueryForm: false },
          );

          // Step 13: Export the selected columns and check the downloaded file
          Lists.openActions();
          Lists.exportListVisibleColumns();
          Lists.verifyExportCallouts(listName);
          Lists.verifyExportedCsvMatchesResultTable(
            listName,
            headingColumn,
            [column(33)],
            rowsOf(recordsWithPosition33, 33),
          );
        },
      );
    });
  });
});
