import type { AIPatternSlug, PatternCalibration } from "./types";

export const patternCalibration: Record<AIPatternSlug, PatternCalibration> = {
  document_extraction: {
    confidence: "benchmark",
    sampleSize: 3,
    sourceSummary: "Rango inicial basado en casos documentales comparables y supuestos internos de piloto.",
    lastReviewedAt: "2026-05-27",
    notes: [
      "Priorizar calibracion con casos propios de extraccion de facturas, contratos o formularios.",
      "Separar resultados por calidad del documento y porcentaje de excepciones.",
    ],
  },
  classification: {
    confidence: "estimated",
    sampleSize: 0,
    sourceSummary: "Estimacion razonada pendiente de validacion con casos reales.",
    lastReviewedAt: "2026-05-27",
    notes: ["Medir precision por categoria y ahorro real en triage antes de subir confianza."],
  },
  rule_validation: {
    confidence: "estimated",
    sampleSize: 0,
    sourceSummary: "Estimacion razonada pendiente de validacion con reglas operativas reales.",
    lastReviewedAt: "2026-05-27",
    notes: ["Requiere separar reglas deterministicas de criterios interpretativos."],
  },
  knowledge_assistant: {
    confidence: "benchmark",
    sampleSize: 2,
    sourceSummary: "Rango inicial basado en patrones RAG/asistentes internos comparables.",
    lastReviewedAt: "2026-05-27",
    notes: ["La calidad depende de gobierno documental, permisos y frescura de fuentes."],
  },
  response_generation: {
    confidence: "benchmark",
    sampleSize: 2,
    sourceSummary: "Rango inicial basado en tareas repetitivas de redaccion asistida.",
    lastReviewedAt: "2026-05-27",
    notes: ["Calibrar por tiempo de edicion humana, no solo por tiempo de primer borrador."],
  },
  summarization: {
    confidence: "benchmark",
    sampleSize: 2,
    sourceSummary: "Rango inicial basado en lectura/sintesis de documentos y conversaciones.",
    lastReviewedAt: "2026-05-27",
    notes: ["Validar riesgo de perdida de matices en procesos legales, clinicos o regulatorios."],
  },
  smart_routing: {
    confidence: "estimated",
    sampleSize: 0,
    sourceSummary: "Estimacion razonada pendiente de casos reales de asignacion y colas.",
    lastReviewedAt: "2026-05-27",
    notes: ["Medir reduccion de transferencias erroneas y tiempo hasta primer responsable correcto."],
  },
  analyst_copilot: {
    confidence: "estimated",
    sampleSize: 0,
    sourceSummary: "Estimacion razonada para asistencia operativa general.",
    lastReviewedAt: "2026-05-27",
    notes: ["Dividir por tipo de usuario experto y complejidad de decision."],
  },
};

export function getPatternCalibration(slug: AIPatternSlug) {
  return patternCalibration[slug];
}
