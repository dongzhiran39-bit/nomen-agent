import { type Address, type Hex, encodeFunctionData, parseAbi } from "viem";
import { assertTestnetChain } from "../config/safety.ts";
import { UNISWAP_SEPOLIA } from "./addresses.ts";
import type { QuoteResult } from "./quote.ts";

export type PlannedSwap = {
  chainId: number;
  to: Address;
  data: Hex;
  value: bigint;
  swapper: Address;
  quote: QuoteResult;
  /** Broadcast is disabled until a later run enables a throwaway testnet key. */
  broadcastEnabled: false;
  note: string;
};

const ROUTER_EXECUTE_ABI = parseAbi([
  "function execute(bytes commands, bytes[] inputs, uint256 deadline) payable",
]);

/**
 * Prepare a swap transaction against official Sepolia Universal Router 2.1.2.
 *
 * Encoding a complete v4 `V4_SWAP` command is the next implementation step
 * (needs the Universal Router command bytes for the quoted pool). This first
 * run returns a clearly labeled plan: the official router, the resolved
 * swapper, the quote, and no broadcast.
 */
export function planSwap(quote: QuoteResult, swapper: Address): PlannedSwap {
  assertTestnetChain(quote.chainId, "planSwap");

  // Placeholder calldata so the plan is inspectable and always targets the
  // official 2.1.2 router. A later pass will replace this with real v4
  // command encoding (or Trading API calldata if a key is provided).
  const deadline = BigInt(Math.floor(Date.now() / 1000) + 15 * 60);
  const data = encodeFunctionData({
    abi: ROUTER_EXECUTE_ABI,
    functionName: "execute",
    args: ["0x00", [], deadline],
  });

  const value = isNative(quote.tokenIn) ? quote.amountIn : 0n;

  return {
    chainId: quote.chainId,
    to: UNISWAP_SEPOLIA.universalRouterV2_1_2,
    data,
    value,
    swapper,
    quote,
    broadcastEnabled: false,
    note:
      "Dry-run only. Calldata is a stub execute() targeting Universal Router 2.1.2. " +
      "Do not broadcast. Next step: encode a real v4 swap for a confirmed liquid Sepolia pool, " +
      "then send from a throwaway Sepolia key — never a mainnet or real trading account.",
  };
}

function isNative(token: Address): boolean {
  return token.toLowerCase() === "0x0000000000000000000000000000000000000000";
}
