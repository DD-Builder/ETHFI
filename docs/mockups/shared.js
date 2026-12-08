// Mockup-only fake live data. Real site uses /api/* endpoints.
window.MOCK = (() => {
  let block = 24137512;
  let base = 0.42;
  let price = 3184.27;
  const listeners = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  function tick() {
    block += 1;
    base = Math.max(0.08, base * (0.85 + rnd() * 0.32));
    price = price * (0.9992 + rnd() * 0.0016);
    const ratio = 0.25 + rnd() * 0.7;
    const ev = { block, base, price, ratio, change: 1.84 };
    listeners.forEach((fn) => fn(ev));
    return ev;
  }
  return {
    rnd,
    on(fn) { listeners.push(fn); },
    start(ms = 12000) { tick(); setInterval(tick, ms); },
    history(n) { const h = []; for (let i = 0; i < n; i++) h.push(tick()); return h; },
    yields: [
      { token: "stETH", protocol: "Lido", kind: "Liquid staking", apy: 2.71, tvl: "$27.9B" },
      { token: "weETH", protocol: "ether.fi", kind: "Restaking", apy: 2.94, tvl: "$4.8B" },
      { token: "cbETH", protocol: "Coinbase", kind: "Liquid staking", apy: 2.58, tvl: "$2.4B" },
      { token: "rETH", protocol: "Rocket Pool", kind: "Liquid staking", apy: 2.63, tvl: "$1.6B" },
      { token: "rsETH", protocol: "Kelp", kind: "Restaking", apy: 3.12, tvl: "$1.1B" },
    ],
  };
})();
window.fmt = {
  n: (x) => x.toLocaleString("en-US"),
  usd: (x) => "$" + x.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  gwei: (x) => (x < 10 ? x.toFixed(2) : x.toFixed(1)),
};
