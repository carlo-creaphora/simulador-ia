import type {
  OperationalActivity,
  OperationalEntity,
  OperationalModel,
  OperationalProcess,
  RelationType,
  SimEdge,
  SimNode,
  SimNodeType,
} from "./types";

function toEntity(node: SimNode): OperationalEntity {
  return {
    id: node.id,
    label: node.data.label,
    description: node.data.description,
    nodeType: node.data.type,
  };
}

function nodesOfType(nodes: SimNode[], type: SimNodeType) {
  return nodes.filter((node) => node.data.type === type);
}

function connectedNodeIds({
  nodeId,
  edges,
  nodes,
  relationType,
  nodeType,
}: {
  nodeId: string;
  edges: SimEdge[];
  nodes: SimNode[];
  relationType?: RelationType;
  nodeType?: SimNodeType;
}) {
  const nodeById = new Map(nodes.map((node) => [node.id, node]));

  return edges
    .filter((edge) => edge.source === nodeId || edge.target === nodeId)
    .filter((edge) => !relationType || edge.data?.relationType === relationType)
    .map((edge) => (edge.source === nodeId ? edge.target : edge.source))
    .filter((id) => {
      const node = nodeById.get(id);
      return node && (!nodeType || node.data.type === nodeType);
    });
}

export function buildOperationalModel(nodes: SimNode[], edges: SimEdge[]): OperationalModel {
  const organization = nodesOfType(nodes, "organization")[0];

  const activities: OperationalActivity[] = nodesOfType(nodes, "activity").map((node) => ({
    ...toEntity(node),
    nodeType: "activity",
    areaIds: connectedNodeIds({ nodeId: node.id, edges, nodes, relationType: "executes", nodeType: "area" }),
    actorIds: connectedNodeIds({ nodeId: node.id, edges, nodes, relationType: "executes", nodeType: "actor" }),
    inputIds: connectedNodeIds({ nodeId: node.id, edges, nodes, relationType: "uses", nodeType: "input" }),
    toolIds: connectedNodeIds({ nodeId: node.id, edges, nodes, relationType: "uses", nodeType: "tool" }),
    outputIds: connectedNodeIds({ nodeId: node.id, edges, nodes, relationType: "produces", nodeType: "output" }),
    ruleIds: connectedNodeIds({ nodeId: node.id, edges, nodes, relationType: "applies", nodeType: "rule" }),
    painIds: connectedNodeIds({ nodeId: node.id, edges, nodes, relationType: "affects", nodeType: "pain" }),
    objectiveIds: connectedNodeIds({ nodeId: node.id, edges, nodes, relationType: "relates_to", nodeType: "objective" }),
    constraintIds: connectedNodeIds({ nodeId: node.id, edges, nodes, relationType: "relates_to", nodeType: "constraint" }),
    interventionIds: connectedNodeIds({ nodeId: node.id, edges, nodes, relationType: "assists", nodeType: "ai" }),
    metrics: node.data.metrics,
    flags: node.data.flags,
    painLevel: node.data.painLevel,
  }));

  const processes: OperationalProcess[] = nodesOfType(nodes, "process").map((node) => ({
    ...toEntity(node),
    nodeType: "process",
    areaIds: connectedNodeIds({ nodeId: node.id, edges, nodes, relationType: "participates_in", nodeType: "area" }),
    activityIds: connectedNodeIds({ nodeId: node.id, edges, nodes, relationType: "contains", nodeType: "activity" }),
    outputIds: connectedNodeIds({ nodeId: node.id, edges, nodes, relationType: "produces", nodeType: "output" }),
  }));

  return {
    organization: organization ? toEntity(organization) : undefined,
    areas: nodesOfType(nodes, "area").map(toEntity),
    processes,
    activities,
    actors: nodesOfType(nodes, "actor").map(toEntity),
    inputs: nodesOfType(nodes, "input").map(toEntity),
    tools: nodesOfType(nodes, "tool").map(toEntity),
    outputs: nodesOfType(nodes, "output").map(toEntity),
    rules: nodesOfType(nodes, "rule").map(toEntity),
    pains: nodesOfType(nodes, "pain").map(toEntity),
    objectives: nodesOfType(nodes, "objective").map(toEntity),
    constraints: nodesOfType(nodes, "constraint").map(toEntity),
    interventions: nodesOfType(nodes, "ai").map(toEntity),
  };
}

export function getModelCompleteness(model: OperationalModel) {
  const activitiesWithInputs = model.activities.filter((activity) => activity.inputIds.length > 0);
  const activitiesWithTools = model.activities.filter((activity) => activity.toolIds.length > 0);
  const activitiesWithRules = model.activities.filter((activity) => activity.ruleIds.length > 0);
  const activitiesWithPain = model.activities.filter((activity) => activity.painIds.length > 0 || activity.painLevel === "alto");

  return {
    activitiesWithInputs: activitiesWithInputs.length,
    activitiesWithTools: activitiesWithTools.length,
    activitiesWithRules: activitiesWithRules.length,
    activitiesWithPain: activitiesWithPain.length,
    totalActivities: model.activities.length,
  };
}
