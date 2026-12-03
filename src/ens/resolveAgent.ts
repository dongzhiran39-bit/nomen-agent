import {
  type Address,
  type Hex,
  type PublicClient,
  createPublicClient,
  http,
  isAddress,
} from "viem";
import { normalize } from "viem/ens";
import { DEMO_CHAIN, assertTestnetChain, defaultSepoliaRpcUrl } from "../config/safety.ts";
import {
  AGENT_CONTEXT_KEY,
  AGENT_ENDPOINT_PROTOCOLS,
  agentEndpointKey,
  looksLikeEnsName,
  type AgentEndpointProtocol,
} from "./records.ts";

export type AgentIdentity = {
  name: string;
  /** Normalized name actually queried on-chain. */
  normalized: string;
  chainId: number;
  /** Forward-resolved address, or null if the name has no addr record yet. */
  address: Address | null;
  resolver: Address | null;
  agentContext: string | null;
  /** Parsed JSON from agent-context when the record is valid JSON. */
  agentContextJson: unknown | null;
  endpoints: Partial<Record<AgentEndpointProtocol, string>>;
  description: string | null;
  url: string | null;
  /** True when the address came from resolution, not from a caller-supplied override. */
  addressIsResolved: boolean;
};

export type ResolveAgentOptions = {
  client?: PublicClient;
  rpcUrl?: string;
  chainId?: number;
};

export function createSepoliaClient(rpcUrl = defaultSepoliaRpcUrl()): PublicClient {
  return createPublicClient({
    chain: DEMO_CHAIN,
    transport: http(rpcUrl),
  });
}

function parseContextJson(raw: string | null): unknown | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) return null;
  try {
    return JSON.parse(trimmed) as unknown;
  } catch {
    return null;
  }
}

/**
 * Resolve an agent from an ENS name on Ethereum Sepolia.
 * The trading address is whatever the name currently resolves to.
 * Callers must not substitute a hard-coded address for this result.
 */
export async function resolveAgent(
  name: string,
  options: ResolveAgentOptions = {},
): Promise<AgentIdentity> {
  const chainId = options.chainId ?? DEMO_CHAIN.id;
  assertTestnetChain(chainId, "resolveAgent");

  const trimmed = name.trim();
  if (!looksLikeEnsName(trimmed)) {
    throw new Error(
      `Not a resolvable name: "${name}". Use a dot-separated name such as agent.eth (DNS names are also valid).`,
    );
  }

  const normalized = normalize(trimmed);
  const client = options.client ?? createSepoliaClient(options.rpcUrl);

  const clientChain = client.chain?.id;
  if (clientChain !== undefined) {
    assertTestnetChain(clientChain, "resolveAgent client");
  }

  const [address, resolver, agentContext, description, url, mcp, a2a, web] = await Promise.all([
    client.getEnsAddress({ name: normalized }),
    client.getEnsResolver({ name: normalized }).catch(() => null),
    client.getEnsText({ name: normalized, key: AGENT_CONTEXT_KEY }).catch(() => null),
    client.getEnsText({ name: normalized, key: "description" }).catch(() => null),
    client.getEnsText({ name: normalized, key: "url" }).catch(() => null),
    client.getEnsText({ name: normalized, key: agentEndpointKey("mcp") }).catch(() => null),
    client.getEnsText({ name: normalized, key: agentEndpointKey("a2a") }).catch(() => null),
    client.getEnsText({ name: normalized, key: agentEndpointKey("web") }).catch(() => null),
  ]);

  const endpoints: AgentIdentity["endpoints"] = {};
  const pairs: [AgentEndpointProtocol, string | null][] = [
    ["mcp", mcp],
    ["a2a", a2a],
    ["web", web],
  ];
  for (const [protocol, value] of pairs) {
    if (value) endpoints[protocol] = value;
  }

  return {
    name: trimmed,
    normalized,
    chainId,
    address: address && isAddress(address) ? address : null,
    resolver: resolver && isAddress(resolver) ? resolver : null,
    agentContext: agentContext,
    agentContextJson: parseContextJson(agentContext),
    endpoints,
    description,
    url,
    addressIsResolved: true,
  };
}

/** Tokens the agent is willing to touch, taken from agent-context when present. */
export type PreferredToken = {
  symbol: string;
  chainId: number;
  address: Address;
};

export function preferredTokensFromContext(identity: AgentIdentity): PreferredToken[] {
  const json = identity.agentContextJson;
  if (!json || typeof json !== "object") return [];
  const tokens = (json as { tokens?: unknown }).tokens;
  if (!Array.isArray(tokens)) return [];

  const out: PreferredToken[] = [];
  for (const item of tokens) {
    if (!item || typeof item !== "object") continue;
    const rec = item as { symbol?: unknown; chainId?: unknown; address?: unknown };
    if (typeof rec.symbol !== "string") continue;
    const chainId = typeof rec.chainId === "number" ? rec.chainId : Number(rec.chainId);
    if (!Number.isInteger(chainId)) continue;
    if (typeof rec.address !== "string" || !isAddress(rec.address as Hex)) continue;
    out.push({ symbol: rec.symbol, chainId, address: rec.address as Address });
  }
  return out;
}
