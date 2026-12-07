/**
 * 2026년 공식 검증 요금 데이터 및 비용 계산 순수 엔진
 * - 모든 수치는 2026-12-06 기준 Zapier, Make, n8n 공식 요금표에서 검증되었습니다.
 * - 브라우저(DOM)에 의존하지 않는 순수 자바스크립트 모듈로, 테스트 스크립트에서도 직접 재사용합니다.
 */

export const VERIFIED_DATE = '2026-12-06';

// 공식 요금 출처 링크 4종 (계산기 하단에 투명하게 표기)
export const OFFICIAL_SOURCES = [
  {
    id: 'zapier-pricing',
    label: 'Zapier Official Pricing',
    url: 'https://zapier.com/pricing',
    note: 'Professional / Team monthly & annual task tiers'
  },
  {
    id: 'zapier-ai-docs',
    label: 'AI by Zapier (June 15, 2026 Model Multiplier)',
    url: 'https://help.zapier.com/hc/en-us/articles/46597632373389-AI-by-Zapier-new-model-based-pricing-starting-June-15-2026',
    note: 'Standard 1x · Advanced 3x · Premium 5x · BYOK 1x · 75-task safety pause'
  },
  {
    id: 'make-pricing',
    label: 'Make.com Official Pricing',
    url: 'https://www.make.com/en/pricing',
    note: 'Core / Pro / Teams plans per 10,000 credits'
  },
  {
    id: 'n8n-pricing',
    label: 'n8n Official Pricing',
    url: 'https://n8n.io/pricing',
    note: '1 workflow run = 1 execution · Cloud (€/USD converted) · Self-Hosted $0 license'
  }
];

// AI by Zapier 모델 등급별 배수 정의
export const AI_MODELS = {
  none: {
    id: 'none',
    label: 'None (0x — No AI step)',
    shortLabel: 'None',
    multiplier: 0,
    supportsTools: false,
    note: 'Standard actions and loops only; no AI by Zapier multiplier applied.'
  },
  standard: {
    id: 'standard',
    label: 'Standard (1x · No tool calls)',
    shortLabel: 'Standard 1x',
    multiplier: 1,
    supportsTools: false,
    note: 'Basic model at 1x task rate. Tool calls are not supported and locked to 0.'
  },
  advanced: {
    id: 'advanced',
    label: 'Advanced (3x · Tool calls supported)',
    shortLabel: 'Advanced 3x',
    multiplier: 3,
    supportsTools: true,
    note: 'Mid-tier reasoning model at 3x base tasks; tool calls bill (1 + toolCalls) × 3.'
  },
  premium: {
    id: 'premium',
    label: 'Premium (5x · Paid plan default)',
    shortLabel: 'Premium 5x',
    multiplier: 5,
    supportsTools: true,
    note: 'Default for new AI steps on paid plans since June 15, 2026. With 2 tool calls: (1 + 2) × 5 = 15 tasks.'
  },
  byok: {
    id: 'byok',
    label: 'BYOK (1x · Own AI API Key)',
    shortLabel: 'BYOK 1x',
    multiplier: 1,
    supportsTools: true,
    note: 'Drops Zapier task rate to 1x, while your own OpenAI/Anthropic API key is billed separately.'
  }
};

// Zapier Professional (1인) 및 Team (최대 25인) 공식 요금표
export const ZAPIER_PLANS = {
  pro: {
    id: 'pro',
    label: 'Professional (1 user)',
    tiers: [
      { tasks: 750, monthly: 29.99, annual: 19.99 },
      { tasks: 2000, monthly: 73.50, annual: 49.00 },
      { tasks: 5000, monthly: 133.50, annual: 89.00 },
      { tasks: 10000, monthly: 193.50, annual: 129.00 },
      { tasks: 20000, monthly: 283.50, annual: 189.00 },
      { tasks: 50000, monthly: 433.50, annual: 289.00 }
    ],
    // 50,000 태스크 초과 시 50,000 단위로 차상위 추정 (20k->50k 한계단가 기반)
    extra50kMonthly: 250.00,
    extra50kAnnual: 166.50
  },
  team: {
    id: 'team',
    label: 'Team (up to 25 users)',
    tiers: [
      { tasks: 2000, monthly: 103.50, annual: 69.00 },
      { tasks: 5000, monthly: 178.50, annual: 119.00 },
      { tasks: 10000, monthly: 253.50, annual: 169.00 },
      { tasks: 20000, monthly: 373.50, annual: 249.00 },
      { tasks: 50000, monthly: 598.50, annual: 399.00 }
    ],
    extra50kMonthly: 375.00,
    extra50kAnnual: 250.00
  }
};

// Make.com 공식 요금표 (10,000 credits 기준)
export const MAKE_PLANS = {
  core: { id: 'core', label: 'Make Core', monthly: 16, annual: 12, creditsPerBlock: 10000 },
  pro: { id: 'pro', label: 'Make Pro', monthly: 28, annual: 21, creditsPerBlock: 10000 },
  teams: { id: 'teams', label: 'Make Teams', monthly: 51, annual: 38, creditsPerBlock: 10000 }
};

// n8n Cloud 공식 요금표 (€24/€20 -> ~$26/$22, €60/€50 -> ~$65/$54)
export const N8N_CLOUD_PLANS = {
  starter: {
    id: 'starter',
    label: 'n8n Cloud Starter',
    executions: 2500,
    eurMonthly: 24,
    eurAnnual: 20,
    monthly: 26,
    annual: 22
  },
  pro: {
    id: 'pro',
    label: 'n8n Cloud Pro',
    executions: 10000,
    eurMonthly: 60,
    eurAnnual: 50,
    monthly: 65,
    annual: 54
  }
};

// 첫 화면 상단 4종 원클릭 프리셋 (인기 실무 자동화 시나리오)
export const WORKFLOW_PRESETS = [
  {
    id: 'ai-lead-scoring',
    name: 'AI Lead Scoring & CRM Routing',
    tag: 'Premium 5x + 1 Tool',
    description: '1,200 runs/mo · 3 standard actions · 1 AI step (Premium 5x, 1 tool call)',
    values: {
      runsPerMonth: 1200,
      standardActions: 3,
      loopItems: 1,
      loopActions: 0,
      aiModel: 'premium',
      toolCalls: 1,
      zapierPlan: 'pro',
      billing: 'monthly',
      vpsCost: 10
    }
  },
  {
    id: 'support-triage',
    name: 'Support Ticket AI Triage & Summary',
    tag: 'Advanced 3x',
    description: '2,500 runs/mo · 2 standard actions · 1 AI step (Advanced 3x, 0 tool calls)',
    values: {
      runsPerMonth: 2500,
      standardActions: 2,
      loopItems: 1,
      loopActions: 0,
      aiModel: 'advanced',
      toolCalls: 0,
      zapierPlan: 'pro',
      billing: 'monthly',
      vpsCost: 10
    }
  },
  {
    id: 'shopify-order-loop',
    name: 'Shopify Multi-Line Order Loop Sync',
    tag: '5-Item Loop × 2',
    description: '1,800 runs/mo · 2 standard actions + 5-item loop × 2 actions (No AI)',
    values: {
      runsPerMonth: 1800,
      standardActions: 2,
      loopItems: 5,
      loopActions: 2,
      aiModel: 'none',
      toolCalls: 0,
      zapierPlan: 'pro',
      billing: 'monthly',
      vpsCost: 10
    }
  },
  {
    id: 'ai-content-research',
    name: 'AI Content Research & Repurposing',
    tag: 'Premium 5x + 2 Tools',
    description: '600 runs/mo · 4 standard actions · 1 AI step (Premium 5x, 2 tool calls)',
    values: {
      runsPerMonth: 600,
      standardActions: 4,
      loopItems: 1,
      loopActions: 0,
      aiModel: 'premium',
      toolCalls: 2,
      zapierPlan: 'pro',
      billing: 'monthly',
      vpsCost: 10
    }
  }
];

/**
 * 입력값 정규화(음수·비정상 값 방지) 함수
 * @param {object} raw - 사용자가 입력하거나 URL에서 읽은 상태 객체
 * @returns {object} 안전하게 범위가 고정된 상태 객체
 */
export function normalizeInputs(raw = {}) {
  const aiModel = AI_MODELS[raw.aiModel] ? raw.aiModel : 'premium';
  const modelMeta = AI_MODELS[aiModel];
  const runsPerMonth = Math.max(0, Math.min(2000000, Math.round(Number(raw.runsPerMonth) || 0)));
  const standardActions = Math.max(0, Math.min(100, Math.round(Number(raw.standardActions) || 0)));
  const loopItems = Math.max(1, Math.min(200, Math.round(Number(raw.loopItems) || 1)));
  const loopActions = Math.max(0, Math.min(50, Math.round(Number(raw.loopActions) || 0)));
  const rawTools = Math.max(0, Math.min(30, Math.round(Number(raw.toolCalls) || 0)));
  // Standard 1x 모델과 None은 툴 호출을 지원하지 않으므로 0으로 안전 고정
  const toolCalls = modelMeta.supportsTools ? rawTools : 0;
  const zapierPlan = raw.zapierPlan === 'team' ? 'team' : 'pro';
  const billing = raw.billing === 'annual' ? 'annual' : 'monthly';
  const vpsCost = Math.max(6, Math.min(20, Math.round(Number(raw.vpsCost) || 10)));

  return {
    runsPerMonth,
    standardActions,
    loopItems,
    loopActions,
    aiModel,
    toolCalls,
    zapierPlan,
    billing,
    vpsCost
  };
}

/**
 * Zapier 월간 필요 태스크에 맞는 티어와 월/연 비용 계산
 */
export function resolveZapierTier(monthlyTasks, planId = 'pro') {
  const plan = ZAPIER_PLANS[planId] || ZAPIER_PLANS.pro;
  if (monthlyTasks <= 0) {
    const first = plan.tiers[0];
    return {
      planLabel: plan.label,
      tierTasks: first.tasks,
      monthlyRate: first.monthly,
      annualRate: first.annual,
      isEstimatedTier: false,
      tierLabel: `${first.tasks.toLocaleString()} tasks`
    };
  }

  const matched = plan.tiers.find((t) => monthlyTasks <= t.tasks);
  if (matched) {
    return {
      planLabel: plan.label,
      tierTasks: matched.tasks,
      monthlyRate: matched.monthly,
      annualRate: matched.annual,
      isEstimatedTier: false,
      tierLabel: `${matched.tasks.toLocaleString()} tasks`
    };
  }

  // 50,000 태스크 초과 시 50k 단위 차상위 티어 자동 추정
  const topTier = plan.tiers[plan.tiers.length - 1];
  const extraBlocks = Math.ceil((monthlyTasks - topTier.tasks) / 50000);
  const tierTasks = topTier.tasks + extraBlocks * 50000;
  return {
    planLabel: plan.label,
    tierTasks,
    monthlyRate: Number((topTier.monthly + extraBlocks * plan.extra50kMonthly).toFixed(2)),
    annualRate: Number((topTier.annual + extraBlocks * plan.extra50kAnnual).toFixed(2)),
    isEstimatedTier: true,
    tierLabel: `${tierTasks.toLocaleString()} tasks (50k+ Estimated)`
  };
}

/**
 * Zapier, Make.com, n8n Cloud, n8n Self-Hosted 전체 비용 및 절감액 계산
 */
export function calculateBillShock(rawInputs) {
  const input = normalizeInputs(rawInputs);
  const model = AI_MODELS[input.aiModel];

  // 1. Zapier 1회 실행당 태스크 해부 (트리거/필터/포매터/패스/딜레이는 0 task)
  const loopTasksPerRun = input.loopActions > 0 ? input.loopItems * input.loopActions : 0;
  const aiTasksPerRun = input.aiModel === 'none' ? 0 : (1 + input.toolCalls) * model.multiplier;
  const baselineAiTasksPerRun = input.aiModel === 'none' ? 0 : 1 + input.toolCalls;
  const aiMultiplierSurchargePerRun = Math.max(0, aiTasksPerRun - baselineAiTasksPerRun);

  const tasksPerRun = input.standardActions + loopTasksPerRun + aiTasksPerRun;
  const monthlyTasks = input.runsPerMonth * tasksPerRun;
  const monthlyAiTasks = input.runsPerMonth * aiTasksPerRun;
  const monthlySurchargeTasks = input.runsPerMonth * aiMultiplierSurchargePerRun;
  const aiSharePercent = monthlyTasks > 0
    ? Number(((monthlyAiTasks / monthlyTasks) * 100).toFixed(1))
    : 0;
  const safetyPauseTriggered = aiTasksPerRun > 75;

  const zapierTier = resolveZapierTier(monthlyTasks, input.zapierPlan);
  const zapierActiveMonthly = input.billing === 'annual' ? zapierTier.annualRate : zapierTier.monthlyRate;

  // 2. Make.com 크레딧 및 요금 (트리거 1 + 표준 액션 + 루프(이터레이터1 + 반복) + AI(1 + 툴호출))
  const makeLoopCredits = input.loopActions > 0 ? 1 + input.loopItems * input.loopActions : 0;
  const makeAiCredits = input.aiModel === 'none' ? 0 : 1 + input.toolCalls;
  const makeCreditsPerRun = input.runsPerMonth > 0
    ? 1 + input.standardActions + makeLoopCredits + makeAiCredits
    : 0;
  const monthlyMakeCredits = input.runsPerMonth * makeCreditsPerRun;
  const makeBlocks = Math.max(1, Math.ceil(monthlyMakeCredits / 10000));
  const makePlan = input.zapierPlan === 'team' ? MAKE_PLANS.teams : MAKE_PLANS.core;
  const makeMonthlyRate = makeBlocks * makePlan.monthly;
  const makeAnnualRate = makeBlocks * makePlan.annual;
  const makeActiveMonthly = input.billing === 'annual' ? makeAnnualRate : makeMonthlyRate;

  // 3. n8n Cloud & Self-Hosted (단계·루프·툴 호출 수 무관 1회 실행 = 1 execution)
  const monthlyExecutions = input.runsPerMonth;
  let n8nCloudTierLabel = N8N_CLOUD_PLANS.starter.label;
  let n8nCloudMonthly = N8N_CLOUD_PLANS.starter.monthly;
  let n8nCloudAnnual = N8N_CLOUD_PLANS.starter.annual;
  let n8nCloudEstimated = false;

  if (monthlyExecutions > N8N_CLOUD_PLANS.starter.executions && monthlyExecutions <= N8N_CLOUD_PLANS.pro.executions) {
    n8nCloudTierLabel = N8N_CLOUD_PLANS.pro.label;
    n8nCloudMonthly = N8N_CLOUD_PLANS.pro.monthly;
    n8nCloudAnnual = N8N_CLOUD_PLANS.pro.annual;
  } else if (monthlyExecutions > N8N_CLOUD_PLANS.pro.executions) {
    const blocks = Math.ceil(monthlyExecutions / N8N_CLOUD_PLANS.pro.executions);
    n8nCloudTierLabel = `${N8N_CLOUD_PLANS.pro.label} (${blocks}×10k Est.)`;
    n8nCloudMonthly = blocks * N8N_CLOUD_PLANS.pro.monthly;
    n8nCloudAnnual = blocks * N8N_CLOUD_PLANS.pro.annual;
    n8nCloudEstimated = true;
  }
  const n8nCloudActive = input.billing === 'annual' ? n8nCloudAnnual : n8nCloudMonthly;

  // 4. n8n Self-Hosted (라이선스 $0 + VPS $6~$20)
  const n8nSelfHostedMonthly = input.vpsCost;

  // 5. 절감액 계산 (현재 선택된 billing 기준)
  const bestAltMonthly = Math.min(makeActiveMonthly, n8nCloudActive, n8nSelfHostedMonthly);
  const maxMonthlySavings = Math.max(0, Number((zapierActiveMonthly - bestAltMonthly).toFixed(2)));
  const maxAnnualSavings = Math.max(0, Number((maxMonthlySavings * 12).toFixed(2)));

  return {
    input,
    model,
    zapier: {
      tasksPerRun,
      standardActionsPerRun: input.standardActions,
      loopTasksPerRun,
      aiTasksPerRun,
      aiMultiplierSurchargePerRun,
      monthlyTasks,
      monthlyAiTasks,
      monthlySurchargeTasks,
      aiSharePercent,
      safetyPauseTriggered,
      tierLabel: zapierTier.tierLabel,
      planLabel: zapierTier.planLabel,
      isEstimatedTier: zapierTier.isEstimatedTier,
      monthlyRate: zapierTier.monthlyRate,
      annualRate: zapierTier.annualRate,
      activeMonthly: zapierActiveMonthly,
      activeAnnualTotal: Number((zapierActiveMonthly * 12).toFixed(2))
    },
    make: {
      planLabel: makePlan.label,
      creditsPerRun: makeCreditsPerRun,
      monthlyCredits: monthlyMakeCredits,
      blocks10k: makeBlocks,
      monthlyRate: makeMonthlyRate,
      annualRate: makeAnnualRate,
      activeMonthly: makeActiveMonthly,
      savingsMonthly: Math.max(0, Number((zapierActiveMonthly - makeActiveMonthly).toFixed(2)))
    },
    n8nCloud: {
      tierLabel: n8nCloudTierLabel,
      monthlyExecutions,
      isEstimated: n8nCloudEstimated,
      monthlyRate: n8nCloudMonthly,
      annualRate: n8nCloudAnnual,
      activeMonthly: n8nCloudActive,
      savingsMonthly: Math.max(0, Number((zapierActiveMonthly - n8nCloudActive).toFixed(2)))
    },
    n8nSelfHosted: {
      tierLabel: `Self-Hosted Community ($${input.vpsCost}/mo VPS)`,
      monthlyExecutions,
      activeMonthly: n8nSelfHostedMonthly,
      savingsMonthly: Math.max(0, Number((zapierActiveMonthly - n8nSelfHostedMonthly).toFixed(2)))
    },
    summary: {
      maxMonthlySavings,
      maxAnnualSavings
    }
  };
}
