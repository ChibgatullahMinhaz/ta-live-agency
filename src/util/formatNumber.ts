const numberFormatter = new Intl.NumberFormat(undefined, {
  maximumFractionDigits: 6,
});

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}
