import TopMenu from '../../../support/fragments/topMenu';
import ReadingRoom from '../../../support/fragments/reading-room/readingRoom';
import ServicePoints from '../../../support/fragments/settings/tenant/servicePoints/servicePoints';
import UserEdit from '../../../support/fragments/users/userEdit';
import Modals from '../../../support/fragments/modals';

describe('fse-reading-room-access - UI (no data manipulation)', () => {
  before(() => {
    cy.getAdminToken().then(() => {
      ServicePoints.getViaApi({ limit: 1 }).then((servicePoints) => {
        const servicePointId = servicePoints[0].id;
        cy.getAdminUserId().then((adminUserId) => {
          cy.getUserServicePoints(adminUserId).then((servicePointsUsers) => {
            const existing = servicePointsUsers[0];
            if (existing) {
              // a default service point must be set, otherwise the "Select service
              // point" modal keeps appearing on login even if servicePointId is
              // already in servicePointsIds
              if (
                existing.servicePointsIds.includes(servicePointId) &&
                existing.defaultServicePointId
              ) {
                return;
              }
              UserEdit.changeServicePointPreferenceViaApi(
                adminUserId,
                [servicePointId],
                existing.defaultServicePointId || servicePointId,
              );
            } else {
              UserEdit.addServicePointViaApi(servicePointId, adminUserId, servicePointId);
            }
          });
        });
      });
    });
  });

  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.loginAsAdmin({
      path: TopMenu.readingRoom,
      waiter: () => {
        // close service point modal if it appears after login, before
        // waiting for the reading-room pane, since the modal blocks it
        Modals.closeModalWithEscapeIfAny();
        ReadingRoom.waitLoading();
      },
    });
    cy.allure().logCommandSteps();
  });

  it(
    `TC195705 - verify that reading-room page is displayed for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['fse', 'ui', 'reading-room', 'TC195705', 'sanity'] },
    () => {
      ReadingRoom.checkFieldsDisplayed();
    },
  );
});
