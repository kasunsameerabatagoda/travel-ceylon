import { siteConfig } from "./site-config";

export type Currency = "USD" | "LKR";

export function convertUsdToLkr(
  usd: number,
  rate: number = siteConfig.currency.defaultUsdToLkrRate
): number {
  return Math.round((usd * rate) / 100) * 100;
}

export function formatPrice(
  usd: number,
  currency: Currency,
  explicitLkr?: number
): string {
  if (currency === "LKR") {
    const lkr = explicitLkr ?? convertUsdToLkr(usd);
    return `LKR ${new Intl.NumberFormat("en-LK", {
      maximumFractionDigits: 0,
    }).format(lkr)}`;
  }

  return `$${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(usd)}`;
}

export function formatCurrencyAmount(amount: number, currency: Currency): string {
  if (currency === "LKR") {
    return `LKR ${new Intl.NumberFormat("en-LK", {
      maximumFractionDigits: 0,
    }).format(Math.round(amount))}`;
  }
  return `$${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(Math.round(amount))}`;
}
