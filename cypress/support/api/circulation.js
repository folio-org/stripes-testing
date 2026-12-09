import uuid from 'uuid';

import getRandomPostfix from '../utils/stringTools';
import { CY_ENV, REQUEST_METHOD } from '../constants';

Cypress.Commands.add('createFixedDueDateSchedule', (body) => {
  cy.okapiRequest({
    method: REQUEST_METHOD.POST,
    path: 'fixed-due-date-schedule-storage/fixed-due-date-schedules',
    body: {
      description: 'Automation schedule description',
      id: uuid(),
      name: `Automation schedule ${getRandomPostfix()}`,
      ...body,
    },
  }).then((createdSchedule) => {
    Cypress.env(CY_ENV.FIXED_DUE_DATE_SCHEDULE, createdSchedule.body);

    return createdSchedule.body;
  });
});

Cypress.Commands.add('deleteFixedDueDateSchedule', (id) => {
  cy.okapiRequest({
    method: REQUEST_METHOD.DELETE,
    path: `fixed-due-date-schedule-storage/fixed-due-date-schedules/${id}`,
  });
});

Cypress.Commands.add('getCirculationRules', () => {
  cy.okapiRequest({
    method: REQUEST_METHOD.GET,
    path: 'circulation/rules',
  }).then((rules) => {
    Cypress.env(CY_ENV.CIRCULATION_RULES, rules.body);

    return rules.body;
  });
});

Cypress.Commands.add('updateCirculationRules', (body) => {
  cy.okapiRequest({
    method: REQUEST_METHOD.PUT,
    path: 'circulation/rules',
    body,
    isDefaultSearchParamsRequired: false,
    failOnStatusCode: false,
  }).then((response) => {
    return response;
  });
});

Cypress.Commands.add('createLoanPolicy', (policy) => {
  cy.okapiRequest({
    method: REQUEST_METHOD.POST,
    path: 'loan-policy-storage/loan-policies',
    body: {
      id: uuid(),
      name: `automation_loan_policy_${getRandomPostfix()}`,
      ...policy,
    },
  }).then((createdPolicy) => {
    Cypress.env(CY_ENV.LOAN_POLICY, createdPolicy.body);

    return createdPolicy.body;
  });
});

Cypress.Commands.add('deleteLoanPolicy', (id) => {
  cy.okapiRequest({
    method: REQUEST_METHOD.DELETE,
    path: `loan-policy-storage/loan-policies/${id}`,
  });
});

Cypress.Commands.add('getLoanPolicy', (searchParams) => {
  cy.okapiRequest({
    method: REQUEST_METHOD.GET,
    path: 'loan-policy-storage/loan-policies',
    searchParams,
  }).then((policy) => {
    Cypress.env(CY_ENV.LOAN_POLICY, policy.body.loanPolicies[0]);

    return policy.body.requestPolicies;
  });
});

Cypress.Commands.add('getRequestPolicy', (searchParams) => {
  cy.okapiRequest({
    method: REQUEST_METHOD.GET,
    path: 'request-policy-storage/request-policies',
    searchParams,
  }).then((policy) => {
    Cypress.env(CY_ENV.REQUEST_POLICY, policy.body.requestPolicies);

    return policy.body.requestPolicies;
  });
});

Cypress.Commands.add('getNoticePolicy', (searchParams) => {
  cy.okapiRequest({
    method: REQUEST_METHOD.GET,
    path: 'patron-notice-policy-storage/patron-notice-policies',
    searchParams,
  }).then((policy) => {
    Cypress.env(CY_ENV.NOTICE_POLICY, policy.body.patronNoticePolicies);

    return policy.body.patronNoticePolicies;
  });
});

Cypress.Commands.add('getOverdueFinePolicy', (searchParams) => {
  cy.okapiRequest({
    method: REQUEST_METHOD.GET,
    path: 'overdue-fines-policies',
    searchParams,
  }).then((policy) => {
    Cypress.env(CY_ENV.OVERDUE_FINE_POLICY, policy.body.overdueFinePolicies);

    return policy.body.overdueFinePolicies;
  });
});

Cypress.Commands.add('getLostItemFeesPolicy', (searchParams) => {
  cy.okapiRequest({
    method: REQUEST_METHOD.GET,
    path: 'lost-item-fees-policies',
    searchParams,
  }).then((policy) => {
    Cypress.env(CY_ENV.LOST_ITEM_FEES_POLICY, policy.body.lostItemFeePolicies);

    return policy.body.lostItemFeePolicies;
  });
});

Cypress.Commands.add('getLoanPoliciesViaApi', (searchParams) => {
  return cy
    .okapiRequest({
      method: REQUEST_METHOD.GET,
      path: 'loan-policy-storage/loan-policies',
      searchParams,
    })
    .then(({ body }) => body.loanPolicies);
});

Cypress.Commands.add('getLoansViaApi', (searchParams = { limit: 1 }) => {
  return cy.okapiRequest({
    method: REQUEST_METHOD.GET,
    path: 'circulation/loans',
    searchParams,
  });
});

Cypress.Commands.add('getLoanStorageRecordsViaApi', (searchParams = { limit: 1 }) => {
  return cy.okapiRequest({
    method: REQUEST_METHOD.GET,
    path: 'loan-storage/loans',
    searchParams,
  });
});

Cypress.Commands.add('getStaffSlipsViaApi', (searchParams = { limit: 50 }) => {
  return cy
    .okapiRequest({
      method: REQUEST_METHOD.GET,
      path: 'staff-slips-storage/staff-slips',
      searchParams,
    })
    .then(({ body }) => body.staffSlips);
});

Cypress.Commands.add('getByLoan', (loanStatus) => {
  const UpdatedUrl = encodeURI(
    `audit-data/circulation/logs?limit=1&offset=0&query=action==${loanStatus}`,
  );
  cy.okapiRequest({
    method: REQUEST_METHOD.GET,
    path: UpdatedUrl,
    isDefaultSearchParamsRequired: false,
  });
});

Cypress.Commands.add('getCirculationLogs', ({ failOnStatusCode, searchParams = {} } = {}) => {
  cy.okapiRequest({
    method: REQUEST_METHOD.GET,
    path: 'audit-data/circulation/logs',
    searchParams: {
      limit: 1000,
      ...searchParams,
    },
    isDefaultSearchParamsRequired: false,
    failOnStatusCode,
  });
});
