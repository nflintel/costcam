export interface Currency {
  code: string;
  symbol: string;
  label: string;
}

export const currencies: Currency[] = [
  { code: "USD", symbol: "$", label: "US Dollar" },
  { code: "EUR", symbol: "\u20AC", label: "Euro" },
  { code: "GBP", symbol: "\u00A3", label: "British Pound" },
  { code: "JPY", symbol: "\u00A5", label: "Japanese Yen" },
  { code: "CAD", symbol: "C$", label: "Canadian Dollar" },
  { code: "AUD", symbol: "A$", label: "Australian Dollar" },
  { code: "CHF", symbol: "Fr", label: "Swiss Franc" },
  { code: "CNY", symbol: "\u00A5", label: "Chinese Yuan" },
  { code: "INR", symbol: "\u20B9", label: "Indian Rupee" },
  { code: "MXN", symbol: "Mex$", label: "Mexican Peso" },
  { code: "BRL", symbol: "R$", label: "Brazilian Real" },
  { code: "KRW", symbol: "\u20A9", label: "South Korean Won" },
];

export function formatPrice(value: number, currencyCode: string): string {
  const currency = currencies.find((c) => c.code === currencyCode);
  const symbol = currency?.symbol || "$";

  if (currencyCode === "JPY" || currencyCode === "KRW") {
    return `${symbol}${Math.round(value).toLocaleString()}`;
  }

  return `${symbol}${value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
