import { getAddress, zeroAddress } from "viem";
import { describe, expect, it } from "vitest";
import { SEPOLIA_TOKENS, UNISWAP_SEPOLIA, sortCurrencies } from "../src/uniswap/addresses.ts";
import { buildPoolKey } from "../src/uniswap/quote.ts";
import { planSwap } from "../src/uniswap/swap.ts";
import type { QuoteResult } from "../src/uniswap/quote.ts";

describe("official Sepolia Uniswap addresses", () => {
  it("matches the published v4 / Universal Router 2.1.2 deployments", () => {
    expect(UNISWAP_SEPOLIA.chainId).toBe(11155111);
    expect(UNISWAP_SEPOLIA.poolManager).toBe(getAddress("0xE03A1074c86CFeDd5C142C4F04F1a1536e203543"));
    expect(UNISWAP_SEPOLIA.universalRouterV2_1_2).toBe(
      getAddress("0x7E4f6c5e954Da5c61B3423D81E2277431Ac043f3"),
    );
    expect(UNISWAP_SEPOLIA.quoter).toBe(getAddress("0x68aFa8b853cAa7a2D40B0F6AEE5C4DbC147C8244"));
    expect(UNISWAP_SEPOLIA.permit2).toBe(getAddress("0x000000000022D473030F116dDEE9F6B43aC78BA3"));
  });

  it("does not treat protocol contracts as the agent identity", () => {
    expect(UNISWAP_SEPOLIA.universalRouterV2_1_2).not.toBe(SEPOLIA_TOKENS.weth);
  });
});

describe("buildPoolKey", () => {
  it("sorts currencies and defaults to a 0.3% unhooked pool", () => {
    const usdc = SEPOLIA_TOKENS.usdc;
    const native = SEPOLIA_TOKENS.native;
    const key = buildPoolKey(usdc, native);
    const [c0, c1] = sortCurrencies(native, usdc);
    expect(key.currency0).toBe(c0);
    expect(key.currency1).toBe(c1);
    expect(key.fee).toBe(3000);
    expect(key.tickSpacing).toBe(60);
    expect(key.hooks).toBe(zeroAddress);
  });
});

describe("planSwap", () => {
  const quote: QuoteResult = {
    chainId: 11155111,
    quoter: UNISWAP_SEPOLIA.quoter,
    router: UNISWAP_SEPOLIA.universalRouterV2_1_2,
    poolKey: buildPoolKey(SEPOLIA_TOKENS.native, SEPOLIA_TOKENS.usdc),
    tokenIn: SEPOLIA_TOKENS.native,
    tokenOut: SEPOLIA_TOKENS.usdc,
    zeroForOne: true,
    amountIn: 10n ** 15n,
    amountOut: 1n,
    gasEstimate: 100000n,
  };

  it("targets Universal Router 2.1.2 and never enables broadcast in this run", () => {
    const swapper = getAddress("0x2222222222222222222222222222222222222222");
    const plan = planSwap(quote, swapper);
    expect(plan.to).toBe(UNISWAP_SEPOLIA.universalRouterV2_1_2);
    expect(plan.swapper).toBe(swapper);
    expect(plan.value).toBe(quote.amountIn);
    expect(plan.broadcastEnabled).toBe(false);
    expect(plan.data.startsWith("0x")).toBe(true);
  });

  it("refuses a mainnet quote", () => {
    expect(() => planSwap({ ...quote, chainId: 1 }, getAddress("0x2222222222222222222222222222222222222222"))).toThrow(
      /mainnet/i,
    );
  });
});
