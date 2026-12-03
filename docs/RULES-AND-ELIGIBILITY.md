# Official rules check (read 2026-12-03, ~12:30–12:40 America/New_York)

Sources opened this run (not hearsay):

- [Submission guidelines](https://ethglobal.com/events/agenticmarkets/info/details)
- [Start / during-event rules](https://ethglobal.com/events/agenticmarkets/info/start)
- [ENS prize](https://ethglobal.com/events/agenticmarkets/prizes/ens)
- [Uniswap Foundation prize](https://ethglobal.com/events/agenticmarkets/prizes/uniswap-foundation)
- [Tachi prize](https://ethglobal.com/events/agenticmarkets/prizes/tachi)
- [Hedera prize](https://ethglobal.com/events/agenticmarkets/prizes/hedera) (read only to confirm we are staying away)
- [ENSIP-26 Agent Text Records](https://docs.ens.domains/ensip/26)
- [ENSv2 app developer guide](https://docs.ens.domains/ensv2/tutorial-app-developers/)
- [ENSv2 readiness](https://docs.ens.domains/web/ensv2-readiness/)
- [ENS deployments](https://docs.ens.domains/learn/deployments/)
- [Uniswap v4 deployments](https://developers.uniswap.org/docs/protocols/v4/deployments.md)
- [Uniswap Trading API supported chains](https://developers.uniswap.org/docs/trading/swapping-api/supported-chains.md)
- [Uniswap hackathon feedback form](https://developers.uniswap.org/hackathon-feedback)

## Timing and track

- Classic "From Scratch" track: all project-specific work must start after the hackathon officially begins. Public libraries and starter kits are allowed.
- This repository was initialized on Thursday, December 3, 2026 after 12:00 PM America/New_York (first commit timestamps are in this repo).
- Submission deadline: Sunday, December 6, 2026 at 12:00 PM EST (America/New_York). Late submissions are not accepted.
- Version control must show progress. Avoid a single large dump commit.
- You may select up to 3 partner prizes on the submission form. Multiple tracks from one partner still count as one selection.

## Demo video (later — not this run)

- 2–4 minutes, at least 720p. Shorter or longer uploads are rejected.
- No AI / text-to-speech voiceover. No speeding up to fit the limit. No phone-camera submission. No music-over-text in place of talking.
- Jerry will need a copy when a video is actually recorded. Do not invent a rushed "final" video in an early run.

## AI use

- AI tools are allowed if attributed: which tools, which files or assets, and how they were used.
- Spec-driven artifacts (prompts, plans) should be kept in the repo.
- Submissions that are entirely AI-generated with no meaningful team direction may be ineligible for partner prizes or finalists.
- See [AI-ATTRIBUTION.md](../AI-ATTRIBUTION.md).

## ENS prize — Best Integration of AI Agents with ENSv2 ($5,000)

Splits: 1st $2,000 / 2nd $1,500 / 3rd $1,000 / 4th $500.

Must-haves:

- ENS has to improve the agent's identity or discoverability. A cosmetic `.eth` label is not enough.
- Agent names must be registered on Sepolia or Mainnet and must resolve. Mainnet is bonus points; this project uses Sepolia only (no real funds).
- Demo must be functional, with no hard-coded identity values.
- A link to a working live demo is required. A video alone will not qualify.

Useful official hooks for a non-cosmetic integration (from the prize brief and ENSIP-26):

- Publish `agent-context` and `agent-endpoint[mcp|a2a|web]` text records.
- Let others find, verify, and (later) pay the agent by name.
- Optionally use Enhanced Access Control, subnames, MCP/A2A endpoints, and an onchain agent registry. Those are stretch goals, not day-one blockers.

## Uniswap Foundation — Build with Uniswap ($3,000, Classic)

Splits: 1st $1,500 / 2nd $1,000 / 3rd $500.

The separate $2,000 Uniswap prize is Continuity-track only and does not apply to this Classic project.

Must-haves:

- Build on or integrate any part of the Uniswap stack (API, AMM v2/v3/v4, CCA, hooks, official repos, or ecosystem tooling).
- Public GitHub repository with open-source code.
- A `FEEDBACK.md` file in the repo.
- A completed [Uniswap Developer Feedback Form](https://developers.uniswap.org/hackathon-feedback) that includes the link to that `FEEDBACK.md`.
- README should point to the relevant contracts and lines of code so the integration can be verified.

The official Trading API requires an `x-api-key` from the Uniswap Developer Dashboard. This first run does **not** create that account. The default demo path quotes and prepares swaps onchain against official Sepolia v4 contracts (Quoter + Universal Router 2.1.2 addresses).

## Tachi ($1,750) — deferred

Requires deploying a Solidity contract on Bitcoin Signet and showing an end-to-end Tachi flow. That is a third chain, a Taurus wallet, and Signet gas, and it would crowd a 2–4 minute ENS + Uniswap demo. Revisit only after the core demo is solid, if time remains. Not in this run.

## Explicitly avoided

- Hedera "Most Profitable Agent" (real counterparties, ledger of earnings, extra points for mainnet real revenue).
- Any real-money or mainnet trading path.
- Jerry's real trading accounts or wallets.

## Qualification verdict (this idea)

**Yes, the proposed product still qualifies** for the ENS prize and the Classic Uniswap prize, provided the remaining submission items below are finished before the deadline.

The product is an AI trading agent that people look up by an ENSv2 name. Discovery, the operating address, and published capabilities come from live Sepolia resolution (ENSIP-26 records), not from a hard-coded address. The agent then plans and (once a throwaway testnet wallet is funded) executes a swap on official Uniswap v4 / Universal Router contracts on Ethereum Sepolia. No mainnet, no real funds.

Still required before a qualifying submission, and not done in this first run:

1. Register the agent name on Sepolia and show that it resolves (needs a throwaway testnet wallet, Sepolia ETH, and mintable MockUSDC — no real money).
2. A public GitHub repo (local git only so far; publishing is an outward action).
3. Submit the Uniswap feedback form with a public `FEEDBACK.md` URL (draft is in the repo; the form itself is not submitted).
4. A working live demo URL (ENS will not accept video-only).
5. A 2–4 minute, ≥720p demo video with a human voice, not AI voiceover.
