import CapabilitySets from '../../../../support/dictionary/capabilitySets';
import { AUTHORITY_LISTS_COLUMNS } from '../../../../support/constants';
import QueryModal, {
  QUERY_OPERATIONS,
  STRING_OPERATORS,
} from '../../../../support/fragments/bulk-edit/query-modal';
import { Lists } from '../../../../support/fragments/lists/lists';
import MarcAuthorityPositionRecords, {
  AUTHORITY_008_WHOLE_FIELD_RECORDS,
  MARC_AUTHORITY_FIELD_OPTION,
} from '../../../../support/fragments/lists/marc-authority-position-records';
import MarcAuthorities from '../../../../support/fragments/marcAuthority/marcAuthorities';
import TopMenu from '../../../../support/fragments/topMenu';
import Users from '../../../../support/fragments/users/users';
import FileManager from '../../../../support/utils/fileManager';
import getRandomPostfix from '../../../../support/utils/stringTools';

const testCaseId = 'C1599857';
const listName = `AT_${testCaseId}_List_${getRandomPostfix()}`;
const prefix = MarcAuthorityPositionRecords.getPrefix(testCaseId);
const headings = MarcAuthorityPositionRecords.getHeadings(
  AUTHORITY_008_WHOLE_FIELD_RECORDS,
  prefix,
);
const headingColumn = AUTHORITY_LISTS_COLUMNS.AUTHORITY_HEADING;
// Narrows the results to the records of this run, the condition is kept as the second row
const headingCondition = `authority.heading contains ${prefix}`;
// A blank is written as '#' in the values, the UI takes and shows a backslash instead
const withBlanks = (value) => value.replace(/#/g, '\\');
// Result table rows of the given records: the heading followed by the value of the queried MARC column
const rowsOf = (valuesByRecord) => {
  return Object.fromEntries(
    Object.entries(valuesByRecord).map(([key, value]) => [headings[key], [withBlanks(value)]]),
  );
};

const field008ByRecord = {
  A1: '240115n|#azannaabn##########|a#aaa######',
  A2: '240115n|#azannaabn##########|a#aaa#####d',
  A3: '240115n|#azannaabn##########|a',
  A4: '250301n|#azannaabn##########|a#aaa######',
};

const hint = 'Use \\ for each blank position';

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
        MarcAuthorityPositionRecords.importViaApi(AUTHORITY_008_WHOLE_FIELD_RECORDS, prefix).then(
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
        'C1599857 User can query MARC authority records by whole control field 008 (athena)',
        { tags: ['extendedPath', 'athena', 'C1599857'] },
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
          QueryModal.verifyMarcIndicatorsAndSubfieldAbsent();
          QueryModal.verifyMarcPositionFields();
          QueryModal.verifyOperatorsList(STRING_OPERATORS);
          QueryModal.testQueryDisabled();

          // Step 3: Search for the 008 of A1 with another cataloging source, add the heading row
          const value008OfNoRecord = withBlanks('240115n|#azannaabn##########|a#aaa#####x');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield(value008OfNoRecord);
          MarcAuthorityPositionRecords.addHeadingFilterRow(prefix);
          QueryModal.verifyMarcValueHint(hint);
          QueryModal.verifyQueryAreaContent(
            `(MARC 008 == ${value008OfNoRecord}) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          // Step 4: Search for the whole 008 of A1
          QueryModal.fillInMarcValueTextfield(withBlanks(field008ByRecord.A1));
          QueryModal.verifyMarcValueHint(hint);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            ['MARC 008'],
            rowsOf({ A1: field008ByRecord.A1 }),
          );

          // Step 5: Search for the short 008 of A3 in upper case, the matching is case-insensitive
          QueryModal.fillInMarcValueTextfield(withBlanks('240115N|#AZANNAABN##########|A'));
          QueryModal.verifyMarcValueHint(hint);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            ['MARC 008'],
            rowsOf({ A3: field008ByRecord.A3 }),
          );

          // Step 6: Change the operator to "not equal to" with the 008 of A1
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_EQUAL);
          QueryModal.fillInMarcValueTextfield(withBlanks(field008ByRecord.A1));
          QueryModal.verifyMarcValueHint(hint);
          QueryModal.verifyQueryAreaContent(
            `(MARC 008 != ${withBlanks(field008ByRecord.A1)}) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            ['MARC 008'],
            rowsOf({ A2: field008ByRecord.A2, A3: field008ByRecord.A3, A4: field008ByRecord.A4 }),
          );

          // Step 7: Change the operator to "contains", the value is only in the 008 of A2
          QueryModal.selectOperator(QUERY_OPERATIONS.CONTAINS);
          QueryModal.fillInMarcValueTextfield(withBlanks('|a#aaa#####d'));
          QueryModal.verifyMarcValueHint(hint);
          QueryModal.verifyQueryAreaContent(
            `(MARC 008 contains ${withBlanks('|a#aaa#####d')}) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            ['MARC 008'],
            rowsOf({ A2: field008ByRecord.A2 }),
          );

          // Step 8: Change the operator to "starts with", only A4 has another year and month
          QueryModal.selectOperator(QUERY_OPERATIONS.START_WITH);
          QueryModal.fillInMarcValueTextfield('2503');
          QueryModal.verifyMarcValueHint(hint);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            headingColumn,
            ['MARC 008'],
            rowsOf({ A4: field008ByRecord.A4 }),
          );

          // Step 9: Change the operator to "is null/empty" with "True", every record has 008
          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.verifySelectedValue('Select value');
          QueryModal.selectValueFromSelect('True');
          QueryModal.verifySelectedValue('True');
          QueryModal.verifyQueryAreaContent(
            `(MARC 008 is null/empty True) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          // Step 10: Change the value to "False"
          QueryModal.selectValueFromSelect('False');
          QueryModal.verifySelectedValue('False');
          QueryModal.verifyQueryAreaContent(
            `(MARC 008 is null/empty False) AND (${headingCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(headingColumn, ['MARC 008'], rowsOf(field008ByRecord));

          // Step 11: Click "Run query & save", then "View updated list"
          QueryModal.clickRunQueryAndSave();
          QueryModal.verifyClosed();
          Lists.verifyListSavedCalloutMessage(listName);
          Lists.verifyRefreshCompleteCallout(Object.keys(field008ByRecord).length);
          Lists.viewUpdatedList();
          Lists.verifyQuery(`MARC 008 is null/empty False) AND (${headingCondition}`);
          QueryModal.verifyResultTableRows(headingColumn, ['MARC 008'], rowsOf(field008ByRecord), {
            inBuildQueryForm: false,
          });

          // Step 12: Export the selected columns and check the downloaded file
          Lists.openActions();
          Lists.exportListVisibleColumns();
          Lists.verifyExportCallouts(listName);
          Lists.verifyExportedCsvMatchesResultTable(
            listName,
            headingColumn,
            ['MARC 008'],
            rowsOf(field008ByRecord),
          );
        },
      );
    });
  });
});
