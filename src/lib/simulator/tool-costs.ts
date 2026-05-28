import type { AIPattern, AIPatternSlug, SimNode, ToolCostEstimate, ToolCostLine } from "./types";

type CostComponentSlug =
  | "llm_inference"
  | "document_processing"
  | "vector_knowledge"
  | "workflow_automation"
  | "review_console"
  | "monitoring"
  | "storage";

type ComponentFormula = {
  label: string;
  driver: string;
  calculate: (usage: UsageEstimate) => Omit<ToolCostLine, "component" | "driver">;
};

type UsageEstimate = {
  volumePerMonth: number;
  people: number;
  pagesPerCase: number;
  tokensPerCase: number;
  gbStored: number;
};

const defaultVolumePerMonth = 300;
const defaultPeople = 1;

const parseNumber = (value?: string) => {
  if (!value) return null;
  const normalized = value.replace(",", ".").match(/\d+(\.\d+)?/);
  return normalized ? Number(normalized[0]) : null;
};

const money = (value: number) => Math.max(0, Math.round(value / 10) * 10);

const patternComponents: Record<AIPatternSlug, CostComponentSlug[]> = {
  document_extraction: ["llm_inference", "document_processing", "workflow_automation", "review_console", "monitoring", "storage"],
  classification: ["llm_inference", "workflow_automation", "monitoring"],
  rule_validation: ["llm_inference", "workflow_automation", "review_console", "monitoring"],
  knowledge_assistant: ["llm_inference", "vector_knowledge", "review_console", "monitoring", "storage"],
  response_generation: ["llm_inference", "workflow_automation", "review_console", "monitoring"],
  summarization: ["llm_inference", "document_processing", "review_console", "monitoring", "storage"],
  smart_routing: ["llm_inference", "workflow_automation", "monitoring"],
  analyst_copilot: ["llm_inference", "vector_knowledge", "review_console", "monitoring", "storage"],
};

const componentCatalog: Record<CostComponentSlug, ComponentFormula> = {
  llm_inference: {
    label: "Inferencia LLM",
    driver: "tokens por caso",
    calculate: ({ volumePerMonth, tokensPerCase }) => {
      const millionTokens = (volumePerMonth * tokensPerCase) / 1_000_000;
      return {
        assumption: `${Math.round(tokensPerCase).toLocaleString("es-CO")} tokens/caso sobre ${volumePerMonth.toLocaleString("es-CO")} casos/mes`,
        monthlyMin: money(20 + millionTokens * 0.8),
        monthlyExpected: money(50 + millionTokens * 3.5),
        monthlyMax: money(120 + millionTokens * 12),
      };
    },
  },
  document_processing: {
    label: "Procesamiento documental",
    driver: "paginas o archivos",
    calculate: ({ volumePerMonth, pagesPerCase }) => {
      const pages = volumePerMonth * pagesPerCase;
      return {
        assumption: `${pages.toLocaleString("es-CO")} paginas/mes estimadas`,
        monthlyMin: money(15 + pages * 0.002),
        monthlyExpected: money(45 + pages * 0.008),
        monthlyMax: money(120 + pages * 0.025),
      };
    },
  },
  vector_knowledge: {
    label: "Base de conocimiento vectorial",
    driver: "fuentes consultables",
    calculate: ({ volumePerMonth, gbStored }) => ({
      assumption: `${gbStored} GB indexados y ${volumePerMonth.toLocaleString("es-CO")} consultas/mes`,
      monthlyMin: money(35 + gbStored * 4 + volumePerMonth * 0.01),
      monthlyExpected: money(100 + gbStored * 9 + volumePerMonth * 0.035),
      monthlyMax: money(260 + gbStored * 18 + volumePerMonth * 0.09),
    }),
  },
  workflow_automation: {
    label: "Orquestacion e integraciones",
    driver: "ejecuciones de flujo",
    calculate: ({ volumePerMonth }) => ({
      assumption: `${volumePerMonth.toLocaleString("es-CO")} ejecuciones/mes`,
      monthlyMin: money(30 + volumePerMonth * 0.015),
      monthlyExpected: money(90 + volumePerMonth * 0.06),
      monthlyMax: money(240 + volumePerMonth * 0.14),
    }),
  },
  review_console: {
    label: "Consola de revision humana",
    driver: "usuarios revisores",
    calculate: ({ people }) => ({
      assumption: `${people} usuario${people === 1 ? "" : "s"} operativo${people === 1 ? "" : "s"}`,
      monthlyMin: money(people * 15),
      monthlyExpected: money(people * 35),
      monthlyMax: money(people * 75),
    }),
  },
  monitoring: {
    label: "Monitoreo y trazabilidad",
    driver: "control operativo",
    calculate: () => ({
      assumption: "logs, alertas, evaluaciones basicas y revision de calidad",
      monthlyMin: 40,
      monthlyExpected: 110,
      monthlyMax: 260,
    }),
  },
  storage: {
    label: "Almacenamiento seguro",
    driver: "documentos y resultados",
    calculate: ({ gbStored }) => ({
      assumption: `${gbStored} GB entre fuentes, salidas y evidencias`,
      monthlyMin: money(10 + gbStored * 2),
      monthlyExpected: money(35 + gbStored * 5),
      monthlyMax: money(90 + gbStored * 12),
    }),
  },
};

export function estimateToolCosts(activity: SimNode, pattern: AIPattern): ToolCostEstimate {
  const volumePerMonth = parseNumber(activity.data.metrics?.volume) ?? defaultVolumePerMonth;
  const people = parseNumber(activity.data.metrics?.people) ?? defaultPeople;
  const flags = activity.data.flags ?? {};
  const pagesPerCase = flags.unstructured || pattern.slug === "document_extraction" || pattern.slug === "summarization" ? 4 : 1;
  const tokensPerCase = flags.unstructured || flags.knowledgeLookup ? 2500 : flags.generatesText ? 1800 : 1200;
  const gbStored = Math.max(2, Math.ceil((volumePerMonth * pagesPerCase) / 500));

  const usage = {
    volumePerMonth,
    people,
    pagesPerCase,
    tokensPerCase,
    gbStored,
  };

  const components = patternComponents[pattern.slug].map((slug) => {
    const formula = componentCatalog[slug];
    return {
      component: formula.label,
      driver: formula.driver,
      ...formula.calculate(usage),
    };
  });

  const totals = components.reduce(
    (acc, component) => ({
      monthlyMin: acc.monthlyMin + component.monthlyMin,
      monthlyExpected: acc.monthlyExpected + component.monthlyExpected,
      monthlyMax: acc.monthlyMax + component.monthlyMax,
    }),
    { monthlyMin: 0, monthlyExpected: 0, monthlyMax: 0 },
  );

  return {
    basis: "Supuestos calibrables por volumen, usuarios, tipo de tarea y patron de IA.",
    volumePerMonth,
    people,
    components,
    ...totals,
  };
}
