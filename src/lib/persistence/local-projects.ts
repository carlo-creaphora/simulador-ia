import type { SimulationProjectSummary, SimulationSnapshot, TenantProfile } from "./types";
import type { SimulationRepository } from "./repository";

const projectIndexKey = "simulador-ia-project-index-v1";
const projectKeyPrefix = "simulador-ia-project-v1:";

export const localTenant: TenantProfile = {
  id: "tenant-demo-creaphora",
  name: "Organizacion demo",
  userName: "Lider operativo",
  role: "owner",
};

function projectKey(projectId: string) {
  return `${projectKeyPrefix}${projectId}`;
}

function canUseStorage() {
  return typeof window !== "undefined" && Boolean(window.localStorage);
}

export function readProjectIndex(): SimulationProjectSummary[] {
  if (!canUseStorage()) return [];

  try {
    const raw = window.localStorage.getItem(projectIndexKey);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeProjectIndex(projects: SimulationProjectSummary[]) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(projectIndexKey, JSON.stringify(projects));
}

export function readProjectSnapshot(projectId: string): SimulationSnapshot | null {
  if (!canUseStorage()) return null;

  try {
    const raw = window.localStorage.getItem(projectKey(projectId));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveProjectSnapshot(snapshot: SimulationSnapshot) {
  if (!canUseStorage()) return [];

  const summary: SimulationProjectSummary = {
    id: snapshot.projectId,
    tenantId: snapshot.tenantId,
    name: snapshot.name,
    sector: snapshot.sector,
    updatedAt: snapshot.updatedAt,
    nodeCount: snapshot.nodes.length,
    edgeCount: snapshot.edges.length,
  };
  const projects = readProjectIndex();
  const nextProjects = [
    summary,
    ...projects.filter((project) => project.id !== snapshot.projectId),
  ].sort((a, b) => b.updatedAt - a.updatedAt);

  window.localStorage.setItem(projectKey(snapshot.projectId), JSON.stringify(snapshot));
  writeProjectIndex(nextProjects);
  return nextProjects;
}

export function createProjectId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return `project-${crypto.randomUUID()}`;
  return `project-${Date.now()}`;
}

export const localSimulationRepository: SimulationRepository = {
  getTenant: async () => localTenant,
  listProjects: async () => readProjectIndex(),
  getProject: async (projectId) => readProjectSnapshot(projectId),
  saveProject: async (snapshot) => saveProjectSnapshot(snapshot),
};
