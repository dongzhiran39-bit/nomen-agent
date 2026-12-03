import { describe, expect, it } from "vitest";
import { MainnetBlockedError, assertTestnetChain } from "../src/config/safety.ts";

describe("assertTestnetChain", () => {
  it("allows Ethereum Sepolia", () => {
    expect(() => assertTestnetChain(11155111, "test")).not.toThrow();
  });

  it("refuses Ethereum mainnet", () => {
    expect(() => assertTestnetChain(1, "quote")).toThrow(MainnetBlockedError);
    expect(() => assertTestnetChain(1, "quote")).toThrow(/mainnet/i);
  });

  it("refuses any other chain", () => {
    expect(() => assertTestnetChain(1301, "quote")).toThrow(MainnetBlockedError);
    expect(() => assertTestnetChain(84532, "quote")).toThrow(/11155111/);
  });
});
