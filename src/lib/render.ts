/** HTML fragments shared by the browser and the edge middleware, so crawlers see the same thing. */
import type { YieldRow } from "./yields";
import { ACTIONS, costUsd } from "./gas";
import { fmtInt, fmtUsd } from "./format";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function costRows(baseFeeGwei: number, ethUsd: number): string {
  return ACTIONS.map(
    (a) =>
      `<div><span>${esc(a.label)}</span><span class="gw">${fmtInt(a.gas)} gas</span><span class="usd">${fmtUsd(costUsd(a.gas, baseFeeGwei, ethUsd))}</span></div>`,
  ).join("");
}

export function yieldRows(rows: YieldRow[], amountEth: number, ethUsd: number | null, limit = 5): string {
  const C = 2 * Math.PI * 20;
  return rows
    .slice(0, limit)
    .map((y) => {
      const r = y.kind === "restaking";
      const e = Math.max(0, amountEth) * (y.apy / 100);
      const usd = ethUsd ? `≈ ${fmtUsd(e * ethUsd)} / year` : "";
      return `<div class="yr"><svg viewBox="0 0 50 50" width="50" height="50" aria-hidden="true"><circle cx="25" cy="25" r="20" fill="none" stroke="var(--hair)" stroke-width="3"/><circle cx="25" cy="25" r="20" fill="none" stroke="${r ? "var(--coral)" : "var(--mint)"}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${((C * Math.min(y.apy, 5)) / 5).toFixed(1)} 200" transform="rotate(-90 25 25)"/></svg><div><div class="t">${esc(y.symbol)}</div><div class="p">${esc(y.name)} · ${fmtUsd(y.tvlUsd)} staked</div><span class="tag ${r ? "r" : "l"}">${r ? "Restaking" : "Liquid staking"}</span></div><div class="apy">${y.apy.toFixed(2)}%</div><div class="earn">≈ ${e.toFixed(4)} ETH<small>${usd}</small></div><div class="risk">${esc(y.risk)}</div></div>`;
    })
    .join("");
}
