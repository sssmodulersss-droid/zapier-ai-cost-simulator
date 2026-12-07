#!/usr/bin/env node
import { calculateBillShock, WORKFLOW_PRESETS } from './pricing-data.js';

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--preset' && argv[i + 1]) opts.preset = argv[++i];
    else if (arg === '--runs' && argv[i + 1]) opts.runsPerMonth = Number(argv[++i]);
    else if (arg === '--actions' && argv[i + 1]) opts.standardActions = Number(argv[++i]);
    else if (arg === '--loop-items' && argv[i + 1]) opts.loopItems = Number(argv[++i]);
    else if (arg === '--loop-actions' && argv[i + 1]) opts.loopActions = Number(argv[++i]);
    else if (arg === '--ai' && argv[i + 1]) opts.aiModel = argv[++i];
    else if (arg === '--tools' && argv[i + 1]) opts.toolCalls = Number(argv[++i]);
    else if (arg === '--plan' && argv[i + 1]) opts.zapierPlan = argv[++i];
    else if (arg === '--billing' && argv[i + 1]) opts.billing = argv[++i];
    else if (arg === '--vps' && argv[i + 1]) opts.vpsCost = Number(argv[++i]);
    else if (arg === '--json') opts.json = true;
  }
  return opts;
}

const args = parseArgs(process.argv.slice(2));
if (args.help) {
  console.log(`Zapier AI & Loop Cost Simulator (2026 Pricing vs Make & n8n)
Usage:
  node cli.mjs [--preset ai-lead-scoring|support-triage|shopify-order-loop|ai-content-research]
  node cli.mjs --runs 1200 --actions 3 --ai premium --tools 1 [--loop-items 1 --loop-actions 0] [--plan pro|team] [--billing monthly|annual] [--vps 10] [--json]
Interactive web calculator: https://zapier-bill-shock-calc.vercel.app`);
  process.exit(0);
}

const preset = WORKFLOW_PRESETS.find((p) => p.id === args.preset) || WORKFLOW_PRESETS[0];
const merged = { ...preset.values, ...args };
const res = calculateBillShock(merged);

if (args.json) {
  console.log(JSON.stringify(res, null, 2));
  process.exit(0);
}

console.log('=== Zapier Bill Shock Simulator (2026 Verified Pricing) ===');
console.log(`Scenario: ${merged.runsPerMonth} runs/mo | ${merged.standardActions} std actions | AI=${res.model.shortLabel} (${merged.toolCalls} tools) | Loop=${merged.loopItems}x${merged.loopActions}`);
console.log(`Zapier:          $${res.zapier.activeMonthly}/mo (${res.zapier.monthlyTasks.toLocaleString()} tasks/mo, ${res.zapier.tasksPerRun}/run -> ${res.zapier.tierLabel})`);
if (res.zapier.safetyPauseTriggered) {
  console.log('  [!] Warning: AI step > 75 tasks/run triggers Zapier safety pause.');
}
console.log(`Make.com:        $${res.make.activeMonthly}/mo (${res.make.monthlyCredits.toLocaleString()} credits/mo -> Save $${res.make.savingsMonthly}/mo)`);
console.log(`n8n Cloud:       $${res.n8nCloud.activeMonthly}/mo (${res.n8nCloud.monthlyExecutions.toLocaleString()} execs/mo -> Save $${res.n8nCloud.savingsMonthly}/mo)`);
console.log(`n8n Self-Hosted: $${res.n8nSelfHosted.activeMonthly}/mo (VPS $${res.input.vpsCost}/mo -> Save $${res.n8nSelfHosted.savingsMonthly}/mo)`);
console.log(`Max Savings:     $${res.summary.maxMonthlySavings}/mo ($${res.summary.maxAnnualSavings}/yr)`);
console.log('Full interactive UI & guides: https://zapier-bill-shock-calc.vercel.app');
