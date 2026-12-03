import { type PublicClient, getAddress } from "viem";
import { sepolia } from "viem/chains";
import { describe, expect, it } from "vitest";
import { planTrade } from "../src/agent/planTrade.ts";
import type { AgentIdentity } from "../src/ens/resolveAgent.ts";

const baseIdentity: AgentIdentity = {
  name: "fixture-agent.eth",
  normalized: "fixture-agent.eth",
  chainId: 11155111,
  address: getAddress("0x2222222222222222222222222222222222222222"),
  resolver: getAddress("0x1111111111111111111111111111111111111111"),
  agentContext: null,
  agentContextJson: null,
  endpoints: {},
  description: null,
  url: null,
  addressIsResolved: true,
};

describe("planTrade", () => {
  it("does not invent a trading address when ENS has no addr record", async () => {
    const plan = await planTrade(
      { ...baseIdentity, address: null },
      { client: { chain: sepolia } as unknown as PublicClient },
    );
    expect(plan.swap).toBeNull();
    expect(plan.summary).toMatch(/no address record/i);
    expect(plan.summary).toMatch(/not substituting/i);
  });

  it("refuses identities whose address was not resolved", async () => {
    const plan = await planTrade(
      { ...baseIdentity, addressIsResolved: false },
      { client: { chain: sepolia } as unknown as PublicClient },
    );
    expect(plan.swap).toBeNull();
    expect(plan.quoteError).toMatch(/not ENS-resolved/);
  });
});
