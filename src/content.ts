export const LINKS: { wallet: string; source: string | null } = {
  wallet: "https://mywallet.nirachain.com/",
  source: null as string | null, // the node software's public repo, once there is one
};

/** When mainnet launches, fill in its details here and the page shows them. */
export const NETWORKS = {
  testnet: { name: "Nira Testnet", rpc: "https://rpc-testnet.nirachain.com", id: 9988992, explorer: "https://explorer-testnet.nirachain.com", text: "Send transactions, deploy contracts and see how Nira works. Testnet NIRA has no value." },
  mainnet: null as null | { name: string; rpc: string; id: number; explorer: string; text: string },
};

export const NAV = [
  ["vision", "Vision"],
  ["ecosystem", "Ecosystem"],
  ["network", "Network"],
  ["nira", "NIRA"],
  ["roadmap", "Roadmap"],
  ["community", "Community"],
] as const;

export const PILLARS = [
  { title: "Build products", text: "Useful digital applications across learning, games, media, payments and trade." },
  { title: "Grow users", text: "Students, gamers, creators, businesses and developers each arrive for their own reason." },
  { title: "Expand utility", text: "Every product that takes NIRA for a service gives the coin one more everyday use." },
];

export const COMMUNITY = [
  { title: "Developers", text: "Deploy Ethereum contracts as they are, and build apps on Nira." },
  { title: "Creators", text: "Publish courses, games and digital products." },
  { title: "Businesses", text: "Bring payments and services that run on NIRA." },
  { title: "Validators", text: "Run a node, hold an equal vote and earn from the reserve." },
];

export const CATEGORIES = ["Education", "Gaming", "Advertising", "Media", "Finance", "Commerce", "Digital services"] as const;

export type Product = { live?: boolean; href?: string; name: string; category: (typeof CATEGORIES)[number]; text: string; features: string[]; uses: string[] };

/** Products as published on nirachain.com. Only the wallet is live; the rest are proposals.
 *  The order is the board's, four to a row, so each area sits together. */
export const PRODUCTS: Product[] = [
  { name: "Nira Wallet", category: "Finance", live: true, href: LINKS.wallet, text: "A self-custody wallet, and the way into the Nira ecosystem. Your keys stay with you.", features: ["Keys held only by you", "Works with any Ethereum network you add", "Live today"], uses: ["Payments", "Network fees"] },
  { name: "Nira Pay", category: "Finance", text: "A payment gateway for merchants, online businesses and their customers.", features: ["QR payments and invoices", "Shop integrations and an API", "Merchant dashboard"], uses: ["Merchant payments", "Transaction fees", "Service payments"] },
  { name: "Nira DEX", category: "Finance", text: "Swap supported assets straight from your wallet.", features: ["Swaps and liquidity pools", "Wallet integration", "Pair analytics"], uses: ["Trading fees", "Liquidity"] },
  { name: "Nira CEX", category: "Finance", text: "A centralised exchange. It depends on licensing and regulatory readiness.", features: ["Spot trading", "Market analytics", "Account dashboard"], uses: ["Fee discounts", "Premium features"] },
  { name: "Nira Academy", category: "Education", text: "Tutorials, courses and quizzes, from first steps to professional learning.", features: ["Free tutorials and paid courses", "Challenges and certificates", "A marketplace for instructors"], uses: ["Course purchases", "Certification fees", "Learning rewards"] },
  { name: "Nira Games", category: "Gaming", text: "Casual, puzzle, strategy and multiplayer games in one place.", features: ["Casual and multiplayer games", "Digital game items", "Tournaments, and tools for studios"], uses: ["In-game purchases", "Premium access", "Tournament entry"] },
  { name: "Nira Stream", category: "Gaming", text: "Video and channels for creators.", features: ["Video publishing", "Creator channels", "Paid subscriptions"], uses: ["Premium video", "Subscriptions", "Creator tips"] },
  { name: "Nira News", category: "Media", text: "Reporting on technology, blockchain, business and finance.", features: ["Free and premium articles", "Research reports", "Publishing for creators"], uses: ["Subscriptions", "Single articles", "Creator tips"] },
  { name: "Nira Ads", category: "Advertising", text: "Advertising that connects advertisers, publishers and users.", features: ["Campaign and video formats", "A dashboard for advertisers", "Analytics and fraud detection"], uses: ["Campaign payments", "Advertising fees", "User rewards"] },
  { name: "Nira Market", category: "Commerce", text: "A marketplace for software, templates, digital products and supported goods.", features: ["Seller dashboard and listings", "Order management", "Digital delivery"], uses: ["Purchases", "Seller payments", "Platform fees"] },
  { name: "Nira Freelance", category: "Commerce", text: "Independent talent, and the clients who need it.", features: ["Service listings and jobs", "Digital delivery", "Profiles and payment protection"], uses: ["Service payments", "Platform fees", "Escrow"] },
  { name: "Nira Domains", category: "Digital services", text: "Readable names for wallets, and a digital identity.", features: ["Name registration", "Wallet-readable names", "Identity management"], uses: ["Registration", "Renewals", "Premium names"] },
  { name: "Nira NFT", category: "Digital services", text: "Create, collect and trade digital assets.", features: ["Minting and trading", "Creator marketplace", "Digital memberships"], uses: ["Purchases", "Minting fees", "Marketplace fees"] },
  { name: "Nira Tasks", category: "Digital services", text: "Micro-tasks, surveys and research that pay.", features: ["Micro-tasks and surveys", "Research participation", "Task and reward tracking"], uses: ["Task rewards", "Service payments"] },
  { name: "Nira Membership", category: "Digital services", text: "Premium communities, content and subscriptions.", features: ["Membership tiers", "Exclusive communities", "Subscription management"], uses: ["Memberships", "Subscriptions"] },
  { name: "Nira Cloud", category: "Digital services", text: "Storage and backup for your files.", features: ["Sharing and backup", "Storage plans", "File management"], uses: ["Storage plans", "Premium services"] },
];

export const LAYERS = [
  { title: "Apps run on Ethereum’s rules", text: "Contracts, wallets and developer tools made for Ethereum work on Nira unchanged. There is nothing new to learn before you build or pay." },
  { title: "A committee makes the blocks", text: "Up to 100 validators add a block about every two seconds. Each hour, 25 seats pass to validators picked at random, so nobody stays in charge." },
  { title: "Every validator seals them", text: "Every 300 blocks the whole validator set votes, not only the committee. Past two thirds, everything up to that block is final." },
];

// what was done, what it costs, and how many hundredths of the bond are lost
export const PENALTIES = [
  ["Goes offline", "Sits out a day, loses nothing", 0],
  ["Hides its share of the random draw", "Loses 1%, sits out a day", 1],
  ["Signs two versions of history", "Loses the whole bond", 100],
] as const;

export const PHASES = [
  { name: "Foundation", focus: "Bringing people in", items: ["Nira Academy", "Nira News", "Nira Tasks", "Nira Hub", "Nira Rewards"] },
  { name: "Product expansion", focus: "Engagement and spending", items: ["Nira Games", "Nira Ads", "Nira Market", "Nira Membership"] },
  { name: "Commercial utility", focus: "Payments and digital commerce", items: ["Nira Pay", "Nira NFT", "Nira Freelance", "Nira Cloud"] },
  { name: "Financial ecosystem", focus: "Liquidity and financial apps", items: ["Nira DEX", "Nira DeFi", "Nira CEX, subject to licensing"] },
  { name: "Ecosystem expansion", focus: "Infrastructure and adoption", items: ["Nira Domains", "Nira Stream", "Third-party apps", "Business integrations"] },
];

export const QUESTIONS = [
  ["Can more NIRA be created?", "No. All 510,000,000 exist from the first block. None are minted later and none are burned. Network fees go to the reserve that pays validators."],
  ["Can I stake or delegate a smaller amount?", "No. A validator locks exactly 100,000 NIRA and runs its own node. There is no delegation, and no validator counts for more than another."],
  ["Which wallets can I use?", "Nira Wallet, or any Ethereum wallet that can add a network, such as MetaMask."],
  ["Who can change the rules?", "No admin key or team wallet has power over the protocol. The rules sit in five contracts on the chain that anyone can read, and they change only when validators move to a new version of the software."],
] as const;
