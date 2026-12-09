import getRandomPostfix, { getRandomLetters } from '../utils/stringTools';
import { REQUEST_METHOD } from '../constants';

Cypress.Commands.add('getAuthorityHeadingsUpdatesViaAPI', (startDate, endDate, limit = '100') => {
  cy.okapiRequest({
    method: 'GET',
    path: 'links/stats/authority',
    searchParams: {
      action: 'UPDATE_HEADING',
      fromDate: `${startDate}T00:00:00.000Z`,
      toDate: `${endDate}T23:59:59.000Z`,
      limit,
    },
    isDefaultSearchParamsRequired: false,
  }).then(({ body }) => {
    return body.stats;
  });
});

Cypress.Commands.add('getAuthoritySourceFilesViaAPI', (searchParams = { limit: 1000 }) => {
  cy.okapiRequest({
    method: 'GET',
    path: 'authority-source-files',
    searchParams,
    isDefaultSearchParamsRequired: false,
  });
});

Cypress.Commands.add('getAuthoritySourceFileIdViaAPI', (authorityFileName) => {
  cy.getAuthoritySourceFilesViaAPI({ query: `name="${authorityFileName}"` }).then(({ body }) => {
    return body?.authoritySourceFiles?.[0]?.id;
  });
});

Cypress.Commands.add('getAuthoritySourceFileDataViaAPI', (authorityFileName) => {
  cy.getAuthoritySourceFilesViaAPI({ query: `name="${authorityFileName}"` }).then(({ body }) => {
    Cypress.env('authoritySourceFiles', body.authoritySourceFiles);
    return cy.wrap(body.authoritySourceFiles[0]);
  });
});

Cypress.Commands.add('getAuthoritySourceFileDataByIdViaAPI', (authorityFileId) => {
  cy.okapiRequest({
    method: REQUEST_METHOD.GET,
    path: `authority-source-files/${authorityFileId}`,
    isDefaultSearchParamsRequired: false,
  }).then(({ body }) => {
    return body;
  });
});

Cypress.Commands.add(
  'createAuthoritySourceFileUsingAPI',
  (
    prefix,
    startWithNumber,
    sourceName,
    isActive = true,
    baseURL = null,
    ignoreErrors = false,
    sourceType = 'Local',
  ) => {
    cy.okapiRequest({
      method: 'POST',
      path: 'authority-source-files',
      body: {
        baseUrl: baseURL,
        code: prefix,
        hridManagement: {
          startNumber: startWithNumber,
        },
        name: sourceName,
        selectable: isActive,
        source: sourceType,
      },
      failOnStatusCode: !ignoreErrors,
      isDefaultSearchParamsRequired: false,
    }).then(({ body }) => body.id);
  },
);

// quickMARC maps a new record's 001/010 prefix to a source file using mod-source-record-manager's cached
// mapping parameters, refreshed only after 60 s without any access. Checks now, then twice more 70 s apart
// (polling more often would keep the stale cache alive). Get a token for the right tenant before calling.
Cypress.Commands.add('waitForAuthoritySourceFileInMappingViaAPI', (sourceFileId, attempt = 1) => {
  const maxAttempts = 3;
  cy.okapiRequest({
    path: 'mapping-metadata/type/marc-authority',
    isDefaultSearchParamsRequired: false,
  }).then(({ body }) => {
    const sourceFiles = JSON.parse(body.mappingParams).authoritySourceFiles || [];
    const isFound = sourceFiles.some(({ id }) => id === sourceFileId);
    cy.log(
      `Source file ${sourceFileId} in quickMARC mapping parameters (check ${attempt}/${maxAttempts}): ${isFound}`,
    );
    if (isFound) return;
    if (attempt === maxAttempts) {
      throw new Error(
        `Authority source file ${sourceFileId} is not in the quickMARC mapping parameters after ` +
          `${maxAttempts} checks (stale mod-source-record-manager cache)`,
      );
    }
    cy.wait(70_000);
    cy.waitForAuthoritySourceFileInMappingViaAPI(sourceFileId, attempt + 1);
  });
});

Cypress.Commands.add('deleteAuthoritySourceFileViaAPI', (id, ignoreErrors = false) => {
  cy.okapiRequest({
    method: 'DELETE',
    path: `authority-source-files/${id}`,
    isDefaultSearchParamsRequired: false,
    failOnStatusCode: !ignoreErrors,
  }).then(({ status }) => {
    return status;
  });
});

Cypress.Commands.add(
  'setActiveAuthoritySourceFileViaAPI',
  (authorityFileId, version, isActive = true) => {
    cy.okapiRequest({
      method: REQUEST_METHOD.PATCH,
      path: `authority-source-files/${authorityFileId}`,
      body: {
        id: authorityFileId,
        selectable: isActive,
        _version: version,
      },
      isDefaultSearchParamsRequired: false,
    });
  },
);

Cypress.Commands.add(
  'updateBaseUrlInAuthoritySourceFileViaAPI',
  (authorityFileId, version, newBaseUrl) => {
    cy.okapiRequest({
      method: REQUEST_METHOD.PATCH,
      path: `authority-source-files/${authorityFileId}`,
      body: {
        id: authorityFileId,
        baseUrl: newBaseUrl,
        _version: version,
      },
      isDefaultSearchParamsRequired: false,
    });
  },
);

Cypress.Commands.add(
  'createAuthoritySourceFileViaAPI',
  ({
    name = `Test auth source file ${getRandomPostfix()}`,
    code = getRandomLetters(8),
    type = 'Test',
    baseUrl = `http://id.loc.gov/authorities/${getRandomLetters(8)}/`,
  } = {}) => {
    cy.okapiRequest({
      method: 'POST',
      path: 'authority-source-files',
      body: {
        name,
        code,
        type,
        baseUrl,
        source: 'local',
      },
      isDefaultSearchParamsRequired: false,
    }).then(({ body }) => {
      cy.wrap(body).as('body');
      // wait for source file to be fully created on back-end side
      cy.wait(2000);
    });
    return cy.get('@body');
  },
);

Cypress.Commands.add('createMarcAuthorityViaAPI', (LDR, fields) => {
  cy.okapiRequest({
    path: 'records-editor/records',
    method: 'POST',
    isDefaultSearchParamsRequired: false,
    body: {
      _actionType: 'create',
      leader: LDR,
      fields,
      suppressDiscovery: false,
      marcFormat: 'AUTHORITY',
    },
  }).then(({ status, body }) => {
    expect(status).to.eq(201);
    return body.externalId;
  });
});

Cypress.Commands.add('getAuthoritiesCountViaAPI', () => {
  cy.okapiRequest({
    method: 'GET',
    path: 'authority-storage/authorities?limit=1',
    isDefaultSearchParamsRequired: false,
  }).then(({ body }) => {
    return body.totalRecords;
  });
});

Cypress.Commands.add('getAuthoritiesSearchIndexCountViaAPI', () => {
  cy.okapiRequest({
    method: 'GET',
    path: 'search/authorities?limit=1&query=cql.allRecords=1',
    isDefaultSearchParamsRequired: false,
  }).then(({ body }) => {
    return body.totalRecords;
  });
});

Cypress.Commands.add('getAuthoritiesPersonalNameCountViaAPI', () => {
  cy.okapiRequest({
    method: 'GET',
    path: 'browse/authorities?query=(headingRef>="a" or headingRef<"a") and isTitleHeadingRef==false and headingType==("Personal Name")&limit=2',
    isDefaultSearchParamsRequired: false,
  }).then(({ body }) => {
    return body.totalRecords;
  });
});

Cypress.Commands.add('createFailedLinkedBibUpdatesReportViaAPI', () => {
  cy.okapiRequest({
    method: 'POST',
    path: 'data-export-spring/jobs',
    body: {
      type: 'FAILED_LINKED_BIB_UPDATES',
      description: 'List of controlled bibliographic fields failed to update',
      outputFormat: 'Failed updates: Linked bibliographic fields (CSV)',
      exportTypeSpecificParameters: {},
    },
    isDefaultSearchParamsRequired: false,
  }).then(({ body }) => {
    return body;
  });
});

Cypress.Commands.add('getSrsRecordsByAuthorityId', (instanceId) => {
  cy.okapiRequest({
    method: REQUEST_METHOD.GET,
    path: `source-storage/records/${instanceId}/formatted`,
    searchParams: {
      idType: 'AUTHORITY',
    },
    isDefaultSearchParamsRequired: false,
  }).then(({ body }) => {
    return body;
  });
});
