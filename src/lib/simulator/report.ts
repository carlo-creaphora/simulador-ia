import { formatHours, formatMoney, formatMonths, getExpectedImpact, getPaybackMonths } from "./impact";
import { getPatternCalibration } from "./calibration";
import { buildOperationalModel, getModelCompleteness } from "./operational-model";
import { getSemanticHealth } from "./rules";
import type { OperationalModel, SimEdge, SimNode } from "./types";

function getReadinessScore(model: OperationalModel) {
  const total = Math.max(model.activities.length, 1);
  const withInputs = model.activities.filter((activity) => activity.inputIds.length > 0).length / total;
  const withTools = model.activities.filter((activity) => activity.toolIds.length > 0).length / total;
  const withRules = model.activities.filter((activity) => activity.ruleIds.length > 0).length / total;
  const withPain = model.activities.filter((activity) => activity.painIds.length > 0 || activity.painLevel === "alto").length / total;
  const withMetrics = model.activities.filter((activity) => activity.metrics?.volume && activity.metrics?.time).length / total;

  return Math.round((withInputs * 18 + withTools * 12 + withRules * 16 + withPain * 18 + withMetrics * 36));
}

function getDecisionSignal({
  interventions,
  netMonthlyImpact,
  readinessScore,
}: {
  interventions: SimNode[];
  netMonthlyImpact: number | null;
  readinessScore: number;
}) {
  if (!interventions.length) return "Completar modelo antes de decidir";
  if (netMonthlyImpact !== null && netMonthlyImpact > 0 && readinessScore >= 55) return "Recomendado para piloto controlado";
  if (readinessScore < 45) return "Requiere levantar datos antes del piloto";
  return "Viable para exploracion con alcance acotado";
}

function getAssumptions(model: OperationalModel) {
  const activityCount = model.activities.length || 1;
  const activitiesWithMetrics = model.activities.filter((activity) => activity.metrics?.volume && activity.metrics?.time).length;
  const activitiesWithRules = model.activities.filter((activity) => activity.ruleIds.length > 0).length;

  return [
    `Los calculos usan volumen, tiempo por caso y costo/hora declarados en ${activitiesWithMetrics}/${activityCount} actividades.`,
    "Los costos de herramientas son supuestos calibrables; no representan cotizacion cerrada de proveedores.",
    activitiesWithRules
      ? `Se detectaron reglas explicitas en ${activitiesWithRules} actividad(es), lo que mejora la gobernabilidad del piloto.`
      : "Faltan reglas explicitas conectadas; las estimaciones asumen revision humana para controlar excepciones.",
  ];
}

function getDataGaps(model: OperationalModel) {
  const gaps = [];
  if (!model.activities.some((activity) => activity.metrics?.volume)) gaps.push("Volumen mensual por actividad");
  if (!model.activities.some((activity) => activity.metrics?.time)) gaps.push("Tiempo promedio por caso");
  if (!model.activities.some((activity) => activity.metrics?.hourlyCost)) gaps.push("Costo/hora o costo operativo equivalente");
  if (!model.activities.some((activity) => activity.inputIds.length > 0)) gaps.push("Insumos reales usados por el proceso");
  if (!model.activities.some((activity) => activity.ruleIds.length > 0)) gaps.push("Reglas, politicas o criterios de aprobacion");
  if (!model.activities.some((activity) => activity.toolIds.length > 0)) gaps.push("Herramientas actuales e integraciones necesarias");
  return gaps;
}

function getImplementationPlan(topIntervention?: SimNode) {
  const expected = topIntervention?.data.ai?.impact?.scenarios.find((scenario) => scenario.type === "esperado");
  const weeks = expected?.implementationWeeks ?? 8;

  return [
    {
      title: "Semana 1-2: validacion operativa",
      body: "Confirmar datos base, fuentes, reglas, excepciones y usuarios que revisaran salidas.",
    },
    {
      title: `Semana 3-${Math.max(4, Math.round(weeks * 0.55))}: piloto funcional`,
      body: "Construir flujo minimo, conectar insumos, ejecutar casos historicos y ajustar criterios.",
    },
    {
      title: `Semana ${Math.max(5, Math.round(weeks * 0.55) + 1)}-${weeks}: adopcion y medicion`,
      body: "Operar con usuarios reales, comparar antes vs despues y decidir escalamiento.",
    },
  ];
}

function getRiskRegister(topIntervention?: SimNode) {
  const risks = topIntervention?.data.ai?.riskNotes ?? [];
  return [
    ...risks,
    "Los beneficios dependen de la calidad de datos, adopcion de usuarios y acceso a sistemas fuente.",
    "Las decisiones sensibles deben mantener aprobacion humana hasta tener evidencia suficiente.",
  ].slice(0, 4);
}

export function buildExecutiveReport(nodes: SimNode[], edges: SimEdge[] = []) {
  const model = buildOperationalModel(nodes, edges);
  const completeness = getModelCompleteness(model);
  const interventions = nodes
    .filter((node) => node.data.type === "ai" && node.data.ai)
    .sort((a, b) => (b.data.ai?.score ?? 0) - (a.data.ai?.score ?? 0));
  const topIntervention = interventions[0];
  const expectedImpact = getExpectedImpact(nodes);
  const semanticHealth = getSemanticHealth(nodes, edges);
  const painfulActivities = model.activities.filter((activity) => activity.painIds.length > 0 || activity.painLevel === "alto");
  const primaryProcess = model.processes[0];
  const primaryActivity = model.activities[0];
  const readinessScore = getReadinessScore(model);
  const decisionSignal = getDecisionSignal({
    interventions,
    netMonthlyImpact: expectedImpact.netMonthlyImpact,
    readinessScore,
  });

  return {
    title: model.organization?.label ?? "Simulacion IA",
    problem:
      primaryProcess?.label && primaryActivity?.label
        ? `El proceso "${primaryProcess.label}" presenta friccion operativa en actividades como "${primaryActivity.label}", con senales de trabajo manual, repeticion y oportunidad de asistencia con IA.`
        : "El modelo todavia necesita mas informacion para reformular el problema con precision.",
    scope: {
      areas: model.areas.length,
      processes: model.processes.length,
      activities: model.activities.length,
      painfulActivities: painfulActivities.length,
      interventions: interventions.length,
      semanticConnections: semanticHealth.semanticEdges,
    },
    decision: {
      signal: decisionSignal,
      readinessScore,
      summary:
        topIntervention && primaryActivity
          ? `Priorizar "${topIntervention.data.label}" sobre "${primaryActivity.label}" como primer piloto, manteniendo revision humana y medicion semanal.`
          : "Completar el mapa operativo y ejecutar simulacion de IA para producir una decision defendible.",
    },
    assumptions: getAssumptions(model),
    dataGaps: getDataGaps(model),
    risks: getRiskRegister(topIntervention),
    implementationPlan: getImplementationPlan(topIntervention),
    model,
    completeness,
    topRecommendation: topIntervention
      ? {
          name: topIntervention.data.label,
          description: topIntervention.data.description ?? "",
          score: topIntervention.data.ai?.score ?? 0,
          rationale: topIntervention.data.ai?.rationale ?? "",
          humanRole: topIntervention.data.ai?.humanRole ?? "",
          impactRange: topIntervention.data.ai?.impactRange ?? "",
          calibration: topIntervention.data.ai?.patternSlug ? getPatternCalibration(topIntervention.data.ai.patternSlug) : undefined,
          evidence: topIntervention.data.ai?.evidence ?? [],
          missing: topIntervention.data.ai?.missing ?? [],
          riskNotes: topIntervention.data.ai?.riskNotes ?? [],
          narrative: topIntervention.data.ai?.narrative,
          toolCostEstimate: topIntervention.data.ai?.impact?.toolCostEstimate,
        }
      : null,
    interventions,
    expectedImpact: {
      hours: formatHours(expectedImpact.hoursSaved),
      savings: formatMoney(expectedImpact.monthlySavings),
      aiMonthlyCost: formatMoney(expectedImpact.aiMonthlyCost),
      netMonthlyImpact: formatMoney(expectedImpact.netMonthlyImpact),
      setupCost: formatMoney(expectedImpact.setupCost),
      payback: formatMonths(getPaybackMonths(expectedImpact.setupCost, expectedImpact.netMonthlyImpact)),
      raw: expectedImpact,
    },
  };
}
