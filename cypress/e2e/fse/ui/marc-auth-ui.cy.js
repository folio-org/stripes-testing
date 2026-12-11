import TopMenu from '../../../support/fragments/topMenu';
import MarcAuthorities from '../../../support/fragments/marcAuthority/marcAuthorities';
import MarcAuthoritiesSearch from '../../../support/fragments/marcAuthority/marcAuthoritiesSearch';
import {
  DEFAULT_JOB_PROFILE_NAMES,
  APPLICATION_NAMES,
  REFERENCES_FILTER_CHECKBOXES,
} from '../../../support/constants';
import DataImport from '../../../support/fragments/data_import/dataImport';
import MarcAuthority from '../../../support/fragments/marcAuthority/marcAuthority';
import getRandomPostfix from '../../../support/utils/stringTools';
import Logs from '../../../support/fragments/data_import/logs/logs';
import TopMenuNavigation from '../../../support/fragments/topMenuNavigation';
import { loginAsAdminWithEnglishLocale } from '../../../support/fse/loginHelpers';

// accounts for records being created/updated between the API and UI reads
const COUNT_TOLERANCE = 5;

const withinTolerance = (apiCount, uiCount) => Math.abs(apiCount - uiCount) <= COUNT_TOLERANCE;

describe('fse-marc-authority - UI (no data manipulation)', () => {
  it(
    `TC195332 - verify that marc authority page is displayed for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'ui', 'marc-authorities', 'TC195332'] },
    () => {
      // both "Exclude see from" and "Exclude see from also" filters leave only "Authorized" records
      cy.getAdminToken();
      cy.okapiRequest({
        method: 'GET',
        path: 'search/authorities',
        searchParams: { query: 'keyword="*" and authRefType=="Authorized"', limit: 1 },
        isDefaultSearchParamsRequired: false,
      }).then(({ body }) => {
        const apiTotalRecords = body.totalRecords;

        if (!apiTotalRecords) {
          cy.log('No authority records found via API, skipping UI verification');
          return;
        }

        loginAsAdminWithEnglishLocale();
        TopMenuNavigation.openApp(APPLICATION_NAMES.MARC_AUTHORITY);
        MarcAuthorities.waitLoading();
        MarcAuthorities.searchBy('Keyword', '*');
        MarcAuthorities.waitResultsLoading();

        cy.intercept('GET', '/search/authorities?*').as('searchAuthorities');
        MarcAuthoritiesSearch.selectExcludeReferencesFilter(
          REFERENCES_FILTER_CHECKBOXES.EXCLUDE_SEE_FROM,
        );
        cy.wait('@searchAuthorities');
        MarcAuthoritiesSearch.selectExcludeReferencesFilter(
          REFERENCES_FILTER_CHECKBOXES.EXCLUDE_SEE_FROM_ALSO,
        );
        cy.wait('@searchAuthorities').then((interception) => {
          const uiTotalRecords = interception.response.body.totalRecords;

          cy.log(`search/authorities (API): ${apiTotalRecords}, UI results: ${uiTotalRecords}`);
          cy.wrap(withinTolerance(apiTotalRecords, uiTotalRecords)).should('be.true');
        });
      });
    },
  );
});

describe('fse-marc-authority - UI (data manipulation)', { retries: { runMode: 0 } }, () => {
  const jobProfileToRun = DEFAULT_JOB_PROFILE_NAMES.CREATE_AUTHORITY;
  const propertyName = 'authority';
  let fileName;
  const createdAuthorityIDs = [];

  beforeEach('Creating data', () => {
    fileName = `TC195688 testMarcFile.${getRandomPostfix()}.mrc`;
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.loginAsAdmin({
      path: TopMenu.dataImportPath,
      waiter: DataImport.waitLoading,
    });
  });

  afterEach('Deleting data', () => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getAdminToken();
    createdAuthorityIDs.forEach((id) => {
      MarcAuthority.deleteViaAPI(id);
    });
    cy.allure().logCommandSteps();
    createdAuthorityIDs.length = 0;
  });

  it(
    `TC195688 - check import of "MARC Authority" record ${Cypress.env('OKAPI_HOST')}`,
    { tags: ['nonProd', 'fse', 'ui', 'marc-authorities', 'fse-user-journey', 'TC195688'] },
    () => {
      DataImport.uploadFileViaApi(
        'corporate_name(prefix_in_010Sa)sc_02.mrc',
        fileName,
        jobProfileToRun,
      ).then((response) => {
        response.forEach((record) => {
          createdAuthorityIDs.push(record[propertyName].id);
        });
      });
      Logs.waitFileIsImported(fileName);
      Logs.checkJobStatus(fileName, 'Completed');
      Logs.openFileDetails(fileName);
      Logs.goToTitleLink('Apple Academic Press');
      Logs.checkAuthorityLogJSON([
        '"sourceFileId":',
        '"af045f2f-e851-4613-984c-4bc13430454a"',
        '"naturalId":',
        '"n2015002050"',
      ]);
    },
  );
});
