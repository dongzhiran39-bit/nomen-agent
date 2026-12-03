// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title EnsAgentGateHook (sketch for the next build step)
/// @notice Uniswap v4 hook idea: only the address currently bound to the
///         agent's ENS name may swap in a hook-enabled pool.
/// @dev This file is a specification stub. It does not compile against v4-core
///      until the official Uniswap v4-template (or v4-core / v4-periphery) is
///      installed with Foundry. Do not deploy it in this foundation run.
///
/// Intended permissions: beforeSwap = true, everything else false.
///
/// Design (to implement next):
/// 1. The hook stores the agent's ENS name (DNS-encoded) and a cached
///    allowlisted swapper address.
/// 2. A keeper (or the agent itself) calls `syncFromResolved(address expected)`
///    after reading the name on Sepolia via viem. The hook does not call ENS
///    during a swap (a hook cannot cheaply run Universal Resolver + CCIP-Read).
/// 3. `beforeSwap` reverts unless `sender` / swap origin is the cached address.
/// 4. The demo shows: resolve `nomen-agent.eth` -> address A, sync the hook,
///    swap from A succeeds, swap from a random wallet reverts.
///
/// This keeps ENS non-cosmetic: the pool's access control is defined by the
/// name's current addr record, not a hard-coded trader list in the UI.
interface IEnsAgentGateHook {
    function agentName() external view returns (bytes memory dnsEncodedName);
    function allowedSwapper() external view returns (address);
    function syncFromResolved(address expectedResolved) external;
}

contract EnsAgentGateHookSketch is IEnsAgentGateHook {
    bytes public override agentName;
    address public override allowedSwapper;
    address public owner;

    error NotOwner();
    error NotAgent();
    error ZeroAddress();

    constructor(bytes memory dnsEncodedName) {
        agentName = dnsEncodedName;
        owner = msg.sender;
    }

    function syncFromResolved(address expectedResolved) external override {
        if (msg.sender != owner) revert NotOwner();
        if (expectedResolved == address(0)) revert ZeroAddress();
        allowedSwapper = expectedResolved;
    }

    function wouldAllow(address swapper) external view returns (bool) {
        return swapper != address(0) && swapper == allowedSwapper;
    }
}

/// Current TypeScript encoder (`src/uniswap/encodeV4Swap.ts`) passes empty
/// `hookData` (`0x`) because this hook is not deployed. After a later Foundry
/// deploy on Sepolia, `planSwap` should set `hookData` if the hook requires it,
/// then `syncFromResolved` with the live ENS addr before any broadcast.
/// Hook flags to request then: beforeSwap only (beforeAddLiquidity false).
