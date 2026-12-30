import Permissions from '../../../../support/dictionary/permissions';
import QueryModal, {
  MARC_POSITION_RANGE_OPERATORS,
  QUERY_OPERATIONS,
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

const testCaseId = 'C1599861';
const listName = `AT_${testCaseId}_List_${getRandomPostfix()}`;
const prefix = MarcPositionRecords.getPrefix(testCaseId);
const titles = MarcPositionRecords.getTitles(MARC_CONTROL_FIELD_RECORDS, prefix);
// Narrows the results to the records of this run, the condition is kept as the second row
const prefixCondition = `MARC 245 contains ${prefix}`;
// A blank is written as '#' in the values, the UI takes and shows a backslash instead
const withBlanks = (value) => value.replace(/#/g, '\\');
// Result table rows of the given records: the title followed by the value of the queried MARC column
const rowsOf = (valuesByRecord) => {
  return Object.fromEntries(
    Object.entries(valuesByRecord).map(([key, value]) => [titles[key], [withBlanks(value)]]),
  );
};
const lengthHint = (range, width) => {
  return `Positions ${range} need ${width} characters (use \\ for each blank position)`;
};
const patternHint = (range, width) => {
  return `Positions ${range} hold ${width} characters (use \\ for each blank position)`;
};
const allRecords = Object.keys(MARC_CONTROL_FIELD_RECORDS.names);
const sameValue = (keys, value) => Object.fromEntries(keys.map((key) => [key, value]));

// Repeated fields give one value per field, separated by " | " (R8 has two 006 and two 007 fields)
const recordsWithout006 = ['R12', 'R13', 'R15', 'R16', 'R17', 'R18', 'R19'];
const values007Positions00To01 = {
  R1: 'ta',
  R2: 'cr',
  R3: 'aj',
  R4: 'ou',
  R5: 'qu',
  R6: 'hd',
  R7: 'vd',
  R8: 'co | sd',
  R9: 'aj',
  R10: 'cr',
  R11: 'hd',
  R13: 'mr',
  R14: 'dc',
  R15: 'fb',
  R16: 'gs',
  R17: 'kh',
  R18: 'ru',
  R19: 'zm',
};
const values008Positions35To37 = {
  R2: 'fre',
  R3: 'mul',
  R4: 'und',
  R5: 'zxx',
  R9: '',
  R10: '###',
  R12: 'und',
};
const rows008Positions35To37 = rowsOf(values008Positions35To37);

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
        'C1599861 User can query Instances with MARC bibliographic by a range of positions of control fields 006, 007 and 008 (athena)',
        { tags: ['criticalPath', 'athena', 'C1599861'] },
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

          // Step 3: Enter a range of positions, 01 to 02
          QueryModal.fillInMarcPositionStart('01');
          QueryModal.fillInMarcPositionEnd('02');
          QueryModal.verifyMarcPositionFields({ start: '01', end: '02' });
          QueryModal.verifyOperatorsList(MARC_POSITION_RANGE_OPERATORS);

          // Step 4: Search by "equals" with an upper case value, add the "245 contains" row
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('SY');
          MarcPositionRecords.addPrefixFilterRow(prefix);
          QueryModal.verifyMarcValueHint(lengthHint('01-02', 2));
          QueryModal.verifyQueryAreaContent(`(MARC 006/01-02 == SY) AND (${prefixCondition})`);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC 006/01-02'], rowsOf({ R5: 'sy' }));

          // Step 5: The same record is returned for the lower case value
          QueryModal.fillInMarcValueTextfield('sy');
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC 006/01-02'], rowsOf({ R5: 'sy' }));

          // Step 6: Search by "contains" at positions 16-17, R8 matches by its first 006 field
          // The end position is changed first, so the range is never reversed
          QueryModal.fillInMarcPositionEnd('17');
          QueryModal.fillInMarcPositionStart('16');
          QueryModal.selectOperator(QUERY_OPERATIONS.CONTAINS);
          QueryModal.fillInMarcValueTextfield('D');
          QueryModal.verifyMarcValueHint(patternHint('16-17', 2));
          QueryModal.verifyQueryAreaContent(`(MARC 006/16-17 contains D) AND (${prefixCondition})`);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 006/16-17'],
            rowsOf({ R1: '1d', R8: '1d | n#' }),
          );

          // Step 7: Search by "is null/empty" with "True" at positions 01-04
          QueryModal.fillInMarcPositionStart('01');
          QueryModal.fillInMarcPositionEnd('04');
          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.verifySelectedValue('Select value');
          QueryModal.verifyMarcValueHintAbsent();
          QueryModal.selectValueFromSelect('True');
          QueryModal.verifySelectedValue('True');
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 006/01-04'],
            rowsOf(sameValue(recordsWithout006, '')),
          );

          // Step 8: Search 007 by "starts with" at positions 06-08
          QueryModal.fillInMarcTag('007');
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.fillInMarcPositionEnd('08');
          QueryModal.selectOperator(QUERY_OPERATIONS.START_WITH);
          QueryModal.fillInMarcValueTextfield('N');
          QueryModal.verifyMarcValueHint(patternHint('06-08', 3));
          QueryModal.verifyQueryAreaContent(
            `(MARC 007/06-08 starts with N) AND (${prefixCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 007/06-08'],
            rowsOf({ R15: 'nnn', R18: 'nna' }),
          );

          // Step 9: Search by "is null/empty" with "False" at positions 00-01
          QueryModal.fillInMarcPositionStart('00');
          QueryModal.fillInMarcPositionEnd('01');
          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.verifySelectedValue('Select value');
          QueryModal.verifyMarcValueHintAbsent();
          QueryModal.selectValueFromSelect('False');
          QueryModal.verifySelectedValue('False');
          QueryModal.verifyQueryAreaContent(
            `(MARC 007/00-01 is null/empty False) AND (${prefixCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 007/00-01'],
            rowsOf(values007Positions00To01),
          );

          // Step 10: Search by "in", R8 matches by its first 007 field
          QueryModal.selectOperator(QUERY_OPERATIONS.IN);
          QueryModal.fillInMarcValueTextfield('CR, CO');
          QueryModal.verifyMarcValueHint(lengthHint('00-01', 2));
          QueryModal.verifyQueryAreaContent(
            `(MARC 007/00-01 in [CR, CO]) AND (${prefixCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 007/00-01'],
            rowsOf({ R2: 'cr', R8: 'co | sd', R10: 'cr' }),
          );

          // Step 11: Search 008 by "not in" at positions 07-10
          QueryModal.fillInMarcTag('008');
          QueryModal.fillInMarcPositionStart('07');
          QueryModal.fillInMarcPositionEnd('10');
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_IN);
          QueryModal.fillInMarcValueTextfield('2024, UUUU');
          QueryModal.verifyMarcValueHint(lengthHint('07-10', 4));
          QueryModal.verifyQueryAreaContent(
            `(MARC 008/07-10 not in [2024, UUUU]) AND (${prefixCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 008/07-10'],
            rowsOf({ R3: '2020', R5: '19uu', R6: '2001', R7: '2025', R11: '||||', R13: '2023' }),
          );

          // Step 12 (a): A range past the end of 008 is accepted and returns nothing
          QueryModal.fillInMarcPositionEnd('45');
          QueryModal.fillInMarcPositionStart('40');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('ABCDEF');
          QueryModal.verifyMarcValueHint(lengthHint('40-45', 6));
          QueryModal.verifyMarcValueWithoutError();
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          // Step 12 (b): A value shorter than the range blocks the query
          QueryModal.fillInMarcPositionStart('35');
          QueryModal.fillInMarcPositionEnd('42');
          QueryModal.fillInMarcValueTextfield('ENG');
          QueryModal.blurMarcValueTextfield();
          QueryModal.verifyMarcValueError(lengthHint('35-42', 8));
          QueryModal.testQueryDisabled();
          QueryModal.runQueryAndSaveDisabled();

          // Step 13 (a): A range only partly inside 008 is empty
          QueryModal.fillInMarcPositionStart('38');
          QueryModal.fillInMarcPositionEnd('41');
          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.selectValueFromSelect('True');
          QueryModal.verifyQueryAreaContent(
            `(MARC 008/38-41 is null/empty True) AND (${prefixCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 008/38-41'],
            rowsOf(sameValue(allRecords, '')),
          );

          // Step 13 (b): No record has a value in the range
          QueryModal.selectValueFromSelect('False');
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          // Step 13 (c): The part of the range which 008 does have is not matched
          QueryModal.selectOperator(QUERY_OPERATIONS.START_WITH);
          QueryModal.fillInMarcValueTextfield(withBlanks('#d'));
          QueryModal.verifyMarcValueHint(patternHint('38-41', 4));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          // Step 13 (d): "not equal to" returns the records whose range is missing or only partly there
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_EQUAL);
          QueryModal.fillInMarcValueTextfield(withBlanks('#dk#'));
          QueryModal.verifyMarcValueHint(lengthHint('38-41', 4));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 008/38-41'],
            rowsOf(sameValue(allRecords, '')),
          );

          // Step 14 (a): Search by three blanks at positions 35-37
          QueryModal.fillInMarcPositionStart('35');
          QueryModal.fillInMarcPositionEnd('37');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield(withBlanks('###'));
          QueryModal.verifyMarcValueHint(lengthHint('35-37', 3));
          QueryModal.verifyQueryAreaContent(
            `(MARC 008/35-37 == ${withBlanks('###')}) AND (${prefixCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC 008/35-37'], rowsOf({ R10: '###' }));

          // Step 14 (b): Search by a partly blank value at positions 15-17
          QueryModal.fillInMarcPositionStart('15');
          QueryModal.fillInMarcPositionEnd('17');
          QueryModal.fillInMarcValueTextfield(withBlanks('fr#'));
          QueryModal.verifyMarcValueHint(lengthHint('15-17', 3));
          QueryModal.verifyQueryAreaContent(
            `(MARC 008/15-17 == ${withBlanks('fr#')}) AND (${prefixCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC 008/15-17'], rowsOf({ R2: 'fr#' }));

          // Step 15: Search by "not equal to" at positions 35-37
          QueryModal.fillInMarcPositionEnd('37');
          QueryModal.fillInMarcPositionStart('35');
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_EQUAL);
          QueryModal.fillInMarcValueTextfield('ENG');
          QueryModal.verifyMarcValueHint(lengthHint('35-37', 3));
          QueryModal.verifyQueryAreaContent(`(MARC 008/35-37 != ENG) AND (${prefixCondition})`);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC 008/35-37'], rows008Positions35To37);

          // Step 16: Click "Run query & save", then "View updated list"
          QueryModal.clickRunQueryAndSave();
          QueryModal.verifyClosed();
          Lists.verifyListSavedCalloutMessage(listName);
          Lists.verifyRefreshCompleteCallout(Object.keys(values008Positions35To37).length);
          Lists.viewUpdatedList();
          Lists.verifyQuery(`MARC 008/35-37 != ENG) AND (${prefixCondition}`);
          QueryModal.verifyResultTableRows('MARC 245', ['MARC 008/35-37'], rows008Positions35To37, {
            inBuildQueryForm: false,
          });

          // Step 17: Export the selected columns and check the downloaded file
          Lists.openActions();
          Lists.exportListVisibleColumns();
          Lists.verifyExportCallouts(listName);
          Lists.verifyExportedCsvMatchesResultTable(
            listName,
            'MARC 245',
            ['MARC 008/35-37'],
            rows008Positions35To37,
          );
        },
      );
    });
  });
});
