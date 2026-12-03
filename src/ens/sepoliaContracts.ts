import { getAddress } from "viem";

/**
 * Official ENSv2 contracts on Ethereum Sepolia.
 * Source (retrieved 2026-12-03): https://docs.ens.domains/learn/deployments/
 * Do not use older contracts-v2 tables; those addresses have been superseded.
 */
export const ENS_SEPOLIA = {
  chainId: 11155111,
  ethRegistrar: getAddress("0xf633e7fc17e2bbe0d0965d18ec1821dcb754a3d3"),
  ethRegistry: getAddress("0xd4ebcbbdf463c9c45784603db0ddd499bc44a8b4"),
  mockUsdc: getAddress("0x240b0316df57887dbbe58b586508b19e633a14aa"),
  verifiableFactory: getAddress("0xda70306c98e97ece36f997a21368e53298572991"),
  permissionedResolverImpl: getAddress("0x115eb53f0c60696633855f90b138178fb40b2b2c"),
  upgradableUniversalResolverProxy: getAddress("0xeEeEEEeE14D718C2B47D9923Deab1335E144EeEe"),
} as const;

/** Intended agent name. Confirmed available on Sepolia on 2026-12-03 (5+ chars, 8.000021 MockUSDC / year, no premium). */
export const INTENDED_AGENT_ENS_NAME = "nomen-agent.eth";
export const INTENDED_AGENT_LABEL = "nomen-agent";
