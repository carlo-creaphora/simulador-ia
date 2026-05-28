import type { RelationType, SimEdgeData, SimNode, SimNodeType } from "./types";

const relationMatrix: Partial<Record<SimNodeType, Partial<Record<SimNodeType, SimEdgeData>>>> = {
  organization: {
    area: { relationType: "contains", semanticLabel: "contiene" },
  },
  area: {
    process: { relationType: "participates_in", semanticLabel: "participa" },
    activity: { relationType: "executes", semanticLabel: "ejecuta" },
  },
  process: {
    activity: { relationType: "contains", semanticLabel: "contiene" },
    actor: { relationType: "participates_in", semanticLabel: "participa" },
    output: { relationType: "produces", semanticLabel: "produce" },
  },
  actor: {
    activity: { relationType: "executes", semanticLabel: "ejecuta" },
  },
  activity: {
    activity: { relationType: "depends_on", semanticLabel: "transfiere" },
    input: { relationType: "uses", semanticLabel: "usa" },
    tool: { relationType: "uses", semanticLabel: "usa" },
    rule: { relationType: "applies", semanticLabel: "aplica" },
    output: { relationType: "produces", semanticLabel: "produce" },
    pain: { relationType: "affects", semanticLabel: "causa" },
    objective: { relationType: "relates_to", semanticLabel: "impacta" },
    constraint: { relationType: "relates_to", semanticLabel: "restringe" },
  },
  input: {
    activity: { relationType: "uses", semanticLabel: "alimenta" },
  },
  tool: {
    activity: { relationType: "uses", semanticLabel: "soporta" },
  },
  rule: {
    activity: { relationType: "applies", semanticLabel: "valida" },
  },
  pain: {
    activity: { relationType: "affects", semanticLabel: "afecta" },
  },
  objective: {
    activity: { relationType: "relates_to", semanticLabel: "mejora" },
  },
  constraint: {
    activity: { relationType: "relates_to", semanticLabel: "limita" },
  },
  ai: {
    activity: { relationType: "assists", semanticLabel: "asiste" },
  },
};

const defaultRelation: SimEdgeData = {
  relationType: "relates_to",
  semanticLabel: "relaciona",
};

export function inferRelation(source?: SimNode, target?: SimNode): SimEdgeData {
  if (!source || !target) return defaultRelation;
  return relationMatrix[source.data.type]?.[target.data.type] ?? defaultRelation;
}

export function canConnectNodes(source?: SimNode, target?: SimNode) {
  if (!source || !target) return false;
  return Boolean(relationMatrix[source.data.type]?.[target.data.type]);
}

export function createEdgeData(relationType: RelationType, semanticLabel: string): SimEdgeData {
  return { relationType, semanticLabel };
}
