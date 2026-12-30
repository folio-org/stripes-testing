import Permissions from '../../../../support/dictionary/permissions';
import QueryModal, {
  MARC_POSITION_RANGE_OPERATORS,
  QUERY_OPERATIONS,
  STRING_OPERATORS,
  STRING_STORES_UUID_OPERATORS,
} from '../../../../support/fragments/bulk-edit/query-modal';
import { Lists } from '../../../../support/fragments/lists/lists';
import { MARC_BIB_FIELD_OPTION } from '../../../../support/fragments/lists/marc-position-records';
import TopMenu from '../../../../support/fragments/topMenu';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix from '../../../../support/utils/stringTools';

const testCaseId = 'C1602467';
const listName = `AT_${testCaseId}_List_${getRandomPostfix()}`;
// A blank is written as '#' in the saved values, the UI takes and shows a backslash instead
const withBlanks = (value) => value.replace(/#/g, '\\');

const blankHint = 'Use \\ for each blank position';
const hint = (position) => `Position ${position} needs 1 character (use \\ for a blank)`;
const lengthHint = (range) => {
  return `Positions ${range} need 3 characters (use \\ for each blank position)`;
};
const patternHint = (range) => {
  return `Positions ${range} hold 3 characters (use \\ for each blank position)`;
};
const positionError = 'Enter a position from 00 to 99';
const leaderPositionError = 'The leader is only stored for positions 00-22';
const startMissingError = 'Enter a start position';
const endBeforeStartError = (start) => `Enter an end position after ${start}`;

// Conditions of the saved query, one row each
const savedRows = [
  {
    tag: '006',
    start: '6',
    end: '8',
    operator: QUERY_OPERATIONS.START_WITH,
    value: 'a',
    restored: { start: '06', end: '08' },
    query: 'MARC 006/06-08 starts with a',
  },
  {
    tag: '007',
    start: '9',
    operator: QUERY_OPERATIONS.EQUAL,
    value: 'a',
    restored: { start: '09' },
    query: 'MARC 007/09 == a',
  },
  {
    tag: '008',
    start: '35',
    end: '37',
    operator: QUERY_OPERATIONS.CONTAINS,
    value: 'eng',
    restored: { start: '35', end: '37' },
    query: 'MARC 008/35-37 contains eng',
  },
  {
    tag: 'LDR',
    start: '6',
    operator: QUERY_OPERATIONS.EQUAL,
    value: 'a',
    restored: { start: '06', startRequired: true },
    query: 'MARC LDR/06 == a',
  },
  {
    tag: '008',
    start: '35',
    end: '37',
    operator: QUERY_OPERATIONS.EQUAL,
    value: withBlanks('###'),
    restored: { start: '35', end: '37' },
    query: `MARC 008/35-37 == ${withBlanks('###')}`,
  },
  {
    tag: 'LDR',
    start: '17',
    operator: QUERY_OPERATIONS.EQUAL,
    value: withBlanks('#'),
    restored: { start: '17', startRequired: true },
    query: `MARC LDR/17 == ${withBlanks('#')}`,
  },
  {
    tag: '008',
    start: '06',
    end: '06',
    operator: QUERY_OPERATIONS.EQUAL,
    value: 's',
    // An end equal to the start is stored as the single position
    restored: { start: '06' },
    query: 'MARC 008/06 == s',
  },
];
const savedQuery = savedRows.map((row) => `(${row.query})`).join(' AND ');

// Types the value into an emptied box the way a user does, so the box limits the number of characters
const typePosition = (box, value) => {
  QueryModal.clearMarcTextField(box);
  QueryModal.typeInMarcTextField(box, value);
};
const enterTag = (tag) => {
  QueryModal.clearMarcTextField('tag');
  QueryModal.typeInMarcTextField('tag', tag);
  QueryModal.blurMarcTextField('tag');
};
const verifyValueBlocked = (message) => {
  QueryModal.blurMarcValueTextfield();
  QueryModal.verifyMarcValueError(message);
  QueryModal.testQueryDisabled();
  QueryModal.runQueryAndSaveDisabled();
};
const verifyValueAccepted = () => {
  // A length error appears only when the box is left
  QueryModal.blurMarcValueTextfield();
  QueryModal.verifyMarcValueWithoutError();
  QueryModal.testQueryDisabled(false);
};
const verifyOperatorHiddenAndQueryBlocked = () => {
  QueryModal.verifyEmptyOperator();
  QueryModal.testQueryDisabled();
};

let user;

describe('Lists', () => {
  describe('Query Builder', () => {
    describe('Instances with MARC bibliographic', () => {
      before('Create test data', () => {
        cy.getAdminToken();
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
        Users.deleteViaApi(user.userId);
      });

      it(
        'C1602467 Validate position inputs, operators and errors when query 006, 007, 008 and LDR MARC bibliographic fields of Instances with MARC bibliographic (athena)',
        { tags: ['extendedPath', 'athena', 'C1602467'] },
        () => {
          // Step 1: Open the new list form and the query builder
          Lists.openNewListPane();
          Lists.setName(listName);
          Lists.selectRecordType(Lists.recordTypes.instancesWithMarcBibliographic);
          Lists.buildQuery();
          QueryModal.verify();

          // Step 2: Select "MARC bibliographic — MARC"
          QueryModal.selectField(MARC_BIB_FIELD_OPTION);
          QueryModal.verifyMarcSelectorDisplayed();
          QueryModal.verifyMarcPositionFieldsAbsent();
          QueryModal.verifyEmptyOperator();

          // Step 3: Enter 006 in "Tag"
          QueryModal.fillInMarcTag('006');
          QueryModal.verifyMarcIndicatorsAndSubfieldAbsent();
          QueryModal.verifyMarcPositionFields();
          QueryModal.verifyOperatorColumn();
          QueryModal.verifySelectedOperator(STRING_OPERATORS.PLACEHOLDER);

          // Step 4: Check the operators of the whole field
          QueryModal.verifyOperatorsList(STRING_OPERATORS);

          // Step 5: Check the operators of a single position
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.verifyOperatorsList(STRING_STORES_UUID_OPERATORS);

          // Step 6: Check the operators of a range
          QueryModal.fillInMarcPositionEnd('08');
          QueryModal.verifyOperatorsList(MARC_POSITION_RANGE_OPERATORS);

          // Step 7: Clear "End position", then "Start position"
          QueryModal.fillInMarcPositionEnd('');
          QueryModal.verifyOperatorsList(STRING_STORES_UUID_OPERATORS);
          QueryModal.fillInMarcPositionStart('');
          QueryModal.verifyOperatorsList(STRING_OPERATORS);

          // Step 8: A single digit is padded when the box is left
          typePosition('position-from', '6');
          QueryModal.blurMarcTextField('position-from');
          typePosition('position-to', '8');
          QueryModal.blurMarcTextField('position-to');
          QueryModal.verifyMarcPositionFields({ start: '06', end: '08' });

          // Step 9: An end position lower than the start position
          QueryModal.fillInMarcPositionStart('10');
          QueryModal.fillInMarcPositionEnd('05');
          QueryModal.verifyMarcPositionError('to', endBeforeStartError('10'));
          verifyOperatorHiddenAndQueryBlocked();

          // Step 10 (a): An end position equal to the start position is the single position
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.fillInMarcPositionEnd('06');
          QueryModal.verifyMarcPositionFieldsWithoutError();
          QueryModal.verifyOperatorsList(STRING_STORES_UUID_OPERATORS);
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('a');
          QueryModal.verifyMarcValueHint(hint('06'));
          verifyValueAccepted();
          QueryModal.fillInMarcValueTextfield('ab');
          verifyValueBlocked(hint('06'));

          // Step 10 (b): The range of positions 06-07
          QueryModal.fillInMarcPositionEnd('07');
          QueryModal.verifyMarcPositionFieldsWithoutError();
          QueryModal.verifyOperatorsList(MARC_POSITION_RANGE_OPERATORS);

          // Step 11: An end position without a start position
          QueryModal.fillInMarcPositionStart('');
          QueryModal.verifyMarcPositionError('from', startMissingError);
          verifyOperatorHiddenAndQueryBlocked();
          QueryModal.verifyEmptyValue();

          // Step 12: Invalid and limit values of "Start position"
          QueryModal.fillInMarcPositionEnd('');
          ['a', '-1', '1.5'].forEach((invalidValue) => {
            typePosition('position-from', invalidValue);
            QueryModal.verifyMarcPositionError('from', positionError);
            QueryModal.verifyEmptyOperator();
          });
          // The box takes two characters, so 100 is cut to the valid position 10
          typePosition('position-from', '100');
          QueryModal.verifyMarcPositionFields({ start: '10' });
          QueryModal.verifyMarcPositionFieldsWithoutError();
          QueryModal.verifyOperatorsList(STRING_STORES_UUID_OPERATORS);
          ['99', '00'].forEach((validValue) => {
            typePosition('position-from', validValue);
            QueryModal.verifyMarcPositionFieldsWithoutError();
            QueryModal.verifyOperatorsList(STRING_STORES_UUID_OPERATORS);
          });

          // Step 13: The value is kept when the operator or the width changes
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('a');
          QueryModal.selectOperator(QUERY_OPERATIONS.IN);
          QueryModal.verifyMarcValueTextfield('a');
          QueryModal.fillInMarcPositionEnd('08');
          QueryModal.verifyOperatorsList(MARC_POSITION_RANGE_OPERATORS);
          QueryModal.verifyMarcValueTextfield('a');
          QueryModal.selectOperator(QUERY_OPERATIONS.CONTAINS);
          QueryModal.verifyMarcValueTextfield('a');
          QueryModal.fillInMarcPositionEnd('');
          QueryModal.verifyOperatorsList(STRING_STORES_UUID_OPERATORS);
          QueryModal.verifySelectedOperator(STRING_STORES_UUID_OPERATORS.PLACEHOLDER);
          QueryModal.verifyEmptyValue();

          // Step 14: Change "Tag" to 007
          QueryModal.fillInMarcTag('007');
          typePosition('position-from', '9');
          QueryModal.blurMarcTextField('position-from');
          QueryModal.verifyMarcPositionFields({ start: '09' });
          QueryModal.verifyOperatorsList(STRING_STORES_UUID_OPERATORS);

          // Step 15: Positions past the longest 007 are accepted
          ['23', '99'].forEach((position) => {
            QueryModal.fillInMarcPositionStart(position);
            QueryModal.verifyMarcPositionFieldsWithoutError();
            QueryModal.verifyOperatorsList(STRING_STORES_UUID_OPERATORS);
          });

          // Step 16: Change "Tag" to 008
          QueryModal.fillInMarcTag('008');
          typePosition('position-from', '7');
          QueryModal.blurMarcTextField('position-from');
          QueryModal.verifyMarcPositionFields({ start: '07' });
          QueryModal.verifyOperatorsList(STRING_STORES_UUID_OPERATORS);

          // Step 17: Positions past the end of 008 are accepted
          ['40', '45', '99'].forEach((position) => {
            QueryModal.fillInMarcPositionStart(position);
            QueryModal.verifyMarcPositionFieldsWithoutError();
            QueryModal.verifyOperatorsList(STRING_STORES_UUID_OPERATORS);
          });

          // Step 18: The Leader requires a start position
          QueryModal.fillInMarcTag('LDR');
          QueryModal.verifyMarcPositionFields({ startRequired: true });
          verifyOperatorHiddenAndQueryBlocked();
          QueryModal.runQueryAndSaveDisabled();

          // Step 19: An end position of the Leader without a start position
          QueryModal.fillInMarcPositionEnd('08');
          QueryModal.verifyMarcPositionError('from', startMissingError);
          verifyOperatorHiddenAndQueryBlocked();

          // Step 20: Operators of a Leader position and of a range
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.fillInMarcPositionEnd('');
          QueryModal.verifyOperatorsList(STRING_STORES_UUID_OPERATORS);
          QueryModal.fillInMarcPositionEnd('08');
          QueryModal.verifyOperatorsList(MARC_POSITION_RANGE_OPERATORS);

          // Step 21: Padding and end validation of the Leader
          QueryModal.fillInMarcPositionEnd('');
          typePosition('position-from', '6');
          QueryModal.blurMarcTextField('position-from');
          QueryModal.verifyMarcPositionFields({ start: '06', startRequired: true });
          QueryModal.fillInMarcPositionStart('07');
          QueryModal.fillInMarcPositionEnd('05');
          QueryModal.verifyMarcPositionError('to', endBeforeStartError('07'));
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.fillInMarcPositionEnd('06');
          QueryModal.verifyMarcPositionFieldsWithoutError();
          QueryModal.verifyOperatorsList(STRING_STORES_UUID_OPERATORS);
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('a');
          QueryModal.verifyMarcValueHint(hint('06'));

          // Step 22 (a): The Leader is stored up to position 22
          QueryModal.fillInMarcPositionEnd('');
          QueryModal.fillInMarcPositionStart('22');
          QueryModal.verifyMarcPositionFieldsWithoutError();
          QueryModal.verifyOperatorsList(STRING_STORES_UUID_OPERATORS);
          ['23', '24', '99'].forEach((position) => {
            QueryModal.fillInMarcPositionStart(position);
            QueryModal.verifyMarcPositionError('from', leaderPositionError);
            verifyOperatorHiddenAndQueryBlocked();
          });

          // Step 22 (b): A range ending past position 22
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.fillInMarcPositionEnd('23');
          QueryModal.verifyMarcPositionError('to', leaderPositionError);
          verifyOperatorHiddenAndQueryBlocked();

          // Step 23: Variants of the tag
          enterTag('ldr');
          QueryModal.verifyMarcTagValue('LDR');
          QueryModal.verifyMarcPositionFields({ startRequired: true });
          QueryModal.verifyEmptyOperator();
          enterTag('000');
          QueryModal.verifyMarcPositionFieldsAbsent();
          QueryModal.verifyMarcIndicatorsAndSubfieldAbsent();
          QueryModal.verifySelectedOperator(STRING_OPERATORS.PLACEHOLDER);
          enterTag('245');
          QueryModal.verifyMarcPositionFieldsAbsent();
          QueryModal.verifyMarcIndicatorsAndSubfieldValues();
          QueryModal.verifySelectedOperator(STRING_OPERATORS.PLACEHOLDER);

          // Step 24: Clearing the Leader start position hides the operator and the value
          QueryModal.fillInMarcTag('LDR');
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('a');
          QueryModal.fillInMarcPositionStart('');
          QueryModal.verifyEmptyOperator();
          QueryModal.verifyEmptyValue();
          QueryModal.testQueryDisabled();
          QueryModal.runQueryAndSaveDisabled();

          // Step 25 (a): "#" and a space are not blanks in a position value
          QueryModal.fillInMarcTag('008');
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          ['#', ' '].forEach((value) => {
            QueryModal.fillInMarcValueTextfield(value);
            verifyValueBlocked(hint('06'));
          });

          // Step 25 (b): Every value of a list is checked
          QueryModal.fillInMarcTag('006');
          QueryModal.fillInMarcPositionStart('00');
          QueryModal.selectOperator(QUERY_OPERATIONS.IN);
          QueryModal.fillInMarcValueTextfield('a, #');
          verifyValueBlocked(hint('00'));

          // Step 25 (c): A range value
          QueryModal.fillInMarcTag('008');
          QueryModal.fillInMarcPositionStart('35');
          QueryModal.fillInMarcPositionEnd('37');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          ['e#g', 'e g'].forEach((value) => {
            QueryModal.fillInMarcValueTextfield(value);
            verifyValueBlocked(lengthHint('35-37'));
          });

          // Step 25 (d): A Leader value
          QueryModal.fillInMarcTag('LDR');
          QueryModal.fillInMarcPositionStart('17');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('#');
          verifyValueBlocked(hint('17'));

          // Step 25 (e): A value of the whole field
          QueryModal.fillInMarcTag('007');
          QueryModal.selectOperator(QUERY_OPERATIONS.CONTAINS);
          ['j#ca', 'j ca'].forEach((value) => {
            QueryModal.fillInMarcValueTextfield(value);
            verifyValueBlocked(blankHint);
          });

          // Step 26 (a): In a data field a space is a space and a backslash is a literal character
          QueryModal.fillInMarcTag('245');
          QueryModal.fillInMarcSubfield('a');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          ['a b', 'a#b', 'a\\b'].forEach((value) => {
            QueryModal.fillInMarcValueTextfield(value);
            QueryModal.verifyMarcValueTextfield(value);
            verifyValueAccepted();
            QueryModal.verifyMarcValueHintAbsent();
          });

          // Step 26 (b): The blank rules do not apply to other control fields either
          QueryModal.fillInMarcTag('001');
          QueryModal.verifyMarcPositionFieldsAbsent();
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('a b');
          verifyValueAccepted();
          QueryModal.verifyMarcValueHintAbsent();

          // Step 27 (a): "equals" needs as many characters as the range is wide
          QueryModal.fillInMarcTag('008');
          QueryModal.fillInMarcPositionStart('35');
          QueryModal.fillInMarcPositionEnd('37');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          ['en', 'engl'].forEach((value) => {
            QueryModal.fillInMarcValueTextfield(value);
            verifyValueBlocked(lengthHint('35-37'));
          });
          QueryModal.fillInMarcValueTextfield('eng');
          verifyValueAccepted();

          // Step 27 (b): Every value of "in" and "not in" has to be as wide as the range
          QueryModal.selectOperator(QUERY_OPERATIONS.IN);
          QueryModal.fillInMarcValueTextfield('eng, en');
          verifyValueBlocked(lengthHint('35-37'));
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_IN);
          QueryModal.fillInMarcValueTextfield('eng, engl');
          verifyValueBlocked(lengthHint('35-37'));
          QueryModal.selectOperator(QUERY_OPERATIONS.IN);
          QueryModal.fillInMarcValueTextfield('eng, fre');
          verifyValueAccepted();

          // Step 27 (c): "contains" and "starts with" take up to as many characters as the range is wide
          QueryModal.selectOperator(QUERY_OPERATIONS.CONTAINS);
          QueryModal.fillInMarcValueTextfield('engl');
          verifyValueBlocked(patternHint('35-37'));
          ['e', 'en', 'eng'].forEach((value) => {
            QueryModal.fillInMarcValueTextfield(value);
            verifyValueAccepted();
          });
          QueryModal.selectOperator(QUERY_OPERATIONS.START_WITH);
          QueryModal.fillInMarcValueTextfield('engl');
          verifyValueBlocked(patternHint('35-37'));
          QueryModal.fillInMarcValueTextfield('eng');
          verifyValueAccepted();

          // Step 27 (d): A single position
          QueryModal.fillInMarcPositionEnd('');
          QueryModal.fillInMarcPositionStart('06');
          QueryModal.selectOperator(QUERY_OPERATIONS.EQUAL);
          QueryModal.fillInMarcValueTextfield('ab');
          verifyValueBlocked(hint('06'));
          QueryModal.fillInMarcValueTextfield('a');
          verifyValueAccepted();

          // Step 27 (e): The Leader follows the same rule
          QueryModal.fillInMarcTag('LDR');
          QueryModal.fillInMarcPositionStart('05');
          QueryModal.fillInMarcPositionEnd('07');
          QueryModal.selectOperator(QUERY_OPERATIONS.NOT_EQUAL);
          QueryModal.fillInMarcValueTextfield('ca');
          verifyValueBlocked(lengthHint('05-07'));
          QueryModal.fillInMarcValueTextfield('cas');
          verifyValueAccepted();

          // Step 27 (f): No length check for "is null/empty"
          QueryModal.fillInMarcTag('008');
          QueryModal.fillInMarcPositionStart('35');
          QueryModal.fillInMarcPositionEnd('37');
          QueryModal.selectOperator(QUERY_OPERATIONS.IS_NULL);
          QueryModal.selectValueFromSelect('True');
          QueryModal.verifySelectedValue('True');
          QueryModal.verifyMarcValueHintAbsent();
          QueryModal.testQueryDisabled(false);

          // Step 28: Build a query of seven conditions, run and save it
          savedRows.forEach(({ tag, start, end, operator, value }, row) => {
            if (row) {
              QueryModal.addNewRow(row - 1);
              QueryModal.selectField(MARC_BIB_FIELD_OPTION, row);
            }
            QueryModal.fillInMarcTag(tag, row);
            QueryModal.fillInMarcPositionStart(start, row);
            if (end) QueryModal.fillInMarcPositionEnd(end, row);
            QueryModal.selectOperator(operator, row);
            QueryModal.fillInMarcValueTextfield(value, row);
          });
          QueryModal.verifyQueryAreaContent(savedQuery);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();
          QueryModal.clickRunQueryAndSave();
          QueryModal.verifyClosed();
          Lists.verifyListSavedCalloutMessage(listName);

          // Step 29: Open the saved query for editing, check the restored rows and run it again
          Lists.verifyRefreshCompleteCallout(0);
          Lists.viewUpdatedList();
          Lists.openActions();
          Lists.editList();
          Lists.editQuery();
          QueryModal.exists();
          savedRows.forEach(({ tag, operator, value, restored }, row) => {
            QueryModal.verifySelectedField(MARC_BIB_FIELD_OPTION, row);
            QueryModal.verifyMarcTagValue(tag, row);
            QueryModal.verifyMarcPositionFields(restored, row);
            QueryModal.verifySelectedOperator(operator, row);
            QueryModal.verifyMarcValueTextfield(value, row);
          });
          QueryModal.verifyQueryAreaContent(savedQuery);
          QueryModal.testQueryAndWaitForResults();
          QueryModal.verifyQueryReturnsNoResults();
          QueryModal.clickRunQueryAndSave();
          QueryModal.verifyClosed();
          Lists.verifyListSavedCalloutMessage(listName);
        },
      );
    });
  });
});
