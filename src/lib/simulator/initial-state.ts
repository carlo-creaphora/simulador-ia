import type { SimEdge, SimNode } from "./types";
import { createEdgeData } from "./relations";

export const initialNodes: SimNode[] = [
  {
    id: "org-1",
    type: "simNode",
    position: { x: 40, y: 180 },
    data: {
      type: "organization",
      label: "Simulacion IA",
      subtitle: "Organizacion demo",
      description: "Contexto inicial del caso. Puedes renombrarlo desde el panel.",
      status: "ready",
    },
  },
  {
    id: "area-1",
    type: "simNode",
    position: { x: 300, y: 170 },
    data: {
      type: "area",
      label: "Area principal",
      subtitle: "Donde vive el problema",
      status: "draft",
    },
  },
  {
    id: "process-1",
    type: "simNode",
    position: { x: 560, y: 245 },
    data: {
      type: "process",
      label: "Proceso problematico",
      subtitle: "Flujo a diagnosticar",
      status: "draft",
    },
  },
  {
    id: "activity-1",
    type: "simNode",
    position: { x: 820, y: 245 },
    data: {
      type: "activity",
      label: "Validar informacion",
      subtitle: "Actividad manual",
      painLevel: "alto",
      status: "candidate",
      flags: {
        manual: true,
        repetitive: true,
        unstructured: true,
        humanReview: true,
        rulesDriven: true,
        needsRouting: false,
        knowledgeLookup: false,
        generatesText: false,
      },
      metrics: { volume: "800/mes", time: "14 min", people: "2", hourlyCost: "18" },
    },
  },
];

export const initialEdges: SimEdge[] = [
  {
    id: "org-area",
    source: "org-1",
    target: "area-1",
    label: "contiene",
    data: createEdgeData("contains", "contiene"),
    animated: true,
  },
  {
    id: "area-process",
    source: "area-1",
    target: "process-1",
    label: "participa",
    data: createEdgeData("participates_in", "participa"),
  },
  {
    id: "process-activity",
    source: "process-1",
    target: "activity-1",
    label: "contiene",
    data: createEdgeData("contains", "contiene"),
  },
];
