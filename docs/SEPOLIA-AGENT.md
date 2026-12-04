# Sepolia throwaway agent wallet

Created 2026-12-03 after Jerry approved a disposable Sepolia wallet, faucet funds, and ENS registration (t166u, 1:33 PM America/New_York).

## Public address

`0x102C52803286d72505EC7d87874D1Ae4Ca41b962`

This is a newly generated Sepolia-only key. It is not Jerry's Phantom wallet (`0x3a9179…adeb53`) and is not a real-money account. The private key is in `.secrets/sepolia-agent.key` (mode 600, gitignored). Do not print, commit, or share the key.

## Intended ENS name

`nomen-agent.eth` (label `nomen-agent`)

Checked on the official Sepolia ETH Registrar `0xf633e7fc17e2bbe0d0965d18ec1821dcb754a3d3` on 2026-12-03: available, 1-year price `8000021` MockUSDC units (6 decimals, 8.000021), premium 0. MockUSDC at `0x240b0316df57887dbbe58b586508b19e633a14aa` is the official ENS test token (mintable, not real USDC).

**Update 2026-12-04:** the name is now registered on Sepolia (tx `0xd628f171…34ee0`), resolves to this address, and `agent-endpoint[web]` points at the public demo. The registration step below is kept for reproducibility:

```bash
node scripts/register-ens-agent.mjs
```

## Faucet status (historical, from before funding)

The throwaway address has 0 Sepolia ETH. Faucets tried or inspected, then stopped when they required a blocked step:

| Faucet | Why it was not used |
| --- | --- |
| [ETHGlobal Sepolia faucet](https://ethglobal.com/faucet/sepolia-11155111) | Best fit: 0.05 ETH/day for existing ETHGlobal accounts. Requires Jerry to log in (email OTP) in a browser. This environment has no signed-in browser. Not a new signup. |
| [pk910 PoW faucet](https://sepolia-faucet.pk910.de/) | Working, no login and no mainnet balance, but captcha is required to start a session (`requiredForStart=true`). Captchas are not bypassed. |
| [Google Cloud faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia) | Requires Google login and shows captcha/recaptcha. |
| Alchemy / sepoliafaucet.com | Login and captcha. |
| QuickNode | Requires a mainnet ETH balance; would also be the wrong wallet if it used Phantom. |
| Chainstack web faucet | Login. Chainstack API needs an API key (new account). |
| Stakely | Turnstile captcha. |
| Triangle | HTTP 503. |

No automatable, captcha-free, signup-free Sepolia ETH faucet was found in this run.

## What Jerry can do to unblock registration

1. Open [https://ethglobal.com/faucet/sepolia-11155111](https://ethglobal.com/faucet/sepolia-11155111)
2. Log in with the existing ETHGlobal hackathon account (do not create a new account).
3. Claim 0.05 Sepolia ETH **to** `0x102C52803286d72505EC7d87874D1Ae4Ca41b962`.
4. Do **not** connect or fund Jerry's Phantom wallet.
5. Say when the claim lands; registration of `nomen-agent.eth` can then be finished without another wallet approval.

Alternative if he can pass the pk910 captcha himself: mine and claim to the same throwaway address, not Phantom.
