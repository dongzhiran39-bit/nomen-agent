/**
 * Update agent-endpoint[web] for nomen-agent.eth on Ethereum Sepolia only.
 * Usage: node scripts/set-agent-endpoint.mjs https://example.github.io/nomen-agent/
 * Never prints the private key. Refuses mainnet and Jerry's Phantom address.
 */
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createPublicClient, createWalletClient, encodeFunctionData, formatEther, http, parseAbi, toHex } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { sepolia } from "viem/chains";
import { packetToBytes } from "viem/ens";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const NAME = "nomen-agent.eth";
const JERRY_PHANTOM = "0x3a91794845f3283b5193ca9b201edeb4beadeb53";
const RPC = process.env.SEPOLIA_RPC_URL?.trim() || "https://ethereum-sepolia-rpc.publicnode.com";
const url = process.argv[2];
if (!url || !/^https:\/\//.test(url)) throw new Error("pass an https:// URL");

const state = JSON.parse(readFileSync(resolve(ROOT, ".secrets/ens-register-state.json"), "utf8"));
const key = readFileSync(resolve(ROOT, ".secrets/sepolia-agent.key"), "utf8").trim();
const account = privateKeyToAccount(key);
if (account.address.toLowerCase() === JERRY_PHANTOM) throw new Error("Refusing Jerry's Phantom address");

const pub = createPublicClient({ chain: sepolia, transport: http(RPC) });
const wallet = createWalletClient({ account, chain: sepolia, transport: http(RPC) });
if ((await pub.getChainId()) !== 11155111) throw new Error("Sepolia only");
console.log("BALANCE_ETH=" + formatEther(await pub.getBalance({ address: account.address })));

const abi = parseAbi(["function setText(bytes name, string key, string value)"]);
const hash = await wallet.writeContract({
  address: state.resolver,
  abi,
  functionName: "setText",
  args: [toHex(packetToBytes(NAME)), "agent-endpoint[web]", url],
});
console.log("TX=" + hash);
const r = await pub.waitForTransactionReceipt({ hash });
console.log("STATUS=" + r.status);
console.log("AGENT_ENDPOINT_WEB=" + (await pub.getEnsText({ name: NAME, key: "agent-endpoint[web]" })));
