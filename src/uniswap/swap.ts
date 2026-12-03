import { type Address, type Hex, zeroAddress } from "viem";
import { assertTestnetChain } from "../config/safety.ts";
import { UNISWAP_SEPOLIA } from "./addresses.ts";
import {
  DEFAULT_DEADLINE_SECONDS,
  DEFAULT_SLIPPAGE_BPS,
  applySlippage,
  encodeExactInputSingleSwap,
  type EncodedExactInputSingleSwap,
} from "./encodeV4Swap.ts";
import type { QuoteResult } from "./quote.ts";

export type PlanSwapOptions = {
  slippageBps?: number;
  /** Unix seconds. If omitted, now + 15 minutes. */
  deadline?: bigint;
  /** Optional clock for tests. Ignored when deadline is set. */
  nowSeconds?: number;
};

export type PlannedSwap = {
  chainId: number;
  to: Address;
  data: Hex;
  value: bigint;
  swapper: Address;
  quote: QuoteResult;
  commands: Hex;
  inputs: Hex[];
  actions: Hex;
  deadline: bigint;
  amountOutMinimum: bigint;
  slippageBps: number;
  minHopPriceX36: bigint;
  encoding: "v4-exact-in-single-ur-2.1.2";
  /** Broadcast is disabled until a later run enables a throwaway testnet key. */
  broadcastEnabled: false;
  note: string;
};

/**
 * Prepare a real Universal Router 2.1.2 v4 exact-input swap from a Sepolia quote.
 * Returns inspectable calldata and never broadcasts.
 */
export function planSwap(
  quote: QuoteResult,
  swapper: Address,
  options: PlanSwapOptions = {},
): PlannedSwap {
  assertTestnetChain(quote.chainId, "planSwap");
  if (swapper === zeroAddress) {
    throw new Error("swapper must be a resolved non-zero address");
  }

  const slippageBps = options.slippageBps ?? DEFAULT_SLIPPAGE_BPS;
  const amountOutMinimum = applySlippage(quote.amountOut, slippageBps);
  const nowSeconds = options.nowSeconds ?? Math.floor(Date.now() / 1000);
  const deadline = options.deadline ?? BigInt(nowSeconds + DEFAULT_DEADLINE_SECONDS);
  const encoded: EncodedExactInputSingleSwap = encodeExactInputSingleSwap(
    {
      poolKey: quote.poolKey,
      zeroForOne: quote.zeroForOne,
      tokenIn: quote.tokenIn,
      tokenOut: quote.tokenOut,
      amountIn: quote.amountIn,
      amountOutMinimum,
      minHopPriceX36: 0n,
      hookData: "0x",
    },
    deadline,
  );

  return {
    chainId: quote.chainId,
    to: UNISWAP_SEPOLIA.universalRouterV2_1_2,
    data: encoded.data,
    value: encoded.value,
    swapper,
    quote,
    commands: encoded.commands,
    inputs: encoded.inputs,
    actions: encoded.actions,
    deadline: encoded.deadline,
    amountOutMinimum,
    slippageBps,
    minHopPriceX36: 0n,
    encoding: "v4-exact-in-single-ur-2.1.2",
    broadcastEnabled: false,
    note:
      "Dry-run only. Calldata is a real Universal Router 2.1.2 V4_SWAP (SWAP_EXACT_IN_SINGLE + SETTLE_ALL + TAKE_ALL). " +
      "Do not broadcast. A later run may send this from a throwaway Sepolia key — never a mainnet or real trading account.",
  };
}
