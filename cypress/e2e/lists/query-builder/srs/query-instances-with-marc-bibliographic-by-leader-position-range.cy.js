import Permissions from '../../../../support/dictionary/permissions';
import QueryModal, { QUERY_OPERATIONS } from '../../../../support/fragments/bulk-edit/query-modal';
import InventoryInstances from '../../../../support/fragments/inventory/inventoryInstances';
import { Lists } from '../../../../support/fragments/lists/lists';
import MarcPositionRecords, {
  MARC_BIB_FIELD_OPTION,
  MARC_LEADER_RECORDS,
} from '../../../../support/fragments/lists/marc-position-records';
import TopMenu from '../../../../support/fragments/topMenu';
import Users from '../../../../support/fragments/users/users';
import FileManager from '../../../../support/utils/fileManager';
import getRandomPostfix from '../../../../support/utils/stringTools';

const testCaseId = 'C1599867';
const listName = `AT_${testCaseId}_List_${getRandomPostfix()}`;
const prefix = MarcPositionRecords.getPrefix(testCaseId);
const titles = MarcPositionRecords.getTitles(MARC_LEADER_RECORDS, prefix);
// Narrows the results to the records of this run, the condition stays in place for all steps
const prefixCondition = `MARC 245 contains ${prefix}`;
// A blank is written as '#' in the values, the UI takes and shows a backslash instead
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
const lengthHint = (range, width) => {
  return `Positions ${range} need ${width} characters (use \\ for each blank position)`;
};
const patternHint = (range, width) => {
  return `Positions ${range} hold ${width} characters (use \\ for each blank position)`;
};
const pick = (values, keys) => Object.fromEntries(keys.map((key) => [key, values[key]]));

// Leader values of the records at the queried ranges
const positions06To07 = {
  R1: 'am',
  R2: 'as',
  R3: 'jm',
  R4: 'em',
  R5: 'ca',
  R6: 'ti',
  R7: 'im',
  R8: 'da',
  R9: 'ms',
  R10: 'am',
};
const positions17To19 = {
  R1: '#i#',
  R2: '7a#',
  R3: 'uia',
  R4: '###',
  R5: '1cb',
  R6: '3ac',
  R7: '7i#',
  R8: '5a#',
  R9: 'u#a',
  R10: '4a#',
};
const rowsBothRanges = rowsOf(
  { R1: 'am', R10: 'am' },
  { R1: 'a', R10: 'a' },
  { R1: 'm', R10: 'm' },
);
const rowsStartingWithBlank = rowsOf(pick(positions17To19, ['R1', 'R4']));

let user;
let instanceIds;

describe('Lists', () => {
  describe('Query Builder', () => {
    describe('Instances with MARC bibliographic', () => {
      before('Create test data', () => {
        cy.getAdminToken();
        InventoryInstances.deleteFullInstancesByTitleViaApi(`AT_${testCaseId}`);
        MarcPositionRecords.importViaApi(MARC_LEADER_RECORDS, prefix).then((ids) => {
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
        'C1599867 User can query Instances with MARC bibliographic by a range of positions of the Leader (LDR) (athena)',
        { tags: ['extendedPath', 'athena', 'C1599867'] },
        () => {
          // Step 1: Open the new list form and the query builder
          Lists.openNewListPane();
          Lists.setName(listName);
          Lists.selectRecordType(Lists.recordTypes.instancesWithMarcBibliographic);
          Lists.buildQuery();
          QueryModal.verify();

          // Step 2: Search by LDR/06-07 "equals" with an upper case value, add the "245 contains" row
          QueryModal.selectField(MARC_BIB_FIELD_OPTION);
          QueryModal.fillInMarcTag('LDR');
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.fillInMarcPositionEnd('07');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('AM');
          MarcPositionRecords.addPrefixFilterRow(prefix);
          QueryModal.verifyMarcValueHint(lengthHint('06-07', 2));
          QueryModal.verifyQueryAreaContent(`(MARC LDR/06-07 == AM) AND (${prefixCondition})`);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/06-07'],
            rowsOf(pick(positions06To07, ['R1', 'R10'])),
          );

          // Step 3: Add the same condition as two single positions
          QueryModal.addNewRow(1);
          QueryModal.selectField(MARC_BIB_FIELD_OPTION, 2);
          QueryModal.fillInMarcTag('LDR', 2);
          QueryModal.fillInMarcPositionStart('06', 2);
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL, 2);
          QueryModal.fillInMarcValueTextfield('a', 2);
          QueryModal.addNewRow(2);
          QueryModal.selectField(MARC_BIB_FIELD_OPTION, 3);
          QueryModal.fillInMarcTag('LDR', 3);
          QueryModal.fillInMarcPositionStart('07', 3);
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL, 3);
          QueryModal.fillInMarcValueTextfield('m', 3);
          QueryModal.verifyMarcValueHint(hint('06'), 2);
          QueryModal.verifyMarcValueHint(hint('07'), 3);

          // A column is shown only for a queried range, so all three are checked before the range is removed
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/06-07', 'MARC LDR/06', 'MARC LDR/07'],
            rowsBothRanges,
          );

          QueryModal.clickGarbage(0);
          QueryModal.verifyQueryAreaContent(
            `(${prefixCondition}) AND (MARC LDR/06 == a) AND (MARC LDR/07 == m)`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/06', 'MARC LDR/07'],
            rowsOf({ R1: 'a', R10: 'a' }, { R1: 'm', R10: 'm' }),
          );

          // Remove both single position rows and set the first row back to LDR/06-07. The range condition was
          // removed above, so the remaining "245 contains" row is turned into it and then added again
          QueryModal.clickGarbage(2);
          QueryModal.clickGarbage(1);
          QueryModal.fillInMarcTag('LDR');
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.fillInMarcPositionEnd('07');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('AM');
          MarcPositionRecords.addPrefixFilterRow(prefix);
          QueryModal.verifyQueryAreaContent(`(MARC LDR/06-07 == AM) AND (${prefixCondition})`);

          // Step 4: Search by "not equal to", "in" and "not in"
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_EQUAL);
          QueryModal.fillInMarcValueTextfield('AM');
          QueryModal.verifyMarcValueHint(lengthHint('06-07', 2));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/06-07'],
            rowsOf(pick(positions06To07, ['R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8', 'R9'])),
          );

          QueryModal.selectOperator(QUERY_OPERATIONS.IN);
          QueryModal.fillInMarcValueTextfield('AM, AS');
          QueryModal.verifyMarcValueHint(lengthHint('06-07', 2));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/06-07'],
            rowsOf(pick(positions06To07, ['R1', 'R2', 'R10'])),
          );

          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_IN);
          QueryModal.fillInMarcValueTextfield('AM, AS, JM');
          QueryModal.verifyMarcValueHint(lengthHint('06-07', 2));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/06-07'],
            rowsOf(pick(positions06To07, ['R4', 'R5', 'R6', 'R7', 'R8', 'R9'])),
          );

          // Step 5: Search by "starts with" and "contains"
          QueryModal.selectOperator(QUERY_OPERATIONS.START_WITH);
          QueryModal.fillInMarcValueTextfield('A');
          QueryModal.verifyMarcValueHint(patternHint('06-07', 2));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/06-07'],
            rowsOf(pick(positions06To07, ['R1', 'R2', 'R10'])),
          );

          QueryModal.selectOperator(QUERY_OPERATIONS.CONTAINS);
          QueryModal.fillInMarcValueTextfield('M');
          QueryModal.verifyMarcValueHint(patternHint('06-07', 2));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/06-07'],
            rowsOf(pick(positions06To07, ['R1', 'R3', 'R4', 'R7', 'R9', 'R10'])),
          );

          // Step 6: Search by "is null/empty"
          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.verifySelectedValue('Select value');
          QueryModal.verifyMarcValueHintAbsent();
          QueryModal.selectValueFromSelect('True');
          QueryModal.verifySelectedValue('True');
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          QueryModal.selectValueFromSelect('False');
          QueryModal.verifySelectedValue('False');
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC LDR/06-07'], rowsOf(positions06To07));

          // Step 7: Search by "equals" for a value no record has and for a range up to position 22
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('ZZ');
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          const positions17To22 = withBlanks('#i#450');
          QueryModal.fillInMarcPositionEnd('22');
          QueryModal.fillInMarcPositionStart('17');
          QueryModal.fillInMarcValueTextfield(positions17To22);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/17-22'],
            rowsOf({ R1: '#i#450' }),
          );

          // Step 8: Search by blank positions at 17-19
          QueryModal.fillInMarcPositionEnd('19');
          QueryModal.fillInMarcValueTextfield(withBlanks('#i#'));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/17-19'],
            rowsOf(pick(positions17To19, ['R1'])),
          );

          QueryModal.fillInMarcValueTextfield(withBlanks('###'));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/17-19'],
            rowsOf(pick(positions17To19, ['R4'])),
          );

          QueryModal.selectOperator(QUERY_OPERATIONS.START_WITH);
          QueryModal.fillInMarcValueTextfield(withBlanks('#'));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC LDR/17-19'], rowsStartingWithBlank);

          QueryModal.selectOperator(QUERY_OPERATIONS.CONTAINS);
          QueryModal.fillInMarcValueTextfield(withBlanks('#'));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/17-19'],
            rowsOf(pick(positions17To19, ['R1', 'R2', 'R4', 'R7', 'R8', 'R9', 'R10'])),
          );

          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.selectValueFromSelect('True');
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          QueryModal.selectValueFromSelect('False');
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC LDR/17-19'], rowsOf(positions17To19));

          // Step 9: Search by "starts with" a blank, run the query and open the saved list
          QueryModal.selectOperator(QUERY_OPERATIONS.START_WITH);
          QueryModal.fillInMarcValueTextfield(withBlanks('#'));
          QueryModal.verifyMarcValueHint(patternHint('17-19', 3));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.clickRunQueryAndSave();
          QueryModal.verifyClosed();
          Lists.verifyListSavedCalloutMessage(listName);
          Lists.verifyRefreshCompleteCallout(Object.keys(rowsStartingWithBlank).length);
          Lists.viewUpdatedList();
          Lists.verifyQuery(
            `MARC LDR/17-19 starts with ${withBlanks('#')}) AND (${prefixCondition}`,
          );
          QueryModal.verifyResultTableRows('MARC 245', ['MARC LDR/17-19'], rowsStartingWithBlank, {
            inBuildQueryForm: false,
          });

          // Step 10: Export the selected columns and check the downloaded file
          Lists.openActions();
          Lists.exportListVisibleColumns();
          Lists.verifyExportCallouts(listName);
          Lists.verifyExportedCsvMatchesResultTable(
            listName,
            'MARC 245',
            ['MARC LDR/17-19'],
            rowsStartingWithBlank,
          );
        },
      );
    });
  });
});
