import type { SimNode, SimNodeType } from "./types";

const columns: Record<SimNodeType, number> = {
  organization: 0,
  area: 1,
  process: 2,
  actor: 2,
  input: 3,
  tool: 3,
  rule: 3,
  activity: 4,
  pain: 5,
  objective: 5,
  constraint: 5,
  output: 5,
  ai: 5,
};

const columnOffsets: Partial<Record<SimNodeType, number>> = {
  input: -96,
  tool: 0,
  rule: 96,
  pain: -96,
  objective: 0,
  constraint: 96,
};

export function getAutoLayout(nodes: SimNode[]) {
  const groups = nodes.reduce<Record<number, SimNode[]>>((acc, node) => {
    const column = columns[node.data.type] ?? 4;
    acc[column] = [...(acc[column] ?? []), node];
    return acc;
  }, {});

  return nodes.map((node) => {
    const column = columns[node.data.type] ?? 4;
    const siblings = groups[column] ?? [];
    const index = siblings.findIndex((item) => item.id === node.id);
    const x = 48 + column * 178;
    const y = 120 + index * 116 + (columnOffsets[node.data.type] ?? 0);

    return {
      ...node,
      position: { x, y },
    };
  });
}
