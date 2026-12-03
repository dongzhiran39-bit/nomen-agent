import { type Address, getAddress } from "viem";
import { DEMO_CHAIN_ID } from "../config/safety.ts";

/**
 * Official Uniswap v4 + Universal Router 2.1.2 deployments on Ethereum Sepolia.
 * Source (retrieved 2026-12-03):
 * https://developers.uniswap.org/docs/protocols/v4/deployments.md
 * https://developers.uniswap.org/docs/trading/swapping-api/supported-chains.md
 *
 * These are protocol contracts, not an agent's identity. Agent addresses
 * must still come from ENS resolution, never from this file.
 */
export const UNISWAP_SEPOLIA = {
  chainId: DEMO_CHAIN_ID,
  poolManager: getAddress("0xE03A1074c86CFeDd5C142C4F04F1a1536e203543"),
  universalRouterV2_1_2: getAddress("0x7E4f6c5e954Da5c61B3423D81E2277431Ac043f3"),
  /** Earlier Sepolia Universal Router; do not target this after the 2.1.2 default. */
  universalRouterLegacy: getAddress("0x3A9D48AB9751398BbFa63ad67599Bb04e4BdF98b"),
  positionManager: getAddress("0x429ba70129df741B2Ca2a85BC3A2a3328e5c09b4"),
  stateView: getAddress("0xe1dd9c3fa50edb962e442f60dfbc432e24537e4c"),
  quoter: getAddress("0x68aFa8b853cAa7a2D40B0F6AEE5C4DbC147C8244"),
  poolSwapTest: getAddress("0x9b6b46e2c869aa39918db7f52f5557fe577b6eee"),
  permit2: getAddress("0x000000000022D473030F116dDEE9F6B43aC78BA3"),
} as const satisfies Record<string, Address | number>;

/**
 * Common Sepolia token addresses. Confirm a liquid pool before swapping.
 * Native ETH is represented as the zero address, matching the Uniswap API convention.
 */
export const SEPOLIA_TOKENS = {
  native: getAddress("0x0000000000000000000000000000000000000000"),
  /**
   * Widely used WETH9 on Ethereum Sepolia (Ethereum Foundation deployment).
   * Other WETH addresses exist; configure an override if a pool uses a different one.
   */
  weth: getAddress("0xfFf9976782d46CC05630D1f6eBAb18b2324d6B14"),
  /** Circle USDC on Sepolia. */
  usdc: getAddress("0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238"),
} as const;

export const QUOTER_ABI = [
  {
    type: "function",
    name: "quoteExactInputSingle",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "params",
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
          { name: "exactAmount", type: "uint128" },
          { name: "hookData", type: "bytes" },
        ],
      },
    ],
    outputs: [
      { name: "amountOut", type: "uint256" },
      { name: "gasEstimate", type: "uint256" },
    ],
  },
] as const;

export function sortCurrencies(a: Address, b: Address): [Address, Address] {
  return a.toLowerCase() < b.toLowerCase() ? [a, b] : [b, a];
}
