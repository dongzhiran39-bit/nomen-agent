import { http, type PublicClient, createPublicClient } from "viem";
import { sepolia } from "viem/chains";
import { describe, expect, it, vi } from "vitest";
import {
  AGENT_CONTEXT_KEY,
  agentEndpointKey,
  looksLikeEnsName,
} from "../src/ens/records.ts";
import {
  preferredTokensFromContext,
  resolveAgent,
  type AgentIdentity,
} from "../src/ens/resolveAgent.ts";

describe("looksLikeEnsName", () => {
  it("accepts .eth and imported DNS names, rejects raw addresses and bare words", () => {
    expect(looksLikeEnsName("nomen-agent.eth")).toBe(true);
    expect(looksLikeEnsName("docs.ens.domains")).toBe(true);
    expect(looksLikeEnsName("vitalik")).toBe(false);
    expect(looksLikeEnsName("0xabc")).toBe(false);
  });
});

describe("ENSIP-26 keys", () => {
  it("uses the official agent-context and agent-endpoint[protocol] keys", () => {
    expect(AGENT_CONTEXT_KEY).toBe("agent-context");
    expect(agentEndpointKey("mcp")).toBe("agent-endpoint[mcp]");
    expect(agentEndpointKey("a2a")).toBe("agent-endpoint[a2a]");
    expect(agentEndpointKey("web")).toBe("agent-endpoint[web]");
  });
});

describe("preferredTokensFromContext", () => {
  it("reads only checksummable addresses from agent-context JSON", () => {
    const identity = {
      agentContextJson: {
        tokens: [
          { symbol: "USDC", chainId: 11155111, address: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238" },
          { symbol: "BAD", chainId: 11155111, address: "not-an-address" },
        ],
      },
    } as AgentIdentity;
    const tokens = preferredTokensFromContext(identity);
    expect(tokens).toHaveLength(1);
    expect(tokens[0]?.symbol).toBe("USDC");
  });
});

describe("resolveAgent", () => {
  it("rejects names that are not dot-separated", async () => {
    await expect(resolveAgent("nomen")).rejects.toThrow(/dot-separated/);
  });

  it("reads identity from the client instead of a hard-coded address", async () => {
    const resolved = "0x2222222222222222222222222222222222222222";
    const client = {
      chain: sepolia,
      getEnsAddress: vi.fn().mockResolvedValue(resolved),
      getEnsResolver: vi.fn().mockResolvedValue("0x1111111111111111111111111111111111111111"),
      getEnsText: vi.fn().mockImplementation(async ({ key }: { key: string }) => {
        if (key === "agent-context") {
          return JSON.stringify({
            role: "testnet-only Uniswap swap agent",
            tokens: [{ symbol: "USDC", chainId: 11155111, address: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238" }],
          });
        }
        if (key === "agent-endpoint[web]") return "https://example.invalid/nomen";
        if (key === "description") return "Nomen test fixture";
        return null;
      }),
    } as unknown as PublicClient;

    const identity = await resolveAgent("fixture-agent.eth", { client });
    expect(identity.address).toBe(resolved);
    expect(identity.addressIsResolved).toBe(true);
    expect(identity.agentContextJson).toMatchObject({ role: "testnet-only Uniswap swap agent" });
    expect(identity.endpoints.web).toBe("https://example.invalid/nomen");
    expect(client.getEnsAddress).toHaveBeenCalled();
  });

  it("refuses a mainnet client", async () => {
    const client = createPublicClient({
      chain: { id: 1, name: "mainnet", nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 }, rpcUrls: { default: { http: ["http://127.0.0.1"] } } },
      transport: http("http://127.0.0.1"),
    });
    await expect(resolveAgent("example.eth", { client })).rejects.toThrow(/mainnet/i);
  });
});
