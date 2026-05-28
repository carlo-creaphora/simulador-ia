import { buildOperationalModel } from "@/lib/simulator/operational-model";
import type { LlmRecommendationNarrative, SimEdge, SimNode } from "@/lib/simulator/types";

export type RecommendationNarrativeInput = {
  nodes: SimNode[];
  edges: SimEdge[];
  project: {
    name: string;
    sector: string;
    tenantName: string;
  };
};

export type RecommendationNarrativeOutput = {
  narratives: Record<string, LlmRecommendationNarrative>;
};

export function buildRecommendationPrompt(input: RecommendationNarrativeInput) {
  const model = buildOperationalModel(input.nodes, input.edges);
  const interventions = input.nodes
    .filter((node) => node.data.type === "ai" && node.data.ai)
    .map((node) => ({
      id: node.id,
      name: node.data.label,
      score: node.data.ai?.score,
      rationale: node.data.ai?.rationale,
      evidence: node.data.ai?.evidence,
      missing: node.data.ai?.missing,
      riskNotes: node.data.ai?.riskNotes,
      expectedImpact: node.data.ai?.impact?.scenarios.find((scenario) => scenario.type === "esperado"),
    }));

  return {
    system:
      "Eres un consultor senior de implementacion de IA para operaciones. Responde en JSON valido, sin markdown, con narrativa ejecutiva concreta, prudente y accionable.",
    user: JSON.stringify({
      task: "Enriquecer recomendaciones de IA para un lider de negocio. No inventes cifras nuevas; usa solo los datos dados y declara incertidumbre cuando falte informacion.",
      requiredShape: {
        narratives: {
          "<interventionId>": {
            executiveSummary: "string",
            implementationLogic: "string",
            buyerArgument: "string",
            questionsToValidate: ["string", "string", "string"],
          },
        },
      },
      project: input.project,
      model: {
        organization: model.organization,
        areas: model.areas,
        processes: model.processes,
        activities: model.activities,
      },
      interventions,
    }),
  };
}

export function createLocalRecommendationNarratives(input: RecommendationNarrativeInput): RecommendationNarrativeOutput {
  const model = buildOperationalModel(input.nodes, input.edges);
  const activityById = new Map(model.activities.map((activity) => [activity.id, activity]));
  const narratives = Object.fromEntries(
    input.nodes
      .filter((node) => node.data.type === "ai" && node.data.ai)
      .map((node) => {
        const expected = node.data.ai?.impact?.scenarios.find((scenario) => scenario.type === "esperado");
        const activity = activityById.get(node.data.ai?.targetActivityId ?? "");
        const activityName = activity?.label ?? "la actividad priorizada";
        const impactPhrase = expected
          ? `${Math.round(expected.reductionPercent * 100)}% menos tiempo y ${Math.round(expected.hoursSaved)} horas/mes liberadas en el escenario esperado`
          : "impacto pendiente de completar metricas";

        return [
          node.id,
          {
            provider: "local" as const,
            executiveSummary: `${node.data.label} aparece como una intervencion viable para ${activityName}, porque concentra senales de trabajo manual, dolor operativo y oportunidad de asistencia con IA.`,
            implementationLogic: `La implementacion deberia empezar como piloto acotado: conectar insumos reales, definir criterios de revision humana y medir ${impactPhrase}.`,
            buyerArgument: `El argumento interno no es reemplazar al equipo, sino reducir friccion repetitiva y convertir el proceso en una capacidad medible, con trazabilidad y responsables claros.`,
            questionsToValidate: [
              `Que porcentaje de los casos de ${activityName} sigue un patron repetible?`,
              "Que fuentes o sistemas pueden conectarse sin friccion legal o tecnica?",
              "Quien aprueba excepciones y que nivel de error es aceptable en piloto?",
            ],
            generatedAt: Date.now(),
          },
        ];
      }),
  );

  return { narratives };
}
