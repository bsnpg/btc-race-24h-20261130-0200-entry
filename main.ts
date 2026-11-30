// Driftline — a slow-momentum cbBTC bot for make.fun's btc-race-24h-20261130-0200.
//
// The bot trades Coinbase Wrapped BTC (CBBTC) against USDC on 1-minute bars,
// starting with 1,000 USDC of paper money. It is long-only, holds at most one
// position, and answers every batch with at most one order.
//
// Design (measured on the kit's frozen 24h dev window, 1,440 bars):
//   - Direction comes from the 120-bar (2h) trailing return of the close.
//     Buy while it is above +30 bps, sell while it is below -30 bps.
//   - Entries and exits are sliced into $200 fills, one slice per bar, so a
//     whipsaw costs a fraction of a full-size round trip and a real trend is
//     still ridden to full size within five bars.
//   - Every decision is a pure function of the closes and the account the
//     harness reports: no clock, no randomness, no environment. Two runs on
//     the same bars answer byte for byte the same.

import { runBars } from './vendor/makefun-bars.ts';
import type { BarsState, Batch } from './vendor/makefun-bars.ts';
import { createStrategy } from './src/strategy.ts';

const decide = createStrategy();

await runBars({
  onBatch(state: BarsState, _batch: Batch) {
    return decide(state);
  },
});
