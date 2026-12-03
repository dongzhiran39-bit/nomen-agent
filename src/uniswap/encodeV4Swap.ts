import {
  type Address,
  type Hex,
  concatHex,
  decodeAbiParameters,
  decodeFunctionData,
  encodeAbiParameters,
  encodeFunctionData,
  parseAbi,
  toHex,
} from "viem";
import type { PoolKeyInput } from "./quote.ts";

/**
 * Universal Router 2.1.2 command and v4 action encodings.
 * Sources (retrieved 2026-12-03):
 * - https://developers.uniswap.org/docs/protocols/universal-router/concepts/commands
 * - https://developers.uniswap.org/docs/sdks/v4/guides/swapping/single-hop-swapping
 * - https://github.com/Uniswap/sdks/blob/main/sdks/v4-sdk/src/utils/v4Planner.ts
 *
 * Router 2.1.2 shares calldata with 2.1.1, including minHopPriceX36 on
 * SWAP_EXACT_IN_SINGLE. Passing 0 disables the per-hop floor so
 * amountOutMinimum alone enforces slippage.
 */
export const V4_SWAP_COMMAND = 0x10;

export const V4_ACTIONS = {
  SWAP_EXACT_IN_SINGLE: 0x06,
  SETTLE_ALL: 0x0c,
  TAKE_ALL: 0x0f,
} as const;

export const ROUTER_EXECUTE_ABI = parseAbi([
  "function execute(bytes commands, bytes[] inputs, uint256 deadline) payable",
]);

export const DEFAULT_SLIPPAGE_BPS = 50;
export const DEFAULT_DEADLINE_SECONDS = 15 * 60;

const UINT128_MAX = (1n << 128n) - 1n;

export type ExactInputSingleSwap = {
  poolKey: PoolKeyInput;
  zeroForOne: boolean;
  tokenIn: Address;
  tokenOut: Address;
  amountIn: bigint;
  amountOutMinimum: bigint;
  /** 0 disables the 2.1.1+ per-hop price floor. */
  minHopPriceX36: bigint;
  hookData: Hex;
};

export type EncodedExactInputSingleSwap = {
  commands: Hex;
  inputs: Hex[];
  actions: Hex;
  params: Hex[];
  swap: ExactInputSingleSwap;
  deadline: bigint;
  data: Hex;
  value: bigint;
};

export function applySlippage(amountOut: bigint, slippageBps: number): bigint {
  if (!Number.isInteger(slippageBps) || slippageBps < 0 || slippageBps > 10_000) {
    throw new Error(`slippageBps must be an integer between 0 and 10000 (got ${slippageBps})`);
  }
  if (amountOut < 0n) {
    throw new Error("amountOut must be non-negative");
  }
  return (amountOut * BigInt(10_000 - slippageBps)) / 10_000n;
}

export function isNativeToken(token: Address): boolean {
  return token.toLowerCase() === "0x0000000000000000000000000000000000000000";
}

function assertUint128(value: bigint, label: string): void {
  if (value < 0n || value > UINT128_MAX) {
    throw new Error(`${label} does not fit in uint128`);
  }
}

const SWAP_EXACT_IN_SINGLE_PARAM = {
  type: "tuple",
  components: [
    {
      name: "poolKey",
      type: "tuple",
      components: [
        { name: "currency0", type: "address" },
        { name: "currency1", type: "address" },
        { name: "fee", type: "uint24" },
        { name: "tickSpacing", type: "int24" },
        { name: "hooks", type: "address" },
      ],
    },
    { name: "zeroForOne", type: "bool" },
    { name: "amountIn", type: "uint128" },
    { name: "amountOutMinimum", type: "uint128" },
    { name: "minHopPriceX36", type: "uint256" },
    { name: "hookData", type: "bytes" },
  ],
} as const;

function encodeActionByte(action: number): Hex {
  return toHex(action, { size: 1 });
}

function encodeSwapExactInSingle(swap: ExactInputSingleSwap): Hex {
  return encodeAbiParameters([SWAP_EXACT_IN_SINGLE_PARAM], [
    {
      poolKey: swap.poolKey,
      zeroForOne: swap.zeroForOne,
      amountIn: swap.amountIn,
      amountOutMinimum: swap.amountOutMinimum,
      minHopPriceX36: swap.minHopPriceX36,
      hookData: swap.hookData,
    },
  ]);
}

function encodeSettleAll(currency: Address, maxAmount: bigint): Hex {
  return encodeAbiParameters(
    [
      { name: "currency", type: "address" },
      { name: "maxAmount", type: "uint256" },
    ],
    [currency, maxAmount],
  );
}

function encodeTakeAll(currency: Address, minAmount: bigint): Hex {
  return encodeAbiParameters(
    [
      { name: "currency", type: "address" },
      { name: "minAmount", type: "uint256" },
    ],
    [currency, minAmount],
  );
}

function encodeV4SwapInput(actions: Hex, params: Hex[]): Hex {
  return encodeAbiParameters(
    [
      { type: "bytes" },
      { type: "bytes[]" },
    ],
    [actions, params],
  );
}

/**
 * Encode an exact-input single-hop swap for Universal Router 2.1.2:
 * V4_SWAP command (0x10) with actions SWAP_EXACT_IN_SINGLE, SETTLE_ALL, TAKE_ALL.
 */
export function encodeExactInputSingleSwap(
  swap: ExactInputSingleSwap,
  deadline: bigint,
): EncodedExactInputSingleSwap {
  assertUint128(swap.amountIn, "amountIn");
  assertUint128(swap.amountOutMinimum, "amountOutMinimum");
  if (deadline <= 0n) {
    throw new Error("deadline must be positive");
  }
  if (swap.amountIn <= 0n) {
    throw new Error("amountIn must be positive");
  }

  const swapParam = encodeSwapExactInSingle(swap);
  const settleParam = encodeSettleAll(swap.tokenIn, swap.amountIn);
  const takeParam = encodeTakeAll(swap.tokenOut, swap.amountOutMinimum);
  const params = [swapParam, settleParam, takeParam];
  const actions = concatHex([
    encodeActionByte(V4_ACTIONS.SWAP_EXACT_IN_SINGLE),
    encodeActionByte(V4_ACTIONS.SETTLE_ALL),
    encodeActionByte(V4_ACTIONS.TAKE_ALL),
  ]);
  const commands = encodeActionByte(V4_SWAP_COMMAND);
  const inputs = [encodeV4SwapInput(actions, params)];
  const data = encodeFunctionData({
    abi: ROUTER_EXECUTE_ABI,
    functionName: "execute",
    args: [commands, inputs, deadline],
  });

  return {
    commands,
    inputs,
    actions,
    params,
    swap,
    deadline,
    data,
    value: isNativeToken(swap.tokenIn) ? swap.amountIn : 0n,
  };
}

export type DecodedExecuteCall = {
  functionName: "execute";
  commands: Hex;
  inputs: Hex[];
  deadline: bigint;
  actions: Hex;
  params: Hex[];
  swap: ExactInputSingleSwap;
  settleMax: bigint;
  takeMin: bigint;
};

export function decodeExactInputSingleExecute(data: Hex): DecodedExecuteCall {
  const decoded = decodeFunctionData({ abi: ROUTER_EXECUTE_ABI, data });
  if (decoded.functionName !== "execute") {
    throw new Error(`Unexpected function ${decoded.functionName}`);
  }
  const [commands, inputs, deadline] = decoded.args;
  if (commands !== encodeActionByte(V4_SWAP_COMMAND)) {
    throw new Error(`Expected V4_SWAP command 0x10, got ${commands}`);
  }
  if (inputs.length !== 1 || !inputs[0]) {
    throw new Error("Expected a single V4_SWAP input");
  }
  const [actions, params] = decodeAbiParameters(
    [
      { type: "bytes" },
      { type: "bytes[]" },
    ],
    inputs[0],
  );
  if (actions !== concatHex([
    encodeActionByte(V4_ACTIONS.SWAP_EXACT_IN_SINGLE),
    encodeActionByte(V4_ACTIONS.SETTLE_ALL),
    encodeActionByte(V4_ACTIONS.TAKE_ALL),
  ])) {
    throw new Error(`Unexpected v4 actions ${actions}`);
  }
  if (params.length !== 3) {
    throw new Error(`Expected 3 action params, got ${params.length}`);
  }

  const [swapTuple] = decodeAbiParameters([SWAP_EXACT_IN_SINGLE_PARAM], params[0]!);
  const [settleCurrency, settleMax] = decodeAbiParameters(
    [
      { name: "currency", type: "address" },
      { name: "maxAmount", type: "uint256" },
    ],
    params[1]!,
  );
  const [takeCurrency, takeMin] = decodeAbiParameters(
    [
      { name: "currency", type: "address" },
      { name: "minAmount", type: "uint256" },
    ],
    params[2]!,
  );

  return {
    functionName: "execute",
    commands,
    inputs: [...inputs],
    deadline,
    actions,
    params: [...params],
    swap: {
      poolKey: {
        currency0: swapTuple.poolKey.currency0,
        currency1: swapTuple.poolKey.currency1,
        fee: swapTuple.poolKey.fee,
        tickSpacing: swapTuple.poolKey.tickSpacing,
        hooks: swapTuple.poolKey.hooks,
      },
      zeroForOne: swapTuple.zeroForOne,
      tokenIn: settleCurrency,
      tokenOut: takeCurrency,
      amountIn: swapTuple.amountIn,
      amountOutMinimum: swapTuple.amountOutMinimum,
      minHopPriceX36: swapTuple.minHopPriceX36,
      hookData: swapTuple.hookData,
    },
    settleMax,
    takeMin,
  };
}
