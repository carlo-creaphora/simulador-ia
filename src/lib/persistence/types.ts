import type { EditorMode, SimEdge, SimNode } from "@/lib/simulator/types";

export type TenantProfile = {
  id: string;
  name: string;
  userName: string;
  role: "owner" | "admin" | "member";
};

export type SimulationProjectSummary = {
  id: string;
  tenantId: string;
  name: string;
  sector: string;
  updatedAt: number;
  nodeCount: number;
  edgeCount: number;
};

export type SimulationSnapshot = {
  projectId: string;
  tenantId: string;
  name: string;
  sector: string;
  nodes: SimNode[];
  edges: SimEdge[];
  selectedNodeId: string;
  mode: EditorMode;
  currentLevel: number;
  updatedAt: number;
};
