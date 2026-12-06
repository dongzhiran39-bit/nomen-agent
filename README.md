# Nomen

An AI trading agent you find by its [ENS](https://ens.domains) name, demoed on [Uniswap](https://uniswap.org) v4 **Ethereum Sepolia** only.

No mainnet. No real funds. No real trading accounts.

This is a Classic-track project for [ETHGlobal Agentic Markets](https://ethglobal.com/events/agenticmarkets), started after 12:00 PM America/New_York on Thursday, December 3, 2026. Submission deadline: Sunday, December 6, 2026, 12:00 PM America/New_York.

Aimed at:

- [ENS — Best Integration of AI Agents with ENSv2](https://ethglobal.com/events/agenticmarkets/prizes/ens) ($5,000)
- [Uniswap Foundation — Build with Uniswap](https://ethglobal.com/events/agenticmarkets/prizes/uniswap-foundation) ($3,000 Classic; requires this repo to be public and a submitted [FEEDBACK.md](FEEDBACK.md))

Tachi is deferred. Hedera "Most Profitable Agent" and any real-money track are out of scope.

## Why ENS is not a sticker

The demo starts with a name, not an address. `resolveAgent()` asks ENSv2 on Sepolia for the addr record plus ENSIP-26 `agent-context` and `agent-endpoint[]` text records. The wallet that would swap is that resolved address. If the name has no addr record, the agent refuses to invent one.

## Quick start (dry run, no wallet)

```bash
git clone https://github.com/dongzhiran39-bit/nomen-agent
cd nomen-agent
npm install
npm test
npm run dev
```

Then open http://127.0.0.1:5173 and resolve `nomen-agent.eth` on Sepolia. Or use the [public demo](https://dongzhiran39-bit.github.io/nomen-agent/).

CLI:

```bash
npx tsx src/cli.ts resolve some-name.eth
npx tsx src/cli.ts plan --name some-name.eth
```

The CLI and web UI only plan swaps (dry run). The one broadcast swap was sent by [`scripts/broadcast-sepolia-swap.ts`](scripts/broadcast-sepolia-swap.ts) from a throwaway Sepolia wallet. Do not put a real or mainnet private key in `.env`.

## Uniswap integration — contracts and source lines

Official Ethereum Sepolia deployments, copied from [Uniswap v4 deployments](https://developers.uniswap.org/docs/protocols/v4/deployments.md) and [supported chains](https://developers.uniswap.org/docs/trading/swapping-api/supported-chains.md) on 2026-12-03:

| Contract | Address | Declared in |
| --- | --- | --- |
| PoolManager | `0xE03A1074c86CFeDd5C142C4F04F1a1536e203543` | [`src/uniswap/addresses.ts`](src/uniswap/addresses.ts) |
| Universal Router 2.1.2 | `0x7E4f6c5e954Da5c61B3423D81E2277431Ac043f3` | same |
| Quoter | `0x68aFa8b853cAa7a2D40B0F6AEE5C4DbC147C8244` | same |
| StateView | `0xe1dd9c3fa50edb962e442f60dfbc432e24537e4c` | same |
| Permit2 | `0x000000000022D473030F116dDEE9F6B43aC78BA3` | same |

Code to point reviewers at:

- Official addresses: [`src/uniswap/addresses.ts`](src/uniswap/addresses.ts)
- Onchain exact-input quote via the v4 Quoter: [`src/uniswap/quote.ts`](src/uniswap/quote.ts) (`quoteExactInputSingle`)
- Real Universal Router 2.1.2 V4_SWAP encoding (SWAP_EXACT_IN_SINGLE + SETTLE_ALL + TAKE_ALL, still dry-run): [`src/uniswap/encodeV4Swap.ts`](src/uniswap/encodeV4Swap.ts), [`src/uniswap/swap.ts`](src/uniswap/swap.ts)
- Mainnet hard-stop: [`src/config/safety.ts`](src/config/safety.ts)
- ENS identity used as the swapper: [`src/ens/resolveAgent.ts`](src/ens/resolveAgent.ts), [`src/agent/planTrade.ts`](src/agent/planTrade.ts)

The Uniswap Trading API is documented but needs an API key. This run does not create a Developer Dashboard account; the default path is the onchain Quoter.

## Repository map

| Path | What it is |
| --- | --- |
| [PLAN.md](PLAN.md) | Short product and demo plan |
| [docs/RULES-AND-ELIGIBILITY.md](docs/RULES-AND-ELIGIBILITY.md) | Official rules check and qualification verdict |
| [docs/NEXT-STEPS.md](docs/NEXT-STEPS.md) | Historical build order and what is still open |
| [FEEDBACK.md](FEEDBACK.md) | Uniswap developer feedback (linked from the Uniswap prize submission) |
| [AI-ATTRIBUTION.md](AI-ATTRIBUTION.md) | Required AI-use log |
| `src/` | ENS + Uniswap TypeScript agent |
| `web/` | Demo UI (also the public Pages demo) |
| `tests/` | Unit tests (no secrets, no broadcasts) |
| `contracts/EnsAgentGateHook.sol` | Hook sketch for a later run (not deployed) |

## What already works

- Unit tests for ENS record keys, non-hard-coded resolution, mainnet refusal, and official Uniswap addresses (`npm test`, 16 passing on 2026-12-03).
- Live Sepolia ENS resolution, no wallet required. Official test name `ur.integration-tests.eth` resolved to `0x2222222222222222222222222222222222222222` via a public RPC (the ENSv2 Universal Resolver smoke test).
- Live Uniswap v4 quote on Sepolia, still no wallet and no broadcast. On 2026-12-03 a 0.001 ETH exact-input quote against Circle Sepolia USDC (`0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238`) in a 0.30% unhooked pool returned `47090437` units of USDC (6 decimals) from Quoter `0x68aFa8b853cAa7a2D40B0F6AEE5C4DbC147C8244`.
- Trade planner uses only the ENS-resolved address as the would-be swapper. It prepares real Universal Router 2.1.2 V4_SWAP calldata (command `0x10`, actions `0x060c0f`) with 50 bps slippage. Broadcast stays disabled; nothing is sent.

## Status

Done: ENS name registered with ENSIP-26 records; live Sepolia resolution in CLI and web UI; live v4 quote; real Universal Router 2.1.2 V4_SWAP broadcast on Sepolia; public repo; public demo; `FEEDBACK.md`; `AI-ATTRIBUTION.md`.

Not done (honest limits): `contracts/EnsAgentGateHook.sol` is a sketch and is not deployed; the Uniswap Trading API is not used (it needs an API key); the web UI plans swaps but does not broadcast them.

## Safety

- Chain ID 1 is rejected in code.
- Only Ethereum Sepolia (11155111) is enabled.
- `.env` is gitignored. `.env.example` has no secrets.
- Never commit or print private keys, seed phrases, or claim codes.

## Live links and testnet proof

- Public demo: https://dongzhiran39-bit.github.io/nomen-agent/ (static build, served from the `gh-pages` branch)
- ENS name: `nomen-agent.eth` on Ethereum Sepolia, registered in [tx `0xd628f171…34ee0`](https://sepolia.etherscan.io/tx/0xd628f1710429ebdf466877404d0dbfffd00e7ce5677dbdf5030a13cb40d34ee0). `agent-endpoint[web]` points at the demo above ([tx `0xf5a15c12…7177a`](https://sepolia.etherscan.io/tx/0xf5a15c127bf18f57a4294eb871bfdb206044f31d102a7cac3d8695f6bd07177a)).
- Broadcast Uniswap v4 swap on Sepolia (0.0005 test ETH -> test USDC, swapper resolved from the ENS name): [tx `0xf9e864df…4328d`](https://sepolia.etherscan.io/tx/0xf9e864df69009b310289e41267aecafd25ddf87589f07aa2c80e50419604328d). Script: [`scripts/broadcast-sepolia-swap.ts`](scripts/broadcast-sepolia-swap.ts). Testnet only; the key is a throwaway Sepolia wallet and is not in this repo.

## Demo video
The demo video narration is AI text-to-speech (disclosed); see `AI-ATTRIBUTION.md`.
