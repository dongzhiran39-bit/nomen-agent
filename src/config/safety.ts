import { type Chain, sepolia } from "viem/chains";

/** Ethereum mainnet. Nomen never broadcasts or quotes here. */
export const MAINNET_CHAIN_ID = 1;

/** Official Uniswap + ENSv2 testnet for this demo. */
export const DEMO_CHAIN_ID = sepolia.id; // 11155111

export const DEMO_CHAIN: Chain = sepolia;

export class MainnetBlockedError extends Error {
  constructor(detail: string) {
    super(`Refusing mainnet or real-fund path: ${detail}`);
    this.name = "MainnetBlockedError";
  }
}

/**
 * Hard stop for anything that could touch Ethereum mainnet or an
 * unexpected chain. Quotes, plans, and broadcasts all go through here.
 */
export function assertTestnetChain(chainId: number, context: string): void {
  if (chainId === MAINNET_CHAIN_ID) {
    throw new MainnetBlockedError(
      `${context} requested chainId ${chainId} (Ethereum mainnet). Nomen is Sepolia-only.`,
    );
  }
  if (chainId !== DEMO_CHAIN_ID) {
    throw new MainnetBlockedError(
      `${context} requested chainId ${chainId}. Only Ethereum Sepolia (${DEMO_CHAIN_ID}) is enabled.`,
    );
  }
}

export function defaultSepoliaRpcUrl(): string {
  return process.env.SEPOLIA_RPC_URL?.trim() || "https://ethereum-sepolia-rpc.publicnode.com";
}
