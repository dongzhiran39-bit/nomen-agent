# Uniswap Developer Feedback

This is the written feedback for the [Uniswap Developer Feedback Form](https://developers.uniswap.org/hackathon-feedback), published at <https://github.com/dongzhiran39-bit/nomen-agent/blob/main/FEEDBACK.md>.

**Hackathon:** ETHGlobal Agentic Markets (Classic / From Scratch), December 3–6, 2026
**Project:** Nomen — an ENS-named AI trading agent demoed on Uniswap v4, Ethereum Sepolia only
**Stack used:** Uniswap v4 Quoter, PoolManager, and Universal Router 2.1.2 on Ethereum Sepolia (chain ID 11155111). No mainnet. No real funds.

## What we integrated

The agent discovers its trading identity from an ENSv2 name, then asks the official Sepolia v4 Quoter for a price and prepares a swap targeting Universal Router 2.1.2 at `0x7E4f6c5e954Da5c61B3423D81E2277431Ac043f3`.

Source pointers (update line numbers if the files move):

- Official Sepolia addresses: `src/uniswap/addresses.ts`
- Mainnet / real-fund guard: `src/config/safety.ts`
- Quote planner: `src/uniswap/quote.ts`
- Swap transaction planner: `src/uniswap/swap.ts`
- Universal Router 2.1.2 V4_SWAP encoder: `src/uniswap/encodeV4Swap.ts`

We did not use the Uniswap Trading API (`https://trade-api.gateway.uniswap.org/v1/quote`) in this first pass. The official docs require an `x-api-key` from the Uniswap Developer Dashboard. Creating that account was out of scope for the opening run, so the default path is the onchain Quoter. The API remains an optional later upgrade if a key is provided via env, never committed.

## What went well

- The v4 deployment tables and the Universal Router 2.1.2 supported-chains page are clear, including the explicit Ethereum Sepolia router address.
- Documenting the `x-universal-router-version: 2.1.2` header, and the October 21, 2026 sunset of 2.0 / 2.1.1, made it obvious which router a 2026 hackathon project should target.
- Official test contracts (Quoter, StateView, PoolSwapTest) being listed next to production periphery on Sepolia is helpful for a testnet-only demo.

## What was harder than it should be

- **Trading API keys.** A hackathon-friendly, no-account quote path on testnets would help. The onchain Quoter works, but builders following the Trading API guide hit an account wall immediately.
- **Finding a canonical, liquid Sepolia demo pool.** Addresses for PoolManager and Quoter are documented; a blessed WETH/USDC (or similar) Sepolia pool with maintained liquidity is not listed on the same page. We eventually got a live quote from a 0.30% native ETH / Circle USDC unhooked pool, but that was empirical, not documented. Hackathon demos waste time hunting pools.
- **Testnet token confusion.** Multiple WETH and USDC addresses circulate for Sepolia. A single official "use these testnet tokens with these pools" snippet on the deployments page would reduce broken demos.
- The hackathon feedback form page itself is very sparse in the public docs (the URL works, but the expected written contents of `FEEDBACK.md` are not spelled out beyond "include a link to this file").

## Suggestions

1. Publish a Sepolia / Unichain Sepolia "hackathon starter" section: tokens, at least one liquid v4 pool id, Quoter call example, and the 2.1.2 router address in one place.
2. Allow unauthenticated Trading API quotes on official testnets, or ship a documented onchain-only recipe next to the API guide.
3. Keep listing Universal Router versions and sunset dates as prominently as they are now — that part is excellent.

## Status (updated December 4, 2026)

A real swap was broadcast on Ethereum Sepolia through Universal Router 2.1.2 using the `V4_SWAP` encoding in `src/uniswap/encodeV4Swap.ts` (command `0x10`; actions `SWAP_EXACT_IN_SINGLE`, `SETTLE_ALL`, `TAKE_ALL`; `minHopPriceX36` = 0): 0.0005 test ETH in, Circle Sepolia USDC out, native ETH / USDC 0.30% unhooked pool, swapper address resolved from `nomen-agent.eth`. Transaction: [`0xf9e864df…4328d`](https://sepolia.etherscan.io/tx/0xf9e864df69009b310289e41267aecafd25ddf87589f07aa2c80e50419604328d), status success. Script: `scripts/broadcast-sepolia-swap.ts`.

The earlier live quote (0.001 ETH -> `47090437` USDC units, via Quoter `0x68aFa8b853cAa7a2D40B0F6AEE5C4DbC147C8244`) was the source for choosing that pool.

Not done: the v4 hook sketch (`contracts/EnsAgentGateHook.sol`) is not deployed, and the Trading API was not used.
