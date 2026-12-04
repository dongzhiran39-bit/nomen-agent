/**
 * Register nomen-agent.eth on ENSv2 Sepolia from the throwaway testnet wallet.
 * Never prints the private key or the commit secret.
 * Refuses mainnet and refuses Jerry's Phantom address.
 * Exits without sending if the wallet has no Sepolia ETH.
 */
import { readFileSync, writeFileSync, chmodSync, existsSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  createPublicClient,
  createWalletClient,
  encodeAbiParameters,
  encodeFunctionData,
  formatEther,
  http,
  keccak256,
  parseAbi,
  parseEventLogs,
  stringToHex,
  toHex,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { sepolia } from "viem/chains";
import { packetToBytes } from "viem/ens";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const JERRY_PHANTOM = "0x3a91794845f3283b5193ca9b201edeb4beadeb53";
const KEY_PATH = resolve(ROOT, ".secrets/sepolia-agent.key");
const SECRET_PATH = resolve(ROOT, ".secrets/ens-commit-secret");
const STATE_PATH = resolve(ROOT, ".secrets/ens-register-state.json");
const RPC = process.env.SEPOLIA_RPC_URL?.trim() || "https://ethereum-sepolia-rpc.publicnode.com";

const { ENS_SEPOLIA, INTENDED_AGENT_ENS_NAME, INTENDED_AGENT_LABEL } = await import(
  pathToFileURL(resolve(ROOT, "src/ens/sepoliaContracts.ts")).href
);

const ALL_ROLES = 0x1111111111111111111111111111111111111111111111111111111111111111n;
const DURATION = 31536000n; // 1 year; registrar minimum is 28 days
const LABEL = INTENDED_AGENT_LABEL;
const NAME = INTENDED_AGENT_ENS_NAME;

const registrarAbi = parseAbi([
  "function isAvailable(string label) view returns (bool)",
  "function getRegisterPrice(string label, uint64 duration, address paymentToken) view returns (uint256 base, uint256 premium)",
  "function makeCommitment(string label, address owner, bytes32 secret, address subregistry, address resolver, uint64 duration, bytes32 referrer) view returns (bytes32)",
  "function commit(bytes32 commitment)",
  "function register(string label, address owner, bytes32 secret, address subregistry, address resolver, uint64 duration, address paymentToken, bytes32 referrer) returns (uint256 tokenId)",
  "function MIN_COMMITMENT_AGE() view returns (uint256)",
  "function commitmentAt(bytes32 commitment) view returns (uint256)",
]);

const factoryAbi = parseAbi([
  "function deployProxy(address implementation, uint256 salt, bytes data)",
  "function proxyLogic() view returns (address)",
  "event ProxyDeployed(address indexed sender, address indexed proxyAddress, uint256 salt, address implementation)",
]);

const resolverInitAbi = parseAbi([
  "function initialize((address account, uint256 roleBitmap)[] grants, bytes[] calls)",
]);

const resolverWriteAbi = parseAbi([
  "function setAddress(bytes name, uint256 coinType, bytes addressBytes)",
  "function setText(bytes name, string key, string value)",
  "function multicall(bytes[] data) returns (bytes[])",
]);

const mockUsdcAbi = parseAbi([
  "function mint(address to, uint256 amount)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function balanceOf(address account) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)",
]);

function loadKey() {
  if (!existsSync(KEY_PATH)) {
    throw new Error("Missing throwaway key at .secrets/sepolia-agent.key");
  }
  const raw = readFileSync(KEY_PATH, "utf8").trim();
  if (!raw.startsWith("0x") || raw.length !== 66) {
    throw new Error("Throwaway key file is missing or has an unexpected length (not printed)");
  }
  return raw;
}

function loadOrCreateSecret() {
  mkdirSync(resolve(ROOT, ".secrets"), { recursive: true });
  chmodSync(resolve(ROOT, ".secrets"), 0o700);
  if (existsSync(SECRET_PATH)) {
    return readFileSync(SECRET_PATH, "utf8").trim();
  }
  const secret = toHex(crypto.getRandomValues(new Uint8Array(32)));
  writeFileSync(SECRET_PATH, secret + "\n", { mode: 0o600 });
  chmodSync(SECRET_PATH, 0o600);
  return secret;
}

function writeState(state) {
  const safe = { ...state };
  writeFileSync(STATE_PATH, JSON.stringify(safe, (_, v) => (typeof v === "bigint" ? v.toString() : v), 2) + "\n", {
    mode: 0o600,
  });
}

function resolverSalt(owner) {
  return BigInt(
    keccak256(
      encodeAbiParameters(
        [{ type: "bytes32" }, { type: "address" }, { type: "uint256" }],
        [keccak256(stringToHex("OwnedResolver")), owner, 0n],
      ),
    ),
  );
}

async function main() {
  if (sepolia.id !== 11155111) throw new Error("Unexpected chain config");

  const account = privateKeyToAccount(loadKey());
  if (account.address.toLowerCase() === JERRY_PHANTOM) {
    throw new Error("Refusing Jerry's Phantom address");
  }

  const publicClient = createPublicClient({ chain: sepolia, transport: http(RPC) });
  const walletClient = createWalletClient({ account, chain: sepolia, transport: http(RPC) });
  const chainId = await publicClient.getChainId();
  if (chainId !== 11155111) throw new Error(`Refusing chain ${chainId}; only Sepolia is allowed`);

  const balance = await publicClient.getBalance({ address: account.address });
  console.log("ADDRESS=" + account.address);
  console.log("CHAIN=" + chainId);
  console.log("NAME=" + NAME);
  console.log("BALANCE_ETH=" + formatEther(balance));

  const available = await publicClient.readContract({
    address: ENS_SEPOLIA.ethRegistrar,
    abi: registrarAbi,
    functionName: "isAvailable",
    args: [LABEL],
  });
  console.log("AVAILABLE=" + available);

  if (balance === 0n) {
    console.log(
      "BLOCKER=no_sepolia_eth. Claim 0.05 ETH from https://ethglobal.com/faucet/sepolia-11155111 (existing ETHGlobal login) to " +
        account.address +
        " — do not use Phantom. Then rerun this script.",
    );
    process.exitCode = 2;
    return;
  }
  if (!available) {
    console.log("BLOCKER=name_unavailable");
    process.exitCode = 3;
    return;
  }

  const secret = loadOrCreateSecret();
  const salt = resolverSalt(account.address);
  const resolverInitData = encodeFunctionData({
    abi: resolverInitAbi,
    functionName: "initialize",
    args: [[{ account: account.address, roleBitmap: ALL_ROLES }], []],
  });

  console.log("Deploying Permissioned Resolver via VerifiableFactory...");
  const deployHash = await walletClient.writeContract({
    address: ENS_SEPOLIA.verifiableFactory,
    abi: factoryAbi,
    functionName: "deployProxy",
    args: [ENS_SEPOLIA.permissionedResolverImpl, salt, resolverInitData],
  });
  console.log("RESOLVER_DEPLOY_TX=" + deployHash);
  const deployReceipt = await publicClient.waitForTransactionReceipt({ hash: deployHash });
  if (deployReceipt.status !== "success") throw new Error("Resolver deploy reverted");
  const [deployLog] = parseEventLogs({
    abi: factoryAbi,
    eventName: "ProxyDeployed",
    logs: deployReceipt.logs,
  });
  const resolver = deployLog?.args?.proxyAddress;
  if (!resolver) throw new Error("Missing ProxyDeployed log");
  console.log("RESOLVER=" + resolver);

  const [base, premium] = await publicClient.readContract({
    address: ENS_SEPOLIA.ethRegistrar,
    abi: registrarAbi,
    functionName: "getRegisterPrice",
    args: [LABEL, DURATION, ENS_SEPOLIA.mockUsdc],
  });
  const price = base + premium;
  console.log("PRICE_MOCKUSDC_UNITS=" + price.toString());

  const mintAmount = 100_000_000n; // 100 MockUSDC
  if (price > mintAmount) throw new Error("Quoted MockUSDC price exceeds the planned mint; refusing to continue");
  console.log("Minting test MockUSDC (not real USDC)...");
  const mintHash = await walletClient.writeContract({
    address: ENS_SEPOLIA.mockUsdc,
    abi: mockUsdcAbi,
    functionName: "mint",
    args: [account.address, mintAmount],
  });
  console.log("MINT_TX=" + mintHash);
  await publicClient.waitForTransactionReceipt({ hash: mintHash });

  const approveHash = await walletClient.writeContract({
    address: ENS_SEPOLIA.mockUsdc,
    abi: mockUsdcAbi,
    functionName: "approve",
    args: [ENS_SEPOLIA.ethRegistrar, price],
  });
  console.log("APPROVE_TX=" + approveHash);
  await publicClient.waitForTransactionReceipt({ hash: approveHash });

  const commitment = await publicClient.readContract({
    address: ENS_SEPOLIA.ethRegistrar,
    abi: registrarAbi,
    functionName: "makeCommitment",
    args: [LABEL, account.address, secret, "0x0000000000000000000000000000000000000000", resolver, DURATION, "0x" + "00".repeat(32)],
  });
  console.log("COMMITMENT=" + commitment);
  const commitHash = await walletClient.writeContract({
    address: ENS_SEPOLIA.ethRegistrar,
    abi: registrarAbi,
    functionName: "commit",
    args: [commitment],
  });
  console.log("COMMIT_TX=" + commitHash);
  await publicClient.waitForTransactionReceipt({ hash: commitHash });

  const minAge = await publicClient.readContract({
    address: ENS_SEPOLIA.ethRegistrar,
    abi: registrarAbi,
    functionName: "MIN_COMMITMENT_AGE",
  });
  const waitMs = Number(minAge + 15n) * 1000;
  console.log("Waiting " + waitMs / 1000 + "s for MIN_COMMITMENT_AGE...");
  await new Promise((r) => setTimeout(r, waitMs));

  console.log("Revealing registration...");
  const registerHash = await walletClient.writeContract({
    address: ENS_SEPOLIA.ethRegistrar,
    abi: registrarAbi,
    functionName: "register",
    args: [
      LABEL,
      account.address,
      secret,
      "0x0000000000000000000000000000000000000000",
      resolver,
      DURATION,
      ENS_SEPOLIA.mockUsdc,
      "0x" + "00".repeat(32),
    ],
  });
  console.log("REGISTER_TX=" + registerHash);
  const registerReceipt = await publicClient.waitForTransactionReceipt({ hash: registerHash });
  if (registerReceipt.status !== "success") throw new Error("register reverted");

  const dnsName = toHex(packetToBytes(NAME));
  const agentContext = JSON.stringify({
    name: "Nomen",
    role: "testnet-only Uniswap swap agent",
    networks: [11155111],
    preferredPayAsset: "ETH",
    tokens: [
      { symbol: "ETH", chainId: 11155111, address: "0x0000000000000000000000000000000000000000" },
      { symbol: "USDC", chainId: 11155111, address: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238" },
    ],
  });
  const calls = [
    encodeFunctionData({
      abi: resolverWriteAbi,
      functionName: "setAddress",
      args: [dnsName, 60n, account.address],
    }),
    encodeFunctionData({
      abi: resolverWriteAbi,
      functionName: "setText",
      args: [dnsName, "agent-context", agentContext],
    }),
    encodeFunctionData({
      abi: resolverWriteAbi,
      functionName: "setText",
      args: [dnsName, "agent-endpoint[web]", "https://dongzhiran39-bit.github.io/nomen-agent/"],
    }),
    encodeFunctionData({
      abi: resolverWriteAbi,
      functionName: "setText",
      args: [dnsName, "description", "Nomen: testnet-only Uniswap agent discovered by ENS name"],
    }),
  ];
  const recordsHash = await walletClient.writeContract({
    address: resolver,
    abi: resolverWriteAbi,
    functionName: "multicall",
    args: [calls],
  });
  console.log("RECORDS_TX=" + recordsHash);
  const recordsReceipt = await publicClient.waitForTransactionReceipt({ hash: recordsHash });
  if (recordsReceipt.status !== "success") throw new Error("record write reverted");

  const resolved = await publicClient.getEnsAddress({ name: NAME });
  const context = await publicClient.getEnsText({ name: NAME, key: "agent-context" });
  const web = await publicClient.getEnsText({ name: NAME, key: "agent-endpoint[web]" });
  console.log("RESOLVED_ADDRESS=" + resolved);
  console.log("HAS_AGENT_CONTEXT=" + Boolean(context));
  console.log("AGENT_ENDPOINT_WEB=" + web);
  writeState({
    name: NAME,
    owner: account.address,
    resolver,
    deployTx: deployHash,
    mintTx: mintHash,
    approveTx: approveHash,
    commitTx: commitHash,
    registerTx: registerHash,
    recordsTx: recordsHash,
    resolved,
    hasAgentContext: Boolean(context),
    agentEndpointWeb: web,
  });
  if (resolved?.toLowerCase() !== account.address.toLowerCase()) {
    throw new Error("Resolution did not return the throwaway address");
  }
  console.log("DONE=" + NAME);
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  if (/private key|mnemonic|secret/i.test(message) && /0x[0-9a-fA-F]{32,}/.test(message)) {
    console.error("Registration failed; details omitted because the error may contain a secret.");
  } else {
    console.error(message);
  }
  process.exitCode = 1;
});
