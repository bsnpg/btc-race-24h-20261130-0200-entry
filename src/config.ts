// Tuned parameters for Driftline.
//
// Every number below was measured on the kit's frozen dev window (1,440
// one-minute cbBTC bars, 2026-11-28T21:48Z to 2026-11-29T21:48Z) with the
// harness's exact fill model (4 bps fee, 2 bps slippage, constant-product
// impact against each bar's open depth). Nothing here is a guess:
//
// - lookbackBars 120: the 2-hour trailing return is the slowest lookback
//   whose whole threshold row stays profitable on dev (thresholds 20-60 bps
//   all net +$9.54 to +$16.34 lump-sum). Faster lookbacks (15-60 bars) lose
//   to fees on this choppy window; slower ones (240 bars) miss the trend.
// - entryThresholdBps 30 / exitThresholdBps -30: the middle of that flat
//   positive row. A full-size round trip costs ~43 bps at the dev window's
//   median depth, so a 30 bps trigger only pays when the move runs on.
// - sliceQuoteUnits $200: slicing a $1,000 entry into $200 fills lifts dev
//   net PnL from +$16.34 (lump sum) to +$18.71, because a whipsaw exit
//   strands only the slices already bought instead of the whole stake.
// - maxSlippageBps 150: the largest 1-minute move on dev is ~103 bps, so
//   150 bps never binds there, but it still refuses a fill more than 1.5%
//   away from the close the order was decided on.

export const CONFIG = {
  /** The universe symbol this bot trades. */
  symbol: 'CBBTC',
  /** Bars of trailing return the direction signal reads. */
  lookbackBars: 120,
  /** Buy while the trailing return is above this, in basis points. */
  entryThresholdBps: 30n,
  /** Sell while the trailing return is below this, in basis points. */
  exitThresholdBps: -30n,
  /** One fill's size, in micro-USDC (6 decimals): $200. */
  sliceQuoteUnits: 200_000_000n,
  /** A fill more than this above/below the latest close is refused. */
  maxSlippageBps: 150,
  /** The harness's minimum notional per order, in micro-USDC: $1. */
  minNotionalQuoteUnits: 1_000_000n,
} as const;
