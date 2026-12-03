# Next build steps (after this foundation)

Deadline: Sunday, December 6, 2026, 12:00 PM America/New_York.
Do these in order. Stop and ask Jerry before any outward or wallet-binding step.

## 1. Live ENS identity on Sepolia (highest ENS-prize risk)

Needs a **throwaway Sepolia wallet** (not Jerry's real accounts), Sepolia ETH from a faucet, and MockUSDC minted from the official Sepolia token (see [ENS app-developer guide](https://docs.ens.domains/ensv2/tutorial-app-developers/) and [deployments](https://docs.ens.domains/learn/deployments/)).

Then:

1. Deploy the account's Permissioned Resolver.
2. Commit / reveal register the agent name (ENSv2, paid in MockUSDC, not ETH).
3. Set address + `agent-context` + `agent-endpoint[web]` + `agent-endpoint[mcp]` so the name actually resolves.
4. Point the demo's default name at that name.
5. Confirm the CLI and UI resolve it without hard-coded addresses.

Do not do this until Jerry approves creating or using a disposable testnet key. Never print the key, seed, or claim codes.

## 2. Live Uniswap swap on Sepolia

Universal Router 2.1.2 V4_SWAP calldata is already encoded from the live quote (see `src/uniswap/encodeV4Swap.ts`). Still dry-run: nothing is sent.

1. Keep using the native ETH / Circle USDC 0.30% unhooked Sepolia pool that already quoted, or re-check liquidity before a broadcast.
2. After Jerry approves a throwaway Sepolia key, add a guarded broadcast path that sends the prepared `execute(commands, inputs, deadline)` to Universal Router 2.1.2 (`0x7E4f6c5e954Da5c61B3423D81E2277431Ac043f3`) only on chain 11155111. Refuse mainnet. Never use a real trading account.
3. Show the transaction on a Sepolia explorer in the UI.
4. Optional Uniswap depth: finish `contracts/EnsAgentGateHook.sol` against the official [v4-template](https://github.com/uniswapfoundation/v4-template) when Foundry is available, deploy it, and pass hookData if needed.

## 3. A hosted live demo URL

ENS requires a working live demo link; video alone does not qualify. Host the UI (for example a static Vite build) once Jerry approves a hosting account or an existing one. Until then, `npm run dev` is the local demo.

## 4. Public GitHub repo + Uniswap form

- Publish this repo (MIT) when Jerry approves an outward publish. Incremental history is already being recorded locally.
- Put the public `FEEDBACK.md` URL into the [Uniswap Developer Feedback Form](https://developers.uniswap.org/hackathon-feedback). The file is drafted; the form is not submitted.
- Make sure the README still points at exact contract addresses and source lines.

## 5. Demo video (not rushed)

- 2–4 minutes, ≥720p, human voice (Jerry). No AI voiceover, no phone capture, no sped-up video.
- Follow the story in [PLAN.md](../PLAN.md).
- Keep a copy for Jerry when it is recorded.

## 6. Only if time remains

- MCP endpoint that actually serves the agent's tools, advertised in `agent-endpoint[mcp]`.
- A little more "AI": the agent explains the quote in plain language from the resolved context. Keep it honest; do not fake a model call.
- Tachi on Bitcoin Signet, only if it can be a short appendix without crowding the ENS + Uniswap story.
