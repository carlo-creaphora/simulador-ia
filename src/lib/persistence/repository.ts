import type { SimulationProjectSummary, SimulationSnapshot, TenantProfile } from "./types";

export type SimulationRepository = {
  getTenant: () => Promise<TenantProfile>;
  listProjects: (tenantId: string) => Promise<SimulationProjectSummary[]>;
  getProject: (projectId: string) => Promise<SimulationSnapshot | null>;
  saveProject: (snapshot: SimulationSnapshot) => Promise<SimulationProjectSummary[]>;
};
