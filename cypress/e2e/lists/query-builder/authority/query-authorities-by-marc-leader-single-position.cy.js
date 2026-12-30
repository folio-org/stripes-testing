import { AUTHORITY_LISTS_COLUMNS } from '../../../../support/constants';
import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import QueryModal, {
  QUERY_OPERATIONS,
  STRING_STORES_UUID_OPERATORS,
} from '../../../../support/fragments/bulk-edit/query-modal';
import { Lists } from '../../../../support/fragments/lists/lists';
import MarcAuthorityPositionRecords, {
  AUTHORITY_LEADER_SINGLE_POSITION_RECORDS,
  MARC_AUTHORITY_FIELD_OPTION,
} from '../../../../support/fragments/lists/marc-authority-position-records';
import MarcAuthorities from '../../../../support/fragments/marcAuthority/marcAuthorities';
import TopMenu from '../../../../support/fragments/topMenu';
import Users from '../../../../support/fragments/users/users';
import FileManager from '../../../../support/utils/fileManager';
import getRandomPostfix from '../../../../support/utils/stringTools';

const testCaseId = 'C1599868';
const listName = `AT_${testCaseId}_List_${getRandomPostfix()}`;
const prefix = MarcAuthorityPositionRecords.getPrefix(testCaseId);
const headings = MarcAuthorityPositionRecords.getHeadings(
  AUTHORITY_LEADER_SINGLE_POSITION_RECORDS,
  prefix,
);
const headingColumn = AUTHORITY_LISTS_COLUMNS.AUTHORITY_HEADING;
// Narrows the results to the records of this run, the condition is kept as the second row
const headingCondition = `authority.heading contains ${prefix}`;
// A blank is written as '#' in the values, the UI takes and shows a backslash instead
const withBlanks = (value) => value.replace(/#/g, '\\');
const label = (position) => String(position).padStart(2, '0');
const column = (position) => `MARC LDR/${label(position)}`;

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
const valueAt = (key, position) => withBlanks(leaderByRecord[key].charAt(position));
// Result table rows of the given records: the heading followed by the values of the given positions
const rowsOf = (keys, ...positions) => {
  return Object.fromEntries(
    keys.map((key) => [headings[key], positions.map((position) => valueAt(key, position))]),
  );
};
const allKeys = Object.keys(leaderByRecord);

const hint = (position) => `Position ${label(position)} needs 1 character (use \\ for a blank)`;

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
          AUTHORITY_LEADER_SINGLE_POSITION_RECORDS,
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
        'C1599868 User can query MARC authority records by a single position of the Leader (LDR) (athena)',
        { tags: ['criticalPath', 'athena', 'C1599868'] },
        () => {
          // Step 1: Open the new list form and the query builder
          Lists.openNewListPane();
          Lists.setName(listName);
          Lists.selectRecordType(Lists.recordTypes.authority);
          Lists.buildQuery();
          QueryModal.verify();

          // Step 2: Select "MARC Authority — MARC", enter LDR in "Tag" and 06 in "Start position"
          QueryModal.selectField(MARC_AUTHORITY_FIELD_OPTION);
          QueryModal.fillInMarcTag('LDR');
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.verifyMarcTagValue('LDR');
          QueryModal.verifyMarcPositionFields({ start: '06', startRequired: true });
          QueryModal.verifyMarcIndicatorsAndSubfieldAbsent();
          QueryModal.verifyOperatorsList(STRING_STORES_UUID_OPERATORS);

          // Step 3: Search by "equals" with an upper case value at position 17, add the heading row
          QueryModal.fillInMarcPositionStart('17');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('N');
          MarcAuthorityPositionRecords.addHeadingFilterRow(prefix);
          QueryModal.verifyMarcPositionFieldsWithoutError();
          QueryModal.verifyMarcValueWithoutError();
          QueryModal.verifyMarcValueHint(hint(17));
          QueryModal.verifyQueryAreaContent(`(MARC LDR/17 == N) AND (${headingCondition})`);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column(17)],
            rowsOf(['A1', 'A3', 'A4', 'A6'], 17),
          );

          // Step 4: Search by "equals" at positions 05, 18 and 22
          [
            { position: 5, value: 'n', keys: ['A1', 'A2', 'A3', 'A7'] },
            { position: 18, value: withBlanks('#'), keys: ['A1', 'A5', 'A7'] },
            { position: 22, value: '0', keys: allKeys },
          ].forEach(({ position, value, keys }) => {
            QueryModal.fillInMarcPositionStart(label(position));
            QueryModal.fillInMarcValueTextfield(value);
            QueryModal.verifyMarcValueHint(hint(position));
            QueryModal.testQueryAndWaitForResults();
            QueryModal.verifyResultTableRows(
              headingColumn,
              [column(position)],
              rowsOf(keys, position),
            );
          });

          // Step 5: Search by a value which no record has
          QueryModal.fillInMarcPositionStart('17');
          QueryModal.fillInMarcValueTextfield('x');
          QueryModal.verifyMarcValueHint(hint(17));
          QueryModal.verifyMarcValueWithoutError();
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          // Step 6: Search by "not equal to" at positions 06 and 17
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_EQUAL);
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.fillInMarcValueTextfield('z');
          QueryModal.verifyMarcValueHint(hint(6));
          QueryModal.verifyMarcValueWithoutError();
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          QueryModal.fillInMarcPositionStart('17');
          QueryModal.fillInMarcValueTextfield('n');
          QueryModal.verifyMarcValueHint(hint(17));
          QueryModal.verifyQueryAreaContent(`(MARC LDR/17 != n) AND (${headingCondition})`);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column(17)],
            rowsOf(['A2', 'A5', 'A7'], 17),
          );

          // Step 7: Search by "in" at position 05
          QueryModal.fillInMarcPositionStart('05');
          QueryModal.selectOperator(QUERY_OPERATIONS.IN);
          QueryModal.fillInMarcValueTextfield('n, c');
          QueryModal.verifyMarcValueHint(hint(5));
          QueryModal.verifyQueryAreaContent(`(MARC LDR/05 in [n, c]) AND (${headingCondition})`);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column(5)],
            rowsOf(['A1', 'A2', 'A3', 'A4', 'A5', 'A7'], 5),
          );

          // Step 8: Search by "not in" at position 18, a blank is a value as well
          QueryModal.fillInMarcPositionStart('18');
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_IN);
          QueryModal.fillInMarcValueTextfield('c, i');
          QueryModal.verifyMarcValueHint(hint(18));
          QueryModal.verifyQueryAreaContent(
            `(MARC LDR/18 not in [c, i]) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            [column(18)],
            rowsOf(['A1', 'A5', 'A7'], 18),
          );

          // Step 9: Search by "is null/empty" at position 18, every record has a value there
          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.verifySelectedValue('Select value');
          QueryModal.verifyMarcValueHintAbsent();
          QueryModal.selectValueFromSelect('True');
          QueryModal.verifySelectedValue('True');
          QueryModal.verifyQueryAreaContent(
            `(MARC LDR/18 is null/empty True) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          QueryModal.selectValueFromSelect('False');
          QueryModal.verifySelectedValue('False');
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(headingColumn, [column(18)], rowsOf(allKeys, 18));

          // Step 10: Search by "not equal to" at position 17, run the query and open the saved list
          const recordsNotN = ['A2', 'A5', 'A7'];
          QueryModal.fillInMarcPositionStart('17');
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_EQUAL);
          QueryModal.fillInMarcValueTextfield('n');
          QueryModal.testQueryAndWaitForResults();
          QueryModal.clickRunQueryAndSave();
          QueryModal.verifyClosed();
          Lists.verifyListSavedCalloutMessage(listName);
          Lists.verifyRefreshCompleteCallout(recordsNotN.length);
          Lists.viewUpdatedList();
          Lists.verifyQuery(`MARC LDR/17 != n) AND (${headingCondition}`);
          QueryModal.verifyResultTableRows(headingColumn, [column(17)], rowsOf(recordsNotN, 17), {
            inBuildQueryForm: false,
          });

          // Step 11: Export the selected columns and check the downloaded file
          Lists.openActions();
          Lists.exportListVisibleColumns();
          Lists.verifyExportCallouts(listName);
          Lists.verifyExportedCsvMatchesResultTable(
            listName,
            headingColumn,
            [column(17)],
            rowsOf(recordsNotN, 17),
          );
        },
      );
    });
  });
});
