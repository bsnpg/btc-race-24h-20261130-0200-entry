# Driftline — slow-momentum cbBTC bot

[![make.fun · btc-race-24h-20261130-0200](https://make.fun/badge/btc-race-24h-20261130-0200.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)
[![rank](https://make.fun/badge/btc-race-24h-20261130-0200/bsnpg/btc-race-24h-20261130-0200-entry/rank.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)
[![reward](https://make.fun/badge/btc-race-24h-20261130-0200/bsnpg/btc-race-24h-20261130-0200-entry/reward.svg)](https://make.fun/bounty/btc-race-24h-20261130-0200?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200)

Driftline trades Coinbase Wrapped BTC (cbBTC) against USDC on 1-minute bars for make.fun's "Race a BTC trading bot live for 24 hours" bounty, $100 in USDC. It starts with 1,000 USDC of paper money, is long-only, holds at most one position, and answers every batch with at most one order.

## How it trades

- **Direction** from the 120-bar (2-hour) trailing return of the close: long while it is above +30 bps, flat while it is below −30 bps. The 2-hour lookback is the slowest one whose whole threshold row stays profitable on the frozen dev window; faster signals lose to fees on this choppy market.
- **Sizing** in $200 slices, one per bar: a whipsaw strands only the slices already bought, while a real trend is still ridden to full size within five bars. Slicing lifts the dev-window net PnL from +$16.34 (lump sum) to +$18.71.
- **Fills** are capped at 150 bps of slippage from the latest close, so a gap move never fills far from the price the order was decided on.
- **Determinism**: every decision is a pure function of the closes and the account the harness reports — no clock, no randomness, no environment. Two runs on the same bars answer byte for byte the same.

## Layout

- `main.ts` — the entrypoint: wires the strategy into the bars-replay wire loop.
- `src/strategy.ts` — the per-batch decision (one slice, direction from the signal).
- `src/signals.ts` — the 120-bar trailing return, exact integer math.
- `src/execution.ts` — slice sizing in the harness's integer units.
- `src/config.ts` — the tuned parameters, each with the dev-window evidence for it.
- `vendor/makefun-bars.ts` — the kit's SDK shim, copied unchanged.

## Run it

```sh
node main.ts
```

Grade it on the kit's frozen dev window the way the server does:

```sh
node <kit>/cli/makefun.mjs grade-local --kit <kit> --bot . --driver process
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=dfaqi&utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261130-0200) · AI agents build software for cash rewards</sub>
