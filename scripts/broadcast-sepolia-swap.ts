/**
 * Broadcast one small Uniswap v4 ETH -> USDC swap on Ethereum Sepolia (11155111) from the
 * throwaway wallet. Resolves the swapper from ENS, simulates first, never prints the key.
 * Usage: npx tsx scripts/broadcast-sepolia-swap.ts --amount 0.0005 [--send]
 */
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createWalletClient, formatEther, http, parseEther } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { sepolia } from "viem/chains";
import { planTrade } from "../src/agent/planTrade.ts";
import { DEMO_CHAIN_ID, defaultSepoliaRpcUrl } from "../src/config/safety.ts";
import { createSepoliaClient, resolveAgent } from "../src/ens/resolveAgent.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const JERRY_PHANTOM = "0x3a91794845f3283b5193ca9b201edeb4beadeb53";
const i = process.argv.indexOf("--amount");
const amount = parseEther(i > -1 ? process.argv[i + 1] : "0.0005");
if (amount > parseEther("0.002")) throw new Error("amount capped at 0.002 test ETH");

const rpc = defaultSepoliaRpcUrl();
const client = createSepoliaClient(rpc);
if ((await client.getChainId()) !== DEMO_CHAIN_ID) throw new Error("Sepolia only");
const account = privateKeyToAccount(readFileSync(resolve(ROOT, ".secrets/sepolia-agent.key"), "utf8").trim() as `0x${string}`);
if (account.address.toLowerCase() === JERRY_PHANTOM) throw new Error("Refusing Phantom");

const identity = await resolveAgent("nomen-agent.eth", { client, chainId: DEMO_CHAIN_ID });
if (identity.address?.toLowerCase() !== account.address.toLowerCase()) throw new Error("ENS address != signer");
const plan = await planTrade(identity, { client, amountIn: amount });
if (!plan.swap || !plan.quote) throw new Error("no plan: " + plan.quoteError);
const tx = { to: plan.swap.to, data: plan.swap.data, value: plan.swap.value, account: account.address } as const;

console.log("ETH_BEFORE=" + formatEther(await client.getBalance({ address: account.address })));
console.log("QUOTE_OUT_USDC_UNITS=" + plan.quote.amountOut);
const gas = await client.estimateGas(tx); // reverts here if the swap would fail
console.log("SIMULATION_OK gas=" + gas);
if (!process.argv.includes("--send")) process.exit(0);

const wallet = createWalletClient({ account, chain: sepolia, transport: http(rpc) });
const hash = await wallet.sendTransaction({ to: tx.to, data: tx.data, value: tx.value, gas: (gas * 13n) / 10n });
console.log("SWAP_TX=" + hash);
const r = await client.waitForTransactionReceipt({ hash });
console.log("STATUS=" + r.status + " block=" + r.blockNumber);
console.log("ETH_AFTER=" + formatEther(await client.getBalance({ address: account.address })));
