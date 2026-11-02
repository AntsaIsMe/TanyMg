const toNumber = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const SURFACE_FORMATTER = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 2,
});

const PRICE_FORMATTER = {
  format: (value) => {
    const formatted = new Intl.NumberFormat('fr-FR', {
      maximumFractionDigits: 0,
    }).format(value);
    return `${formatted} Ar`;
  },
};

export const formatSurface = (value) => {
  const surface = toNumber(value);
  return surface === null ? '—' : `${SURFACE_FORMATTER.format(surface)} m²`;
};

export const formatPrice = (value) => {
  const price = toNumber(value);
  return price === null ? '—' : PRICE_FORMATTER.format(price);
};
