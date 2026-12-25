import { Callout, KeyValue, Link, Pane } from '../../../interactors';
import {
  APPLICATION_NAMES,
  FUND_DISTRIBUTION_TYPES,
  INVOICE_STATUSES,
  INVOICE_VIEW_FIELDS,
} from '../../support/constants';
import CapabilitySets from '../../support/dictionary/capabilitySets';
import { Budgets } from '../../support/fragments/finance';
import { Invoices } from '../../support/fragments/invoices';
import NewOrganization from '../../support/fragments/organizations/newOrganization';
import Organizations from '../../support/fragments/organizations/organizations';
import ExchangeRateSource from '../../support/fragments/settings/finance/exchangeRateSource';
import TopMenu from '../../support/fragments/topMenu';
import TopMenuNavigation from '../../support/fragments/topMenuNavigation';
import { ExecutionFlowManager } from '../../support/utils';
import temporaryStaffUser from '../../support/utils/temporaryStaffUser';

const CASE_ID = 'C852071';
const FOREIGN_CURRENCY = 'UAH';
const AMOUNT = 20;

const UNSUPPORTED_CURRENCY =
  'The selected currency cannot be converted. Please configure an exchange rate provider that supports this currency.';
// Use the message element itself; parent text can also include accessible icon/button labels.
const unsupportedCurrencyMessage = () => cy.contains(UNSUPPORTED_CURRENCY);
const CALLOUT_SELECTOR = '[class^="calloutBase-"], [class^="toast-"]';
const CLOSE_CALLOUT_SELECTOR =
  '[data-test-callout-element-close-button], [data-testid="toast-close-btn"], button[icon="times"]';

const DETAILS = Pane({ id: 'pane-invoiceDetails' });
const RESULTS = Pane({ id: 'invoice-results-pane' });
const BATCH_CALCULATION = { method: 'POST', pathname: '**/finance/calculate-exchange-batch' };

const RESOURCE = {
  FINANCE: 'finance',
  INVOICE: 'invoice',
  INVOICE_LINE: 'invoiceLine',
  LOCALE: 'locale',
  PROVIDER: 'provider',
  RESTORATION_FAILURE: 'restorationFailure',
  STAFF: 'staff',
  VENDOR: 'vendor',
};

const log = (message) => cy.task('log', `${CASE_ID} | ${message}`);

const openInvoice = (number) => {
  Invoices.searchByNumber(number);
  cy.do(RESULTS.find(Link(number)).click());
};

describe('Invoices', () => {
  const flow = new ExecutionFlowManager();

  const staff = temporaryStaffUser({
    capabilitySets: [
      CapabilitySets.uiInvoiceInvoiceView,
      CapabilitySets.uiFinanceSettingsManage,
      CapabilitySets.uiFinanceSettingsExchangeRateSourceManage,
    ],
    emailDomain: 'example.invalid',
  });

  before('Prepare a funded open UAH invoice using the configured exchange provider', () => {
    flow.toCleanup(RESOURCE.STAFF, () => staff.cleanup());

    ExchangeRateSource.hideCredentialRequestLogs();
    cy.getAdminToken();

    flow
      .step((context) => {
        log(
          'Precondition 1. Configure the external exchange rate provider from env and verify a valid conversion',
        );

        cy.getTenantLocaleApi().then((settings) => {
          expect(
            Boolean(settings.locale && settings.currency && settings.currency !== FOREIGN_CURRENCY),
            'non-default UAH currency',
          ).to.equal(true);

          context.set(RESOURCE.LOCALE, settings);
        });

        ExchangeRateSource.prepareFromEnv().then((provider) => {
          expect(provider.providerTypeLabel, 'C852071 requires a Key required provider').to.equal(
            'Key required',
          );

          context.set(RESOURCE.PROVIDER, provider);
          return provider.install();
        });
      })
      .step((context) => {
        const { currency } = context.get(RESOURCE.LOCALE);

        return cy
          .okapiRequest({
            path: 'finance/exchange-rate',
            searchParams: { from: FOREIGN_CURRENCY, to: currency },
            isDefaultSearchParamsRequired: false,
            failOnStatusCode: false,
          })
          .then(({ status, body }) => {
            expect(status, 'configured provider supports UAH conversion').to.equal(200);
            expect(
              Number.isFinite(body.exchangeRate) && body.exchangeRate > 0,
              'valid exchange rate',
            ).to.equal(true);
          });
      })
      .step((context) => {
        log('Precondition 2. Create an active fund and current budget with money allocated');

        const { currency } = context.get(RESOURCE.LOCALE);

        const finance = Budgets.createBudgetWithFundLedgerAndFYViaApi({
          fiscalYear: { currency },
          budget: { allocated: 1000 },
        });

        context.set(RESOURCE.FINANCE, finance, ({ budget }) =>
          Budgets.deleteBudgetWithFundLedgerAndFYViaApi(budget),
        );
      })
      .step((context) => {
        log(
          'Precondition 3. Create an open UAH invoice and one funded invoice line without a manual exchange rate',
        );

        const vendor = NewOrganization.getDefaultOrganization();

        context.set(RESOURCE.VENDOR, vendor, ({ id }) =>
          Organizations.deleteOrganizationViaApi(id),
        );

        Organizations.createOrganizationViaApi(vendor);

        return cy.getBatchGroups().then(({ id: batchGroupId }) => {
          const { finance } = context.ctx();

          const invoice = Invoices.getDefaultInvoice({
            batchGroupId,
            vendorId: vendor.id,
            accountingCode: vendor.erpCode,
            fiscalYearId: finance.fiscalYear.id,
            invoiceStatus: INVOICE_STATUSES.OPEN,
            currency: FOREIGN_CURRENCY,
            exportToAccounting: false,
          });

          context.set(RESOURCE.INVOICE, invoice, ({ id }) => Invoices.deleteInvoiceViaApi(id));

          return cy.okapiRequest({
            method: 'POST',
            path: 'invoice/invoices',
            body: invoice,
            isDefaultSearchParamsRequired: false,
          });
        });
      })
      .step((context) => {
        const { finance, invoice, vendor } = context.ctx();

        const line = Invoices.getDefaultInvoiceLine({
          invoiceId: invoice.id,
          invoiceLineStatus: invoice.status,
          accountingCode: vendor.erpCode,
          subTotal: AMOUNT,
          fundDistributions: [
            {
              code: finance.fund.code,
              fundId: finance.fund.id,
              value: 100,
              distributionType: FUND_DISTRIBUTION_TYPES.PERCENTAGE,
            },
          ],
          releaseEncumbrance: false,
        });

        context.set(RESOURCE.INVOICE_LINE, line, ({ id }) => Invoices.deleteInvoiceLineViaApi(id));

        Invoices.createInvoiceLineViaApi(line);

        return Invoices.getInvoiceByIdViaApi(invoice.id).then((record) => {
          expect(record.status).to.equal(INVOICE_STATUSES.OPEN);
          expect(record.currency).to.equal(FOREIGN_CURRENCY);
          expect(Boolean(record.exchangeRate), 'no set exchange rate').to.equal(false);
        });
      })
      .step((context) => {
        log('Precondition 4. Disable the external provider so the invoice uses ECB');

        const { provider } = context.ctx();

        return provider.setEnabled(false);
      })
      .step(() => {
        log(
          'Preconditions 5–6. Sign in as a temporary user with the case capability sets in Invoices',
        );

        return staff.create().then(({ username, password }) => {
          cy.login(username, password, {
            path: TopMenu.invoicesPath,
            waiter: Invoices.waitLoading,
          });
        });
      });
  });

  after('Restore the original exchange provider setting, even after a failed test', () => {
    flow.step((context) => {
      const { provider } = context.ctx();

      if (!provider) return undefined;

      cy.getAdminToken();

      return provider.restore().then((error) => {
        context.set(RESOURCE.RESTORATION_FAILURE, error);
      });
    });
  });

  after('Remove only the temporary records and user', () => {
    cy.getAdminToken();

    flow.step((context) => {
      const { restorationFailure } = context.ctx();

      context.cleanup();

      // Report a restoration conflict after independently removing test-owned records.
      cy.then(() =>
        expect(restorationFailure ?? null, 'exchange provider restoration').to.equal(null),
      );
    });
  });

  it(
    'C852071 Informative error message appears when ECB provider does not support non-default currency for an existing invoice (thunderjet)',
    { tags: ['criticalPath', 'thunderjet', CASE_ID, 'nonParallel'] },
    () => {
      const {
        invoice,
        locale: { locale, currency: systemCurrency },
        provider,
      } = flow.ctx();

      const expectedTitle = `Vendor invoice number - ${invoice.vendorInvoiceNo}`;

      ExchangeRateSource.hideCredentialRequestLogs();

      log('Step 1. Open the invoice with ECB enabled and verify the informative conversion error');
      cy.intercept(BATCH_CALCULATION).as('ecbBatchCalculation');
      openInvoice(invoice.vendorInvoiceNo);
      cy.wait('@ecbBatchCalculation').then(({ request, response }) => {
        const { exchangeRateCalculations } = request.body;

        expect(exchangeRateCalculations).to.have.lengthOf(1);
        expect(exchangeRateCalculations[0]).to.deep.include({
          amount: AMOUNT,
          from: FOREIGN_CURRENCY,
          to: systemCurrency,
        });
        expect(Boolean(exchangeRateCalculations[0].rate), 'not a manual exchange rate').to.equal(
          false,
        );
        expect(response.statusCode).to.equal(404);
      });

      unsupportedCurrencyMessage()
        .should('be.visible')
        .should(($message) => {
          expect($message.text().trim(), 'visible ECB error text').to.equal(UNSUPPORTED_CURRENCY);
        })
        .closest(CALLOUT_SELECTOR)
        .should(($callout) => {
          expect($callout.attr('class'), 'ECB notification severity').to.match(
            /(?:^|\s)error(?:-|\s|$)/,
          );
        })
        .find(CLOSE_CALLOUT_SELECTOR)
        .click();

      unsupportedCurrencyMessage().should('not.exist');
      cy.expect(DETAILS.has({ title: expectedTitle }));

      log('Step 2. Enable the saved external provider in Finance settings and verify the save');
      ExchangeRateSource.open();
      ExchangeRateSource.enableAndSave(provider.providerTypeLabel);
      provider.verifyEnabled(true);

      log(
        'Step 3. Return to the invoice and verify successful converted totals with no error toast',
      );
      cy.intercept({
        method: 'GET',
        pathname: '**/finance/exchange-rate',
        query: { from: FOREIGN_CURRENCY, to: systemCurrency },
      }).as('providerExchangeRate');
      cy.intercept({
        method: 'GET',
        pathname: '**/finance/calculate-exchange',
        query: { from: FOREIGN_CURRENCY, to: systemCurrency, amount: String(AMOUNT) },
      }).as('providerCalculatedAmount');
      cy.intercept(BATCH_CALCULATION).as('providerBatchCalculation');
      TopMenuNavigation.navigateToAppAdaptive(APPLICATION_NAMES.INVOICES);
      Invoices.waitLoading();
      openInvoice(invoice.vendorInvoiceNo);
      cy.wait('@providerBatchCalculation').then(({ request, response }) => {
        const { exchangeRateCalculations } = request.body;

        expect(exchangeRateCalculations).to.have.lengthOf(1);
        expect(exchangeRateCalculations[0]).to.deep.include({
          amount: AMOUNT,
          from: FOREIGN_CURRENCY,
          to: systemCurrency,
        });
        expect(Boolean(exchangeRateCalculations[0].rate), 'not a manual exchange rate').to.equal(
          false,
        );
        expect(response.statusCode).to.equal(200);
        expect(response.body.exchangeRateCalculations).to.have.lengthOf(1);
        expect(response.body.exchangeRateCalculations[0].calculation).to.be.greaterThan(0);
      });
      cy.expect(DETAILS.has({ title: expectedTitle }));
      cy.wait('@providerExchangeRate').then(({ response }) => {
        expect(response.statusCode).to.equal(200);
        expect(response.body.exchangeRate).to.be.greaterThan(0);
      });
      cy.wait('@providerCalculatedAmount').then(({ request, response }) => {
        expect(response.statusCode).to.equal(200);
        expect(
          Number.isFinite(response.body) && response.body > 0,
          'provider converted amount',
        ).to.equal(true);
        expect(request.query.manual, 'not a manual exchange rate').to.equal('false');

        const format = (currency, amount) =>
          new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);

        unsupportedCurrencyMessage().should('not.exist');

        cy.expect([
          DETAILS.find(KeyValue(INVOICE_VIEW_FIELDS.CALCULATED_TOTAL_AMOUNT)).has({
            value: format(FOREIGN_CURRENCY, AMOUNT),
          }),
          DETAILS.find(KeyValue(INVOICE_VIEW_FIELDS.CALCULATED_TOTAL_AMOUNT_EXCHANGED)).has({
            value: format(systemCurrency, response.body),
          }),
          Callout({ type: 'error' }).absent(),
        ]);
      });
    },
  );
});
