import {
  Accordion,
  HTML,
  MultiSelect,
  MultiSelectOption,
  Section,
  matching,
} from '../../../../interactors';
import { ITEM_STATUS_NAMES } from '../../constants';
import { getRandomLetters } from '../../utils/stringTools';
import InventoryInstance from './inventoryInstance';
import InventoryInstances from './inventoryInstances';

// Helpers shared by the specs of the search with "and", "or", "not" operators and double quotes
// (Inventory app - C825252, "Select instance" plugin - C825253)

// The facets of the "Instance" segment (the user of the cases has no permission to see
// "Staff suppress")
const MULTISELECT_FACETS = [
  'Effective location (item)',
  'Language',
  'Resource type',
  'Format',
  'Mode of issuance',
  'Nature of content',
  'Statistical code',
  'Instance status',
  'Tags',
];
const CHECKBOX_FACETS = ['Suppress from discovery', 'Source'];
const DATE_FACETS = ['Date range', 'Date created', 'Date updated'];

// The keys of the facets (in the responses) which are shown as the multiselects
const MULTISELECT_FACET_KEYS = [
  'items.effectiveLocationId',
  'languages',
  'instanceTypeId',
  'instanceFormatIds',
  'modeOfIssuanceId',
  'natureOfContentTermIds',
  'statisticalCodeIds',
  'statusId',
  'instanceTags',
];

// The responses of the search and of the facets requests of the UI (the status, the total, the
// facets). They are collected by the handlers of the intercepts which are registered once (the
// routes are not accumulated for every search), only the needed data is kept
const collected = { search: [], facets: [] };

const FACETS_URL_REGEXP = /\/search\/instances\/facets\?/;
const SEARCH_URL_REGEXP = /\/search\/instances\?/;

// Names of the facets of every segment (the "facet" parameter of the facets request)
const FACETS = {
  Instance: [
    'items.effectiveLocationId',
    'languages',
    'instanceTypeId',
    'instanceFormatIds',
    'modeOfIssuanceId',
    'natureOfContentTermIds',
    'staffSuppress',
    'discoverySuppress',
    'source',
    'statusId',
    'instanceTags',
    'statisticalCodeIds',
  ],
  Holdings: [
    'items.effectiveLocationId',
    'holdings.permanentLocationId',
    'holdings.discoverySuppress',
    'holdingsTags',
    'holdings.statisticalCodeIds',
    'holdings.sourceId',
    'holdings.holdingsTypeId',
  ],
  Item: [
    'items.status.name',
    'items.effectiveLocationId',
    'holdings.permanentLocationId',
    'items.materialTypeId',
    'items.discoverySuppress',
    'itemTags',
    'items.statisticalCodeIds',
  ],
};

// The queries which the UI sends for the search options (the same ones as in "Inventory" and in
// the "Select instance" plugin); {q} is the escaped search text
const KEYWORD_COMMON = 'keyword all "{q}" or isbn="{q}" or issn="{q}"';
const searchOptions = [
  {
    segment: 'Instance',
    name: 'Keyword (title, contributor, identifier, HRID, UUID)',
    cql: `${KEYWORD_COMMON} or hrid=="{q}" or id=="{q}" or identifiers.value="{q}"`,
  },
  { segment: 'Instance', name: 'Title (all)', cql: 'title all "{q}"' },
  {
    segment: 'Instance',
    name: 'Instance notes (all)',
    cql: 'notes.note all "{q}" or administrativeNotes all "{q}"',
  },
  {
    segment: 'Instance',
    name: 'Instance administrative notes',
    cql: 'administrativeNotes all "{q}"',
  },
  { segment: 'Instance', name: 'Subject', cql: 'subjects.value==/string "{q}"' },
  { segment: 'Instance', name: 'All', cql: 'cql.all="{q}"' },
  {
    segment: 'Holdings',
    name: 'Keyword (title, contributor, identifier, HRID, UUID)',
    cql: `${KEYWORD_COMMON} or holdings.hrid=="{q}" or holdings.id=="{q}" or identifiers.value="{q}"`,
  },
  { segment: 'Holdings', name: 'All', cql: 'cql.all="{q}"' },
  {
    segment: 'Holdings',
    name: 'Holdings notes (all)',
    cql: 'holdings.notes.note all "{q}" or holdings.administrativeNotes all "{q}"',
  },
  {
    segment: 'Holdings',
    name: 'Holdings administrative notes',
    cql: 'holdings.administrativeNotes all "{q}"',
  },
  {
    segment: 'Item',
    name: 'Keyword (title, contributor, identifier, HRID, UUID, barcode)',
    cql: `${KEYWORD_COMMON} or item.hrid=="{q}" or item.id=="{q}" or items.barcode=="{q}" or identifiers.value="{q}"`,
  },
  { segment: 'Item', name: 'All', cql: 'cql.all="{q}"' },
  {
    segment: 'Item',
    name: 'Item administrative notes',
    cql: 'item.administrativeNotes all "{q}"',
  },
  {
    segment: 'Item',
    name: 'Circulation notes',
    cql: 'item.circulationNotes.note all "{q}"',
  },
];

const getSearchOption = (segment, name) => {
  return searchOptions.find((option) => option.segment === segment && option.name === name);
};

const buildCql = (searchOption, queryText) => {
  return searchOption.cql.replaceAll('{q}', queryText.replaceAll('"', '\\"'));
};

const getFirstRecord = (path, collectionName, searchParams = { limit: 1 }) => {
  return cy
    .okapiRequest({ path, searchParams, isDefaultSearchParamsRequired: false })
    .then(({ body }) => body[collectionName][0]);
};

export default {
  searchOptions,
  getSearchOption,

  // The terms are unique for every run: the search finds (and the facets show) the own records
  getTerms() {
    return [`Romeo${getRandomLetters(8)}`, `Juliet${getRandomLetters(8)}`];
  },

  // The queries of the case: the operator in the middle and in the beginning of the query,
  // the whole query is in double quotes
  getQueries([firstTerm, secondTerm]) {
    return [
      { name: '"and" in the middle', text: `"${firstTerm} and ${secondTerm}"` },
      { name: '"or" in the middle', text: `"${firstTerm} or ${secondTerm}"` },
      { name: '"not" in the middle', text: `"${firstTerm} not ${secondTerm}"` },
      { name: '"and" in the beginning', text: `"and ${secondTerm}"` },
      { name: '"or" in the beginning', text: `"or ${secondTerm}"` },
      { name: '"not" in the beginning', text: `"not ${secondTerm}"` },
    ];
  },

  // Instance with Holdings and Item. All the fields which are searched by the search options
  // contain all the queries and the facets have the options.
  // The title of the Instance is "<titlePrefix> <the text of the queries>"
  // A twin Instance (the same Instance fields, without Holdings and Item) is created too: the
  // search finds 2 records, so the Instance detail view is not opened automatically (it is for a
  // single result and it makes the UI heavy)
  // Returns { title, instanceId, twinInstanceId, holdingsId, itemId }
  createTestRecords({ titlePrefix, queries }) {
    const text = queries.map(({ text: queryText }) => queryText.replaceAll('"', '')).join('. ');
    const title = `${titlePrefix} ${text}`;
    const reference = {};
    const tag = `at_search_operators_${getRandomLetters(6)}`;

    getFirstRecord('instance-types', 'instanceTypes', {
      limit: 1,
      query: 'source=rdacontent',
    }).then((record) => {
      reference.instanceTypeId = record.id;
    });
    getFirstRecord('instance-formats', 'instanceFormats').then((record) => {
      reference.instanceFormatId = record.id;
    });
    getFirstRecord('modes-of-issuance', 'issuanceModes').then((record) => {
      reference.modeOfIssuanceId = record.id;
    });
    getFirstRecord('nature-of-content-terms', 'natureOfContentTerms').then((record) => {
      reference.natureOfContentTermId = record.id;
    });
    getFirstRecord('instance-statuses', 'instanceStatuses').then((record) => {
      reference.instanceStatusId = record.id;
    });
    getFirstRecord('statistical-codes', 'statisticalCodes').then((record) => {
      reference.statisticalCodeId = record.id;
    });
    getFirstRecord('instance-note-types', 'instanceNoteTypes').then((record) => {
      reference.instanceNoteTypeId = record.id;
    });
    getFirstRecord('holdings-note-types', 'holdingsNoteTypes').then((record) => {
      reference.holdingsNoteTypeId = record.id;
    });
    getFirstRecord('holdings-types', 'holdingsTypes').then((record) => {
      reference.holdingsTypeId = record.id;
    });
    getFirstRecord('locations', 'locations', {
      limit: 1,
      query: '(isActive=true and name<>"AT_*" and name<>"auto*")',
    }).then((record) => {
      reference.locationId = record.id;
    });
    getFirstRecord('loan-types', 'loantypes', { limit: 1, query: 'name<>"AT_*"' }).then(
      (record) => {
        reference.loanTypeId = record.id;
      },
    );
    getFirstRecord('material-types', 'mtypes', { limit: 1, query: 'source=folio' }).then(
      (record) => {
        reference.materialTypeId = record.id;
      },
    );

    let instanceFields;
    let mainRecord;

    return cy
      .then(() => {
        instanceFields = {
          instanceTypeId: reference.instanceTypeId,
          instanceFormatIds: [reference.instanceFormatId],
          modeOfIssuanceId: reference.modeOfIssuanceId,
          natureOfContentTermIds: [reference.natureOfContentTermId],
          statusId: reference.instanceStatusId,
          statisticalCodeIds: [reference.statisticalCodeId],
          languages: ['eng'],
          tags: { tagList: [tag] },
          notes: [
            { instanceNoteTypeId: reference.instanceNoteTypeId, note: text, staffOnly: false },
          ],
          administrativeNotes: [text],
          subjects: queries.map(({ text: queryText }) => ({ value: queryText })),
        };

        return InventoryInstances.createFolioInstanceViaApi({
          instance: { ...instanceFields, title },
          holdings: [
            {
              permanentLocationId: reference.locationId,
              holdingsTypeId: reference.holdingsTypeId,
              statisticalCodeIds: [reference.statisticalCodeId],
              tags: { tagList: [tag] },
              notes: [
                {
                  holdingsNoteTypeId: reference.holdingsNoteTypeId,
                  note: text,
                  staffOnly: false,
                },
              ],
              administrativeNotes: [text],
            },
          ],
          items: [
            {
              status: { name: ITEM_STATUS_NAMES.AVAILABLE },
              materialType: { id: reference.materialTypeId },
              permanentLoanType: { id: reference.loanTypeId },
              statisticalCodeIds: [reference.statisticalCodeId],
              tags: { tagList: [tag] },
              administrativeNotes: [text],
              circulationNotes: [{ noteType: 'Check in', note: text, staffOnly: false }],
            },
          ],
        });
      })
      .then((instanceData) => {
        mainRecord = {
          title,
          instanceId: instanceData.instanceId,
          holdingsId: instanceData.holdings[0].id,
          itemId: instanceData.items[0].id,
        };

        return InventoryInstances.createFolioInstanceViaApi({
          instance: { ...instanceFields, title: `${title} twin` },
        });
      })
      .then((twinData) => {
        return { ...mainRecord, twinInstanceId: twinData.instanceId };
      });
  },

  // The records are searchable after they are indexed
  waitForInstancesIndexed(instanceIds) {
    const idsQuery = instanceIds.map((id) => `"${id}"`).join(' or ');

    cy.recurse(
      () =>
        cy.okapiRequest({
          path: 'search/instances',
          searchParams: { query: `id==(${idsQuery})` },
          isDefaultSearchParamsRequired: false,
        }),
      ({ body }) => body.totalRecords === instanceIds.length,
      { limit: 30, delay: 5_000, timeout: 180_000 },
    );
  },

  deleteTestRecords({ instanceId, twinInstanceId, holdingsId, itemId }) {
    cy.deleteItemViaApi(itemId);
    cy.deleteHoldingRecordViaApi(holdingsId);
    InventoryInstance.deleteInstanceViaApi(instanceId);
    InventoryInstance.deleteInstanceViaApi(twinInstanceId);
  },

  // The search request and the request of the facets which the UI sends (the facets of the
  // segment in one request), both have to be successful
  checkSearchAndFacetsViaApi(searchOption, queryText) {
    const cql = buildCql(searchOption, queryText);

    cy.okapiRequest({
      path: 'search/instances',
      searchParams: { limit: 100, query: `(${cql}) sortby title` },
      isDefaultSearchParamsRequired: false,
      failOnStatusCode: false,
    }).then(({ status, body }) => {
      expect(status, `search: ${searchOption.segment} / ${searchOption.name} / ${queryText}`).to.eq(
        200,
      );
      expect(body.instances, 'instances of the search response').to.be.an('array');
    });

    cy.okapiRequest({
      path: 'search/instances/facets',
      searchParams: { facet: FACETS[searchOption.segment].join(','), query: cql },
      isDefaultSearchParamsRequired: false,
      failOnStatusCode: false,
    }).then(({ status, body }) => {
      expect(status, `facets: ${searchOption.segment} / ${searchOption.name} / ${queryText}`).to.eq(
        200,
      );
      expect(body.facets, 'facets of the response').to.be.an('object');
    });
  },

  // ---------- UI: the responses of the search and of the facets ----------

  // Registers (once per test) the collectors of the responses of the search and of the facets
  // requests which the UI sends
  collectSearchAndFacetsResponses() {
    collected.search.length = 0;
    collected.facets.length = 0;

    cy.intercept('GET', SEARCH_URL_REGEXP, (request) => {
      request.continue((response) => {
        const { body } = response;
        collected.search.push({
          url: request.url,
          status: response.statusCode,
          total: body && body.totalRecords,
        });
      });
    });
    cy.intercept('GET', FACETS_URL_REGEXP, (request) => {
      request.continue((response) => {
        const { body } = response;
        collected.facets.push({
          url: request.url,
          status: response.statusCode,
          facets: body && body.facets,
        });
      });
    });
  },

  // Forget the responses of the previous search: the next ones are the responses of the next one
  resetCollectedResponses() {
    collected.search.length = 0;
    collected.facets.length = 0;
  },

  // The search finished: its responses are successful, the last one has the expected number of
  // the records. The check waits for the response, so the next search starts when the previous
  // one is completed
  verifySearchCompleted(expectedTotal) {
    // one assertion per check (not one per response): the command log stays short
    cy.wrap(collected.search, { log: false }).should((responses) => {
      const problems = responses
        .filter(({ status }) => status < 200 || status > 299)
        .map(({ url, status }) => `${status} ${url}`);
      if (!responses.length) problems.push('no search response');
      else if (responses[responses.length - 1].total !== expectedTotal) {
        problems.push(`total ${responses[responses.length - 1].total} instead of ${expectedTotal}`);
      }
      expect(problems, 'problems of the search').to.deep.equal([]);
    });
  },

  // Expands every facet of the "Instance" segment (scope - the filters pane of "Inventory" or the
  // "Select instance" modal). The facets requests are successful and every facet has the options
  // (the data of the responses). The dropdown of one of the multiselect facets (the facetIndex) is
  // opened: the options with the counters are shown. To keep the UI and the command log light:
  // the accordions are expanded in one command (not 3 commands for each accordion for each
  // search), and one dropdown is opened per check (not all of them)
  expandFacetsAndVerifyOptions({ scope = Section({ id: 'pane-filter' }), facetIndex = 0 } = {}) {
    collected.facets.length = 0;

    cy.then(() => {
      return [...MULTISELECT_FACETS, ...CHECKBOX_FACETS, ...DATE_FACETS].reduce(
        (previousAccordion, accordionName) => {
          return previousAccordion.then(async () => {
            const accordion = scope.find(Accordion(accordionName));
            const isOpen = await accordion.open();
            if (!isOpen) await accordion.clickHeader();
            await accordion.has({ open: true });
          });
        },
        Promise.resolve(),
      );
    });

    cy.wrap(collected.facets, { log: false }).should((responses) => {
      const problems = responses
        .filter(({ status }) => status < 200 || status > 299)
        .map(({ url, status }) => `${status} ${url}`);
      if (!responses.length) problems.push('no facets response');
      MULTISELECT_FACET_KEYS.forEach((key) => {
        const hasOptions = responses.some(({ facets }) => {
          return facets && facets[key] && facets[key].values && facets[key].values.length > 0;
        });
        if (!hasOptions) problems.push(`no options of the facet ${key}`);
      });
      expect(problems, 'problems of the facets').to.deep.equal([]);
    });

    const accordionName = MULTISELECT_FACETS[facetIndex % MULTISELECT_FACETS.length];
    cy.do(scope.find(Accordion(accordionName)).find(MultiSelect()).open());
    // the dropdown list is not inside the accordion in the "Select instance" modal; only one
    // dropdown is open
    cy.expect(MultiSelectOption({ text: matching(/.{1,}(\d{1,})/) }).exists());
    cy.do(scope.find(Accordion(accordionName)).find(MultiSelect()).close());
    CHECKBOX_FACETS.forEach((checkboxFacetName) => {
      cy.expect(
        scope.find(Accordion(checkboxFacetName)).find(HTML('No matching options')).absent(),
      );
    });
  },
};
