import Permissions from '../../../../support/dictionary/permissions';
import QueryModal, {
  QUERY_OPERATIONS,
  STRING_OPERATORS,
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

const testCaseId = 'C1599856';
const listName = `AT_${testCaseId}_List_${getRandomPostfix()}`;
const prefix = MarcPositionRecords.getPrefix(testCaseId);
const titles = MarcPositionRecords.getTitles(MARC_CONTROL_FIELD_RECORDS, prefix);
// Narrows the results to the records of this run, the condition is kept as the second row
const prefixCondition = `MARC 245 contains ${prefix}`;
// Control field values are written with '#' for a blank, the UI takes and shows a backslash instead
const withBlanks = (value) => value.replace(/#/g, '\\');
// Result table rows of the given records: the title followed by the value of the queried MARC column
const rowsOf = (valuesByRecord) => {
  return Object.fromEntries(
    Object.entries(valuesByRecord).map(([key, value]) => [titles[key], [withBlanks(value)]]),
  );
};

const field008ByRecord = {
  R1: '240115s2024####nyuabcdj#b###f001#1deng#d',
  R2: '240115s2024####fr#####eo##d#s######fre#d',
  R3: '240115m20209999xxua###aa#a#####0###mul#d',
  R4: '240115nuuuuuuuuxx######q###########und#d',
  R5: '240115s19uu####nyusyang#ab#######n#zxx#d',
  R6: '240115c20019999nyumr#p#o#####0###a0eng#d',
  R7: '250301s2025####xxu120#g##########vleng#d',
  R8: '240115s2024####nyunnn#j#######f##n#eng#d',
  R9: '240115s2024####xxkabcdj#b###f0',
  R10: '240115s2024####xxu###########000#0#####d',
  R11: '240115s||||####xxu||||j||||||000|||eng#d',
  R12: '240115s2024####nyuabcdj#b###f001#1dund#d',
  R13: '240115s2023####xxu095#g##########mleng#d',
  R14: '240115s2024####xxu####j######000#0deng#d',
  R15: '240115s2024####xxu####j######000#0deng#d',
  R16: '240115s2024####xxu####j######000#0deng#d',
  R17: '240115s2024####xxu####j######000#0deng#d',
  R18: '240115s2024####xxu####j######000#0deng#d',
  R19: '240115s2024####xxu####j######000#0deng#d',
};
// R8 has two 006 fields and is left out by the "not equal to" condition on its first one
const field006ByRecord = {
  R1: 'aabcdjrbd##f001#1d',
  R2: 'm####eo##d#s######',
  R3: 'ea###aa#a#####0###',
  R4: 'p#####q###########',
  R5: 'csyang#ab#######n#',
  R6: 'smr#p#o#####0###a0',
  R7: 'g120#g##########vl',
  R9: 'aabcdj####',
  R10: 'a###########000#0#',
  R11: 'a||||j||||||000|||',
  R12: '',
  R13: '',
  R14: 'm####eo##d#s######',
  R15: '',
  R16: '',
  R17: '',
  R18: '',
  R19: '',
};
const recordsWithout006 = ['R12', 'R13', 'R15', 'R16', 'R17', 'R18', 'R19'];
const rowsWithout006 = rowsOf(Object.fromEntries(recordsWithout006.map((key) => [key, ''])));

const hint = 'Use \\ for each blank position';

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
        'C1599856 User can query Instances with MARC bibliographic by whole control fields 006, 007 and 008 (athena)',
        { tags: ['extendedPath', 'athena', 'C1599856'] },
        () => {
          // Step 1: Open the new list form and the query builder
          Lists.openNewListPane();
          Lists.setName(listName);
          Lists.selectRecordType(Lists.recordTypes.instancesWithMarcBibliographic);
          Lists.buildQuery();
          QueryModal.verify();

          // Step 2: Select "MARC bibliographic — MARC" and enter 008 in "Tag"
          QueryModal.selectField(MARC_BIB_FIELD_OPTION);
          QueryModal.fillInMarcTag('008');
          QueryModal.verifyMarcTagValue('008');
          QueryModal.verifyMarcIndicatorsAndSubfieldAbsent();
          QueryModal.verifyMarcPositionFields();
          QueryModal.verifyOperatorsList(STRING_OPERATORS);
          QueryModal.testQueryDisabled();

          // Step 3: Search for the whole 008 of R1 with another language, add the "245 contains" row
          const value008OfNoRecord = withBlanks('240115s2024####nyuabcdj#b###f001#1dger#d');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield(value008OfNoRecord);
          MarcPositionRecords.addPrefixFilterRow(prefix);
          QueryModal.verifyMarcValueHint(hint);
          QueryModal.verifyQueryAreaContent(
            `(MARC 008 == ${value008OfNoRecord}) AND (${prefixCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();

          // Step 4: Search for the short 008 of R9 in upper case
          QueryModal.fillInMarcValueTextfield(withBlanks('240115S2024####XXKABCDJ#B###F0'));
          QueryModal.verifyMarcValueHint(hint);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 008'],
            rowsOf({ R9: field008ByRecord.R9 }),
          );

          // Step 5: Change the operator to "contains", the value is only in the 008 of R2
          QueryModal.selectOperator(QUERY_OPERATIONS.CONTAINS);
          QueryModal.fillInMarcValueTextfield(withBlanks('eo##d#s'));
          QueryModal.verifyMarcValueHint(hint);
          QueryModal.verifyQueryAreaContent(
            `(MARC 008 contains ${withBlanks('eo##d#s')}) AND (${prefixCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 008'],
            rowsOf({ R2: field008ByRecord.R2 }),
          );

          // Step 6: Change the operator to "is null/empty" with "False", every record has 008
          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.verifySelectedValue('Select value');
          QueryModal.selectValueFromSelect('False');
          QueryModal.verifySelectedValue('False');
          QueryModal.verifyQueryAreaContent(
            `(MARC 008 is null/empty False) AND (${prefixCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC 008'], rowsOf(field008ByRecord));

          // Step 7: Change the tag to 007, search by "contains"
          QueryModal.fillInMarcTag('007');
          QueryModal.selectOperator(QUERY_OPERATIONS.CONTAINS);
          QueryModal.fillInMarcValueTextfield(withBlanks('j#ca'));
          QueryModal.verifyMarcValueHint(hint);
          QueryModal.verifyMarcIndicatorsAndSubfieldAbsent();
          QueryModal.verifyMarcPositionFields();
          QueryModal.verifyQueryAreaContent(
            `(MARC 007 contains ${withBlanks('j#ca')}) AND (${prefixCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows(
            'MARC 245',
            ['MARC 007'],
            rowsOf({ R3: 'aj#canzn', R9: 'aj#ca' }),
          );

          // Step 8: Change the operator to "starts with", only one of the 007 fields of R8 starts with "s"
          QueryModal.selectOperator(QUERY_OPERATIONS.START_WITH);
          QueryModal.fillInMarcValueTextfield('s');
          QueryModal.verifyMarcValueHint(hint);
          QueryModal.testQueryAndWaitForResults();
          // The order of the values of the two 007 fields in the cell is not defined
          QueryModal.verifyResultTableColumnValues(titles.R8, 'MARC 007', [
            withBlanks('co#nga---mnuau'),
            withBlanks('sd#fsngnnmnnne'),
          ]);
          QueryModal.verifyNumberOfRowsInPreviewTable(1);

          // Step 9: Change the tag to 006, search by "not equal to" with one of the 006 values of R8
          const value006OfR8 = withBlanks('a####j######000#1d');
          QueryModal.fillInMarcTag('006');
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_EQUAL);
          QueryModal.fillInMarcValueTextfield(value006OfR8);
          QueryModal.verifyMarcValueHint(hint);
          QueryModal.verifyMarcIndicatorsAndSubfieldAbsent();
          QueryModal.verifyMarcPositionFields();
          QueryModal.verifyQueryAreaContent(
            `(MARC 006 != ${value006OfR8}) AND (${prefixCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC 006'], rowsOf(field006ByRecord));

          // Step 10: Change the operator to "is null/empty" with "True"
          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.verifySelectedValue('Select value');
          QueryModal.selectValueFromSelect('True');
          QueryModal.verifySelectedValue('True');
          QueryModal.verifyQueryAreaContent(
            `(MARC 006 is null/empty True) AND (${prefixCondition})`,
          );
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyResultTableRows('MARC 245', ['MARC 006'], rowsWithout006);

          // Step 11: Click "Run query & save", then "View updated list"
          QueryModal.clickRunQueryAndSave();
          QueryModal.verifyClosed();
          Lists.verifyListSavedCalloutMessage(listName);
          Lists.verifyRefreshCompleteCallout(recordsWithout006.length);
          Lists.viewUpdatedList();
          Lists.verifyQuery(`MARC 006 is null/empty True) AND (${prefixCondition}`);
          QueryModal.verifyResultTableRows('MARC 245', ['MARC 006'], rowsWithout006, {
            inBuildQueryForm: false,
          });

          // Step 12: Export the selected columns and check the downloaded file
          Lists.openActions();
          Lists.exportListVisibleColumns();
          Lists.verifyExportCallouts(listName);
          Lists.verifyExportedCsvMatchesResultTable(
            listName,
            'MARC 245',
            ['MARC 006'],
            rowsWithout006,
          );
        },
      );
    });
  });
});
