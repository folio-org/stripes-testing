import Permissions from '../../../../support/dictionary/permissions';
import QueryModal, {
  QUERY_OPERATIONS,
  STRING_STORES_UUID_OPERATORS,
} from '../../../../support/fragments/bulk-edit/query-modal';
import InventoryInstances from '../../../../support/fragments/inventory/inventoryInstances';
import { Lists } from '../../../../support/fragments/lists/lists';
import MarcPositionRecords, {
  MARC_BIB_FIELD_OPTION,
  MARC_CONTROL_FIELD_RECORDS,
} from '../../../../support/fragments/lists/marc-position-records';
import TopMenu from '../../../../support/fragments/topMenu';
import Users from '../../../../support/fragments/users/users';
import FileManager from '../../../../support/utils/fileManager';
import getRandomPostfix from '../../../../support/utils/stringTools';

const testCaseId = 'C1599858';
const listName = `AT_${testCaseId}_List_${getRandomPostfix()}`;
const prefix = MarcPositionRecords.getPrefix(testCaseId);
const titles = MarcPositionRecords.getTitles(MARC_CONTROL_FIELD_RECORDS, prefix);
// Narrows the results to the records of this run, the condition is kept as the second row
const prefixCondition = `MARC 245 contains ${prefix}`;
// A blank is written as '#' in the expected values, the UI takes and shows a backslash instead
const withBlanks = (value) => value.replace(/#/g, '\\');
// Result table rows of the given records: the title followed by the values of the queried MARC columns
const rowsOf = (...valuesByColumn) => {
  return Object.fromEntries(
    Object.keys(valuesByColumn[0]).map((key) => [
      titles[key],
      valuesByColumn.map((values) => withBlanks(values[key])),
    ]),
  );
};
const hint = (position) => `Position ${position} needs 1 character (use \\ for a blank)`;
const allRecords = Object.keys(MARC_CONTROL_FIELD_RECORDS.names);
const sameValue = (keys, value) => Object.fromEntries(keys.map((key) => [key, value]));

// Repeated fields give one value per field, separated by " | " (R8 has two 006 and two 007 fields)
const values006Position00 = {
  R1: 'a',
  R2: 'm',
  R3: 'e',
  R4: 'p',
  R5: 'c',
  R6: 's',
  R7: 'g',
  R8: 'a | i',
  R9: 'a',
  R10: 'a',
  R11: 'a',
  R14: 'm',
};
const values007Position00 = {
  R2: 'c',
  R3: 'a',
  R4: 'o',
  R5: 'q',
  R6: 'h',
  R7: 'v',
  R8: 'c | s',
  R9: 'a',
  R10: 'c',
  R11: 'h',
  R12: '',
  R13: 'm',
  R14: 'd',
  R15: 'f',
  R16: 'g',
  R17: 'k',
  R18: 'r',
};
const values008Position06 = { R3: 'm', R4: 'n', R6: 'c' };
const rows008Position06 = rowsOf(values008Position06);

let user;
let instanceIds;

describe('Lists', () => {
  describe('Query Builder', () => {
    describe('Instances with MARC bibliographic', () => {
      before('Create test data', () => {
        cy.getAdminToken();
        InventoryInstances.deleteFullInstancesByTitleViaApi(`AT_${testCaseId}`);
        MarcPositionRecords.importViaApi(MARC_CONTROL_FIELD_RECORDS, prefix).then((ids) => {
          instanceIds = ids;
        });

        cy.createTempUser([
          Permissions.listsAll.gui,
          Permissions.inventoryAll.gui,
          Permissions.uiQuickMarcQuickMarcBibliographicEditorAll.gui,
        ]).then((userProperties) => {
          user = userProperties;

          cy.login(user.username, user.password, {
            path: TopMenu.listsPath,
            waiter: Lists.waitLoading,
          });
        });
      });

      after('Delete test data', () => {
        cy.getAdminToken();
        Lists.deleteListByNameViaApi(listName, true);
        MarcPositionRecords.deleteViaApi(instanceIds);
        Users.deleteViaApi(user.userId);
        FileManager.deleteFileFromDownloadsByMask(`*${listName}*`);
      });

      it(
        'C1599858 User can query Instances with MARC bibliographic by a single position of control fields 006, 007 and 008 (athena)',
        { tags: ['criticalPath', 'athena', 'C1599858'] },
        () => {
          // Step 1: Open the new list form and the query builder
          Lists.openNewListPane();
          Lists.setName(listName);
          Lists.selectRecordType(Lists.recordTypes.instancesWithMarcBibliographic);
          Lists.buildQuery();
          QueryModal.verify();

          // Step 2: Select "MARC bibliographic — MARC" and enter 006 in "Tag"
          QueryModal.selectField(MARC_BIB_FIELD_OPTION);
          QueryModal.fillInMarcTag('006');
          QueryModal.verifyMarcTagValue('006');
          QueryModal.verifyMarcPositionFields();
          QueryModal.verifyMarcIndicatorsAndSubfieldAbsent();

          // Step 3: Enter 00 in "Start position", leave "End position" empty
          QueryModal.fillInMarcPositionStart('00');
          QueryModal.verifyMarcPositionFields({ start: '00' });
          QueryModal.verifyOperatorsList(STRING_STORES_UUID_OPERATORS);

          // Step 4: Search by "equals" with an upper case value, add the "245 contains" row
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('M');
          MarcPositionRecords.addPrefixFilterRow(prefix);
          QueryModal.verifyMarcValueHint(hint('00'));
          QueryModal.verifyQueryAreaContent(`(MARC 006/00 == M) AND (${prefixCondition})`);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 006/00'],
            rowsOf({ R2: 'm', R14: 'm' }),
          );

          // Step 5: Search by "in", R8 matches by its second 006 field
          QueryModal.selectOperator(QUERY_OPERATIONS.IN);
          QueryModal.fillInMarcValueTextfield('C, I');
          QueryModal.verifyMarcValueHint(hint('00'));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 006/00'],
            rowsOf({ R5: 'c', R8: 'a | i' }),
          );

          // Step 6: Add a condition on another position of 006, values of repeated fields keep their order
          QueryModal.fillInMarcPositionStart('05');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('j');
          QueryModal.addNewRow(1);
          QueryModal.selectField(MARC_BIB_FIELD_OPTION, 2);
          QueryModal.fillInMarcTag('006', 2);
          QueryModal.fillInMarcPositionStart('01', 2);
          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL, 2);
          QueryModal.selectValueFromSelect('False', 2);
          QueryModal.verifyMarcValueHint(hint('05'));
          QueryModal.verifyQueryAreaContent(
            `(MARC 006/05 == j) AND (${prefixCondition}) AND (MARC 006/01 is null/empty False)`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 006/05', 'MARC 006/01'],
            rowsOf(
              { R1: 'j', R8: 'j | j', R9: 'j', R11: 'j' },
              { R1: 'a', R8: '# | n', R9: 'a', R11: '|' },
            ),
          );
          QueryModal.clickGarbage(2);

          // Step 7: Query position 18, which no 006 field has
          QueryModal.fillInMarcPositionStart('18');
          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.verifySelectedValue('Select value');
          QueryModal.verifyMarcValueHintAbsent();
          QueryModal.selectValueFromSelect('True');
          QueryModal.verifySelectedValue('True');
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 006/18'],
            rowsOf(sameValue(allRecords, '')),
          );

          // Step 8: Change the position to 00, search by "is null/empty" with "False"
          QueryModal.fillInMarcPositionStart('00');
          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.selectValueFromSelect('False');
          QueryModal.verifyQueryAreaContent(
            `(MARC 006/00 is null/empty False) AND (${prefixCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 006/00'],
            rowsOf(values006Position00),
          );

          // Step 9: Query two positions of 007
          QueryModal.fillInMarcTag('007');
          QueryModal.fillInMarcPositionStart('01');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('R');
          QueryModal.addNewRow(1);
          QueryModal.selectField(MARC_BIB_FIELD_OPTION, 2);
          QueryModal.fillInMarcTag('007', 2);
          QueryModal.fillInMarcPositionStart('03', 2);
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL, 2);
          QueryModal.fillInMarcValueTextfield('c', 2);
          QueryModal.verifyMarcValueHint(hint('01'));
          QueryModal.verifyMarcValueHint(hint('03'), 2);
          QueryModal.verifyQueryAreaContent(
            `(MARC 007/01 == R) AND (${prefixCondition}) AND (MARC 007/03 == c)`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 007/01', 'MARC 007/03'],
            rowsOf({ R2: 'r', R13: 'r' }, { R2: 'c', R13: 'c' }),
          );

          // Step 10: Remove the third row, search by "not in"
          QueryModal.clickGarbage(2);
          QueryModal.fillInMarcPositionStart('00');
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_IN);
          QueryModal.fillInMarcValueTextfield('T, Z');
          QueryModal.verifyMarcValueHint(hint('00'));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 007/00'],
            rowsOf(values007Position00),
          );

          // Step 11: Search by a blank and "x" at position 17 of 008
          const blankOrX = `${withBlanks('#')}, x`;
          QueryModal.fillInMarcTag('008');
          QueryModal.fillInMarcPositionStart('17');
          QueryModal.selectOperator(QUERY_OPERATIONS.IN);
          QueryModal.fillInMarcValueTextfield(blankOrX);
          QueryModal.verifyMarcValueHint(hint('17'));
          QueryModal.verifyQueryAreaContent(
            `(MARC 008/17 in [${blankOrX}]) AND (${prefixCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 008/17'],
            rowsOf({ R2: '#', R4: '#' }),
          );

          // Step 12: Query a position past the end of 008
          QueryModal.fillInMarcPositionStart('45');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('d');
          QueryModal.verifyMarcValueHint(hint('45'));
          QueryModal.verifyMarcValueWithoutError();
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          // Step 13 (a): Query position 39, which the short 008 of R9 does not have
          QueryModal.fillInMarcPositionStart('39');
          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.verifySelectedValue('Select value');
          QueryModal.verifyMarcValueHintAbsent();
          QueryModal.selectValueFromSelect('True');
          QueryModal.verifySelectedValue('True');
          QueryModal.verifyQueryAreaContent(
            `(MARC 008/39 is null/empty True) AND (${prefixCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC 008/39'], rowsOf({ R9: '' }));

          // Step 13 (b): Every other record has a value at position 39
          QueryModal.selectValueFromSelect('False');
          QueryModal.verifySelectedValue('False');
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 008/39'],
            rowsOf(
              sameValue(
                allRecords.filter((key) => key !== 'R9'),
                'd',
              ),
            ),
          );

          // Step 14: Search by "not equal to" at position 06 of 008
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_EQUAL);
          QueryModal.fillInMarcValueTextfield('S');
          QueryModal.verifyMarcPositionFields({ start: '06' });
          QueryModal.verifyMarcValueHint(hint('06'));
          QueryModal.verifyQueryAreaContent(`(MARC 008/06 != S) AND (${prefixCondition})`);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC 008/06'], rows008Position06);

          // Step 15: An end position equal to the start is the single position
          QueryModal.fillInMarcPositionEnd('06');
          QueryModal.verifyMarcPositionFields({ start: '06', end: '06' });
          QueryModal.verifyMarcPositionFieldsWithoutError();
          QueryModal.verifyOperatorsList(STRING_STORES_UUID_OPERATORS);
          QueryModal.verifySelectedOperator(QUERY_OPERATIONS.NOT_EQUAL);
          QueryModal.verifyMarcValueTextfield('S');
          QueryModal.verifyMarcValueHint(hint('06'));
          QueryModal.verifyQueryAreaContent(`(MARC 008/06 != S) AND (${prefixCondition})`);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC 008/06'], rows008Position06);

          // Step 16: Click "Run query & save", then "View updated list"
          QueryModal.clickRunQueryAndSave();
          QueryModal.verifyClosed();
          Lists.verifyListSavedCalloutMessage(listName);
          Lists.verifyRefreshCompleteCallout(Object.keys(values008Position06).length);
          Lists.viewUpdatedList();
          Lists.verifyQuery(`MARC 008/06 != S) AND (${prefixCondition}`);
          QueryModal.verifyResultTableRows('MARC 245', ['MARC 008/06'], rows008Position06, {
            inBuildQueryForm: false,
          });

          // Step 17: Export the selected columns and check the downloaded file
          Lists.openActions();
          Lists.exportListVisibleColumns();
          Lists.verifyExportCallouts(listName);
          Lists.verifyExportedCsvMatchesResultTable(
            listName,
            'MARC 245',
            ['MARC 008/06'],
            rows008Position06,
          );
        },
      );
    });
  });
});
