# Nomen demo video — narration script for Jerry's own voice (target ~3:00)

Rules from ETHGlobal: 2–4 minutes, at least 720p, your real voice (no AI/text-to-speech voiceover), no speeding up, no phone-camera footage, no music instead of talking. Screen-record a browser and speak live (or record voice over the screen recording). Aim for 2:45–3:30 so you stay inside 2:00–4:00.

Speak naturally; the English text is for judges. Short Chinese cues in 【】 are for you, not to be read. Roughly 150 words per minute.

---

## Setup before recording (2 minutes)
- Open in tabs: the live demo https://dongzhiran39-bit.github.io/nomen-agent/ ; the GitHub repo; the swap tx on Sepolia Etherscan (https://sepolia.etherscan.io/tx/0xf9e864df69009b310289e41267aecafd25ddf87589f07aa2c80e50419604328d); the ENS tx (0xf5a15c12… link in README).
- Browser zoom ~125%, record at 1080p. Do not open Phantom or any wallet app.

## 1. Intro (0:00–0:25)
【打开演示页面】
"Hi, I'm Jerry. This is Nomen, built for ETHGlobal Agentic Markets. Nomen is an AI trading agent that you find by its ENS name, and it trades on Uniswap v4. Everything you'll see runs on Ethereum Sepolia testnet only. No mainnet, no real funds."

## 2. The problem (0:25–0:50)
"Today, to use an AI agent you paste an address or a URL, and you have no easy way to check who is behind it or which wallet it trades with. With Nomen, you start from a name, and ENS tells you everything."

## 3. Resolve the name (0:50–1:45)
【名字框里已经是 nomen-agent.eth，点 Resolve on Sepolia】
"Here is the name nomen-agent.eth. I'll click resolve. The page is now asking the ENSv2 resolver on Sepolia, live. Nothing is hard-coded in this app."
【指着结果】
"We get three things. First, the address record: this is the wallet the agent trades from. Second, the agent-context record from ENSIP-26. It's JSON that says what the agent is: its role, the network it works on, and the tokens it trades, ETH and USDC. Third, an agent-endpoint record that points to this very web page. If a name had no address record, the agent refuses to make one up."

## 4. Plan the swap (1:45–2:25)
【点 Plan Uniswap v4 swap (dry run)】
"Now I ask the agent to plan a small swap. It asks the official Uniswap v4 Quoter on Sepolia for a price, then builds real Universal Router 2.1.2 calldata. The summary line at the top shows the name resolving to the address, and the plan lists the quoter, the router address and the calldata. It is a dry run here: nothing is sent from this page."

## 5. The real swap on-chain (2:25–3:05)
【切到 Etherscan 兑换交易页面】
"This isn't only a dry run. Here is a real swap I broadcast on Sepolia: 0.0005 test ETH for test USDC through Universal Router 2.1.2. The sender is the same address that nomen-agent.eth resolves to. So anyone can verify on-chain that the name and the trading wallet match."
【切到仓库 README】
"The code is public on GitHub, with the Uniswap contract addresses and source files listed in the README, plus a FEEDBACK.md for the Uniswap team and an AI attribution file."

## 6. Close (3:05–3:30)
"What's honest and what's next: the Uniswap hook that would only allow swaps from the ENS-resolved agent is a sketch, not deployed yet. But the core works today: find an agent by name, verify which wallet it uses, and see it trade on Uniswap v4. Thanks for watching."

---

## Tips
- If you stumble, pause and restart the sentence; don't speed up the video in editing.
- If the total comes under 2:00, slow down and pause while the page loads; if over 4:00, cut the Section 2 problem text.
- The video must show your screen with your voice. Don't show any private key, seed phrase, Phantom, or email.

## 中文大意（仅供你自己理解，不用念）
1. 我是 Jerry，这是 Nomen：用 ENS 名字找到的 AI 交易代理，在 Uniswap v4 测试网上交易，只用 Sepolia，没有真钱。
2. 现在找 AI 代理靠地址或链接，不知道背后是谁。Nomen 从名字开始。
3. 现场解析 nomen-agent.eth：地址（交易用的钱包）、agent-context（它是什么、支持的网络和代币）、agent-endpoint（指向这个网页）。没有地址记录就拒绝。
4. 规划一笔小额兑换：向官方 Uniswap v4 Quoter 询价，生成 Universal Router 2.1.2 的真实调用数据，兑换发起方就是 ENS 解析出来的地址。
5. 展示链上真实交易：0.0005 测试 ETH 换测试 USDC，发起地址和名字解析一致。
6. 代码公开；钩子（只允许 ENS 代理地址交易）还只是草稿，没部署；核心已经能用。
