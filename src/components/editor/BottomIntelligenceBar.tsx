"use client";

import { AlertTriangle, BadgeCheck, Gauge } from "lucide-react";
import { formatHours, formatMoney } from "@/lib/simulator/impact";
import type { RuleAssessment, SimulationStats } from "@/lib/simulator/types";

export function BottomIntelligenceBar({
  nodeCount,
  edgeCount,
  stats,
  validation,
  expectedImpact,
  semanticHealth,
  modelCompleteness,
  ruleAssessment,
}: {
  nodeCount: number;
  edgeCount: number;
  stats: SimulationStats;
  validation: string[];
  expectedImpact: {
    hoursSaved: number;
    monthlySavings: number | null;
    aiMonthlyCost: number;
    netMonthlyImpact: number | null;
    setupCost: number;
  };
  semanticHealth: {
    connectedOperationalNodes: number;
    operationalNodes: number;
    semanticEdges: number;
    totalEdges: number;
  };
  modelCompleteness: {
    activitiesWithInputs: number;
    activitiesWithTools: number;
    activitiesWithRules: number;
    activitiesWithPain: number;
    totalActivities: number;
  };
  ruleAssessment: RuleAssessment;
}) {
  const mainIssue = ruleAssessment.blockers[0] ?? ruleAssessment.warnings[0] ?? ruleAssessment.info[0];

  return (
    <div className="pointer-events-none absolute bottom-5 left-16 right-64 z-10">
      <div className="flex min-h-14 items-center justify-between rounded-xl border border-white/10 bg-black/72 px-3 py-2.5 shadow-2xl backdrop-blur-xl">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
            {validation.length ? <AlertTriangle size={15} /> : <BadgeCheck size={15} />}
          </div>
          <div className="min-w-0 leading-none">
            <p className="truncate text-xs font-semibold leading-4">
              {validation.length
                ? `Modelo en construccion · ${ruleAssessment.score}/100`
                : `Listo para simular · ${ruleAssessment.score}/100`}
            </p>
            <p className="mt-1 max-w-[430px] truncate text-[11px] leading-4 text-white/52">
              {mainIssue
                ? `${mainIssue.title}: ${mainIssue.detail}`
                : validation.length
                  ? `Falta: ${validation.slice(0, 3).join(", ")}.`
                  : `${stats.candidateActivities.length} actividad(es) candidatas a IA detectadas.`}
            </p>
          </div>
        </div>
        <div className="ml-4 hidden shrink-0 items-center gap-4 text-[11px] text-white/58 2xl:flex">
          <span className="flex items-center gap-1.5 text-white/72">
            <Gauge size={13} />
            {ruleAssessment.score}/100 {ruleAssessment.label}
          </span>
          <span>{nodeCount} nodos</span>
          <span>{edgeCount} conexiones</span>
          <span>
            {semanticHealth.semanticEdges}/{semanticHealth.totalEdges} semanticas
          </span>
          {modelCompleteness.totalActivities > 0 ? (
            <span>
              {modelCompleteness.activitiesWithInputs + modelCompleteness.activitiesWithTools + modelCompleteness.activitiesWithRules}/{modelCompleteness.totalActivities * 3} anatomia
            </span>
          ) : null}
          <span>{stats.candidateActivities.length} candidatas</span>
          {expectedImpact.hoursSaved > 0 ? (
            <>
              <span>{formatHours(expectedImpact.hoursSaved)} esperadas</span>
              <span>neto {formatMoney(expectedImpact.netMonthlyImpact)}</span>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
