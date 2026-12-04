# Next build steps (historical; steps 1–4 are DONE as of 2026-12-04)

> Status 2026-12-04: ENS registered, Sepolia swap broadcast (tx 0xf9e864df…4328d), public repo and Pages demo live. Still open: hook deployment, demo video (Jerry's own voice), final ETHGlobal submission, Uniswap feedback form.

Deadline: Sunday, December 6, 2026, 12:00 PM America/New_York.
Do these in order. Stop and ask Jerry before any outward or wallet-binding step.

## 1. Live ENS identity on Sepolia (highest ENS-prize risk)

Throwaway Sepolia wallet created 2026-12-03 (public address in [SEPOLIA-AGENT.md](SEPOLIA-AGENT.md)). The private key is gitignored, mode 600, and must not be printed.

Blocked on Sepolia ETH. After Jerry claims 0.05 ETH from the [ETHGlobal faucet](https://ethglobal.com/faucet/sepolia-11155111) to that address (existing login, not Phantom), run:

```bash
node scripts/register-ens-agent.mjs
```

The script deploys the Permissioned Resolver, commit/reveals `nomen-agent.eth` paid in mintable MockUSDC, and sets address + `agent-context` + `agent-endpoint[web]`. Then point the demo default at that name and confirm live resolution.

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
