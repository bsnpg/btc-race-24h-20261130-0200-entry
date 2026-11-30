// The decision: one slice per bar, direction from the 120-bar signal.
//
// The strategy keeps the closes it has been sent (raw price units, oldest
// first) and, on every batch, asks the signal which side it wants to be on:
//   - signal long and cash on hand -> buy one slice;
//   - signal flat and a position held -> sell one slice;
//   - otherwise -> no orders.
// It never sends more than one order, never trades on a warm-up batch, and
// never reads the clock, the environment, or any randomness: the same bars
// and the same account always give the same reply.

import type {
  BarsState,
  Batch,
  OrderInput,
} from '../vendor/makefun-bars.ts';
import { CONFIG } from './config.ts';
import { wantsFlat, wantsLong } from './signals.ts';
import { buyNotional, sellQty } from './execution.ts';

/** A batch handler in the shape runBars expects. */
export type Decide = (state: BarsState, batch: Batch) => OrderInput[];

export function createStrategy(): Decide {
  const closes: bigint[] = [];
  return (state: BarsState, _batch: Batch): OrderInput[] => {
    const close = state.close(CONFIG.symbol);
    if (close === null) return [];
    closes.push(close);
    if (state.warmingUp) return [];

    const symbol = state.symbols.get(CONFIG.symbol);
    if (symbol === undefined) return [];
    const scales = {
      qtyScale: symbol.qty_scale,
      priceScale: symbol.price_scale,
      quoteScale: state.hello.capital.quote_scale,
    };

    if (wantsLong(closes)) {
      const notional = buyNotional(state.cash);
      if (notional === null) return [];
      return [
        {
          side: 'buy',
          symbol: CONFIG.symbol,
          notional_quote_units: notional,
          max_slippage_bps: CONFIG.maxSlippageBps,
        },
      ];
    }

    if (wantsFlat(closes)) {
      const held = state.positions.get(CONFIG.symbol)?.qty ?? 0n;
      const qty = sellQty(held, close, scales);
      if (qty === null) return [];
      return [
        {
          side: 'sell',
          symbol: CONFIG.symbol,
          qty,
          max_slippage_bps: CONFIG.maxSlippageBps,
        },
      ];
    }

    return [];
  };
}
