import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { writeFileSync, mkdirSync, chmodSync, existsSync, readFileSync, statSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const JERRY_PHANTOM = "0x3a91794845f3283b5193ca9b201edeb4beadeb53";
const dir = resolve(ROOT, ".secrets");
const keyPath = resolve(dir, "sepolia-agent.key");
const addrPath = resolve(dir, "sepolia-agent.address");

mkdirSync(dir, { recursive: true });
chmodSync(dir, 0o700);

function assertNotJerry(address) {
  if (address.toLowerCase() === JERRY_PHANTOM) {
    throw new Error("Refusing address that matches Jerry's Phantom wallet");
  }
}

if (existsSync(keyPath)) {
  const existing = readFileSync(keyPath, "utf8").trim();
  const account = privateKeyToAccount(existing);
  assertNotJerry(account.address);
  writeFileSync(addrPath, account.address + "\n", { mode: 0o644 });
  const mode = statSync(keyPath).mode & 0o777;
  console.log("STATUS=existing");
  console.log("ADDRESS=" + account.address);
  console.log("KEY_MODE=" + mode.toString(8).padStart(3, "0"));
  process.exit(0);
}

const key = generatePrivateKey();
const account = privateKeyToAccount(key);
assertNotJerry(account.address);
writeFileSync(keyPath, key + "\n", { encoding: "utf8", mode: 0o600 });
chmodSync(keyPath, 0o600);
writeFileSync(addrPath, account.address + "\n", { mode: 0o644 });
const mode = statSync(keyPath).mode & 0o777;
console.log("STATUS=created");
console.log("ADDRESS=" + account.address);
console.log("KEY_MODE=" + mode.toString(8).padStart(3, "0"));
