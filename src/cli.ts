#!/usr/bin/env node
import { parseEther } from "viem";
import { planTrade } from "./agent/planTrade.ts";
import { DEMO_CHAIN_ID, defaultSepoliaRpcUrl } from "./config/safety.ts";
import { createSepoliaClient, resolveAgent } from "./ens/resolveAgent.ts";
import { UNISWAP_SEPOLIA } from "./uniswap/addresses.ts";

function arg(flag: string): string | undefined {
  const i = process.argv.indexOf(flag);
  if (i === -1 || i + 1 >= process.argv.length) return undefined;
  return process.argv[i + 1];
}

function printIdentity(identity: Awaited<ReturnType<typeof resolveAgent>>): void {
  console.log(`Name:        ${identity.normalized}`);
  console.log(`Chain:       ${identity.chainId} (Ethereum Sepolia)`);
  console.log(`Address:     ${identity.address ?? "(no addr record — not hard-coded)"}`);
  console.log(`Resolver:    ${identity.resolver ?? "(none)"}`);
  console.log(`Description: ${identity.description ?? "(none)"}`);
  console.log(`URL:         ${identity.url ?? "(none)"}`);
  console.log(`Context:     ${identity.agentContext ?? "(no agent-context record)"}`);
  for (const [protocol, url] of Object.entries(identity.endpoints)) {
    console.log(`Endpoint[${protocol}]: ${url}`);
  }
}

async function main(): Promise<void> {
  const [command, positional] = process.argv.slice(2);
  const rpc = arg("--rpc") ?? defaultSepoliaRpcUrl();
  const client = createSepoliaClient(rpc);

  if (command === "resolve") {
    const name = arg("--name") ?? positional;
    if (!name) {
      throw new Error("Usage: nomen resolve <name.eth> [--rpc URL] [--network sepolia]");
    }
    const network = arg("--network");
    if (network && network !== "sepolia") {
      throw new Error(`Only sepolia is supported (got ${network}).`);
    }
    const identity = await resolveAgent(name, { client, chainId: DEMO_CHAIN_ID });
    printIdentity(identity);
    return;
  }

  if (command === "plan") {
    const name = arg("--name") ?? positional;
    if (!name) {
      throw new Error("Usage: nomen plan --name <name.eth> [--amount 0.001] [--rpc URL]");
    }
    const amountRaw = arg("--amount") ?? "0.001";
    const identity = await resolveAgent(name, { client, chainId: DEMO_CHAIN_ID });
    printIdentity(identity);
    console.log("---");
    console.log(`Quoter:  ${UNISWAP_SEPOLIA.quoter}`);
    console.log(`Router:  ${UNISWAP_SEPOLIA.universalRouterV2_1_2}`);
    const plan = await planTrade(identity, { client, amountIn: parseEther(amountRaw) });
    console.log(plan.summary);
    if (plan.quoteError) console.log(`Quote error: ${plan.quoteError}`);
    if (plan.quote) {
      console.log(`Amount in:  ${plan.quote.amountIn}`);
      console.log(`Amount out: ${plan.quote.amountOut}`);
      console.log(`Pool fee:   ${plan.quote.poolKey.fee}`);
    }
    if (plan.swap) {
      console.log(`Swap to:    ${plan.swap.to}`);
      console.log(`Swap value: ${plan.swap.value}`);
      console.log(`Commands:   ${plan.swap.commands}`);
      console.log(`Actions:    ${plan.swap.actions}`);
      console.log(`Min out:    ${plan.swap.amountOutMinimum} (${plan.swap.slippageBps} bps slippage)`);
      console.log(`Deadline:   ${plan.swap.deadline}`);
      console.log(`Encoding:   ${plan.swap.encoding}`);
      console.log(`Calldata:   ${plan.swap.data}`);
      console.log(`Broadcast:  ${plan.swap.broadcastEnabled}`);
      console.log(plan.swap.note);
    }
    return;
  }

  console.log(`Nomen — ENS-named Uniswap agent (Ethereum Sepolia only)
Chain ID: ${DEMO_CHAIN_ID}
RPC:      ${rpc}

Commands:
  nomen resolve <name.eth>
  nomen plan --name <name.eth> [--amount 0.001]

Prepared calldata is shown, not sent. Broadcasting stays disabled.
`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
