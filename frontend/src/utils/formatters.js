const toNumber = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const SURFACE_FORMATTER = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 2,
});

const PRICE_FORMATTER = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'MGA',
  currencyDisplay: 'code',
  maximumFractionDigits: 0,
});

export const formatSurface = (value) => {
  const surface = toNumber(value);
  return surface === null ? '—' : `${SURFACE_FORMATTER.format(surface)} m²`;
};

export const formatPrice = (value) => {
  const price = toNumber(value);
  return price === null ? '—' : PRICE_FORMATTER.format(price);
};
