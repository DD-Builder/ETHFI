// Shared Playwright route mocks for /api/* (sandbox can't reach real upstreams).
let block = 24123456;
module.exports.mockApi = async function (page, opts = {}) {
  const now = () => new Date().toISOString();
  await page.route("**/api/chain", (r) => {
    block += 1;
    const ratio = 0.35 + ((block * 37) % 50) / 100;
    r.fulfill({ json: opts.down ? { status: "unavailable", source: "Public Ethereum RPC" } : { status: "ok", source: "PublicNode RPC", updatedAt: now(),
      data: { blockNumber: block, baseFeeGwei: opts.gwei ?? 0.42 + (block % 5) * 0.03, gasUsedRatio: ratio, txCount: 180 + (block % 90), timestamp: Math.floor(Date.now() / 1000), priorityGwei: { slow: 0.01, standard: 0.05, fast: 0.2 } } } });
  });
  await page.route("**/api/price", (r) => r.fulfill({ json: opts.down ? { status: "unavailable", source: "CoinGecko" } : { status: "ok", source: "CoinGecko", updatedAt: now(), data: { usd: 3185.4, change24h: 1.84 } } }));
  await page.route("**/api/rates", (r) => r.fulfill({ json: opts.down ? { status: "unavailable", source: "DefiLlama" } : { status: "ok", source: "DefiLlama", updatedAt: new Date(Date.now() - 20 * 60000).toISOString(), data: [
    { id: "aave-eth", asset: "ETH", group: "eth", protocol: "Aave", url: "https://aave.com", earn: 1.39, rewards: null, borrow: 1.96, suppliedUsd: 3.2e9, borrowedUsd: 2.68e9, maxLtv: 0.81 },
    { id: "spark-eth", asset: "ETH", group: "eth", protocol: "Spark", url: "https://spark.fi", earn: 1.36, rewards: null, borrow: 1.88, suppliedUsd: 8.1e8, borrowedUsd: 6.2e8, maxLtv: 0.85 },
    { id: "sky-usds", asset: "USDS", group: "stable", protocol: "Sky", url: "https://sky.money", earn: 3.8, rewards: null, borrow: null, suppliedUsd: 3.1e9, borrowedUsd: null, maxLtv: null, note: "Savings rate: deposit only, no borrowing" },
    { id: "aave-usdc", asset: "USDC", group: "stable", protocol: "Aave", url: "https://aave.com", earn: 3.33, rewards: null, borrow: 4.43, suppliedUsd: 2.84e9, borrowedUsd: 2.37e9, maxLtv: null },
    { id: "spark-usdt", asset: "USDT", group: "stable", protocol: "Spark", url: "https://spark.fi", earn: 3.79, rewards: 0.5, borrow: 4.42, suppliedUsd: 2.7e8, borrowedUsd: 2.6e8, maxLtv: null },
  ] } }));
  await page.route("**/api/yields", (r) => r.fulfill({ json: opts.down ? { status: "unavailable", source: "DefiLlama" } : { status: "ok", source: "DefiLlama", updatedAt: new Date(Date.now() - 14 * 60000).toISOString(), data: [
    { id: "lido", name: "Lido", symbol: "stETH", kind: "liquid-staking", apy: 2.71, tvlUsd: 27.9e9, risk: "The largest and longest-running option; risk is mainly smart-contract bugs and the token briefly trading below ETH.", url: "https://lido.fi" },
    { id: "etherfi", name: "ether.fi", symbol: "weETH", kind: "restaking", apy: 2.94, tvlUsd: 4.8e9, risk: "Restaking adds extra services that can penalize (slash) your stake; more layers, more ways to lose.", url: "https://www.ether.fi" },
    { id: "coinbase", name: "Coinbase", symbol: "cbETH", kind: "liquid-staking", apy: 2.58, tvlUsd: 2.4e9, risk: "Run by one regulated company; you rely on Coinbase operating well and not freezing the token.", url: "https://www.coinbase.com/cbeth" },
    { id: "rocketpool", name: "Rocket Pool", symbol: "rETH", kind: "liquid-staking", apy: 2.63, tvlUsd: 1.6e9, risk: "Run by many independent node operators; smaller market than stETH, so selling large amounts can cost more.", url: "https://rocketpool.net" },
    { id: "kelp", name: "Kelp", symbol: "rsETH", kind: "restaking", apy: 3.12, tvlUsd: 1.1e9, risk: "Restaking with added slashing and contract risk; withdrawals can take days.", url: "https://kelpdao.xyz" },
    { id: "renzo", name: "Renzo", symbol: "ezETH", kind: "restaking", apy: 3.4, tvlUsd: 0.6e9, risk: "Restaking with added slashing risk; ezETH has traded well below ETH before during market stress.", url: "https://www.renzoprotocol.com" },
  ] } }));
};
