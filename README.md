# Nirachain website

Next.js and three.js. `npm install`, then `npm run dev`.

- `src/content.ts`: all copy, products, roadmap and links
- `src/three/`: the hero (`Silk.ts`), the three layers (`Stack.ts`), the validator beads (`Flower.ts`), the glass bars for supply and penalties (`Bar.ts`), the rewards ring (`Share.ts`) and the product keyboard (`Board.ts`)
- `src/draw.ts`: the chain's committee draw; check it with `node src/draw.check.ts $(cast keccak COMMITTEE) $(cast keccak 0x$(printf '07%.0s' {1..200}))`
