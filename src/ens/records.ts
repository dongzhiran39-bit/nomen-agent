/**
 * ENSIP-26 Agent Text Records
 * https://docs.ens.domains/ensip/26
 *
 * An ENS name is the agent's identity. `agent-context` is the entry
 * point. `agent-endpoint[protocol]` advertises how to reach it.
 */
export const AGENT_CONTEXT_KEY = "agent-context";

export const AGENT_ENDPOINT_PROTOCOLS = ["mcp", "a2a", "web"] as const;
export type AgentEndpointProtocol = (typeof AGENT_ENDPOINT_PROTOCOLS)[number];

export function agentEndpointKey(protocol: AgentEndpointProtocol): string {
  return `agent-endpoint[${protocol}]`;
}

export const AGENT_TEXT_KEYS = [
  AGENT_CONTEXT_KEY,
  ...AGENT_ENDPOINT_PROTOCOLS.map(agentEndpointKey),
  "description",
  "url",
] as const;

/**
 * Names we will try to resolve are dot-separated, not only `.eth`.
 * ENS also supports imported DNS names. See
 * https://docs.ens.domains/web/ensv2-readiness/
 */
export function looksLikeEnsName(input: string): boolean {
  const name = input.trim().replace(/\.$/, "");
  return name.includes(".") && name.length > 2 && !name.startsWith(".") && !name.includes(" ");
}
