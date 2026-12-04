import { parseEther } from "viem";
import { planTrade } from "../src/agent/planTrade.ts";
import {
  createSepoliaClient,
  resolveAgent,
  type AgentIdentity,
} from "../src/ens/resolveAgent.ts";
import { UNISWAP_SEPOLIA } from "../src/uniswap/addresses.ts";

const form = document.querySelector("#resolve-form") as HTMLFormElement;
const nameInput = document.querySelector("#ens-name") as HTMLInputElement;
const statusEl = document.querySelector("#status") as HTMLElement;
const identitySection = document.querySelector("#identity") as HTMLElement;
const identityFields = document.querySelector("#identity-fields") as HTMLElement;
const contextBlock = document.querySelector("#context-block") as HTMLElement;
const planBtn = document.querySelector("#plan-btn") as HTMLButtonElement;
const planSection = document.querySelector("#plan") as HTMLElement;
const planSummary = document.querySelector("#plan-summary") as HTMLElement;
const planFields = document.querySelector("#plan-fields") as HTMLElement;

const client = createSepoliaClient();
let current: AgentIdentity | null = null;

function setStatus(message: string, isError = false): void {
  statusEl.hidden = !message;
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
}

function field(dl: HTMLElement, label: string, value: string): void {
  const dt = document.createElement("dt");
  dt.textContent = label;
  const dd = document.createElement("dd");
  dd.textContent = value;
  dl.append(dt, dd);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  planSection.hidden = true;
  identitySection.hidden = true;
  current = null;
  const name = nameInput.value.trim();
  setStatus("Resolving on Ethereum Sepolia…");
  try {
    const identity = await resolveAgent(name, { client });
    current = identity;
    identityFields.replaceChildren();
    field(identityFields, "Normalized", identity.normalized);
    field(identityFields, "Address", identity.address ?? "No addr record (not hard-coded)");
    field(identityFields, "Resolver", identity.resolver ?? "None");
    field(identityFields, "Description", identity.description ?? "—");
    field(identityFields, "Web endpoint", identity.endpoints.web ?? "—");
    field(identityFields, "MCP endpoint", identity.endpoints.mcp ?? "—");
    field(identityFields, "A2A endpoint", identity.endpoints.a2a ?? "—");
    field(identityFields, "Resolved?", identity.addressIsResolved ? "Yes — from ENS, not a constant" : "No");
    if (identity.agentContext) {
      contextBlock.hidden = false;
      contextBlock.textContent = identity.agentContext;
    } else {
      contextBlock.hidden = true;
      contextBlock.textContent = "";
    }
    identitySection.hidden = false;
    setStatus(`Resolved ${identity.normalized} on chain ${identity.chainId}.`);
  } catch (error) {
    setStatus(error instanceof Error ? error.message : String(error), true);
  }
});

planBtn.addEventListener("click", async () => {
  if (!current) return;
  setStatus("Asking the official Sepolia Uniswap v4 Quoter (dry run)…");
  planSection.hidden = true;
  try {
    const plan = await planTrade(current, { client, amountIn: parseEther("0.001") });
    planSummary.textContent = plan.summary;
    planFields.replaceChildren();
    field(planFields, "Quoter", UNISWAP_SEPOLIA.quoter);
    field(planFields, "Router 2.1.2", UNISWAP_SEPOLIA.universalRouterV2_1_2);
    if (plan.quote) {
      field(planFields, "Amount in", plan.quote.amountIn.toString());
      field(planFields, "Amount out", plan.quote.amountOut.toString());
      field(planFields, "Fee tier", String(plan.quote.poolKey.fee));
    }
    if (plan.swap) {
      field(planFields, "Would send to", plan.swap.to);
      field(planFields, "Value", plan.swap.value.toString());
      field(planFields, "Commands", plan.swap.commands);
      field(planFields, "Actions", plan.swap.actions);
      field(planFields, "Min out", `${plan.swap.amountOutMinimum} (${plan.swap.slippageBps} bps)`);
      field(planFields, "Deadline", plan.swap.deadline.toString());
      field(planFields, "Encoding", plan.swap.encoding);
      field(planFields, "Calldata", plan.swap.data);
      field(planFields, "Broadcast", plan.swap.broadcastEnabled ? "enabled" : "disabled in this UI (dry run)");
    }
    if (plan.quoteError) field(planFields, "Quote error", plan.quoteError);
    planSection.hidden = false;
    setStatus("Plan ready. No transaction was sent.");
  } catch (error) {
    setStatus(error instanceof Error ? error.message : String(error), true);
  }
});
