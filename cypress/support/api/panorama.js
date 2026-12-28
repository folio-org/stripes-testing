Cypress.Commands.add('getPanoramaSettings', (key, { failOnStatusCode = true } = {}) => {
  return cy.okapiRequest({
    method: 'GET',
    path: 'panorama/settings',
    searchParams: { key },
    isDefaultSearchParamsRequired: false,
    failOnStatusCode,
  });
});

Cypress.Commands.add('getPanoramaDashboards', ({ failOnStatusCode = true } = {}) => {
  return cy.okapiRequest({
    method: 'GET',
    path: 'dashboards',
    isDefaultSearchParamsRequired: false,
    failOnStatusCode,
  });
});

Cypress.Commands.add(
  'getPanoramaDashboardEmbed',
  (folioDashboardId, { failOnStatusCode = true } = {}) => {
    return cy.okapiRequest({
      method: 'GET',
      path: `dashboards/${folioDashboardId}/embed`,
      isDefaultSearchParamsRequired: false,
      failOnStatusCode,
    });
  },
);
