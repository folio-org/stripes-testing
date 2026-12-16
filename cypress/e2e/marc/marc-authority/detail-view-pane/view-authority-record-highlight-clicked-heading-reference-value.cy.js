import { MARC_AUTHORITY_BROWSE_OPTIONS } from '../../../../support/constants';
import Permissions from '../../../../support/dictionary/permissions';
import MarcAuthorities from '../../../../support/fragments/marcAuthority/marcAuthorities';
import MarcAuthorityBrowse from '../../../../support/fragments/marcAuthority/MarcAuthorityBrowse';
import MarcAuthority from '../../../../support/fragments/marcAuthority/marcAuthority';
import TopMenu from '../../../../support/fragments/topMenu';
import Users from '../../../../support/fragments/users/users';
import getRandomPostfix, { randomNDigitNumber } from '../../../../support/utils/stringTools';

describe('MARC', () => {
  describe('MARC Authority', () => {
    describe('Detail view pane', () => {
      const randomPostfix = getRandomPostfix();
      const titlePrefix = `AT_C350618_MarcAuthority_${randomPostfix}`;
      const naturalId = `350618${randomNDigitNumber(15)}`;
      // The browse query is the 1XX heading; the 4XX reference is a different value of the same
      // record, so the browse result list has an "Authorized" and a "Reference" row for it
      const authorizedHeading = `${titlePrefix} Chidao Jineiya`;
      const referenceHeading = `${titlePrefix} Jineiya, Chidao`;
      const browseOption = MARC_AUTHORITY_BROWSE_OPTIONS.PERSONAL_NAME;
      const permissions = [Permissions.uiMarcAuthoritiesAuthorityRecordView.gui];
      let user;
      let authorityId;

      before('Create user and test data', () => {
        cy.getAdminToken();
        MarcAuthorities.deleteMarcAuthorityByTitleViaAPI('C350618_');

        MarcAuthorities.createMarcAuthorityViaAPI('', naturalId, [
          { tag: '100', content: `$a ${authorizedHeading}`, indicators: ['1', '\\'] },
          { tag: '400', content: `$a ${referenceHeading}`, indicators: ['1', '\\'] },
        ]).then((createdRecordId) => {
          authorityId = createdRecordId;
          // The records are searched and browsed by the index, which is updated with a delay
          MarcAuthorities.waitForAuthoritiesInSearchViaApi([authorityId]);
        });

        cy.createTempUser(permissions).then((userProperties) => {
          user = userProperties;

          cy.login(user.username, user.password, {
            path: TopMenu.marcAuthorities,
            waiter: MarcAuthorities.waitLoading,
          });
          MarcAuthorities.switchToBrowse();
          MarcAuthorities.verifyBrowseTabIsOpened();
        });
      });

      after('Delete user and test data', () => {
        cy.getAdminToken(false);
        MarcAuthority.deleteViaAPI(authorityId, true);
        Users.deleteViaApi(user.userId);
      });

      it(
        'C350618 View authority record: Highlight the clicked "Heading/Reference" value that displays at the detail record (promin)',
        { tags: ['extendedPath', 'promin', 'C350618'] },
        () => {
          // Steps 1-3: select the browse option, enter the query, search - the records are shown
          MarcAuthorityBrowse.searchBy(browseOption, authorizedHeading);
          MarcAuthorities.verifyRecordFound(authorizedHeading);
          MarcAuthorities.verifyRecordFound(referenceHeading);

          // Step 4: click the "Authorized" heading - the detail view is opened and has the focus,
          // the 1XX value is highlighted in it, the row is selected in the result list
          MarcAuthorities.selectTitle(authorizedHeading);
          MarcAuthority.waitLoading();
          MarcAuthority.checkViewPaneInFocus();
          MarcAuthority.verifyValueHighlighted(authorizedHeading);
          MarcAuthorities.checkRowUpdatedAndHighlighted(authorizedHeading);

          // Step 5: click the "Reference" heading - the detail view is opened and has the focus,
          // the 4XX value is highlighted in it, the row is selected in the result list.
          // The focus moves to the detail view only when it opens (not when the record in the
          // already opened view is switched), so the view of Step 4 is closed first
          MarcAuthorities.closeMarcViewPane();
          MarcAuthorities.selectTitle(referenceHeading);
          MarcAuthority.waitLoading();
          MarcAuthority.checkViewPaneInFocus();
          MarcAuthority.verifyValueHighlighted(referenceHeading);
          MarcAuthorities.checkRowUpdatedAndHighlighted(referenceHeading);

          // Step 6: close the detail view; click on a row (not on its heading) - the row is
          // highlighted and the third pane stays closed
          MarcAuthorities.closeMarcViewPane();
          MarcAuthorities.selectBrowseRowWithoutOpening(authorizedHeading);

          // Step 7: click the heading of the highlighted row - the record is opened, the clicked
          // value is highlighted in the detail view
          MarcAuthorities.selectTitle(authorizedHeading);
          MarcAuthority.waitLoading();
          MarcAuthority.verifyValueHighlighted(authorizedHeading);
        },
      );
    });
  });
});
