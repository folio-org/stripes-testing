import { AUTHORITY_LISTS_COLUMNS } from '../../../../support/constants';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import QueryModal, {
  MARC_POSITION_RANGE_OPERATORS,
  QUERY_OPERATIONS,
} from '../../../../support/fragments/bulk-edit/query-modal';
import { Lists } from '../../../../support/fragments/lists/lists';
import MarcAuthorityPositionRecords, {
  AUTHORITY_LEADER_RANGE_RECORDS,
  MARC_AUTHORITY_FIELD_OPTION,
} from '../../../../support/fragments/lists/marc-authority-position-records';
import MarcAuthorities from '../../../../support/fragments/marcAuthority/marcAuthorities';
import TopMenu from '../../../../support/fragments/topMenu';
import Users from '../../../../support/fragments/users/users';
import FileManager from '../../../../support/utils/fileManager';
import getRandomPostfix from '../../../../support/utils/stringTools';

const testCaseId = 'C1599869';
const listName = `AT_${testCaseId}_List_${getRandomPostfix()}`;
const prefix = MarcAuthorityPositionRecords.getPrefix(testCaseId);
const headings = MarcAuthorityPositionRecords.getHeadings(AUTHORITY_LEADER_RANGE_RECORDS, prefix);
const headingColumn = AUTHORITY_LISTS_COLUMNS.AUTHORITY_HEADING;
// Narrows the results to the records of this run, the condition is kept as the second row
const headingCondition = `authority.heading contains ${prefix}`;
// A blank is written as '#' in the values, the UI takes and shows a backslash instead
const withBlanks = (value) => value.replace(/#/g, '\\');
const label = (position) => String(position).padStart(2, '0');
const rangeLabel = ([start, end]) => `${label(start)}-${label(end)}`;
const column = (range) => `MARC LDR/${rangeLabel(range)}`;

// Leader of the records, positions are counted from 00. The length of the record (00-04) and the base address
// of the data (12-16) are calculated by the system and are not queried, they are shown as L and B
const leaderByRecord = {
  A1: 'LLLLLnz##a22BBBBBn##4500',
  A2: 'LLLLLnz##a22BBBBBoc#4500',
  A3: 'LLLLLnz##a22BBBBBni#4500',
  A4: 'LLLLLcz##a22BBBBBnc#4500',
  A5: 'LLLLLcz##a22BBBBBo##4500',
  A6: 'LLLLLaz##a22BBBBBni#4500',
  A7: 'LLLLLnz##a22BBBBBo##4500',
};
const valueAt = (key, [start, end]) => withBlanks(leaderByRecord[key].slice(start, end + 1));
// Result table rows of the given records: the heading followed by the values of the given ranges
const rowsOf = (keys, ...ranges) => {
  return Object.fromEntries(
    keys.map((key) => [headings[key], ranges.map((range) => valueAt(key, range))]),
  );
};
const allKeys = Object.keys(leaderByRecord);

const lengthHint = (range, width) => {
  return `Positions ${rangeLabel(range)} need ${width} characters (use \\ for each blank position)`;
};
const patternHint = (range, width) => {
  return `Positions ${rangeLabel(range)} hold ${width} characters (use \\ for each blank position)`;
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
        MarcAuthorityPositionRecords.importViaApi(AUTHORITY_LEADER_RANGE_RECORDS, prefix).then(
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
        'C1599869 User can query MARC authority records by a range of positions of the Leader (LDR) (athena)',
        { tags: ['extendedPath', 'athena', 'C1599869'] },
        () => {
          // Step 1: Open the new list form and the query builder
          Lists.openNewListPane();
          Lists.setName(listName);
          Lists.selectRecordType(Lists.recordTypes.authority);
          Lists.buildQuery();
          QueryModal.verify();

          // Step 2: Select "MARC Authority — MARC", enter LDR in "Tag", 05 in "Start position" and 06 in "End position"
          QueryModal.selectField(MARC_AUTHORITY_FIELD_OPTION);
          QueryModal.fillInMarcTag('LDR');
          QueryModal.fillInMarcPositionStart('05');
          QueryModal.fillInMarcPositionEnd('06');
          currentRange = [5, 6];
          QueryModal.verifyMarcTagValue('LDR');
          QueryModal.verifyMarcPositionFields({ start: '05', end: '06', startRequired: true });
          QueryModal.verifyMarcIndicatorsAndSubfieldAbsent();
          QueryModal.verifyOperatorsList(MARC_POSITION_RANGE_OPERATORS);

          // Step 3: Search by "equals" with an upper case value, add the heading row
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('NZ');
          MarcAuthorityPositionRecords.addHeadingFilterRow(prefix);
          QueryModal.verifyMarcPositionFieldsWithoutError();
          QueryModal.verifyMarcValueWithoutError();
          QueryModal.verifyMarcValueHint(lengthHint([5, 6], 2));
          QueryModal.verifyQueryAreaContent(`(MARC LDR/05-06 == NZ) AND (${headingCondition})`);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([5, 6])],
            rowsOf(['A1', 'A2', 'A3', 'A7'], [5, 6]),
          );

          // Step 4: Search by "equals" in four more ranges
          [
            { range: [5, 6], value: 'cz', keys: ['A4', 'A5'] },
            { range: [17, 18], value: withBlanks('o#'), keys: ['A5', 'A7'] },
            { range: [7, 8], value: withBlanks('##'), keys: allKeys },
            { range: [20, 22], value: '450', keys: allKeys },
          ].forEach(({ range, value, keys }) => {
            setRange(range);
            QueryModal.fillInMarcValueTextfield(value);
            QueryModal.verifyMarcValueHint(lengthHint(range, range[1] - range[0] + 1));
            QueryModal.testQueryAndWaitForResults();
            QueryModal.verifyResultTableRows(headingColumn, [column(range)], rowsOf(keys, range));
          });

          // Step 5: Search by a value which no record has
          setRange([17, 18]);
          QueryModal.fillInMarcValueTextfield('zz');
          QueryModal.verifyMarcValueHint(lengthHint([17, 18], 2));
          QueryModal.verifyMarcValueWithoutError();
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          // Step 6: Search by "not equal to" with an upper case value and a blank
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_EQUAL);
          QueryModal.fillInMarcValueTextfield(withBlanks('O#'));
          QueryModal.verifyMarcValueHint(lengthHint([17, 18], 2));
          QueryModal.verifyQueryAreaContent(
            `(MARC LDR/17-18 != ${withBlanks('O#')}) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([17, 18])],
            rowsOf(['A1', 'A2', 'A3', 'A4', 'A6'], [17, 18]),
          );

          // Step 7: Change the operator to "not in"
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_IN);
          QueryModal.fillInMarcValueTextfield('NC, OC');
          QueryModal.verifyMarcValueHint(lengthHint([17, 18], 2));
          QueryModal.verifyQueryAreaContent(
            `(MARC LDR/17-18 not in [NC, OC]) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([17, 18])],
            rowsOf(['A1', 'A3', 'A5', 'A6', 'A7'], [17, 18]),
          );

          // Step 8: Search by "contains" in 17-18 and in 07-08
          QueryModal.selectOperator(QUERY_OPERATIONS.CONTAINS);
          QueryModal.fillInMarcValueTextfield('I');
          QueryModal.verifyMarcValueHint(patternHint([17, 18], 2));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([17, 18])],
            rowsOf(['A3', 'A6'], [17, 18]),
          );

          // A change of the positions resets the operator, so it is selected again
          setRange([7, 8]);
          QueryModal.selectOperator(QUERY_OPERATIONS.CONTAINS);
          QueryModal.fillInMarcValueTextfield(withBlanks('#'));
          QueryModal.verifyMarcValueHint(patternHint([7, 8], 2));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([7, 8])],
            rowsOf(allKeys, [7, 8]),
          );

          // Step 9: Search by "starts with" in 17-18 and in 07-08
          setRange([17, 18]);
          QueryModal.selectOperator(QUERY_OPERATIONS.START_WITH);
          QueryModal.fillInMarcValueTextfield('O');
          QueryModal.verifyMarcValueHint(patternHint([17, 18], 2));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([17, 18])],
            rowsOf(['A2', 'A5', 'A7'], [17, 18]),
          );

          QueryModal.fillInMarcValueTextfield('C');
          QueryModal.verifyMarcValueHint(patternHint([17, 18], 2));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          setRange([7, 8]);
          QueryModal.selectOperator(QUERY_OPERATIONS.START_WITH);
          QueryModal.fillInMarcValueTextfield(withBlanks('#'));
          QueryModal.verifyMarcValueHint(patternHint([7, 8], 2));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([7, 8])],
            rowsOf(allKeys, [7, 8]),
          );

          // Step 10: Search by "is null/empty" in 07-08, every record has a value there
          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.verifySelectedValue('Select value');
          QueryModal.verifyMarcValueHintAbsent();
          QueryModal.selectValueFromSelect('True');
          QueryModal.verifySelectedValue('True');
          QueryModal.verifyMarcPositionFieldsWithoutError();
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          QueryModal.selectValueFromSelect('False');
          QueryModal.verifySelectedValue('False');
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([7, 8])],
            rowsOf(allKeys, [7, 8]),
          );

          // Step 11: Search by "in" in 05-06 with upper case values
          const recordsNotA6 = ['A1', 'A2', 'A3', 'A4', 'A5', 'A7'];
          setRange([5, 6]);
          QueryModal.selectOperator(QUERY_OPERATIONS.IN);
          QueryModal.fillInMarcValueTextfield('NZ, CZ');
          QueryModal.verifyMarcValueHint(lengthHint([5, 6], 2));
          QueryModal.verifyQueryAreaContent(
            `(MARC LDR/05-06 in [NZ, CZ]) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([5, 6])],
            rowsOf(recordsNotA6, [5, 6]),
          );

          // Step 12: Click "Run query & save", then "View updated list"
          QueryModal.clickRunQueryAndSave();
          QueryModal.verifyClosed();
          Lists.verifyListSavedCalloutMessage(listName);
          Lists.verifyRefreshCompleteCallout(recordsNotA6.length);
          Lists.viewUpdatedList();
          Lists.verifyQuery(`MARC LDR/05-06 in [NZ, CZ]) AND (${headingCondition}`);
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column([5, 6])],
            rowsOf(recordsNotA6, [5, 6]),
            { inBuildQueryForm: false },
          );

          // Step 13: Export the selected columns and check the downloaded file
          Lists.openActions();
          Lists.exportListVisibleColumns();
          Lists.verifyExportCallouts(listName);
          Lists.verifyExportedCsvMatchesResultTable(
            listName,
            headingColumn,
            [column([5, 6])],
            rowsOf(recordsNotA6, [5, 6]),
          );
        },
      );
    });
  });
});
