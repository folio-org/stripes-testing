export const formatCurrency = (value, { locale, currency, currencySign = 'accounting' }) => new Intl.NumberFormat(locale, { style: 'currency', currency, currencySign }).format(value);
export const formatNumber = (value, { locale = 'en-US' } = {}) => new Intl.NumberFormat(locale).format(value);
