# Nomen — first-run plan

An AI trading agent you discover by its ENS name, demoed on Uniswap's Ethereum Sepolia testnet. No mainnet. No real funds.

This document is the short plan for the Classic-track project. Eligibility against official rules is in [docs/RULES-AND-ELIGIBILITY.md](docs/RULES-AND-ELIGIBILITY.md). What to build next is in [docs/NEXT-STEPS.md](docs/NEXT-STEPS.md).

## Why this still qualifies

ENS judges need a functional agent identity, not a sticker. The demo starts by resolving an ENSv2 name on Sepolia and reading `agent-context` and `agent-endpoint[]` records. The address that would trade is the address that name resolves to. Nothing in that path is hard-coded.

Uniswap judges need a real integration on their stack plus `FEEDBACK.md` and a public repo. The agent quotes and prepares a swap against official Sepolia v4 contracts (PoolManager, Quoter, Universal Router 2.1.2). A later hook that gates swaps to the ENS-resolved agent address is the natural Uniswap "wow" follow-up, once a throwaway testnet wallet exists.

Target prizes on submission (at most three partner selections):

1. ENS — Best Integration of AI Agents with ENSv2 ($5,000)
2. Uniswap Foundation — Build with Uniswap, Classic ($3,000)
3. Tachi is optional and deferred so it does not dilute the 2–4 minute demo

## What this first run ships

- A fresh local git repo under `/workspace/bounties/ethglobal-agentic-markets`, started after 12:00 PM America/New_York on December 3, 2026.
- A working **dry-run demo path**: resolve an ENS name on Sepolia (or a fixture in tests), display ENSIP-26 records, and prepare a Uniswap v4 quote request against official contract addresses.
- Guards that refuse mainnet and refuse to run without explicit testnet configuration for any broadcast.
- A Uniswap `FEEDBACK.md` draft (not submitted).
- A clear list of blockers that require Jerry's approval (wallet, public repo, forms, hosted demo, video).

## What this first run does not do

- Register a new ENS name, bind a wallet, request faucet funds, or spend any ETH (test or real).
- Create or push a public GitHub repository.
- Submit the Uniswap Developer Feedback Form.
- Deploy contracts or seed a pool.
- Record or invent a demo video.
- Integrate Tachi or Hedera.

## Architecture (target)

```
User / judge
    |  types agent ENS name
    v
Demo UI / CLI  --viem-->  ENSv2 on Ethereum Sepolia
    |                       (address, agent-context, endpoints)
    v
Nomen agent   --plans-->  Uniswap v4 Quoter on Sepolia
    |                       (then Universal Router 2.1.2 calldata)
    v
Dry-run by default. Broadcast only from a throwaway Sepolia key,
never from a mainnet or real trading account.
```

Same-chain Sepolia is intentional: ENSv2 registration and Uniswap v4 both live there, so the demo does not have to explain L1 resolution vs L2 execution.

## Demo story (2–4 minutes, later)

1. Open the UI. Banner says Sepolia testnet only.
2. Type the agent's ENS name. Show live resolution: address, `agent-context`, MCP/web endpoints. Point out that the address was not hard-coded.
3. Ask the agent to plan a small test swap. Show the quote, the official router address, and the resolved agent as the swapper.
4. If a throwaway wallet has been funded by then, send the swap and open the Sepolia explorer. Otherwise stop at a prepared transaction and say what is still needed.
5. Close on identity: anyone can find this agent by name, verify which account it trades with, and (later) pay it.

## Time box

Deadline is Saturday into Sunday: December 6, 2026, 12:00 PM America/New_York. This run only lays the foundation. Do not spend the remaining window here.

Suggested remaining build order is in [docs/NEXT-STEPS.md](docs/NEXT-STEPS.md).
