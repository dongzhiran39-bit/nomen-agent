import { concatHex, getAddress, toHex, zeroAddress } from "viem";
import { describe, expect, it } from "vitest";
import { SEPOLIA_TOKENS, UNISWAP_SEPOLIA } from "../src/uniswap/addresses.ts";
import {
  DEFAULT_SLIPPAGE_BPS,
  V4_ACTIONS,
  V4_SWAP_COMMAND,
  applySlippage,
  decodeExactInputSingleExecute,
  encodeExactInputSingleSwap,
} from "../src/uniswap/encodeV4Swap.ts";
import { buildPoolKey } from "../src/uniswap/quote.ts";
import type { QuoteResult } from "../src/uniswap/quote.ts";
import { planSwap } from "../src/uniswap/swap.ts";

const poolKey = buildPoolKey(SEPOLIA_TOKENS.native, SEPOLIA_TOKENS.usdc);
const quote: QuoteResult = {
  chainId: 11155111,
  quoter: UNISWAP_SEPOLIA.quoter,
  router: UNISWAP_SEPOLIA.universalRouterV2_1_2,
  poolKey,
  tokenIn: SEPOLIA_TOKENS.native,
  tokenOut: SEPOLIA_TOKENS.usdc,
  zeroForOne: true,
  amountIn: 10n ** 15n,
  amountOut: 47_090_437n,
  gasEstimate: 100000n,
};
const swapper = getAddress("0x2222222222222222222222222222222222222222");
const deadline = 1_775_000_000n;

describe("applySlippage", () => {
  it("takes the default 50 bps off the quoted amount", () => {
    expect(DEFAULT_SLIPPAGE_BPS).toBe(50);
    expect(applySlippage(10_000n, 50)).toBe(9_950n);
    expect(applySlippage(quote.amountOut, 50)).toBe((quote.amountOut * 9950n) / 10_000n);
  });

  it("rejects out-of-range bps", () => {
    expect(() => applySlippage(1n, -1)).toThrow(/0 and 10000/);
    expect(() => applySlippage(1n, 10_001)).toThrow(/0 and 10000/);
  });
});

describe("encodeExactInputSingleSwap", () => {
  it("round-trips V4_SWAP command 0x10 and 2.1.2 exact-in-single actions", () => {
    const amountOutMinimum = applySlippage(quote.amountOut, 50);
    const encoded = encodeExactInputSingleSwap(
      {
        poolKey,
        zeroForOne: true,
        tokenIn: SEPOLIA_TOKENS.native,
        tokenOut: SEPOLIA_TOKENS.usdc,
        amountIn: quote.amountIn,
        amountOutMinimum,
        minHopPriceX36: 0n,
        hookData: "0x",
      },
      deadline,
    );

    expect(encoded.commands).toBe(toHex(V4_SWAP_COMMAND, { size: 1 }));
    expect(encoded.actions).toBe(
      concatHex([
        toHex(V4_ACTIONS.SWAP_EXACT_IN_SINGLE, { size: 1 }),
        toHex(V4_ACTIONS.SETTLE_ALL, { size: 1 }),
        toHex(V4_ACTIONS.TAKE_ALL, { size: 1 }),
      ]),
    );
    expect(encoded.actions).toBe("0x060c0f");
    expect(encoded.value).toBe(quote.amountIn);
    expect(encoded.deadline).toBe(deadline);

    const decoded = decodeExactInputSingleExecute(encoded.data);
    expect(decoded.commands).toBe(encoded.commands);
    expect(decoded.deadline).toBe(deadline);
    expect(decoded.actions).toBe("0x060c0f");
    expect(decoded.swap.poolKey).toEqual(poolKey);
    expect(decoded.swap.zeroForOne).toBe(true);
    expect(decoded.swap.tokenIn).toBe(SEPOLIA_TOKENS.native);
    expect(decoded.swap.tokenOut).toBe(SEPOLIA_TOKENS.usdc);
    expect(decoded.swap.amountIn).toBe(quote.amountIn);
    expect(decoded.swap.amountOutMinimum).toBe(amountOutMinimum);
    expect(decoded.swap.minHopPriceX36).toBe(0n);
    expect(decoded.swap.hookData).toBe("0x");
    expect(decoded.settleMax).toBe(quote.amountIn);
    expect(decoded.takeMin).toBe(amountOutMinimum);
  });

  it("sets value to 0 for ERC-20 inputs (Permit2 would be required before a later broadcast)", () => {
    const encoded = encodeExactInputSingleSwap(
      {
        poolKey,
        zeroForOne: false,
        tokenIn: SEPOLIA_TOKENS.usdc,
        tokenOut: SEPOLIA_TOKENS.native,
        amountIn: 1_000_000n,
        amountOutMinimum: 1n,
        minHopPriceX36: 0n,
        hookData: "0x",
      },
      deadline,
    );
    expect(encoded.value).toBe(0n);
    const decoded = decodeExactInputSingleExecute(encoded.data);
    expect(decoded.swap.tokenIn).toBe(SEPOLIA_TOKENS.usdc);
    expect(decoded.swap.zeroForOne).toBe(false);
  });
});

describe("planSwap encoding", () => {
  it("targets Universal Router 2.1.2 with real V4_SWAP calldata and never enables broadcast", () => {
    const plan = planSwap(quote, swapper, { deadline });
    expect(plan.to).toBe(UNISWAP_SEPOLIA.universalRouterV2_1_2);
    expect(plan.swapper).toBe(swapper);
    expect(plan.value).toBe(quote.amountIn);
    expect(plan.broadcastEnabled).toBe(false);
    expect(plan.encoding).toBe("v4-exact-in-single-ur-2.1.2");
    expect(plan.commands).toBe("0x10");
    expect(plan.actions).toBe("0x060c0f");
    expect(plan.amountOutMinimum).toBe(applySlippage(quote.amountOut, 50));
    expect(plan.minHopPriceX36).toBe(0n);
    expect(plan.data.startsWith("0x")).toBe(true);
    expect(plan.data.length).toBeGreaterThan(20);

    const decoded = decodeExactInputSingleExecute(plan.data);
    expect(decoded.swap.amountIn).toBe(quote.amountIn);
    expect(decoded.swap.poolKey.fee).toBe(3000);
    expect(decoded.swap.poolKey.tickSpacing).toBe(60);
    expect(decoded.swap.poolKey.hooks).toBe(zeroAddress);
    expect(decoded.swap.poolKey.currency0).toBe(SEPOLIA_TOKENS.native);
    expect(decoded.swap.poolKey.currency1).toBe(SEPOLIA_TOKENS.usdc);
  });

  it("refuses a mainnet quote and a zero swapper", () => {
    expect(() => planSwap({ ...quote, chainId: 1 }, swapper, { deadline })).toThrow(/mainnet/i);
    expect(() => planSwap(quote, zeroAddress, { deadline })).toThrow(/non-zero/);
  });
});
