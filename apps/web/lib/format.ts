export function formatCurrency(price: string, currency: string) {
  const amount = Number(price);

  if (Number.isNaN(amount)) {
    return `${currency} ${price}`;
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
