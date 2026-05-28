import { buildOperationalModel } from "./operational-model";
import type { RuleAssessment, RuleDiagnostic, SimEdge, SimNode, SimulationStats } from "./types";

export function getSimulationStats(nodes: SimNode[]): SimulationStats {
  const counts = nodes.reduce<Record<string, number>>((acc, node) => {
    acc[node.data.type] = (acc[node.data.type] ?? 0) + 1;
    return acc;
  }, {});

  const candidateActivities = nodes.filter(
    (node) =>
      node.data.type === "activity" &&
      node.data.flags?.manual &&
      node.data.flags?.repetitive &&
      (node.data.painLevel === "alto" || node.data.flags?.unstructured),
  );

  return { counts, candidateActivities };
}

export function getValidationGaps(nodes: SimNode[], stats = getSimulationStats(nodes)) {
  const missing: string[] = [];

  if (!stats.counts.area) missing.push("al menos un area");
  if (!stats.counts.process) missing.push("un proceso");
  if ((stats.counts.activity ?? 0) < 3) missing.push("3 actividades");
  if (!stats.counts.pain && !nodes.some((node) => node.data.painLevel === "alto")) {
    missing.push("un dolor claro");
  }
  if (!stats.counts.objective) missing.push("un objetivo");

  return missing;
}

export function getSemanticHealth(nodes: SimNode[], edges: SimEdge[]) {
  const connectedNodeIds = new Set(edges.flatMap((edge) => [edge.source, edge.target]));
  const operationalNodes = nodes.filter((node) => node.data.type !== "organization");
  const connectedOperationalNodes = operationalNodes.filter((node) => connectedNodeIds.has(node.id));
  const semanticEdges = edges.filter((edge) => edge.data?.relationType && edge.data.relationType !== "relates_to");

  return {
    connectedOperationalNodes: connectedOperationalNodes.length,
    operationalNodes: operationalNodes.length,
    semanticEdges: semanticEdges.length,
    totalEdges: edges.length,
    connectedRatio: operationalNodes.length ? connectedOperationalNodes.length / operationalNodes.length : 0,
    semanticRatio: edges.length ? semanticEdges.length / edges.length : 0,
  };
}

export function getRuleAssessment(nodes: SimNode[], edges: SimEdge[]): RuleAssessment {
  const model = buildOperationalModel(nodes, edges);
  const stats = getSimulationStats(nodes);
  const semanticHealth = getSemanticHealth(nodes, edges);
  const diagnostics: RuleDiagnostic[] = [];

  if (!stats.counts.area) {
    diagnostics.push({
      id: "missing-area",
      severity: "blocker",
      title: "Falta area responsable",
      detail: "Agrega al menos un area para ubicar el problema dentro de la organizacion.",
    });
  }

  if (!stats.counts.process) {
    diagnostics.push({
      id: "missing-process",
      severity: "blocker",
      title: "Falta proceso",
      detail: "El simulador necesita un proceso problematico para contextualizar actividades y entregables.",
    });
  }

  if (!stats.counts.activity) {
    diagnostics.push({
      id: "missing-activity",
      severity: "blocker",
      title: "Falta actividad operativa",
      detail: "Modela al menos una actividad concreta donde se consume tiempo, criterio o esfuerzo manual.",
    });
  }

  model.activities.forEach((activity) => {
    if (!activity.metrics?.volume || !activity.metrics?.time) {
      diagnostics.push({
        id: `metrics-${activity.id}`,
        severity: "warning",
        title: "Metricas incompletas",
        detail: `"${activity.label}" necesita volumen y tiempo por caso para calcular impacto con confianza.`,
        targetNodeId: activity.id,
      });
    }

    if (!activity.inputIds.length) {
      diagnostics.push({
        id: `inputs-${activity.id}`,
        severity: "warning",
        title: "Actividad sin insumos",
        detail: `"${activity.label}" no tiene documentos, datos o solicitudes conectadas como entrada.`,
        targetNodeId: activity.id,
      });
    }

    if (!activity.ruleIds.length && (activity.flags?.rulesDriven || activity.painLevel === "alto")) {
      diagnostics.push({
        id: `rules-${activity.id}`,
        severity: "warning",
        title: "Reglas no explicitadas",
        detail: `"${activity.label}" parece depender de criterio o aprobacion, pero no tiene reglas conectadas.`,
        targetNodeId: activity.id,
      });
    }

    if (!activity.toolIds.length) {
      diagnostics.push({
        id: `tools-${activity.id}`,
        severity: "info",
        title: "Herramientas actuales no conectadas",
        detail: `Conectar herramientas usadas hoy permite estimar integraciones y costo de cambio.`,
        targetNodeId: activity.id,
      });
    }
  });

  if (!stats.counts.objective) {
    diagnostics.push({
      id: "missing-objective",
      severity: "warning",
      title: "Falta objetivo esperado",
      detail: "Agrega el resultado deseado para comparar la solucion IA contra una meta de negocio.",
    });
  }

  if (!stats.counts.pain && !nodes.some((node) => node.data.painLevel === "alto")) {
    diagnostics.push({
      id: "missing-pain",
      severity: "warning",
      title: "Falta dolor operacional",
      detail: "Marca o conecta un dolor para priorizar donde IA genera mas valor.",
    });
  }

  if (semanticHealth.connectedRatio < 0.65) {
    diagnostics.push({
      id: "low-connectivity",
      severity: "info",
      title: "Conectividad baja",
      detail: "Conecta mas nodos para que el mapa represente dependencias reales, no solo inventario de elementos.",
    });
  }

  const blockers = diagnostics.filter((diagnostic) => diagnostic.severity === "blocker");
  const warnings = diagnostics.filter((diagnostic) => diagnostic.severity === "warning");
  const info = diagnostics.filter((diagnostic) => diagnostic.severity === "info");
  const score = Math.max(0, Math.min(100, 100 - blockers.length * 28 - warnings.length * 9 - info.length * 3));

  return {
    score,
    label: blockers.length ? "No simulable todavia" : score >= 75 ? "Simulable" : "Simulable con reservas",
    blockers,
    warnings,
    info,
    nextActions: [...blockers, ...warnings, ...info].slice(0, 3).map((diagnostic) => diagnostic.title),
  };
}
