// Plain-English Ethereum glossary for ethfi.xyz.
// Keep entries sorted alphabetically by `term`. Plain text only in `short` and `body`.

export interface Term {
  slug: string; // kebab-case, unique, used as #anchor
  term: string; // display name, e.g. "Base fee"
  aka?: string[]; // other names, e.g. ["seed phrase"]
  short: string; // one sentence, <= 160 chars
  body: string; // 1–3 short plain paragraphs separated by "\n\n"; plain text only
  links?: { href: string; label: string }[]; // internal links only
}

export const GLOSSARY: Term[] = [
  {
    slug: "2fa",
    term: "2FA",
    aka: ["two-factor authentication", "MFA"],
    short: "A second check at login, beyond your password, such as a code from an authenticator app or a hardware security key.",
    body:
      "Two-factor authentication means a stolen password is not enough to get into your account. You also need something you physically have, like your phone or a security key.\n\n" +
      "Not all second factors are equal. Codes sent by text message can be stolen through SIM swapping, where an attacker convinces your carrier to move your number to their phone. An authenticator app is better. A hardware security key is stronger still.\n\n" +
      "2FA protects accounts, such as an exchange login. It does not protect a self-custody wallet, which is secured by its recovery phrase.",
    links: [
      { href: "/guides/choosing-an-exchange", label: "Choosing an exchange" },
      { href: "/guides/avoid-scams", label: "Avoid scams" },
    ],
  },
  {
    slug: "address",
    term: "Address",
    aka: ["wallet address", "public address"],
    short: "A public identifier, starting with 0x, that others use to send you ETH or tokens. Sharing it is fine; it cannot be used to spend your funds.",
    body:
      "An Ethereum address is 42 characters long: 0x followed by 40 letters and numbers. It is derived from your public key, which in turn comes from your private key.\n\n" +
      "Anyone can see the balance and full history of any address. Ethereum is pseudonymous, not private.\n\n" +
      "Always check the whole address before sending, not just the first and last few characters. Transactions cannot be reversed.",
    links: [
      { href: "/wallets", label: "Wallets" },
      { href: "/guides/start-here", label: "Start here" },
    ],
  },
  {
    slug: "address-poisoning",
    term: "Address poisoning",
    aka: ["address spoofing"],
    short: "A scam that plants a look-alike address in your transaction history, hoping you copy it by mistake next time you send funds.",
    body:
      "The attacker creates an address whose first and last characters match one you use often. They then send you a tiny or worthless transfer from it, so it shows up in your history.\n\n" +
      "Later, you copy what looks like the familiar address from your history and send real funds to the attacker instead.\n\n" +
      "The defence is simple. Never copy addresses from transaction history. Use a saved address book entry, and check the full address, not just the ends.",
    links: [{ href: "/guides/avoid-scams", label: "Avoid scams" }],
  },
  {
    slug: "airdrop",
    term: "Airdrop",
    short: "Tokens distributed for free to a set of addresses, often to reward early users of a project.",
    body:
      "Legitimate airdrops usually go to people who used a protocol before a certain date. You typically claim them on the project's official site.\n\n" +
      "Fake airdrops are a common scam. Unknown tokens that appear in your wallet, or sites promising a free claim, are often bait to get you to sign a malicious transaction. If you did not expect it, ignore it.\n\n" +
      "In many countries, including the US, airdropped tokens can count as taxable income when you receive them.",
    links: [
      { href: "/guides/avoid-scams", label: "Avoid scams" },
      { href: "/guides/crypto-taxes-us", label: "Crypto taxes (US)" },
    ],
  },
  {
    slug: "apy-vs-apr",
    term: "APY vs APR",
    aka: ["APY", "APR", "annual percentage yield", "annual percentage rate"],
    short: "APR is a simple yearly rate. APY includes the effect of compounding, so for the same underlying rate it is always equal or higher.",
    body:
      "APR, the annual percentage rate, ignores compounding. APY, the annual percentage yield, assumes your earnings are reinvested and earn more on top.\n\n" +
      "When comparing products, make sure you compare APY with APY or APR with APR. A higher number in one format may be the same as a lower number in the other.\n\n" +
      "Quoted rates in crypto are usually variable and backward-looking. They describe what happened recently, not what will happen. Rates can fall, and principal can be lost.",
    links: [
      { href: "/yields", label: "Yields" },
      { href: "/guides/staking-and-restaking", label: "Staking and restaking" },
      { href: "/rates", label: "Lend and borrow rates" }
    ],
  },
  {
    slug: "base-fee",
    term: "Base fee",
    short: "The minimum price per unit of gas, set by the network for each block and burned rather than paid to anyone.",
    body:
      "Every block has a base fee. It rises automatically when blocks are more than half full and falls when they are less than half full. The change from one block to the next is capped, so it moves gradually.\n\n" +
      "The base fee is destroyed, or burned, when your transaction is included. This was introduced by EIP-1559.\n\n" +
      "Because it tracks demand, the base fee is the main reason the cost of the same transaction can vary a lot over a single day.",
    links: [{ href: "/gas", label: "Live gas" }],
  },
  {
    slug: "block",
    term: "Block",
    short: "A batch of transactions added to the blockchain together. On Ethereum, a new block can be added every 12 seconds.",
    body:
      "Each block contains a list of transactions, a reference to the block before it, and other data that lets anyone check it is valid.\n\n" +
      "Blocks have limited space, measured in gas. When more people want in than there is room for, the base fee rises.\n\n" +
      "Once a block is a few minutes deep and finalized, reversing it would require a very large share of staked ETH to be destroyed.",
    links: [{ href: "/gas", label: "Live gas" }],
  },
  {
    slug: "blockchain",
    term: "Blockchain",
    short: "A shared record of transactions, kept in sync by many independent computers, where each new block links to the one before it.",
    body:
      "No single company runs the Ethereum blockchain. Thousands of nodes around the world keep copies and check every new block against the same rules.\n\n" +
      "Because each block references the previous one, changing old history would mean redoing everything after it and convincing the network to accept it. That is what makes the record hard to alter.",
    links: [{ href: "/guides/start-here", label: "Start here" }],
  },
  {
    slug: "bridge",
    term: "Bridge",
    short: "A tool that moves tokens between blockchains, such as from Ethereum mainnet to a layer 2.",
    body:
      "Usually a bridge locks your tokens on one chain and issues a matching amount on the other. Some bridges are built into a layer 2; others are run by third parties.\n\n" +
      "Bridges hold large pools of funds, which makes them a frequent target for hacks. Third-party bridges add trust assumptions beyond Ethereum itself.\n\n" +
      "Before bridging, check you are on the correct site, that the destination chain is the one you intend, and that your wallet supports it.",
    links: [{ href: "/guides/avoid-scams", label: "Avoid scams" }],
  },
  {
    slug: "cavu",
    term: "CAVU",
    aka: ["ceiling and visibility unlimited"],
    short: "This site's label for low fees. Pilot shorthand for ceiling and visibility unlimited: clear conditions to go.",
    body:
      "In aviation, CAVU means the sky is clear with no limits on visibility. It is a good day to fly.\n\n" +
      "On this site, CAVU means gas fees are low right now, so it is a reasonable time to send a transaction. It is a reading of current conditions, not a forecast. Fees can change within minutes.",
    links: [
      { href: "/gas", label: "Live gas" },
      { href: "/atis", label: "ATIS" },
      { href: "/#check", label: "Check conditions" },
    ],
  },
  {
    slug: "cold-wallet",
    term: "Cold wallet",
    aka: ["cold storage"],
    short: "A wallet whose private keys are kept on a device that does not connect to the internet in normal use.",
    body:
      "Keeping keys offline removes most remote attack routes. Malware on your computer cannot read a key it never sees.\n\n" +
      "A hardware wallet is the most common form of cold wallet. It signs transactions inside the device and only sends out the signed result.\n\n" +
      "Cold does not mean invulnerable. You can still approve a malicious transaction if you do not read what you are signing, and you still need a secure backup of your recovery phrase.",
    links: [
      { href: "/guides/hardware-wallet", label: "Hardware wallet guide" },
      { href: "/wallets", label: "Wallets" },
    ],
  },
  {
    slug: "collateral",
    term: "Collateral",
    short: "What you lock up to borrow in DeFi. If its value falls too far compared with your loan, it can be sold automatically.",
    body:
      "DeFi lending apps don't check your credit. Instead you deposit something worth more than you borrow, usually ETH, and the app holds it until you repay.\n\n" +
      "If the collateral's value falls far enough, part of it is sold to repay the loan. That is a liquidation.",
    links: [
      { href: "/rates", label: "Lend and borrow rates" },
      { href: "/guides/defi-explained", label: "DeFi, plainly" },
    ],
  },
  {
    slug: "cost-basis",
    term: "Cost basis",
    short: "What you paid for an asset, including fees, used to work out your gain or loss when you sell or spend it.",
    body:
      "If you buy ETH for $2,000 and later sell it for $3,000, your gain is $1,000. The $2,000 is your cost basis. Purchase fees are usually added to it.\n\n" +
      "Swapping one token for another, or spending ETH, can count as selling for tax purposes in the US. Each of those events needs a cost basis.\n\n" +
      "Keep your own records. Exchanges may not know what you paid for coins you moved in from elsewhere.",
    links: [{ href: "/guides/crypto-taxes-us", label: "Crypto taxes (US)" }],
  },
  {
    slug: "defi",
    term: "DeFi",
    aka: ["decentralized finance"],
    short: "Financial services such as lending, trading and borrowing, run by smart contracts instead of a company.",
    body:
      "In DeFi you interact directly with code on the blockchain. You keep custody of your assets until you send them into a contract.\n\n" +
      "That removes some middlemen but adds other risks: bugs in the contracts, faulty price feeds, and the chance of losing funds with no one to call. Returns are variable.\n\n" +
      "Start with small amounts, use well-established protocols, and review any approvals you give.",
    links: [
      { href: "/guides/defi-explained", label: "DeFi, plainly" },
      { href: "/yields", label: "Yields" },
      { href: "/guides/avoid-scams", label: "Avoid scams" },
      { href: "/rates", label: "Lend and borrow rates" }
    ],
  },
  {
    slug: "depeg",
    term: "Depeg",
    short: "When a token that is supposed to track another asset, like a stablecoin or a staking token, trades noticeably away from that value.",
    body:
      "Stablecoins aim to stay at $1. Liquid staking tokens aim to trade close to the ETH they represent. A depeg is when the market price drifts away from that target.\n\n" +
      "Depegs can be brief, caused by a rush of sellers, or lasting, caused by a real problem with the backing. Selling during a depeg can lock in a loss.\n\n" +
      "A token's design and backing matter more than its name. Something called stable can still lose value.",
    links: [{ href: "/guides/staking-and-restaking", label: "Staking and restaking" }, { href: "/rates", label: "Lend and borrow rates" }],
  },
  {
    slug: "drainer",
    term: "Drainer",
    aka: ["wallet drainer"],
    short: "Malicious code, usually on a fake website, that tricks you into signing a transaction or approval that empties your wallet.",
    body:
      "Drainers are often sold as kits to scammers. They are hidden behind fake mint pages, fake airdrop claims and copies of real sites.\n\n" +
      "They work by getting your signature, not your recovery phrase. One signature can grant unlimited access to a token, or approve a transfer you did not intend.\n\n" +
      "Read every wallet prompt. If you do not understand what you are signing, do not sign it.",
    links: [
      { href: "/guides/avoid-scams", label: "Avoid scams" },
      { href: "/guides/hardware-wallet", label: "Hardware wallet guide" },
    ],
  },
  {
    slug: "eip-1559",
    term: "EIP-1559",
    short: "The 2021 change to how Ethereum fees work: a network-set base fee that is burned, plus an optional tip to the validator.",
    body:
      "Before EIP-1559, users bid against each other in a blind auction for block space. Fees were hard to predict.\n\n" +
      "Now each block has a base fee set by the protocol, and you add a priority fee on top. Your wallet sets a maximum you are willing to pay, and you are refunded anything above the actual base fee plus tip.\n\n" +
      "Burning the base fee means that part of every fee is removed from the ETH supply.",
    links: [{ href: "/gas", label: "Live gas" }],
  },
  {
    slug: "ens",
    term: "ENS",
    aka: ["Ethereum Name Service", ".eth name"],
    short: "A naming system that maps readable names ending in .eth to Ethereum addresses.",
    body:
      "Instead of sharing a long 0x address, you can share a name like yourname.eth. Wallets that support ENS look up the address for you.\n\n" +
      "Names are registered for a period and must be renewed. If a name expires, someone else can register it and receive funds sent to it.\n\n" +
      "Look-alike names exist. Check that the resolved address is the one you expect before sending.",
    links: [{ href: "/wallets", label: "Wallets" }],
  },
  {
    slug: "erc-20",
    term: "ERC-20",
    short: "The standard set of rules most fungible tokens on Ethereum follow, so wallets and apps can handle them the same way.",
    body:
      "Fungible means each unit is interchangeable, like dollars. Stablecoins, governance tokens and many staking tokens are ERC-20 tokens.\n\n" +
      "ETH itself is not an ERC-20 token. That is why wrapped ETH exists.\n\n" +
      "Anyone can create an ERC-20 token with any name. A token called USD or ETH is not necessarily the real thing. Check the contract address.",
    links: [{ href: "/wallets", label: "Wallets" }],
  },
  {
    slug: "eth-vs-ethereum",
    term: "ETH vs Ethereum",
    aka: ["ether"],
    short: "Ethereum is the network. ETH, or ether, is its native currency, used to pay fees and to stake.",
    body:
      "People often say they bought Ethereum, but what they bought is ETH. The distinction helps when reading documentation and tax forms.\n\n" +
      "Every transaction on Ethereum pays its fee in ETH, so you need a little ETH in your wallet even to move other tokens.",
    links: [{ href: "/guides/start-here", label: "Start here" }],
  },
  {
    slug: "exchange",
    term: "Exchange (centralized)",
    aka: ["CEX", "centralized exchange"],
    short: "A company that lets you buy, sell and hold crypto through an account, much like a brokerage.",
    body:
      "Centralized exchanges are the usual on-ramp from dollars to ETH. They verify your identity, hold your funds and run the trading.\n\n" +
      "While your coins sit on an exchange, the exchange holds the keys. If it fails, freezes withdrawals or is hacked, you may not get them back.\n\n" +
      "Compare fees, withdrawal options, security features and how the company is regulated where you live.",
    links: [
      { href: "/guides/choosing-an-exchange", label: "Choosing an exchange" },
      { href: "/guides/start-here", label: "Start here" },
    ],
  },
  {
    slug: "form-1099-da",
    term: "Form 1099-DA",
    short: "A US tax form brokers use to report digital asset sales and exchanges to you and to the IRS.",
    body:
      "The form is new. Reporting starts with transactions from 2025, with cost basis reporting phasing in for later years. Details depend on the broker and the type of transaction.\n\n" +
      "The form may not show everything you need. Coins moved in from a self-custody wallet may appear without a cost basis. You are still responsible for reporting correctly.\n\n" +
      "This is general information, not tax advice. A qualified tax professional can help with your situation.",
    links: [{ href: "/guides/crypto-taxes-us", label: "Crypto taxes (US)" }],
  },
  {
    slug: "gas",
    term: "Gas",
    aka: ["gas fee", "network fee"],
    short: "The unit that measures how much work a transaction asks the network to do. You pay for it in ETH.",
    body:
      "A simple ETH transfer uses 21,000 gas. A token swap or contract interaction uses more, because it does more computation.\n\n" +
      "Your fee is the gas used multiplied by the price per gas, which is the base fee plus your priority fee. Prices are quoted in gwei.\n\n" +
      "The amount of gas a transaction needs stays roughly the same. The price per gas changes with demand, which is why fees go up and down.",
    links: [
      { href: "/gas", label: "Live gas" },
      { href: "/#check", label: "Check conditions" },
    ],
  },
  {
    slug: "gas-limit",
    term: "Gas limit",
    short: "The maximum gas a transaction is allowed to use. Unused gas is not charged.",
    body:
      "Your wallet estimates the gas limit for you. If a transaction runs out of gas, it fails, and you still pay for the gas it used.\n\n" +
      "There is also a gas limit per block, which caps how much fits in each block.\n\n" +
      "Most people should leave the gas limit as the wallet sets it.",
    links: [{ href: "/gas", label: "Live gas" }],
  },
  {
    slug: "gwei",
    term: "Gwei",
    short: "A small unit of ETH used to quote gas prices. One gwei is one billionth of an ETH.",
    body:
      "Gas prices are tiny fractions of ETH, so they are written in gwei to keep the numbers readable. 1 ETH equals 1,000,000,000 gwei.\n\n" +
      "For example, a simple transfer of 21,000 gas at 10 gwei costs 210,000 gwei, or 0.00021 ETH.",
    links: [{ href: "/convert", label: "ETH, gwei and wei converter" }, { href: "/gas", label: "Live gas" }],
  },
  {
    slug: "hardware-wallet",
    term: "Hardware wallet",
    short: "A small device that stores your private keys offline and signs transactions inside the device.",
    body:
      "When you send a transaction, your computer prepares it, the device shows you the details, and you confirm on the device itself. The keys never leave it.\n\n" +
      "Buy directly from the manufacturer, never second-hand. Set it up yourself and write down the recovery phrase it generates. Never type that phrase into a computer or phone.\n\n" +
      "A hardware wallet is only as useful as your habit of reading its screen before you confirm.",
    links: [
      { href: "/guides/hardware-wallet", label: "Hardware wallet guide" },
      { href: "/guides/recovery-phrase", label: "Recovery phrase guide" },
    ],
  },
  {
    slug: "hot-wallet",
    term: "Hot wallet",
    aka: ["software wallet"],
    short: "A wallet whose keys live on an internet-connected device, such as a browser extension or phone app.",
    body:
      "Hot wallets are convenient for everyday use and for connecting to apps. They are also more exposed to malware, phishing and compromised devices.\n\n" +
      "A common approach is to keep small amounts in a hot wallet for daily use and larger holdings in a cold wallet.",
    links: [
      { href: "/wallets", label: "Wallets" },
      { href: "/guides/hardware-wallet", label: "Hardware wallet guide" },
    ],
  },
  {
    slug: "layer-2",
    term: "Layer 2",
    aka: ["L2"],
    short: "A separate network built on top of Ethereum that processes transactions more cheaply and posts the results back to Ethereum.",
    body:
      "Ethereum mainnet is layer 1. Layer 2 networks bundle many transactions together and record them on layer 1, spreading the cost across many users.\n\n" +
      "Most major layer 2s are rollups. They differ in how much they rely on Ethereum for security and how much on their own operators.\n\n" +
      "Funds on a layer 2 are on a different network. Sending to the right address on the wrong network can make funds hard or impossible to recover.",
    links: [
      { href: "/gas", label: "Live gas" },
      { href: "/wallets", label: "Wallets" },
    ],
  },
  {
    slug: "liquid-restaking-token",
    term: "Liquid restaking token",
    aka: ["LRT"],
    short: "A token representing staked ETH that has also been restaked, so it can be held or traded while the position stays active.",
    body:
      "It works like a liquid staking token, with an extra layer. The underlying ETH is staked and also restaked to secure other services.\n\n" +
      "Each layer adds risk: the staking provider, the restaking system, the services it secures, and the token's own contracts and market. Extra rewards come with extra ways to lose.\n\n" +
      "These tokens can trade below the value of their backing, especially when many holders want to exit at once.",
    links: [
      { href: "/guides/staking-and-restaking", label: "Staking and restaking" },
      { href: "/yields", label: "Yields" },
    ],
  },
  {
    slug: "liquid-staking-token",
    term: "Liquid staking token",
    aka: ["LST"],
    short: "A token you receive for staking ETH through a provider. It represents your stake and can be held, traded or used in DeFi.",
    body:
      "Staking normally ties up ETH. A liquid staking token lets you keep earning staking rewards while still holding something transferable.\n\n" +
      "Some tokens grow in number as rewards arrive. Others stay the same in number but become worth more ETH each over time.\n\n" +
      "You take on the provider's risk, the smart contract risk, and the chance the token trades below the ETH it represents.",
    links: [{ href: "/staking-tokens", label: "Staking tokens, explained" }, 
      { href: "/guides/staking-and-restaking", label: "Staking and restaking" },
      { href: "/yields", label: "Yields" },
    ],
  },
  {
    slug: "liquidation",
    term: "Liquidation",
    short: "When a lending app sells a borrower's collateral automatically because the loan has grown too large compared with it.",
    body:
      "Each lending app sets a threshold. If a fall in the collateral's price pushes a loan past it, anyone can repay part of the loan and take some of the collateral at a discount. The borrower pays that discount as a penalty, often 5% or more.\n\n" +
      "Liquidations can happen in minutes during a sharp price drop, even if the price recovers soon after. Borrowing less than the maximum leaves more room.",
    links: [
      { href: "/rates#bc-h", label: "Borrowing check" },
      { href: "/guides/defi-explained", label: "DeFi, plainly" },
    ],
  },
  {
    slug: "loan-to-value",
    term: "Loan-to-value",
    aka: ["LTV"],
    short: "How big a loan is compared with the collateral behind it. $4,000 borrowed against $10,000 of ETH is 40%.",
    body:
      "Lending apps set a maximum loan-to-value for each asset, often around 80% for ETH. Past a slightly higher threshold, the loan can be liquidated.\n\n" +
      "Your loan-to-value rises when the collateral's price falls, or as interest adds to what you owe.",
    links: [{ href: "/rates#bc-h", label: "Borrowing check" }],
  },
  {
    slug: "mainnet",
    term: "Mainnet",
    short: "The main, live Ethereum network, where ETH has real value.",
    body:
      "Mainnet is distinct from testnets, which are for practice, and from layer 2 networks, which are separate chains built on top.\n\n" +
      "When a wallet or app says Ethereum, it usually means mainnet. Check the network name in your wallet before sending.",
    links: [{ href: "/wallets", label: "Wallets" }],
  },
  {
    slug: "merge",
    term: "Merge",
    aka: ["the Merge"],
    short: "The 2022 upgrade that switched Ethereum from proof of work to proof of stake.",
    body:
      "Before the Merge, miners secured Ethereum using large amounts of electricity. After it, validators who stake ETH secure the network instead.\n\n" +
      "The switch cut Ethereum's energy use by more than 99 percent. Balances, addresses and apps carried on as before.\n\n" +
      "Withdrawing staked ETH was enabled by a later upgrade in 2023.",
    links: [{ href: "/guides/staking-and-restaking", label: "Staking and restaking" }],
  },
  {
    slug: "nft",
    term: "NFT",
    aka: ["non-fungible token"],
    short: "A token that is unique rather than interchangeable, often used to represent digital art, collectibles or memberships.",
    body:
      "Each NFT has its own ID within its contract. Owning one means your address is recorded as its holder.\n\n" +
      "The token often points to an image or file stored elsewhere. Owning the token does not automatically give you copyright in that content.\n\n" +
      "Fake mint sites and unsolicited NFTs are common scam vectors.",
    links: [{ href: "/guides/avoid-scams", label: "Avoid scams" }],
  },
  {
    slug: "node",
    term: "Node",
    short: "A computer running Ethereum software that keeps a copy of the blockchain and checks every block against the rules.",
    body:
      "Nodes share transactions and blocks with each other. Each one independently verifies what it receives, so no single party decides what is valid.\n\n" +
      "Your wallet talks to a node to read balances and send transactions. Most wallets use a node run by a provider. You can also run your own.",
  },
  {
    slug: "passphrase",
    term: "Passphrase",
    aka: ["25th word", "BIP39 passphrase"],
    short: "An optional extra word or phrase added to a recovery phrase. Each passphrase opens a completely different set of wallets.",
    body:
      "With a passphrase, someone who finds your recovery phrase alone cannot reach your funds. They also need the passphrase.\n\n" +
      "The risk runs both ways. If you forget the passphrase, or record it wrongly, the funds are gone. There is no reset. A typo does not give an error; it opens a different, empty wallet.\n\n" +
      "It is an advanced feature. Only use it if you have a reliable plan for backing it up separately from your recovery phrase.",
    links: [
      { href: "/guides/recovery-phrase", label: "Recovery phrase guide" },
      { href: "/guides/hardware-wallet", label: "Hardware wallet guide" },
    ],
  },
  {
    slug: "phishing",
    term: "Phishing",
    short: "Tricking you into giving up secrets or signing something harmful by impersonating a trusted site, company or person.",
    body:
      "Phishing arrives as emails, direct messages, search ads, fake support agents and copied websites. The aim is your recovery phrase, your login, or your signature.\n\n" +
      "No real company or support team will ever ask for your recovery phrase. Bookmark sites you use and reach them from your bookmarks, not from links you are sent.\n\n" +
      "Urgency is a warning sign. Legitimate processes rarely require you to act within minutes.",
    links: [{ href: "/guides/avoid-scams", label: "Avoid scams" }],
  },
  {
    slug: "priority-fee",
    term: "Priority fee",
    aka: ["tip", "miner tip"],
    short: "An optional extra amount per unit of gas paid to the validator, on top of the base fee, to encourage faster inclusion.",
    body:
      "When blocks are not full, a small tip is usually enough. When many people are competing for space, a higher tip can get you in sooner.\n\n" +
      "Unlike the base fee, the priority fee is not burned. It goes to the validator who proposes the block.\n\n" +
      "Most wallets set a reasonable tip automatically.",
    links: [{ href: "/gas", label: "Live gas" }],
  },
  {
    slug: "private-key",
    term: "Private key",
    short: "The secret number that controls an address. Whoever has it can move the funds.",
    body:
      "Your wallet uses the private key to sign transactions. Signing proves you control the address without revealing the key.\n\n" +
      "Most wallets derive private keys from your recovery phrase, so you rarely see the key directly. Protect both the same way.\n\n" +
      "Never share a private key or paste it into a website.",
    links: [
      { href: "/guides/recovery-phrase", label: "Recovery phrase guide" },
      { href: "/wallets", label: "Wallets" },
    ],
  },
  {
    slug: "proof-of-stake",
    term: "Proof of stake",
    aka: ["PoS"],
    short: "How Ethereum agrees on new blocks: validators lock up ETH as collateral and can lose some of it for breaking the rules.",
    body:
      "Validators take turns proposing blocks and vote on blocks proposed by others. Honest work earns rewards.\n\n" +
      "Attacking the network would require controlling a large share of all staked ETH, and an attack would put that stake at risk of being destroyed.\n\n" +
      "Ethereum has used proof of stake since the Merge in 2022.",
    links: [{ href: "/guides/staking-and-restaking", label: "Staking and restaking" }],
  },
  {
    slug: "recovery-phrase",
    term: "Recovery phrase",
    aka: ["seed phrase", "secret recovery phrase", "mnemonic"],
    short: "A list of 12 or 24 words that can restore your wallet on any compatible device. Anyone with it controls your funds.",
    body:
      "Your wallet generates the phrase when you set it up. All your private keys come from it, so the phrase is the master backup.\n\n" +
      "Write it down on paper or stamp it in metal. Store it somewhere private and protected from fire and water. Do not photograph it, store it in the cloud, or type it into any website or app.\n\n" +
      "Anyone who asks for your recovery phrase, for any reason, is trying to steal from you.",
    links: [
      { href: "/guides/recovery-phrase", label: "Recovery phrase guide" },
      { href: "/guides/avoid-scams", label: "Avoid scams" },
    ],
  },
  {
    slug: "restaking",
    term: "Restaking",
    short: "Using ETH that is already staked to also help secure other services, in exchange for extra rewards and extra risk.",
    body:
      "Restaking lets other systems borrow the security of staked ETH. In return, they pay rewards to restakers.\n\n" +
      "Restaked ETH can be penalized under the rules of those additional services, on top of Ethereum's own rules. You also take on the risk of the restaking contracts.\n\n" +
      "Higher potential returns reflect those added risks. Withdrawal can take longer than with ordinary staking.",
    links: [{ href: "/staking-tokens", label: "Staking tokens, explained" }, 
      { href: "/guides/staking-and-restaking", label: "Staking and restaking" },
      { href: "/yields", label: "Yields" },
    ],
  },
  {
    slug: "rollup",
    term: "Rollup",
    short: "A layer 2 design that runs transactions off mainnet and posts compressed data about them back to Ethereum.",
    body:
      "Because the data lands on Ethereum, anyone can reconstruct the rollup's state. That lets it lean on Ethereum for security.\n\n" +
      "Optimistic rollups assume batches are valid unless someone proves otherwise within a challenge window, which is why withdrawals to mainnet can take about a week. Zero-knowledge rollups post a cryptographic proof with each batch.\n\n" +
      "Many rollups still have upgrade keys or central operators. Their security varies.",
    links: [{ href: "/gas", label: "Live gas" }],
  },
  {
    slug: "self-custody",
    term: "Self-custody",
    aka: ["custody", "non-custodial"],
    short: "Holding your own keys, so you alone control your funds. Custody means someone else, like an exchange, holds them for you.",
    body:
      "With a custodian, you have an account and a promise. The custodian can freeze withdrawals, be hacked or fail. In return, they can often help if you forget a password.\n\n" +
      "With self-custody, no one can freeze or seize your funds without your keys. But no one can recover them for you either. Lose your recovery phrase and the funds are gone.\n\n" +
      "Neither is right for everyone. Many people use both.",
    links: [
      { href: "/wallets", label: "Wallets" },
      { href: "/guides/hardware-wallet", label: "Hardware wallet guide" },
      { href: "/guides/choosing-an-exchange", label: "Choosing an exchange" },
    ],
  },
  {
    slug: "slashing",
    term: "Slashing",
    short: "A penalty that destroys part of a validator's staked ETH and removes it from the network for serious rule breaking.",
    body:
      "Slashing is for provably dishonest behaviour, such as signing two conflicting blocks. The usual cause in practice is a setup error, like running the same validator keys in two places.\n\n" +
      "Simply being offline is not slashing. It brings smaller penalties that roughly offset the rewards you would have earned.\n\n" +
      "If you stake through a provider, their operational mistakes can affect your stake.",
    links: [{ href: "/guides/staking-and-restaking", label: "Staking and restaking" }],
  },
  {
    slug: "smart-contract",
    term: "Smart contract",
    short: "A program stored on the blockchain that runs exactly as written when someone sends it a transaction.",
    body:
      "Tokens, exchanges, lending markets and NFTs are all smart contracts. Once deployed, their code is public and anyone can interact with it.\n\n" +
      "Exactly as written includes the bugs. Audits reduce risk but do not remove it. Some contracts can also be upgraded by whoever holds the admin keys.",
    links: [{ href: "/guides/avoid-scams", label: "Avoid scams" }],
  },
  {
    slug: "stablecoin",
    term: "Stablecoin",
    short: "A token designed to hold a steady value, usually one US dollar.",
    body:
      "Some stablecoins are backed by cash and short-term government debt held by a company. Others are backed by crypto deposited in smart contracts. Some rely mainly on algorithms.\n\n" +
      "Each design has different risks: the issuer, the reserves, the contracts, or the mechanism. Stablecoins have lost their peg before.\n\n" +
      "A stablecoin balance is not the same as a bank deposit and usually carries no deposit insurance.",
    links: [
      { href: "/yields", label: "Yields" },
      { href: "/guides/start-here", label: "Start here" },
      { href: "/rates", label: "Lend and borrow rates" }
    ],
  },
  {
    slug: "staking",
    term: "Staking",
    short: "Locking up ETH to help secure Ethereum through proof of stake, in exchange for rewards paid in ETH.",
    body:
      "Running your own validator takes 32 ETH and a computer that stays online. Most people stake through a provider instead, either an exchange or a liquid staking protocol.\n\n" +
      "Rewards vary with network conditions and are not fixed. Risks include slashing, provider failure, smart contract bugs and delays when you want to withdraw.\n\n" +
      "Staking rewards are generally taxable income in the US.",
    links: [
      { href: "/guides/staking-and-restaking", label: "Staking and restaking" },
      { href: "/yields", label: "Yields" },
      { href: "/guides/crypto-taxes-us", label: "Crypto taxes (US)" },
    ],
  },
  {
    slug: "testnet",
    term: "Testnet",
    short: "A practice copy of Ethereum where the ETH has no value, used by developers to test before going live.",
    body:
      "Testnets run the same software as mainnet but use free test ETH from faucets. They are useful for learning without risking money.\n\n" +
      "Anyone selling testnet ETH, or claiming it will become valuable, is likely running a scam.",
  },
  {
    slug: "token-approval",
    term: "Token approval",
    aka: ["approval", "allowance"],
    short: "Permission you give a smart contract to move a specific token from your wallet, up to a set amount or without limit.",
    body:
      "Apps need approval before they can move your tokens, for example to trade them. Many request unlimited approval so you do not have to approve again.\n\n" +
      "An approval stays active until you revoke it. If the contract is malicious or later exploited, it can take the approved tokens without asking again.\n\n" +
      "Approve only what you need, and review and revoke old approvals from time to time. Revoking costs a small gas fee.",
    links: [
      { href: "/guides/avoid-scams", label: "Avoid scams" },
      { href: "/wallets", label: "Wallets" },
    ],
  },
  {
    slug: "transaction",
    term: "Transaction",
    aka: ["tx"],
    short: "A signed instruction from an address, such as sending ETH or calling a smart contract, that changes the blockchain once included in a block.",
    body:
      "Every transaction costs gas and has a unique ID, called a hash, that you can look up in a block explorer.\n\n" +
      "Once confirmed, a transaction cannot be reversed or cancelled. While it is still pending, you can sometimes replace it by sending another with the same nonce and a higher fee.\n\n" +
      "A failed transaction still costs the gas it used.",
    links: [
      { href: "/gas", label: "Live gas" },
      { href: "/#check", label: "Check conditions" },
    ],
  },
  {
    slug: "utilization",
    term: "Utilization",
    short: "The share of a lending pool's deposits that is currently borrowed. High utilization means higher rates and possible withdrawal delays.",
    body:
      "Lending apps set rates by formula. As utilization rises, both the lending and borrowing rates rise, and they rise steeply past a set point, often 80 to 92%.\n\n" +
      "When a pool is nearly all lent out, lenders may have to wait for borrowers to repay before they can withdraw.",
    links: [{ href: "/rates", label: "Lend and borrow rates" }],
  },
  {
    slug: "validator",
    term: "Validator",
    short: "A participant with 32 ETH staked who proposes and votes on blocks, earning rewards for doing it correctly.",
    body:
      "Validators are run by individuals, companies and staking services. Each one needs reliable software and an internet connection.\n\n" +
      "Good performance earns rewards. Downtime brings small penalties. Provably dishonest behaviour leads to slashing.\n\n" +
      "Leaving the validator set means joining an exit queue, which can take time when many validators want to leave.",
    links: [{ href: "/guides/staking-and-restaking", label: "Staking and restaking" }],
  },
  {
    slug: "wallet",
    term: "Wallet",
    short: "Software or a device that holds your keys and lets you see balances, sign transactions and connect to apps.",
    body:
      "A wallet does not actually store coins. Your ETH and tokens live on the blockchain. The wallet stores the keys that control them.\n\n" +
      "That is why your recovery phrase matters more than the app or device. With the phrase, you can restore access in another compatible wallet.\n\n" +
      "Wallets can be hot or cold, and custodial or self-custodial.",
    links: [
      { href: "/wallets", label: "Wallets" },
      { href: "/guides/start-here", label: "Start here" },
      { href: "/guides/recovery-phrase", label: "Recovery phrase guide" },
    ],
  },
  {
    slug: "wei",
    term: "Wei",
    short: "The smallest unit of ETH. One ETH is 10 to the power of 18 wei.",
    body:
      "Software tracks ETH amounts in wei, as whole numbers, to avoid rounding errors. Wallets convert them to ETH for display.\n\n" +
      "One gwei is one billion wei.",
    links: [{ href: "/convert", label: "ETH, gwei and wei converter" }, { href: "/gas", label: "Live gas" }],
  },
  {
    slug: "withdrawal-queue",
    term: "Withdrawal queue",
    aka: ["exit queue", "unstaking queue"],
    short: "The waiting line to stop staking and get ETH back. Its length depends on how many others are leaving at the same time.",
    body:
      "Ethereum limits how quickly validators can leave, to keep the network stable. When many want out, the wait grows from hours to days or weeks.\n\n" +
      "Staking providers and restaking systems can add their own waiting periods on top.\n\n" +
      "Selling a liquid staking token on the market is faster, but you may get less than the ETH it represents.",
    links: [{ href: "/guides/staking-and-restaking", label: "Staking and restaking" }],
  },
  {
    slug: "wrapped-eth",
    term: "Wrapped ETH",
    aka: ["WETH"],
    short: "An ERC-20 token backed one to one by ETH, so ETH can be used in apps that expect the token standard.",
    body:
      "ETH predates the ERC-20 standard, so it does not follow it. Wrapping deposits ETH into a contract and gives you the same amount of WETH. Unwrapping reverses it.\n\n" +
      "The canonical WETH contract on mainnet is widely used and simple. Versions on other chains or from bridges may work differently.",
    links: [{ href: "/wallets", label: "Wallets" }],
  },
  {
    slug: "zulu-time",
    term: "Zulu time",
    aka: ["UTC", "Z"],
    short: "Coordinated Universal Time, written with a Z. This site uses it for its clock so times read the same for everyone.",
    body:
      "Pilots and militaries use Zulu time to avoid confusion across time zones. Z is the letter for zero offset from UTC.\n\n" +
      "Fee readings on this site are stamped in Zulu time. Convert to your local time zone to compare with your own activity.",
    links: [
      { href: "/atis", label: "ATIS" },
      { href: "/gas", label: "Live gas" },
    ],
  },
];
