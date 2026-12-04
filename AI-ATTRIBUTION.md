# AI attribution

ETHGlobal Agentic Markets requires submissions to say where and how AI tools were used.

## This repository (first foundation run)

- **When:** Thursday, December 3, 2026, starting after 12:00 PM America/New_York.
- **Who directed the work:** JerryD, via a Grok Bot coding session acting only in this directory.
- **Tool:** Grok Bot (coding assistant). Official ETHGlobal, ENS, and Uniswap documentation was read and then turned into the plan, comments, and source in this repo. No other model was invoked as a separate coding CLI in this first run.
- **What AI assisted:** repository scaffold, TypeScript ENS and Uniswap client code, tests, the local demo UI, `PLAN.md`, `FEEDBACK.md`, eligibility notes, and this file.
- **What AI did not do:** register accounts, bind wallets, hold or print keys, submit forms, publish the repo, deploy contracts, or produce a demo video.
- **Human direction that matters for eligibility:** the product idea (ENS-named testnet trading agent aimed at the ENS and Uniswap prizes), the hard constraints (Classic track, testnet only, no real accounts, no outward posts), and the decision to defer Tachi and avoid Hedera "Most Profitable Agent."

Every file in this first run was AI-assisted under that direction. Later runs should append a short dated section here rather than rewriting history.

## How to extend this log

When you use Claude, Cursor, Copilot, or another tool on a later pass, add a section with the date, the tool and model if known, the files touched, and whether the output was accepted, edited, or rejected.

## 2026-12-03 (second run) — Universal Router v4 encoding

- **Tool:** Grok Bot, directed by JerryD, working only in this directory.
- **What AI assisted:** real Universal Router 2.1.2 `V4_SWAP` encoding (`src/uniswap/encodeV4Swap.ts`, `src/uniswap/swap.ts`), encoding tests, CLI/UI calldata display, and doc updates. Official Uniswap v4-sdk planner and Universal Router command docs were the encoding reference.
- **What AI did not do:** broadcast a swap, bind a wallet, register an ENS name, publish the repo, submit forms, host a demo, or record a video.

## 2026-12-03 (third run) — throwaway wallet and ENS registration prep

- **Tool:** Grok Bot, directed by JerryD, working only in this directory.
- **What AI assisted:** generating a disposable Sepolia wallet (address reported, key never printed), faucet research, ENSv2 registration script, and status docs.
- **What AI did not do:** print or commit the key, bypass captchas, create new accounts, register the ENS name (blocked on faucet ETH), broadcast a Uniswap swap, publish the repo, or host a public demo.

## 2026-12-03 to 2026-12-04 (fourth run) — registration, swap, publish, demo hosting

- **Tool:** Grok Bot, directed by JerryD, who approved the throwaway Sepolia wallet, ENS registration, the public repo, and public hosting.
- **What AI assisted:** `scripts/register-ens-agent.mjs` and `scripts/set-agent-endpoint.mjs` runs that registered `nomen-agent.eth` on Sepolia and set its ENSIP-26 records; `scripts/broadcast-sepolia-swap.ts` and the broadcast Uniswap v4 swap on Sepolia; the static Pages build of the demo UI; creating the public GitHub repo and the `gh-pages` branch; README, `FEEDBACK.md` and this file's updates; the submission text and narration script under `submission/`.
- **What AI did not do:** touch Jerry's real wallet, use mainnet or real funds, bypass captchas, or generate the demo voiceover. The demo video narration must be recorded by Jerry in his own voice. Final submission to ETHGlobal and the Uniswap feedback form are done by Jerry (or only on his explicit approval).
- **Accepted / edited / rejected:** all AI output above was reviewed by running the tests (`npm test`) and checking transactions on Sepolia; nothing was rejected beyond routine fixes.
