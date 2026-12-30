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

const testCaseId = 'C1599866';
const listName = `AT_${testCaseId}_List_${getRandomPostfix()}`;
const prefix = MarcPositionRecords.getPrefix(testCaseId);
const titles = MarcPositionRecords.getTitles(MARC_LEADER_RECORDS, prefix);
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
const hint = (position) => `Position ${position} needs 1 character (use \\ for a blank)`;
const pick = (values, keys) => Object.fromEntries(keys.map((key) => [key, values[key]]));

// Leader values of the records at the queried positions
const position06 = {
  R1: 'a',
  R2: 'a',
  R3: 'j',
  R4: 'e',
  R5: 'c',
  R6: 't',
  R7: 'i',
  R8: 'd',
  R9: 'm',
  R10: 'a',
};
const position07 = { R5: 'a', R6: 'i', R8: 'a' };
const position17 = {
  R1: '#',
  R2: '7',
  R3: 'u',
  R4: '#',
  R5: '1',
  R6: '3',
  R7: '7',
  R8: '5',
  R9: 'u',
  R10: '4',
};
const rowsNotLanguageMaterial = rowsOf(
  pick(position06, ['R3', 'R4', 'R5', 'R6', 'R7', 'R8', 'R9']),
);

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
        'C1599866 User can query Instances with MARC bibliographic by a single position of the Leader (LDR) (athena)',
        { tags: ['criticalPath', 'athena', 'C1599866'] },
        () => {
          // Step 1: Open the new list form and the query builder
          Lists.openNewListPane();
          Lists.setName(listName);
          Lists.selectRecordType(Lists.recordTypes.instancesWithMarcBibliographic);
          Lists.buildQuery();
          QueryModal.verify();

          // Step 2: Search by LDR/06 "equals" with an upper case value, add the "245 contains" row
          QueryModal.selectField(MARC_BIB_FIELD_OPTION);
          QueryModal.fillInMarcTag('LDR');
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('A');
          MarcPositionRecords.addPrefixFilterRow(prefix);
          QueryModal.verifyMarcValueHint(hint('06'));
          QueryModal.verifyQueryAreaContent(`(MARC LDR/06 == A) AND (${prefixCondition})`);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/06'],
            rowsOf(pick(position06, ['R1', 'R2', 'R10'])),
          );

          // Step 3: Search by "equals" at positions 06 and 17
          QueryModal.fillInMarcValueTextfield('m');
          QueryModal.verifyMarcValueHint(hint('06'));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/06'],
            rowsOf(pick(position06, ['R9'])),
          );

          QueryModal.fillInMarcPositionStart('17');
          QueryModal.fillInMarcValueTextfield(withBlanks('#'));
          QueryModal.verifyMarcValueHint(hint('17'));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/17'],
            rowsOf(pick(position17, ['R1', 'R4'])),
          );

          // Step 4: Search by "not equal to" at positions 06 and 09
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_EQUAL);
          QueryModal.fillInMarcValueTextfield('A');
          QueryModal.verifyMarcValueHint(hint('06'));
          QueryModal.verifyQueryAreaContent(`(MARC LDR/06 != A) AND (${prefixCondition})`);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC LDR/06'], rowsNotLanguageMaterial);

          QueryModal.fillInMarcPositionStart('09');
          QueryModal.fillInMarcValueTextfield('a');
          QueryModal.verifyMarcValueHint(hint('09'));
          QueryModal.verifyMarcValueWithoutError();
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          // Step 5: Search by "in" at position 06 and by "not in" at position 07
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.selectOperator(QUERY_OPERATIONS.IN);
          QueryModal.fillInMarcValueTextfield('A, T');
          QueryModal.verifyMarcValueHint(hint('06'));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/06'],
            rowsOf(pick(position06, ['R1', 'R2', 'R6', 'R10'])),
          );

          QueryModal.fillInMarcPositionStart('07');
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_IN);
          QueryModal.fillInMarcValueTextfield('M, S');
          QueryModal.verifyMarcValueHint(hint('07'));
          QueryModal.verifyQueryAreaContent(`(MARC LDR/07 not in [M, S]) AND (${prefixCondition})`);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC LDR/07'], rowsOf(position07));

          // Step 6: Search by "is null/empty" at position 06
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.verifySelectedValue('Select value');
          QueryModal.verifyMarcValueHintAbsent();
          QueryModal.selectValueFromSelect('True');
          QueryModal.verifySelectedValue('True');
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          QueryModal.selectValueFromSelect('False');
          QueryModal.verifySelectedValue('False');
          QueryModal.verifyQueryAreaContent(
            `(MARC LDR/06 is null/empty False) AND (${prefixCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC LDR/06'], rowsOf(position06));

          // Step 7: Search by a code which no record has
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('x');
          QueryModal.verifyMarcValueHint(hint('06'));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          // Step 8: Search by a blank at position 17
          QueryModal.fillInMarcPositionStart('17');
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_EQUAL);
          QueryModal.fillInMarcValueTextfield(withBlanks('#'));
          QueryModal.verifyMarcValueHint(hint('17'));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/17'],
            rowsOf(pick(position17, ['R2', 'R3', 'R5', 'R6', 'R7', 'R8', 'R9', 'R10'])),
          );

          QueryModal.selectOperator(QUERY_OPERATIONS.IN);
          QueryModal.fillInMarcValueTextfield(withBlanks('#, 1'));
          QueryModal.verifyMarcValueHint(hint('17'));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/17'],
            rowsOf(pick(position17, ['R1', 'R4', 'R5'])),
          );

          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_IN);
          QueryModal.fillInMarcValueTextfield(withBlanks('#, 7'));
          QueryModal.verifyMarcValueHint(hint('17'));
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC LDR/17'],
            rowsOf(pick(position17, ['R3', 'R5', 'R6', 'R8', 'R9', 'R10'])),
          );

          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.verifyMarcValueHintAbsent();
          QueryModal.selectValueFromSelect('True');
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          QueryModal.selectValueFromSelect('False');
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC LDR/17'], rowsOf(position17));

          // Step 9: Search by "not equal to" at position 06, run the query and open the saved list
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_EQUAL);
          QueryModal.fillInMarcValueTextfield('A');
          QueryModal.testQueryAndWaitForResults();
          QueryModal.clickRunQueryAndSave();
          QueryModal.verifyClosed();
          Lists.verifyListSavedCalloutMessage(listName);
          Lists.verifyRefreshCompleteCallout(Object.keys(rowsNotLanguageMaterial).length);
          Lists.viewUpdatedList();
          Lists.verifyQuery(`MARC LDR/06 != A) AND (${prefixCondition}`);
          QueryModal.verifyResultTableRows('MARC 245', ['MARC LDR/06'], rowsNotLanguageMaterial, {
            inBuildQueryForm: false,
          });

          // Step 10: Export the selected columns and check the downloaded file
          Lists.openActions();
          Lists.exportListVisibleColumns();
          Lists.verifyExportCallouts(listName);
          Lists.verifyExportedCsvMatchesResultTable(
            listName,
            'MARC 245',
            ['MARC LDR/06'],
            rowsNotLanguageMaterial,
          );
        },
      );
    });
  });
});
