import { getChain } from "../../src/lib/chain";
import { getPrice } from "../../src/lib/price";
import { getYields } from "../../src/lib/yields";
import { getRates } from "../../src/lib/rates";
import { cached } from "./cache";

const f: typeof fetch = (i, init) => fetch(i, init);

export const chainData = () => cached("chain", 6, () => getChain(f));
export const priceData = () => cached("price", 60, () => getPrice(f));
export const yieldsData = () => cached("yields", 3600, () => getYields(f));
export const ratesData = () => cached("rates", 3600, () => getRates(f));
