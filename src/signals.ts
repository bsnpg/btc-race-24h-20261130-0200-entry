// The direction signal: the trailing return of the close, in basis points.
//
// Computed in exact integer math on the raw price units the harness sends
// (price_scale 5: one unit is 0.00001 USDC), so the signal is identical on
// every run. The comparisons are written without division, so no truncation
// biases them: "above +30 bps" means (now - then) * 10_000 > 30 * then,
// exactly, not a truncated quotient that would silently demand 31 bps.
// A return needs `lookbackBars` bars of history before it; until then there
// is no signal and the bot stays flat.

import { CONFIG } from './config.ts';

/** The lookback window's closes, oldest first, latest last. */
export type Closes = readonly bigint[];

/** The close `lookbackBars` bars back, or null until the history is long enough. */
function referenceClose(closes: Closes): bigint | null {
  const n = CONFIG.lookbackBars;
  if (closes.length <= n) return null;
  return closes[closes.length - 1 - n];
}

/** True while the trailing return is above the entry threshold. */
export function wantsLong(closes: Closes): boolean {
  const then = referenceClose(closes);
  if (then === null || then <= 0n) return false;
  const now = closes[closes.length - 1];
  return (now - then) * 10_000n > CONFIG.entryThresholdBps * then;
}

/** True while the trailing return is below the exit threshold. */
export function wantsFlat(closes: Closes): boolean {
  const then = referenceClose(closes);
  if (then === null || then <= 0n) return false;
  const now = closes[closes.length - 1];
  return (now - then) * 10_000n < CONFIG.exitThresholdBps * then;
}
