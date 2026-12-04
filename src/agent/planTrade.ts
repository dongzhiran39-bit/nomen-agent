import { type Address, type PublicClient, parseEther } from "viem";
import { assertTestnetChain } from "../config/safety.ts";
import { preferredTokensFromContext, type AgentIdentity } from "../ens/resolveAgent.ts";
import { SEPOLIA_TOKENS } from "../uniswap/addresses.ts";
import { defaultDemoPair, quoteExactInputSingle, type QuoteResult } from "../uniswap/quote.ts";
import { planSwap, type PlannedSwap } from "../uniswap/swap.ts";

export type TradePlan = {
  identity: AgentIdentity;
  quote: QuoteResult | null;
  swap: PlannedSwap | null;
  quoteError: string | null;
  summary: string;
};

export type PlanTradeOptions = {
  client: PublicClient;
  amountIn?: bigint;
  tokenIn?: Address;
  tokenOut?: Address;
};

/**
 * Use a resolved ENS identity as the swapper, then attempt a Uniswap v4 quote
 * on Sepolia. If the name has no address record, we still show the identity
 * but refuse to invent a trading account.
 */
export async function planTrade(
  identity: AgentIdentity,
  options: PlanTradeOptions,
): Promise<TradePlan> {
  assertTestnetChain(identity.chainId, "planTrade identity");
  const chainId = options.client.chain?.id ?? identity.chainId;
  assertTestnetChain(chainId, "planTrade client");

  if (!identity.address) {
    return {
      identity,
      quote: null,
      swap: null,
      quoteError: null,
      summary:
        `${identity.normalized} resolved on Sepolia but has no address record. ` +
        `Not substituting a hard-coded wallet. Register the name and set its addr record before planning a swap.`,
    };
  }

  if (!identity.addressIsResolved) {
    return {
      identity,
      quote: null,
      swap: null,
      quoteError: "Refusing to plan a swap for an identity whose address was not ENS-resolved.",
      summary: "Safety check failed: address must come from ENS resolution.",
    };
  }

  const preferred = preferredTokensFromContext(identity).filter((t) => t.chainId === identity.chainId);
  const tokenIn = options.tokenIn ?? defaultDemoPair.tokenIn;
  const tokenOut =
    options.tokenOut ??
    preferred.find((t) => t.address.toLowerCase() !== tokenIn.toLowerCase())?.address ??
    defaultDemoPair.tokenOut;
  const amountIn = options.amountIn ?? parseEther("0.001");

  try {
    const quote = await quoteExactInputSingle(options.client, { tokenIn, tokenOut, amountIn });
    const swap = planSwap(quote, identity.address);
    return {
      identity,
      quote,
      swap,
      quoteError: null,
      summary:
        `Resolved ${identity.normalized} -> ${identity.address}. ` +
        `Quoted ${quote.amountIn} of ${quote.tokenIn} for ${quote.amountOut} of ${quote.tokenOut} ` +
        `via Uniswap v4 Quoter ${quote.quoter}. Prepared Universal Router 2.1.2 V4_SWAP calldata ` +
        `(${swap.encoding}, commands ${swap.commands}, actions ${swap.actions}) to ${swap.to}. ` +
        `This page only plans (dry run). The live Sepolia swap was sent by scripts/broadcast-sepolia-swap.ts; see the README for the tx.`,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      identity,
      quote: null,
      swap: null,
      quoteError: message,
      summary:
        `Resolved ${identity.normalized} -> ${identity.address}. ` +
        `Quote against the official Sepolia v4 Quoter failed (often a missing or empty pool). ` +
        `The Uniswap path is wired to ${SEPOLIA_TOKENS.usdc} / native ETH defaults; ` +
        `confirm a liquid pool before encoding a real swap. Details: ${message}`,
    };
  }
}
