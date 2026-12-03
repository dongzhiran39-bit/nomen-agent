import { type Address, type PublicClient, zeroAddress } from "viem";
import { assertTestnetChain } from "../config/safety.ts";
import { QUOTER_ABI, SEPOLIA_TOKENS, UNISWAP_SEPOLIA, sortCurrencies } from "./addresses.ts";

export type PoolKeyInput = {
  currency0: Address;
  currency1: Address;
  fee: number;
  tickSpacing: number;
  hooks: Address;
};

export type QuoteRequest = {
  tokenIn: Address;
  tokenOut: Address;
  amountIn: bigint;
  /** Optional exact pool. If omitted, a default fee-tier probe is used. */
  pool?: Partial<PoolKeyInput> & { fee?: number; tickSpacing?: number; hooks?: Address };
};

export type QuoteResult = {
  chainId: number;
  quoter: Address;
  router: Address;
  poolKey: PoolKeyInput;
  tokenIn: Address;
  tokenOut: Address;
  zeroForOne: boolean;
  amountIn: bigint;
  amountOut: bigint;
  gasEstimate: bigint;
};

const DEFAULT_FEE = 3000;
const DEFAULT_TICK_SPACING = 60;

function toPoolCurrency(token: Address): Address {
  // v4 PoolKey uses the native token address (0x0) for ETH, not WETH, when swapping native.
  return token;
}

export function buildPoolKey(tokenA: Address, tokenB: Address, extras: QuoteRequest["pool"] = {}): PoolKeyInput {
  const [currency0, currency1] = sortCurrencies(toPoolCurrency(tokenA), toPoolCurrency(tokenB));
  return {
    currency0,
    currency1,
    fee: extras.fee ?? DEFAULT_FEE,
    tickSpacing: extras.tickSpacing ?? DEFAULT_TICK_SPACING,
    hooks: extras.hooks ?? zeroAddress,
  };
}

/**
 * Quote an exact-input swap on the official Uniswap v4 Quoter (Sepolia).
 * This is a dry-run `eth_call` / simulateContract. It does not send a transaction.
 *
 * A quote will revert if the chosen pool does not exist or has no liquidity.
 * The default native/USDC 0.30% unhooked pool returned a quote on 2026-12-03; re-check before relying on it.
 */
export async function quoteExactInputSingle(
  client: PublicClient,
  request: QuoteRequest,
): Promise<QuoteResult> {
  const chainId = client.chain?.id ?? UNISWAP_SEPOLIA.chainId;
  assertTestnetChain(chainId, "quoteExactInputSingle");

  if (request.amountIn <= 0n) {
    throw new Error("amountIn must be positive");
  }
  if (request.tokenIn.toLowerCase() === request.tokenOut.toLowerCase()) {
    throw new Error("tokenIn and tokenOut must differ");
  }

  const poolKey = request.pool?.currency0 && request.pool?.currency1
    ? {
        currency0: request.pool.currency0,
        currency1: request.pool.currency1,
        fee: request.pool.fee ?? DEFAULT_FEE,
        tickSpacing: request.pool.tickSpacing ?? DEFAULT_TICK_SPACING,
        hooks: request.pool.hooks ?? zeroAddress,
      }
    : buildPoolKey(request.tokenIn, request.tokenOut, request.pool);

  const zeroForOne = request.tokenIn.toLowerCase() === poolKey.currency0.toLowerCase();

  const { result } = await client.simulateContract({
    address: UNISWAP_SEPOLIA.quoter,
    abi: QUOTER_ABI,
    functionName: "quoteExactInputSingle",
    args: [
      {
        poolKey,
        zeroForOne,
        exactAmount: request.amountIn,
        hookData: "0x",
      },
    ],
  });

  const [amountOut, gasEstimate] = result;
  return {
    chainId,
    quoter: UNISWAP_SEPOLIA.quoter,
    router: UNISWAP_SEPOLIA.universalRouterV2_1_2,
    poolKey,
    tokenIn: request.tokenIn,
    tokenOut: request.tokenOut,
    zeroForOne,
    amountIn: request.amountIn,
    amountOut,
    gasEstimate,
  };
}

export const defaultDemoPair = {
  tokenIn: SEPOLIA_TOKENS.native,
  tokenOut: SEPOLIA_TOKENS.usdc,
  label: "ETH -> USDC (Sepolia 0.3% unhooked pool; live quote observed 2026-12-03, still do not broadcast)",
} as const;
