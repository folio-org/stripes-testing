Cypress.Commands.add('postEdgeErm', () => {
  cy.log('Edge API call: POST /erm/license-terms/batch');
  cy.request({
    method: 'POST',
    url: `${Cypress.env('EDGE_HOST')}/erm/license-terms/batch?apikey=${Cypress.env(
      'EDGE_API_KEY',
    )}`,
    body: JSON.stringify({ ids: ['58251-22551'] }),
    headers: {
      'user-agent': 'FSE_AQA_Suite',
      'Content-type': 'application/json',
    },
    log: false,
  });
});

Cypress.Commands.add('getEdgeRtac', (instanceId) => {
  cy.log('Edge API call: GET /prod/rtac/folioRTAC');
  cy.request({
    method: 'GET',
    url: `${Cypress.env('EDGE_HOST')}/prod/rtac/folioRTAC?apikey=${Cypress.env(
      'EDGE_API_KEY',
    )}&mms_id=${instanceId}`,
    headers: {
      'user-agent': 'FSE_AQA_Suite',
      'Content-type': 'application/json',
    },
    log: false,
  });
});

Cypress.Commands.add('postEdgeOrders', () => {
  cy.log('Edge API call: POST /orders/validate?type=GOBI');
  cy.request({
    method: 'POST',
    url: `${Cypress.env('EDGE_HOST')}/orders/validate?apikey=${Cypress.env(
      'EDGE_API_KEY',
    )}&type=GOBI`,
    headers: {
      'user-agent': 'FSE_AQA_Suite',
    },
    body: ' ',
    log: false,
  });
});

Cypress.Commands.add('postEdgeNcip', (requestBody) => {
  cy.log('Edge API call: POST /ncip');
  cy.request({
    method: 'POST',
    url: `${Cypress.env('EDGE_HOST')}/ncip?apikey=${Cypress.env('EDGE_API_KEY')}`,
    headers: {
      'user-agent': 'FSE_AQA_Suite',
    },
    body: requestBody,
    log: false,
  });
});

Cypress.Commands.add('getEdgePatron', () => {
  cy.log('Edge API call: GET /patron/account');
  cy.request({
    method: 'GET',
    url: `${Cypress.env('EDGE_HOST')}/patron/account/${Cypress.env(
      'diku_login',
    )}?apikey=${Cypress.env(
      'EDGE_API_KEY',
    )}&includeLoans=true&includeCharges=true&includeHolds=true`,
    failOnStatusCode: false,
    headers: {
      'user-agent': 'FSE_AQA_Suite',
    },
    log: false,
  });
});

Cypress.Commands.add('getEdgeOai', () => {
  cy.log('Edge API call: GET /oai?verb=Identify');
  cy.request({
    method: 'GET',
    url: `${Cypress.env('EDGE_HOST')}/oai?apikey=${Cypress.env('EDGE_API_KEY')}&verb=Identify`,
    headers: {
      'user-agent': 'FSE_AQA_Suite',
    },
    log: false,
  });
});

Cypress.Commands.add('postEdgeOrdersGobiIntegration', (requestBody) => {
  cy.log('Edge API call: POST /orders?type=GOBI');
  cy.request({
    method: 'POST',
    url: `${Cypress.env('EDGE_HOST')}/orders?type=GOBI&apiKey=${Cypress.env('EDGE_API_KEY')}`,
    headers: {
      'user-agent': 'FSE_AQA_Suite',
      'Content-type': 'application/xml',
    },
    body: requestBody,
    log: false,
  });
});

Cypress.Commands.add('postEdgeOrdersMosaicIntegration', () => {
  cy.log('Edge API call: GET /orders/validate?type=MOSAIC');
  cy.request({
    method: 'GET',
    url: `${Cypress.env('EDGE_HOST')}/orders/validate?type=MOSAIC&apikey=${Cypress.env('EDGE_API_KEY')}`,
    headers: {
      'user-agent': 'FSE_AQA_Suite',
    },
    log: false,
  });
});

Cypress.Commands.add('getEdgeDematicAsrItems', (externalStorageId) => {
  cy.log(`Edge API call: GET /asrService/asr/lookupNewAsrItems/${externalStorageId}`);
  cy.request({
    method: 'GET',
    url: `${Cypress.env('EDGE_HOST')}/asrService/asr/lookupNewAsrItems/${externalStorageId}?apikey=${Cypress.env('EDGE_API_KEY')}`,
    headers: {
      'user-agent': 'FSE_AQA_Suite',
      'Content-type': 'application/xml',
    },
    log: false,
  });
});

Cypress.Commands.add('getEdgeDematicAsrRequests', (externalStorageId) => {
  cy.log(`Edge API call: GET /asrService/asr/lookupAsrRequests/${externalStorageId}`);
  cy.request({
    method: 'GET',
    url: `${Cypress.env('EDGE_HOST')}/asrService/asr/lookupAsrRequests/${externalStorageId}?apikey=${Cypress.env('EDGE_API_KEY')}`,
    headers: {
      'user-agent': 'FSE_AQA_Suite',
      'Content-type': 'application/xml',
    },
    log: false,
  });
});

Cypress.Commands.add('getAllRemoteStorageConfigurations', () => {
  cy.okapiRequest({
    method: 'GET',
    path: 'remote-storage/configurations',
    isDefaultSearchParamsRequired: false,
  });
});
