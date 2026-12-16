// first/last char visible, everything between masked with asterisks, e.g. "A********x"
const MASKED_SECRET_PATTERN = /^[^*\s]\*+[^*\s]$/;
const HEX_PATTERN = /^[0-9a-f]+$/i;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const collectStringValues = (value, acc = []) => {
  if (typeof value === 'string') {
    acc.push(value);
  } else if (Array.isArray(value)) {
    value.forEach((item) => collectStringValues(item, acc));
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach((item) => collectStringValues(item, acc));
  }
  return acc;
};

const asText = (body) => (typeof body === 'string' ? body : JSON.stringify(body));

describe('fse-panorama - API (read-only)', { retries: { runMode: 1 } }, () => {
  beforeEach(() => {
    // hide sensitive data from the report
    cy.allure().logCommandSteps(false);
    cy.getUserToken(Cypress.env('diku_login'), Cypress.env('diku_password'));
    cy.allure().logCommandSteps();
  });

  it(
    `FDOPS-7778 - Panorama settings are readable and secrets are masked for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'panorama', 'FDOPS-7778'] },
    () => {
      cy.getPanoramaSettings('sigma-config').then((response) => {
        cy.expect(response.status).to.eq(200);
        const maskedValues = collectStringValues(response.body).filter((value) => MASKED_SECRET_PATTERN.test(value));
        cy.expect(
          maskedValues,
          'at least one masked secret value in sigma-config',
        ).to.have.length.greaterThan(0);
      });
    },
  );

  it(
    `FDOPS-7779 - Unsupported panorama setting key is rejected for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'panorama', 'FDOPS-7779'] },
    () => {
      cy.getPanoramaSettings('not-a-real-key', { failOnStatusCode: false }).then((response) => {
        cy.expect(response.status).to.eq(501);
        cy.expect(asText(response.body)).to.include('SettingNotSupported');
      });
    },
  );

  it(
    `FDOPS-7780 - List panorama dashboards for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'panorama', 'FDOPS-7780'] },
    () => {
      cy.getPanoramaDashboards().then((response) => {
        cy.expect(response.status).to.eq(200);
        cy.expect(response.body).to.have.property('dashboards').that.is.an('array');
        cy.expect(response.body.totalRecords).to.be.a('number');
        response.body.dashboards.forEach((dashboard) => {
          cy.expect(dashboard.folioDashboardId).to.match(HEX_PATTERN);
          cy.expect(dashboard.folioDashboardId).to.not.match(UUID_PATTERN);
        });
      });
    },
  );

  it(
    `FDOPS-7781 - Get embed URL for a real panorama dashboard for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'panorama', 'FDOPS-7781'] },
    () => {
      cy.getPanoramaDashboards().then((listResponse) => {
        cy.expect(listResponse.status).to.eq(200);
        const [dashboard] = listResponse.body.dashboards || [];
        if (!dashboard) {
          cy.log('No dashboards returned, skipping embed URL check.');
          return;
        }
        cy.getPanoramaDashboardEmbed(dashboard.folioDashboardId).then((embedResponse) => {
          cy.expect(embedResponse.status).to.eq(200);
          cy.expect(embedResponse.body.embedding).to.be.a('string');
          const embedUrl = embedResponse.body.embedding;
          const embedHost = Cypress.env('SIGMA_EMBED_HOST');
          if (embedHost) {
            cy.expect(embedUrl).to.include(embedHost);
          } else {
            cy.log('SIGMA_EMBED_HOST is not configured, skipping embed host check.');
          }
          cy.expect(embedUrl).to.include(':jwt=');
          cy.expect(embedUrl).to.include('&:embed=true');
        });
      });
    },
  );

  it(
    `FDOPS-7782 - Embed URL for an invalid panorama dashboard id returns 404 for ${Cypress.config('baseUrl')} - ${Cypress.env('OKAPI_TENANT')}`,
    { tags: ['sanity', 'fse', 'api', 'panorama', 'FDOPS-7782'] },
    () => {
      cy.getPanoramaDashboardEmbed('non-existent-id', { failOnStatusCode: false }).then(
        (response) => {
          cy.expect(response.status).to.eq(404);
          cy.expect(asText(response.body)).to.include('DashboardNotFound');
        },
      );
    },
  );
});
