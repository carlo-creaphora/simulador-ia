import type { SimEdge, SimNode } from "./types";

const node = (
  id: string,
  type: SimNode["data"]["type"],
  x: number,
  y: number,
  label: string,
  subtitle: string,
  extra: Partial<SimNode["data"]> = {},
): SimNode => ({
  id,
  type: "simNode",
  position: { x, y },
  data: {
    type,
    label,
    subtitle,
    status: "ready",
    ...extra,
  },
});

const edge = (
  id: string,
  source: string,
  target: string,
  relationType: NonNullable<SimEdge["data"]>["relationType"],
  semanticLabel: string,
): SimEdge => ({
  id,
  source,
  target,
  label: semanticLabel,
  data: { relationType, semanticLabel },
  animated: relationType === "contains",
});

export function createHumanResourcesDemo() {
  const nodes: SimNode[] = [
    node("org-rrhh", "organization", -40, 250, "Simulacion IA", "Empresa de servicios medianos", {
      description: "Caso demo para evaluar IA en Talento Humano: reclutamiento, validacion documental y onboarding.",
    }),
    node("area-rrhh", "area", 260, 240, "Talento Humano", "Area responsable del ciclo de contratacion", {
      description: "Equipo que coordina vacantes, candidatos, documentos y vinculacion.",
    }),
    node("process-rrhh", "process", 580, 190, "Reclutamiento y onboarding", "Flujo de seleccion a ingreso", {
      description: "Proceso desde recepcion de hojas de vida hasta alta del nuevo colaborador.",
    }),
    node("actor-recruiter", "actor", 570, 390, "Analista de seleccion", "Participante operativo", {
      description: "Persona que revisa hojas de vida, coordina entrevistas y valida documentos.",
    }),
    node("actor-manager", "actor", 570, 520, "Lider solicitante", "Validador del perfil", {
      description: "Solicita la vacante, prioriza candidatos y aprueba finalistas.",
    }),
    node("activity-screening", "activity", 940, 110, "Filtrar candidatos", "Revision manual de hojas de vida", {
      status: "candidate",
      painLevel: "alto",
      description: "Clasificar hojas de vida contra requisitos del cargo y descartar perfiles no aptos.",
      flags: {
        manual: true,
        repetitive: true,
        unstructured: true,
        humanReview: true,
        rulesDriven: true,
        needsRouting: true,
        knowledgeLookup: true,
        generatesText: false,
      },
      metrics: { volume: "450/mes", time: "12 min", people: "2", hourlyCost: "20" },
    }),
    node("activity-interviews", "activity", 1240, 110, "Coordinar entrevistas", "Agenda y seguimiento", {
      status: "ready",
      painLevel: "medio",
      description: "Cruzar disponibilidad de candidatos y lideres, enviar mensajes y hacer seguimiento.",
      flags: {
        manual: true,
        repetitive: true,
        unstructured: false,
        humanReview: true,
        rulesDriven: false,
        needsRouting: true,
        knowledgeLookup: false,
        generatesText: true,
      },
      metrics: { volume: "120/mes", time: "18 min", people: "1", hourlyCost: "20" },
    }),
    node("activity-docs", "activity", 1540, 110, "Validar documentos", "Control previo a contratacion", {
      status: "candidate",
      painLevel: "alto",
      description: "Revisar identidad, certificados, antecedentes, soportes academicos y datos de vinculacion.",
      flags: {
        manual: true,
        repetitive: true,
        unstructured: true,
        humanReview: true,
        rulesDriven: true,
        needsRouting: false,
        knowledgeLookup: true,
        generatesText: false,
      },
      metrics: { volume: "80/mes", time: "35 min", people: "2", hourlyCost: "20" },
    }),
    node("activity-onboarding", "activity", 1840, 110, "Preparar onboarding", "Comunicaciones y accesos", {
      status: "ready",
      painLevel: "medio",
      description: "Generar mensajes de bienvenida, checklist de accesos y entrega de informacion inicial.",
      flags: {
        manual: true,
        repetitive: true,
        unstructured: false,
        humanReview: true,
        rulesDriven: true,
        needsRouting: true,
        knowledgeLookup: true,
        generatesText: true,
      },
      metrics: { volume: "45/mes", time: "50 min", people: "1", hourlyCost: "20" },
    }),
    node("input-cv", "input", 940, -90, "Hojas de vida", "PDF, LinkedIn y formularios"),
    node("input-job", "input", 760, -90, "Descripcion del cargo", "Perfil, requisitos y seniority"),
    node("tool-ats", "tool", 1160, -90, "ATS / correo", "Fuente actual de candidatos"),
    node("rule-profile", "rule", 1360, -90, "Criterios de elegibilidad", "Experiencia, salario, ciudad, certificaciones"),
    node("input-docs", "input", 1540, -90, "Documentos del candidato", "Identidad, certificados y soportes"),
    node("tool-erp", "tool", 1740, -90, "ERP nomina", "Alta de colaborador"),
    node("output-shortlist", "output", 1060, 330, "Lista corta priorizada", "Candidatos recomendados"),
    node("output-file", "output", 1660, 330, "Expediente validado", "Documentacion completa"),
    node("pain-delay", "pain", 1260, 500, "Demoras y retrabajo", "Cuellos de botella"),
    node("pain-errors", "pain", 1540, 500, "Errores documentales", "Correcciones tardias"),
    node("objective-time", "objective", 2020, 270, "Reducir tiempo de contratacion", "Meta: 30-45% menos ciclo operativo"),
    node("constraint-privacy", "constraint", 2020, 430, "Privacidad y trazabilidad", "Datos sensibles con revision humana"),
  ];

  const edges: SimEdge[] = [
    edge("e-org-area", "org-rrhh", "area-rrhh", "contains", "contiene"),
    edge("e-area-process", "area-rrhh", "process-rrhh", "participates_in", "participa"),
    edge("e-process-recruiter", "process-rrhh", "actor-recruiter", "participates_in", "participa"),
    edge("e-process-manager", "process-rrhh", "actor-manager", "participates_in", "participa"),
    edge("e-process-screening", "process-rrhh", "activity-screening", "contains", "contiene"),
    edge("e-process-interviews", "process-rrhh", "activity-interviews", "contains", "contiene"),
    edge("e-process-docs", "process-rrhh", "activity-docs", "contains", "contiene"),
    edge("e-process-onboarding", "process-rrhh", "activity-onboarding", "contains", "contiene"),
    edge("e-recruiter-screening", "actor-recruiter", "activity-screening", "executes", "ejecuta"),
    edge("e-recruiter-docs", "actor-recruiter", "activity-docs", "executes", "ejecuta"),
    edge("e-manager-interviews", "actor-manager", "activity-interviews", "executes", "ejecuta"),
    edge("e-screening-interviews", "activity-screening", "activity-interviews", "depends_on", "transfiere"),
    edge("e-interviews-docs", "activity-interviews", "activity-docs", "depends_on", "transfiere"),
    edge("e-docs-onboarding", "activity-docs", "activity-onboarding", "depends_on", "transfiere"),
    edge("e-screening-cv", "activity-screening", "input-cv", "uses", "usa"),
    edge("e-screening-job", "activity-screening", "input-job", "uses", "usa"),
    edge("e-screening-ats", "activity-screening", "tool-ats", "uses", "usa"),
    edge("e-screening-rule", "activity-screening", "rule-profile", "applies", "aplica"),
    edge("e-screening-shortlist", "activity-screening", "output-shortlist", "produces", "produce"),
    edge("e-docs-input", "activity-docs", "input-docs", "uses", "usa"),
    edge("e-docs-rule", "activity-docs", "rule-profile", "applies", "aplica"),
    edge("e-docs-output", "activity-docs", "output-file", "produces", "produce"),
    edge("e-onboarding-erp", "activity-onboarding", "tool-erp", "uses", "usa"),
    edge("e-screening-pain", "activity-screening", "pain-delay", "affects", "causa"),
    edge("e-docs-pain", "activity-docs", "pain-errors", "affects", "causa"),
    edge("e-screening-objective", "activity-screening", "objective-time", "relates_to", "impacta"),
    edge("e-docs-objective", "activity-docs", "objective-time", "relates_to", "impacta"),
    edge("e-docs-constraint", "activity-docs", "constraint-privacy", "relates_to", "restringe"),
  ];

  return { nodes, edges };
}
