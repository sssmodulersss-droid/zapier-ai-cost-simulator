# Zapier AI & Loop Cost Simulator (`zapier-ai-cost-simulator`)

Zero-dependency Node 18+ CLI & pure ES module calculator that models **Zapier's June 2026 AI model multipliers (`1x` / `3x` / `5x` / `BYOK 1x`)**, tool-call billing `(1 + toolCalls) × multiplier`, the **75-task safety pause rule**, and **loop task explosions** side-by-side against **Make.com**, **n8n Cloud**, and **self-hosted n8n**.

- **Interactive Web Calculator & 4 Migration Guides:** [https://zapier-bill-shock-calc.vercel.app](https://zapier-bill-shock-calc.vercel.app)

## Quick Start (Node 18+, Zero Dependencies)

```bash
git clone https://github.com/sssmodulersss-droid/zapier-ai-cost-simulator.git
cd zapier-ai-cost-simulator

# Run default AI Lead Scoring preset (1,200 runs/mo, Premium 5x + 1 tool call)
node cli.mjs

# Test Shopify 5-item loop preset
node cli.mjs --preset shopify-order-loop

# Custom workflow simulation
node cli.mjs --runs 2500 --actions 2 --ai premium --tools 2 --loop-items 3 --loop-actions 1 --json
```

## Pricing Formulas Implemented (`pricing-data.js`)

| Platform | Consumption Formula per Run | Trigger / Filter Cost |
| :--- | :--- | :--- |
| **Zapier (June 2026)** | `standardActions + (loopItems × loopActions) + ((1 + toolCalls) × aiMultiplier)` | `0` tasks |
| **Make.com** | `1 + standardActions + (1 + loopItems × loopActions) + (1 + toolCalls)` credits | `1` credit |
| **n8n (Cloud & Self-Hosted)** | `1` execution per workflow run regardless of loops or AI tool calls | Included |

- **AI by Zapier multipliers:** `none (0x)`, `standard (1x, toolCalls locked to 0)`, `advanced (3x)`, `premium (5x, paid plan default)`, `byok (1x)`.
- Single AI steps exceeding `75` tasks/run trigger Zapier's automatic safety pause warning.

## Related Web Tool & Migration Playbooks

Try the live visual comparison chart, one-click URL scenario sharing, and sample JSON blueprints without login at **[https://zapier-bill-shock-calc.vercel.app](https://zapier-bill-shock-calc.vercel.app)**.

Built by `SSSMODULER` (MIT License).
