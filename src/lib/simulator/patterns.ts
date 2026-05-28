import { buildOperationalModel } from "./operational-model";
import { getPatternCalibration } from "./calibration";
import type { AIPattern, OperationalActivity, OperationalModel, PatternMatch, SimEdge, SimNode } from "./types";

export const aiPatterns: AIPattern[] = [
  {
    slug: "document_extraction",
    name: "Extraccion documental con IA",
    shortName: "Extraccion documental",
    description: "Extrae campos desde PDFs, correos, imagenes, formularios o archivos semi-estructurados.",
    impactRange: "-30% a -60% tiempo manual",
    reductionRange: { conservative: 0.3, expected: 0.45, optimistic: 0.6 },
    costProfile: { setupMin: 9000, setupExpected: 16000, setupMax: 28000, monthlyMin: 250, monthlyExpected: 750, monthlyMax: 1600, weeksMin: 6, weeksExpected: 9, weeksMax: 14 },
    complexity: "media",
    humanRole: "Revisar excepciones y aprobar casos ambiguos.",
    requiredSignals: ["insumos documentales", "trabajo manual", "volumen repetitivo"],
    exclusionSignals: ["datos totalmente estructurados", "sin acceso a documentos fuente"],
  },
  {
    slug: "classification",
    name: "Clasificacion automatica de casos",
    shortName: "Clasificacion",
    description: "Identifica tipo de solicitud, prioridad, categoria o responsable probable.",
    impactRange: "-20% a -45% tiempo de triage",
    reductionRange: { conservative: 0.2, expected: 0.33, optimistic: 0.45 },
    costProfile: { setupMin: 6000, setupExpected: 11000, setupMax: 20000, monthlyMin: 150, monthlyExpected: 450, monthlyMax: 1000, weeksMin: 4, weeksExpected: 7, weeksMax: 11 },
    complexity: "baja",
    humanRole: "Corregir categorias dudosas y entrenar criterios.",
    requiredSignals: ["casos repetitivos", "necesidad de categorizacion", "criterios observables"],
    exclusionSignals: ["casos unicos sin patron", "categorias inestables"],
  },
  {
    slug: "rule_validation",
    name: "Validacion asistida contra reglas",
    shortName: "Validacion IA",
    description: "Contrasta informacion contra politicas, umbrales, listas de chequeo o requisitos.",
    impactRange: "-25% a -55% retrabajo",
    reductionRange: { conservative: 0.25, expected: 0.4, optimistic: 0.55 },
    costProfile: { setupMin: 10000, setupExpected: 18000, setupMax: 32000, monthlyMin: 250, monthlyExpected: 800, monthlyMax: 1800, weeksMin: 6, weeksExpected: 10, weeksMax: 16 },
    complexity: "media",
    humanRole: "Aprobar excepciones y mantener reglas criticas.",
    requiredSignals: ["reglas conectadas", "validacion recurrente", "excepciones revisables"],
    exclusionSignals: ["reglas tacitas no documentadas", "decisiones de alto riesgo sin humano"],
  },
  {
    slug: "knowledge_assistant",
    name: "Asistente sobre conocimiento interno",
    shortName: "Asistente interno",
    description: "Responde preguntas usando manuales, politicas, contratos, historiales o bases documentales.",
    impactRange: "-20% a -50% tiempo de busqueda",
    reductionRange: { conservative: 0.2, expected: 0.35, optimistic: 0.5 },
    costProfile: { setupMin: 8000, setupExpected: 15000, setupMax: 30000, monthlyMin: 300, monthlyExpected: 900, monthlyMax: 2200, weeksMin: 5, weeksExpected: 8, weeksMax: 14 },
    complexity: "media",
    humanRole: "Validar fuentes y resolver consultas sensibles.",
    requiredSignals: ["consulta de conocimiento", "fuentes internas", "preguntas repetidas"],
    exclusionSignals: ["fuentes desactualizadas", "informacion altamente sensible sin controles"],
  },
  {
    slug: "response_generation",
    name: "Generacion asistida de respuestas",
    shortName: "Generacion asistida",
    description: "Redacta respuestas, correos, minutas, documentos o borradores siguiendo contexto y reglas.",
    impactRange: "-25% a -50% tiempo de redaccion",
    reductionRange: { conservative: 0.25, expected: 0.38, optimistic: 0.5 },
    costProfile: { setupMin: 5000, setupExpected: 9000, setupMax: 18000, monthlyMin: 150, monthlyExpected: 500, monthlyMax: 1200, weeksMin: 3, weeksExpected: 6, weeksMax: 10 },
    complexity: "baja",
    humanRole: "Editar, aprobar tono y confirmar contenido final.",
    requiredSignals: ["redaccion recurrente", "contexto disponible", "revision humana"],
    exclusionSignals: ["comunicaciones legales finales sin aprobacion", "tono no estandarizado"],
  },
  {
    slug: "summarization",
    name: "Resumen automatico de casos",
    shortName: "Resumen IA",
    description: "Condensa conversaciones, expedientes, correos o documentos largos en puntos accionables.",
    impactRange: "-20% a -40% tiempo de lectura",
    reductionRange: { conservative: 0.2, expected: 0.3, optimistic: 0.4 },
    costProfile: { setupMin: 4000, setupExpected: 8000, setupMax: 16000, monthlyMin: 100, monthlyExpected: 350, monthlyMax: 900, weeksMin: 3, weeksExpected: 5, weeksMax: 9 },
    complexity: "baja",
    humanRole: "Confirmar matices y decisiones importantes.",
    requiredSignals: ["lectura extensa", "texto no estructurado", "necesidad de sintesis"],
    exclusionSignals: ["documentos muy cortos", "informacion sin trazabilidad"],
  },
  {
    slug: "smart_routing",
    name: "Enrutamiento inteligente",
    shortName: "Enrutamiento",
    description: "Dirige solicitudes al area, persona, cola o prioridad adecuada segun contenido y reglas.",
    impactRange: "-15% a -35% tiempos de espera",
    reductionRange: { conservative: 0.15, expected: 0.25, optimistic: 0.35 },
    costProfile: { setupMin: 7000, setupExpected: 14000, setupMax: 26000, monthlyMin: 200, monthlyExpected: 650, monthlyMax: 1500, weeksMin: 5, weeksExpected: 8, weeksMax: 13 },
    complexity: "media",
    humanRole: "Supervisar colas y ajustar reglas de asignacion.",
    requiredSignals: ["transferencia entre areas", "clasificacion de destino", "colas o responsables"],
    exclusionSignals: ["sin responsables claros", "sin criterios de asignacion"],
  },
  {
    slug: "analyst_copilot",
    name: "Copiloto para analistas",
    shortName: "Copiloto",
    description: "Asiste a usuarios en analisis, busqueda, comparacion, validacion y preparacion de entregables.",
    impactRange: "-20% a -45% esfuerzo operativo",
    reductionRange: { conservative: 0.2, expected: 0.33, optimistic: 0.45 },
    costProfile: { setupMin: 7000, setupExpected: 13000, setupMax: 24000, monthlyMin: 250, monthlyExpected: 850, monthlyMax: 2000, weeksMin: 4, weeksExpected: 8, weeksMax: 13 },
    complexity: "media",
    humanRole: "Tomar decisiones y validar salidas antes de ejecutar.",
    requiredSignals: ["actividad manual compleja", "usuario experto", "alto volumen o dolor"],
    exclusionSignals: ["automatizacion completa requerida", "sin usuario responsable"],
  },
];

aiPatterns.forEach((pattern) => {
  pattern.calibration = getPatternCalibration(pattern.slug);
});

const bySlug = Object.fromEntries(aiPatterns.map((pattern) => [pattern.slug, pattern]));

export function getPattern(slug: AIPattern["slug"]) {
  return bySlug[slug];
}

const entityText = (model: OperationalModel, ids: string[]) => {
  const entities = [
    ...model.areas,
    ...model.actors,
    ...model.inputs,
    ...model.tools,
    ...model.outputs,
    ...model.rules,
    ...model.pains,
    ...model.objectives,
    ...model.constraints,
  ];
  const byId = new Map(entities.map((entity) => [entity.id, entity]));
  return ids.map((id) => `${byId.get(id)?.label ?? ""} ${byId.get(id)?.description ?? ""}`).join(" ").toLowerCase();
};

const activityText = (activity: SimNode, modelActivity?: OperationalActivity, model?: OperationalModel) => {
  const connectedText = modelActivity && model
    ? entityText(model, [
        ...modelActivity.inputIds,
        ...modelActivity.toolIds,
        ...modelActivity.outputIds,
        ...modelActivity.ruleIds,
        ...modelActivity.painIds,
        ...modelActivity.objectiveIds,
        ...modelActivity.constraintIds,
      ])
    : "";

  return `${activity.data.label} ${activity.data.subtitle} ${activity.data.description ?? ""} ${connectedText}`.toLowerCase();
};

const hasAny = (text: string, words: string[]) => words.some((word) => text.includes(word));

function createMatch({
  pattern,
  targetActivity,
  score,
  rationale,
  evidence,
  missing = [],
  riskNotes = [],
}: {
  pattern: AIPattern;
  targetActivity: SimNode;
  score: number;
  rationale: string;
  evidence: string[];
  missing?: string[];
  riskNotes?: string[];
}): PatternMatch {
  return { pattern, targetActivity, score: Math.min(score, 100), rationale, evidence, missing, riskNotes };
}

export function matchPatterns(nodes: SimNode[], edges: SimEdge[] = []): PatternMatch[] {
  const model = buildOperationalModel(nodes, edges);
  const activities = nodes.filter((node) => node.data.type === "activity");
  const activityById = new Map(model.activities.map((activity) => [activity.id, activity]));

  return activities.flatMap((activity) => {
    const modelActivity = activityById.get(activity.id);
    const flags = activity.data.flags ?? {};
    const matches: PatternMatch[] = [];
    const isPainful = activity.data.painLevel === "alto";
    const isManual = Boolean(flags.manual);
    const isRepetitive = Boolean(flags.repetitive);
    const text = activityText(activity, modelActivity, model);
    const hasInputs = Boolean(modelActivity?.inputIds.length);
    const hasRules = Boolean(modelActivity?.ruleIds.length);
    const hasTools = Boolean(modelActivity?.toolIds.length);
    const hasOutputs = Boolean(modelActivity?.outputIds.length);
    const hasPains = Boolean(modelActivity?.painIds.length) || isPainful;
    const usesText = Boolean(flags.unstructured) || hasAny(text, ["pdf", "correo", "email", "document", "archivo", "excel", "formulario", "whatsapp", "contrato", "historia"]);
    const needsRouting = Boolean(flags.needsRouting) || hasAny(text, ["enrut", "asign", "clasific", "prioridad", "cola", "responsable", "derivar"]);
    const rulesDriven = Boolean(flags.rulesDriven) || hasRules || hasAny(text, ["valid", "regla", "politica", "aprob", "cumpl", "criterio", "umbral"]);
    const knowledgeLookup = Boolean(flags.knowledgeLookup) || hasAny(text, ["manual", "politica", "base", "consulta", "buscar", "conocimiento", "historial"]);
    const generatesText = Boolean(flags.generatesText) || hasOutputs || hasAny(text, ["redact", "respuest", "correo", "minuta", "documento", "reporte"]);

    const baseScore =
      (isPainful ? 18 : 0) +
      (isManual ? 16 : 0) +
      (isRepetitive ? 16 : 0) +
      (hasPains ? 10 : 0) +
      (hasInputs ? 8 : 0) +
      (hasTools ? 4 : 0);

    if (usesText && isManual) {
      matches.push(createMatch({
        pattern: getPattern("document_extraction"),
        targetActivity: activity,
        score: baseScore + 24,
        rationale: "La actividad combina trabajo manual con insumos documentales o informacion no estructurada.",
        evidence: [
          isManual ? "trabajo manual" : "",
          hasInputs ? "tiene insumos conectados" : "senales textuales de documentos",
          usesText ? "maneja texto o documentos" : "",
        ].filter(Boolean),
        missing: hasRules ? [] : ["reglas de validacion conectadas para mejorar precision"],
        riskNotes: flags.humanReview ? [] : ["conviene mantener revision humana para excepciones"],
      }));
    }

    if ((isRepetitive && isManual) || needsRouting) {
      matches.push(createMatch({
        pattern: getPattern("classification"),
        targetActivity: activity,
        score: baseScore + (needsRouting ? 22 : 12),
        rationale: "Hay senales de triage, categorizacion o decision repetitiva sobre casos similares.",
        evidence: [
          isRepetitive ? "actividad repetitiva" : "",
          needsRouting ? "senales de clasificacion o asignacion" : "",
          hasInputs ? "casos con entradas identificables" : "",
        ].filter(Boolean),
        missing: hasRules ? [] : ["criterios de categoria o prioridad"],
      }));
    }

    if (rulesDriven) {
      matches.push(createMatch({
        pattern: getPattern("rule_validation"),
        targetActivity: activity,
        score: baseScore + (hasRules ? 28 : 18),
        rationale: "La actividad depende de criterios, aprobaciones, validaciones o reglas explicitas.",
        evidence: [
          hasRules ? "reglas conectadas al modelo" : "senales de validacion en la actividad",
          hasInputs ? "insumos contra los cuales validar" : "",
          flags.humanReview ? "revision humana activa" : "",
        ].filter(Boolean),
        missing: hasRules ? [] : ["reglas explicitas conectadas al canvas"],
        riskNotes: flags.humanReview ? [] : ["las validaciones sensibles deberian conservar aprobacion humana"],
      }));
    }

    if (knowledgeLookup) {
      matches.push(createMatch({
        pattern: getPattern("knowledge_assistant"),
        targetActivity: activity,
        score: baseScore + 20,
        rationale: "La tarea requiere consultar conocimiento interno, historiales, politicas o documentos dispersos.",
        evidence: [
          "senales de consulta o busqueda de conocimiento",
          hasInputs ? "fuentes o documentos conectados" : "",
          hasRules ? "politicas o reglas conectadas" : "",
        ].filter(Boolean),
        missing: hasInputs || hasRules ? [] : ["fuentes internas conectadas al modelo"],
        riskNotes: ["requiere control de fuentes para evitar respuestas desactualizadas"],
      }));
    }

    if (generatesText) {
      matches.push(createMatch({
        pattern: getPattern("response_generation"),
        targetActivity: activity,
        score: baseScore + 18,
        rationale: "La actividad produce texto, respuestas, documentos o comunicaciones recurrentes.",
        evidence: [
          hasOutputs ? "entregables conectados" : "senales de redaccion o respuesta",
          flags.humanReview ? "revision humana activa" : "",
        ].filter(Boolean),
        missing: hasRules ? [] : ["criterios de tono, formato o aprobacion"],
        riskNotes: flags.humanReview ? [] : ["las salidas generadas deberian pasar por revision humana"],
      }));
    }

    if (usesText && activity.data.label.toLowerCase().match(/resum|leer|revis|analiz/)) {
      matches.push(createMatch({
        pattern: getPattern("summarization"),
        targetActivity: activity,
        score: baseScore + 18,
        rationale: "La actividad parece requerir lectura, revision o analisis de informacion extensa.",
        evidence: ["texto/documentos no estructurados", "actividad de lectura o revision"],
        missing: hasInputs ? [] : ["documentos fuente conectados"],
      }));
    }

    if (needsRouting) {
      matches.push(createMatch({
        pattern: getPattern("smart_routing"),
        targetActivity: activity,
        score: baseScore + 24,
        rationale: "El proceso necesita enviar casos, solicitudes o entregables al responsable correcto.",
        evidence: [
          "senales de asignacion o transferencia",
          modelActivity?.areaIds.length ? "areas responsables conectadas" : "",
        ].filter(Boolean),
        missing: modelActivity?.areaIds.length ? [] : ["areas o responsables destino conectados"],
      }));
    }

    if (isManual && isRepetitive && isPainful) {
      matches.push(createMatch({
        pattern: getPattern("analyst_copilot"),
        targetActivity: activity,
        score: baseScore + 14,
        rationale: "Hay suficiente carga manual y repetitiva para asistir al usuario sin automatizar todo el proceso.",
        evidence: ["manual", "repetitiva", "dolor alto"],
        missing: [],
        riskNotes: ["util para empezar sin cambiar sistemas centrales"],
      }));
    }

    return matches;
  }).sort((a, b) => b.score - a.score);
}
