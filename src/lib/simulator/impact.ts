import type { AIPattern, ImpactProjection, ImpactScenarioType, SimNode } from "./types";
import { estimateToolCosts } from "./tool-costs";

const scenarioLabels: ImpactScenarioType[] = ["conservador", "esperado", "optimista"];

export function parseNumber(value?: string) {
  if (!value) return null;
  const normalized = value.replace(",", ".").match(/\d+(\.\d+)?/);
  return normalized ? Number(normalized[0]) : null;
}

export function calculateImpact(activity: SimNode, pattern: AIPattern): ImpactProjection {
  const volumePerMonth = parseNumber(activity.data.metrics?.volume);
  const minutesPerCase = parseNumber(activity.data.metrics?.time);
  const hourlyCost = parseNumber(activity.data.metrics?.hourlyCost);
  const toolCostEstimate = estimateToolCosts(activity, pattern);
  const hasMinimumData = volumePerMonth !== null && minutesPerCase !== null;
  const baselineMonthlyHours = hasMinimumData ? (volumePerMonth * minutesPerCase) / 60 : 0;
  const reductions = [
    pattern.reductionRange.conservative,
    pattern.reductionRange.expected,
    pattern.reductionRange.optimistic,
  ];
  const monthlyCosts = [
    pattern.costProfile.monthlyMax + toolCostEstimate.monthlyMax,
    pattern.costProfile.monthlyExpected + toolCostEstimate.monthlyExpected,
    pattern.costProfile.monthlyMin + toolCostEstimate.monthlyMin,
  ];
  const setupCosts = [
    pattern.costProfile.setupMax,
    pattern.costProfile.setupExpected,
    pattern.costProfile.setupMin,
  ];
  const implementationWeeks = [
    pattern.costProfile.weeksMax,
    pattern.costProfile.weeksExpected,
    pattern.costProfile.weeksMin,
  ];

  const scenarios = scenarioLabels.map((type, index) => {
    const reductionPercent = reductions[index];
    const aiMonthlyCost = monthlyCosts[index];
    const setupCost = setupCosts[index];
    const hoursSaved = baselineMonthlyHours * reductionPercent;
    const projectedMonthlyHours = baselineMonthlyHours - hoursSaved;
    const baselineMonthlyCost = hourlyCost !== null ? baselineMonthlyHours * hourlyCost : null;
    const projectedMonthlyCost = hourlyCost !== null ? projectedMonthlyHours * hourlyCost : null;
    const monthlySavings =
      baselineMonthlyCost !== null && projectedMonthlyCost !== null ? baselineMonthlyCost - projectedMonthlyCost : null;
    const netMonthlyImpact = monthlySavings !== null ? monthlySavings - aiMonthlyCost : null;

    return {
      type,
      reductionPercent,
      baselineMonthlyHours,
      projectedMonthlyHours,
      hoursSaved,
      baselineMonthlyCost,
      projectedMonthlyCost,
      monthlySavings,
      aiMonthlyCost,
      netMonthlyImpact,
      setupCost,
      paybackMonths: netMonthlyImpact && netMonthlyImpact > 0 ? setupCost / netMonthlyImpact : null,
      implementationWeeks: implementationWeeks[index],
    };
  });

  return {
    volumePerMonth,
    minutesPerCase,
    hourlyCost,
    confidence: hasMinimumData ? "estimado" : "incompleto",
    toolCostEstimate,
    scenarios,
  };
}

export function formatHours(value: number) {
  return `${Math.round(value)} h/mes`;
}

export function formatMoney(value: number | null) {
  if (value === null) return "Sin costo/hora";
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPercent(value: number) {
  return `${Math.round(value * 100)}%`;
}

export function getExpectedImpact(nodes: SimNode[]) {
  const bestInterventionByActivity = new Map<string, SimNode>();

  nodes
    .filter((node) => node.data.type === "ai" && node.data.ai?.impact)
    .forEach((node) => {
      const activityId = node.data.ai?.targetActivityId ?? node.id;
      const current = bestInterventionByActivity.get(activityId);
      if (!current || (node.data.ai?.score ?? 0) > (current.data.ai?.score ?? 0)) {
        bestInterventionByActivity.set(activityId, node);
      }
    });

  return Array.from(bestInterventionByActivity.values())
    .reduce(
      (acc, node) => {
        const expected = node.data.ai?.impact?.scenarios.find((scenario) => scenario.type === "esperado");
        if (!expected) return acc;
        return {
          hoursSaved: acc.hoursSaved + expected.hoursSaved,
          monthlySavings:
            acc.monthlySavings === null || expected.monthlySavings === null
              ? null
              : acc.monthlySavings + expected.monthlySavings,
          aiMonthlyCost: acc.aiMonthlyCost + expected.aiMonthlyCost,
          netMonthlyImpact:
            acc.netMonthlyImpact === null || expected.netMonthlyImpact === null
              ? null
              : acc.netMonthlyImpact + expected.netMonthlyImpact,
          setupCost: acc.setupCost + expected.setupCost,
        };
      },
      {
        hoursSaved: 0,
        monthlySavings: 0 as number | null,
        aiMonthlyCost: 0,
        netMonthlyImpact: 0 as number | null,
        setupCost: 0,
      },
    );
}

export function formatMonths(value: number | null) {
  if (value === null || !Number.isFinite(value)) return "N/D";
  return `${value.toFixed(1)} meses`;
}

export function getPaybackMonths(setupCost: number, netMonthlyImpact: number | null) {
  if (!netMonthlyImpact || netMonthlyImpact <= 0) return null;
  return setupCost / netMonthlyImpact;
}
