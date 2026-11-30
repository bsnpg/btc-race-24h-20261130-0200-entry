// Slice sizing, in the exact integer units the harness settles in.
//
// A buy spends at most one slice of the cash on hand. A sell parts with one
// slice worth of the position at the latest close, or the whole position when
// that is smaller or when what would be left is worth less than the $1
// minimum notional (dust the harness would refuse to sell later, except by
// the end-of-window flatten).

import { CONFIG } from './config.ts';

export interface Scales {
  qtyScale: number;
  priceScale: number;
  quoteScale: number;
}

/** What a buy may spend this bar: one slice, capped by the cash on hand. */
export function buyNotional(cashQuoteUnits: bigint): bigint | null {
  if (cashQuoteUnits < CONFIG.minNotionalQuoteUnits) return null;
  const notional =
    cashQuoteUnits < CONFIG.sliceQuoteUnits
      ? cashQuoteUnits
      : CONFIG.sliceQuoteUnits;
  return notional;
}

/** The quantity of the symbol one slice is worth at `close` (raw price). */
export function sliceQty(close: bigint, scales: Scales): bigint {
  return (
    (CONFIG.sliceQuoteUnits *
      10n ** BigInt(scales.qtyScale + scales.priceScale)) /
    (close * 10n ** BigInt(scales.quoteScale))
  );
}

/** What a quantity is worth at `close` (raw price), in micro-USDC. */
export function qtyValue(qty: bigint, close: bigint, scales: Scales): bigint {
  return (
    (qty * close * 10n ** BigInt(scales.quoteScale)) /
    10n ** BigInt(scales.qtyScale + scales.priceScale)
  );
}

/**
 * What a sell parts with this bar: one slice, the whole position when the
 * slice would cover it, or the whole position when the remainder would be
 * dust below the minimum notional.
 */
export function sellQty(
  heldQty: bigint,
  close: bigint,
  scales: Scales,
): bigint | null {
  if (heldQty <= 0n) return null;
  const slice = sliceQty(close, scales);
  if (slice <= 0n) return null;
  if (slice >= heldQty) return heldQty;
  const remainder = heldQty - slice;
  if (qtyValue(remainder, close, scales) < CONFIG.minNotionalQuoteUnits) {
    return heldQty;
  }
  return slice;
}
