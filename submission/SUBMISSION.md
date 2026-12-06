# ETHGlobal Agentic Markets — submission copy (DRAFT, not submitted)

Deadline: Sunday, Dec 6, 2026, 12:00 PM America/New_York. Fields below are English, to paste into the ETHGlobal project form. Check the live form for the exact character limits and trim if needed.

## Project name
Nomen

## Tagline / one-liner (<= ~100 chars)
Find a trading agent by its ENS name, and see exactly which wallet swaps on Uniswap v4. Sepolia only.

## Short description (~250 chars)
Nomen is an AI trading agent you discover by ENS name. The name's ENSv2 records on Sepolia give the agent's wallet, its capabilities (ENSIP-26 agent-context) and its web endpoint. That resolved address is the one that swaps on Uniswap v4. Testnet only, no real funds.

## Description (long)
Today you find an AI agent by pasting an address or a URL. Nomen starts from a name instead.

`nomen-agent.eth` is registered on Ethereum Sepolia (ENSv2). Its records are:
- `addr`: the agent's wallet (a throwaway Sepolia wallet, 0x102C…b962)
- `agent-context`: JSON describing the agent: role, supported network (11155111), and the tokens it trades (ETH and Circle Sepolia USDC)
- `agent-endpoint[web]`: the public demo URL

The demo UI and CLI take an ENS name, resolve it live on Sepolia, and show those records. Nothing about the agent's identity is hard-coded: the address that would trade is whatever the name resolves to, and if the name has no addr record the agent refuses to invent one. Then the agent asks the official Uniswap v4 Quoter on Sepolia for a price, encodes a real Universal Router 2.1.2 `V4_SWAP` (SWAP_EXACT_IN_SINGLE + SETTLE_ALL + TAKE_ALL), and shows the plan.

We also broadcast that swap for real on Sepolia: 0.0005 test ETH in, Circle Sepolia USDC out, from the wallet the ENS name resolves to. Anyone can check on Etherscan that the swapper is the address published under the name. That is the point of using ENS here: a name that lets anyone find, verify and later pay the agent.

Safety: Chain ID 1 is refused in code. Only Sepolia is enabled. No real funds, no real trading accounts, and no private keys in the repo.

## How it's made (technical)
- TypeScript + viem. ENS resolution through the ENSv2 Universal Resolver on Sepolia, reading `addr`, `agent-context` and `agent-endpoint[web]` text records (ENSIP-26). `src/ens/resolveAgent.ts`.
- Uniswap v4 on Ethereum Sepolia: PoolManager, Quoter (onchain exact-input quote, `src/uniswap/quote.ts`), Universal Router 2.1.2 (`src/uniswap/encodeV4Swap.ts`, `src/uniswap/swap.ts`). Official addresses in `src/uniswap/addresses.ts`. Pool: native ETH / Circle Sepolia USDC, 0.30%, no hook.
- Trade planner (`src/agent/planTrade.ts`) uses only the ENS-resolved address as swapper. Mainnet hard-stop in `src/config/safety.ts`.
- `scripts/register-ens-agent.mjs` registered the name (commit/reveal on the Sepolia ETH Registrar, paid in the ENS MockUSDC test token) and set the records; `scripts/broadcast-sepolia-swap.ts` sent the swap.
- Demo UI: Vite static build, hosted on GitHub Pages. 22 unit tests (`npm test`) cover record keys, non-hard-coded resolution, mainnet refusal, official addresses and swap encoding.
- Not done / honest limits: the `EnsAgentGateHook.sol` v4 hook is a sketch and not deployed; the Uniswap Trading API is not used (it needs an API key), the onchain Quoter is used instead; the web UI plans swaps but only the script broadcasts.
- AI use: built with Grok Bot (coding assistant) under JerryD's direction. Details in `AI-ATTRIBUTION.md`. The demo video narration is AI text-to-speech (disclosed).

## Links
- Live demo: https://dongzhiran39-bit.github.io/nomen-agent/
- Source code (public, MIT): https://github.com/dongzhiran39-bit/nomen-agent
- FEEDBACK.md: https://github.com/dongzhiran39-bit/nomen-agent/blob/main/FEEDBACK.md
- AI attribution: https://github.com/dongzhiran39-bit/nomen-agent/blob/main/AI-ATTRIBUTION.md
- ENS name registration tx: https://sepolia.etherscan.io/tx/0xd628f1710429ebdf466877404d0dbfffd00e7ce5677dbdf5030a13cb40d34ee0
- ENS endpoint update tx: https://sepolia.etherscan.io/tx/0xf5a15c127bf18f57a4294eb871bfdb206044f31d102a7cac3d8695f6bd07177a
- Uniswap v4 swap tx: https://sepolia.etherscan.io/tx/0xf9e864df69009b310289e41267aecafd25ddf87589f07aa2c80e50419604328d
- Demo video: TODO (upload `video/nomen-demo.mp4`, AI text-to-speech narration, and paste the link)

## Prize selection (max 3 partners; choose these two)
1. **ENS — Best Integration of AI Agents with ENSv2** ($5,000)
   Why it qualifies: the name is registered on Sepolia and resolves; discovery, operating address and capabilities come from live ENS records (addr, agent-context, agent-endpoint[web]); no hard-coded identity; live demo link provided.
2. **Uniswap Foundation — Build with Uniswap** ($3,000, Classic)
   Why it qualifies: integrates Uniswap v4 (Quoter + Universal Router 2.1.2) with a broadcast Sepolia swap; public repo; `FEEDBACK.md` in repo; README lists the contracts and source files. Also requires the Uniswap Developer Feedback Form with the FEEDBACK.md link (see checklist).

Do not select Tachi or Hedera. Track: Classic (From Scratch).

## Jerry's checklist (must be done by Jerry; nothing here is done yet)
1. Record the 2–4 minute video with his own voice using `submission/NARRATION.md` (screen recording ≥720p; no AI voice, no sped-up footage, no phone-camera capture). Upload (e.g. YouTube unlisted or ETHGlobal's uploader) and get the link.
2. Open https://developers.uniswap.org/hackathon-feedback and submit the Uniswap feedback form with the FEEDBACK.md URL above. (External form; needs his OK.)
3. On ethglobal.com, log in with his existing hackathon account, create/submit the project with the copy above, choose ENS + Uniswap Foundation, Classic track, add repo/demo/video links, and submit before the deadline.
4. Confirm the 0.005 ETH deposit conditions: the refund requires a submission by the deadline.
