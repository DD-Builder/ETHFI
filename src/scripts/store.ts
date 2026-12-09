import type { Chain } from "../lib/chain";
import type { Price } from "../lib/price";
import type { Result } from "../lib/types";

export interface Snapshot {
  chain: Result<Chain> | null;
  price: Result<Price> | null;
  /** Blocks seen since the page opened, newest last (max 60). */
  history: Chain[];
  /** True when this update brought a block we hadn't seen. */
  newBlock: boolean;
}

type Listener = (s: Snapshot) => void;
const listeners = new Set<Listener>();
export const state: Snapshot = { chain: null, price: null, history: [], newBlock: false };

export function onUpdate(fn: Listener): void {
  listeners.add(fn);
  if (state.chain || state.price) fn(state);
}

export function publish(patch: Partial<Pick<Snapshot, "chain" | "price">>): void {
  state.newBlock = false;
  if (patch.price) state.price = patch.price;
  if (patch.chain) {
    state.chain = patch.chain;
    if (patch.chain.status === "ok") {
      const last = state.history.at(-1);
      if (!last || patch.chain.data.blockNumber > last.blockNumber) {
        state.history.push(patch.chain.data);
        if (state.history.length > 60) state.history.shift();
        state.newBlock = true;
      }
    }
  }
  for (const fn of listeners) {
    try {
      fn(state);
    } catch (e) {
      console.error(e);
    }
  }
}

export const chainOk = (s: Snapshot) => (s.chain?.status === "ok" ? s.chain.data : null);
export const priceOk = (s: Snapshot) => (s.price?.status === "ok" ? s.price.data : null);
