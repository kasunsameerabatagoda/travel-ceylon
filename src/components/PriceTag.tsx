"use client";

import { useCurrency } from "./CurrencyContext";
import { formatPrice } from "@/lib/currency";

export function PriceTag({
  priceUsd,
  priceLkr,
  className = "",
}: {
  priceUsd: number;
  priceLkr: number;
  className?: string;
}) {
  const { currency } = useCurrency();
  return <span className={className}>{formatPrice(priceUsd, currency, priceLkr)}</span>;
}
