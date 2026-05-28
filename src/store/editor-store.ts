import {
  Connection,
  EdgeChange,
  NodeChange,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
} from "@xyflow/react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  createProjectId,
  localTenant,
  readProjectIndex,
  readProjectSnapshot,
  saveProjectSnapshot,
} from "@/lib/persistence/local-projects";
import type { SimulationProjectSummary, SimulationSnapshot } from "@/lib/persistence/types";
import { nodeMeta } from "@/lib/simulator/catalog";
import { calculateImpact } from "@/lib/simulator/impact";
import { initialEdges, initialNodes } from "@/lib/simulator/initial-state";
import { createHumanResourcesDemo } from "@/lib/simulator/hr-demo";
import { getAutoLayout } from "@/lib/simulator/layout";
import { matchPatterns } from "@/lib/simulator/patterns";
import { canConnectNodes, createEdgeData, inferRelation } from "@/lib/simulator/relations";
import type { EditorMode, SimEdge, SimNode, SimNodeData, SimNodeType } from "@/lib/simulator/types";

type EditorStore = {
  tenantId: string;
  tenantName: string;
  tenantRole: "owner" | "admin" | "member";
  userName: string;
  projectId: string;
  projectName: string;
  projectSector: string;
  projectDirty: boolean;
  isEnrichingNarrative: boolean;
  projects: SimulationProjectSummary[];
  nodes: SimNode[];
  edges: SimEdge[];
  selectedNodeId: string;
  mode: EditorMode;
  currentLevel: number;
  lastSavedAt: number | null;
  hasHydrated: boolean;
  setMode: (mode: EditorMode) => void;
  setCurrentLevel: (level: number) => void;
  setSelectedNodeId: (nodeId: string) => void;
  setHasHydrated: (hasHydrated: boolean) => void;
  updateWorkspaceMeta: (patch: Partial<Pick<EditorStore, "tenantName" | "tenantRole" | "userName" | "projectName" | "projectSector">>) => void;
  hydrateProjectCatalog: () => void;
  saveCurrentProject: () => void;
  createProject: () => void;
  loadProject: (projectId: string) => void;
  loadHumanResourcesDemo: () => void;
  createStarterModel: () => void;
  onNodesChange: (changes: NodeChange<SimNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<SimEdge>[]) => void;
  onConnect: (connection: Connection) => void;
  createNode: (type: SimNodeType, position?: { x: number; y: number }) => string;
  createConnectedNode: (sourceNodeId: string, type: SimNodeType) => string | null;
  updateNode: (nodeId: string, patch: Partial<SimNodeData>) => void;
  layoutCanvas: () => void;
  suggestAi: () => SimNode[];
  enrichRecommendations: () => Promise<void>;
  resetSimulation: () => void;
};

const now = () => Date.now();
const defaultProjectId = "project-demo";

function cleanNodesForStorage(nodes: SimNode[]): SimNode[] {
  return nodes.map((node) => ({
    id: node.id,
    type: node.type,
    position: node.position,
    data: node.data,
  }));
}

function cleanEdgesForStorage(edges: SimEdge[]): SimEdge[] {
  return edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    sourceHandle: edge.sourceHandle,
    targetHandle: edge.targetHandle,
    label: edge.label,
    data: edge.data,
    animated: edge.animated,
    className: edge.className,
  }));
}

function createSnapshot(state: EditorStore, updatedAt = now()): SimulationSnapshot {
  return {
    projectId: state.projectId,
    tenantId: state.tenantId,
    name: state.projectName,
    sector: state.projectSector,
    nodes: cleanNodesForStorage(state.nodes),
    edges: cleanEdgesForStorage(state.edges),
    selectedNodeId: state.selectedNodeId,
    mode: state.mode,
    currentLevel: state.currentLevel,
    updatedAt,
  };
}

function saveStateSnapshot(state: EditorStore, updatedAt = now()) {
  return saveProjectSnapshot(createSnapshot(state, updatedAt));
}

export const useEditorStore = create<EditorStore>()(
  persist(
    (set, get) => ({
      tenantId: localTenant.id,
      tenantName: localTenant.name,
      tenantRole: localTenant.role,
      userName: localTenant.userName,
      projectId: defaultProjectId,
      projectName: "Simulacion inicial",
      projectSector: "General",
      projectDirty: false,
      isEnrichingNarrative: false,
      projects: [],
      nodes: initialNodes,
      edges: initialEdges,
      selectedNodeId: "activity-1",
      mode: "build",
      currentLevel: 3,
      lastSavedAt: null,
      hasHydrated: false,
      setMode: (mode) => set({ mode, lastSavedAt: now(), projectDirty: true }),
      setCurrentLevel: (currentLevel) => set({ currentLevel, lastSavedAt: now(), projectDirty: true }),
      setSelectedNodeId: (selectedNodeId) => set({ selectedNodeId }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      updateWorkspaceMeta: (patch) =>
        set({
          ...patch,
          lastSavedAt: now(),
          projectDirty: true,
        }),
      hydrateProjectCatalog: () => {
        const projects = readProjectIndex();
        set({ projects });
      },
      saveCurrentProject: () => {
        const updatedAt = now();
        const projects = saveStateSnapshot(get(), updatedAt);
        set({ projects, lastSavedAt: updatedAt, projectDirty: false });
      },
      createProject: () => {
        const currentUpdatedAt = now();
        const savedProjects = saveStateSnapshot(get(), currentUpdatedAt);
        const projectNumber = savedProjects.length + 1;
        const updatedAt = now();
        const projectId = createProjectId();

        set({
          projectId,
          projectName: `Simulacion ${projectNumber}`,
          projectSector: "General",
          nodes: initialNodes,
          edges: initialEdges,
          selectedNodeId: "activity-1",
          mode: "build",
          currentLevel: 3,
          lastSavedAt: updatedAt,
          projectDirty: true,
        });

        const projects = saveStateSnapshot(get(), updatedAt);
        set({ projects, projectDirty: false });
      },
      loadProject: (projectId) => {
        if (projectId === get().projectId) return;

        const currentUpdatedAt = now();
        const savedProjects = saveStateSnapshot(get(), currentUpdatedAt);
        const snapshot = readProjectSnapshot(projectId);
        if (!snapshot) {
          set({ projects: savedProjects, lastSavedAt: currentUpdatedAt, projectDirty: false });
          return;
        }

        set({
          projectId: snapshot.projectId,
          projectName: snapshot.name,
          projectSector: snapshot.sector,
          nodes: cleanNodesForStorage(snapshot.nodes),
          edges: cleanEdgesForStorage(snapshot.edges),
          selectedNodeId: snapshot.selectedNodeId,
          mode: snapshot.mode,
          currentLevel: snapshot.currentLevel,
          lastSavedAt: snapshot.updatedAt,
          projectDirty: false,
          projects: readProjectIndex(),
        });
      },
      loadHumanResourcesDemo: () => {
        const currentUpdatedAt = now();
        saveStateSnapshot(get(), currentUpdatedAt);

        const updatedAt = now();
        const { nodes, edges } = createHumanResourcesDemo();

        set({
          projectId: "project-demo-rrhh",
          projectName: "Demo Recursos Humanos",
          projectSector: "Recursos Humanos",
          tenantName: "Madecentro demo",
          userName: "Gerente de Talento Humano",
          nodes,
          edges,
          selectedNodeId: "activity-screening",
          mode: "build",
          currentLevel: 4,
          lastSavedAt: updatedAt,
          projectDirty: true,
        });

        const projects = saveStateSnapshot(get(), updatedAt);
        set({ projects, projectDirty: false });
      },
      createStarterModel: () =>
        set({
          nodes: initialNodes,
          edges: initialEdges,
          selectedNodeId: "activity-1",
          mode: "build",
          currentLevel: 3,
          lastSavedAt: now(),
          projectDirty: true,
        }),
      onNodesChange: (changes) =>
        set(() => {
          const nodes = applyNodeChanges(changes, get().nodes);
          const selectedNodeId = nodes.some((node) => node.id === get().selectedNodeId)
            ? get().selectedNodeId
            : (nodes[0]?.id ?? "");

          return {
            nodes,
            selectedNodeId,
            lastSavedAt: now(),
            projectDirty: true,
          };
        }),
      onEdgesChange: (changes) =>
        set({
          edges: applyEdgeChanges(changes, get().edges),
          lastSavedAt: now(),
          projectDirty: true,
        }),
      onConnect: (connection) =>
        set(() => {
          const sourceNode = get().nodes.find((node) => node.id === connection.source);
          const targetNode = get().nodes.find((node) => node.id === connection.target);
          if (!canConnectNodes(sourceNode, targetNode)) return {};
          const relation = inferRelation(sourceNode, targetNode);

          return {
            edges: addEdge(
              {
                ...connection,
                label: relation.semanticLabel,
                data: relation,
                animated: get().mode === "simulate",
                className: "text-white",
              },
              get().edges,
            ),
            lastSavedAt: now(),
            projectDirty: true,
          };
        }),
      createNode: (type, position = { x: 460 + Math.random() * 180, y: 260 + Math.random() * 160 }) => {
        const meta = nodeMeta[type];
        const id = `${type}-${crypto.randomUUID()}`;
        const node: SimNode = {
          id,
          type: "simNode",
          position,
          data: {
            type,
            label: meta.label,
            subtitle: meta.defaultSubtitle,
            description: meta.description,
            status: type === "activity" ? "draft" : "ready",
            flags:
              type === "activity"
                ? {
                    manual: true,
                    repetitive: false,
                    unstructured: false,
                    humanReview: true,
                    rulesDriven: false,
                    needsRouting: false,
                    knowledgeLookup: false,
                    generatesText: false,
                  }
                : undefined,
            metrics:
              type === "activity"
                ? { volume: "300/mes", time: "10 min", people: "1", hourlyCost: "18" }
                : undefined,
          },
        };

        set({ nodes: [...get().nodes, node], selectedNodeId: id, lastSavedAt: now(), projectDirty: true });
        return id;
      },
      createConnectedNode: (sourceNodeId, type) => {
        const sourceNode = get().nodes.find((node) => node.id === sourceNodeId);
        if (!sourceNode) return null;

        const targetId = get().createNode(type, {
          x: sourceNode.position.x + 280,
          y: sourceNode.position.y + 80,
        });
        const targetNode = get().nodes.find((node) => node.id === targetId);
        const relation = inferRelation(sourceNode, targetNode);
        const edge: SimEdge = {
          id: `edge-${sourceNode.id}-${targetId}`,
          source: sourceNode.id,
          target: targetId,
          label: relation.semanticLabel,
          data: relation,
          animated: get().mode === "simulate",
        };

        set({
          edges: addEdge(edge, get().edges),
          selectedNodeId: targetId,
          lastSavedAt: now(),
          projectDirty: true,
        });
        return targetId;
      },
      updateNode: (nodeId, patch) =>
        set({
          nodes: get().nodes.map((node) =>
            node.id === nodeId
              ? {
                  ...node,
                  data: { ...node.data, ...patch },
                }
              : node,
          ),
          lastSavedAt: now(),
          projectDirty: true,
        }),
      layoutCanvas: () =>
        set({
          nodes: getAutoLayout(get().nodes),
          lastSavedAt: now(),
          projectDirty: true,
        }),
      suggestAi: () => {
        const matches = matchPatterns(get().nodes, get().edges);

        if (!matches.length) {
          set({ mode: "simulate", currentLevel: 6, lastSavedAt: now(), projectDirty: true });
          return [];
        }

        const recommendations = matches.slice(0, 4).map((match, index): SimNode => {
          const id = `ai-${match.pattern.slug}-${match.targetActivity.id}`;
          return {
            id,
            type: "simNode",
            position: {
              x: match.targetActivity.position.x + 24 + (index % 2) * 250,
              y: match.targetActivity.position.y + 165 + Math.floor(index / 2) * 118,
            },
            data: {
              type: "ai",
              label: match.pattern.shortName,
              subtitle: `${match.score} pts | ${match.pattern.complexity}`,
              description: match.pattern.description,
              status: "ready",
              metrics: { time: match.pattern.impactRange },
              ai: {
                patternSlug: match.pattern.slug,
                targetActivityId: match.targetActivity.id,
                score: match.score,
                impactRange: match.pattern.impactRange,
                complexity: match.pattern.complexity,
                rationale: match.rationale,
                humanRole: match.pattern.humanRole,
                evidence: match.evidence,
                missing: match.missing,
                riskNotes: match.riskNotes,
                impact: calculateImpact(match.targetActivity, match.pattern),
              },
            },
          };
        });

        const recommendationById = new Map(recommendations.map((node) => [node.id, node]));
        const existingNodeIds = new Set(get().nodes.map((node) => node.id));
        const nextNodes = [
          ...get().nodes.map((node) => {
            const updatedRecommendation = recommendationById.get(node.id);
            return updatedRecommendation
              ? {
                  ...updatedRecommendation,
                  position: node.position,
                  selected: node.selected,
                }
              : node;
          }),
          ...recommendations.filter((node) => !existingNodeIds.has(node.id)),
        ];

        const existingEdgeIds = new Set(get().edges.map((edge) => edge.id));
        const aiEdges = matches.slice(0, 4).map(
          (match): SimEdge => ({
            id: `edge-ai-${match.pattern.slug}-${match.targetActivity.id}`,
            source: `ai-${match.pattern.slug}-${match.targetActivity.id}`,
            target: match.targetActivity.id,
            label: "asiste",
            data: createEdgeData("assists", "asiste"),
            animated: true,
          }),
        );

        set({
          mode: "simulate",
          currentLevel: 6,
          nodes: nextNodes,
          edges: [...get().edges, ...aiEdges.filter((edge) => !existingEdgeIds.has(edge.id))],
          selectedNodeId: recommendations[0]?.id ?? get().selectedNodeId,
          lastSavedAt: now(),
          projectDirty: true,
        });

        return nextNodes.filter((node) => node.data.type === "ai" && node.data.ai);
      },
      enrichRecommendations: async () => {
        const recommendations = get().nodes.filter((node) => node.data.type === "ai" && node.data.ai);
        if (!recommendations.length) return;

        set({ isEnrichingNarrative: true });

        try {
          const response = await fetch("/api/llm/recommendation", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              nodes: get().nodes,
              edges: get().edges,
              project: {
                name: get().projectName,
                sector: get().projectSector,
                tenantName: get().tenantName,
              },
            }),
          });
          const payload = await response.json();

          set({
            nodes: get().nodes.map((node) => {
              const narrative = payload.narratives?.[node.id];
              if (!narrative || !node.data.ai) return node;

              return {
                ...node,
                data: {
                  ...node.data,
                  ai: {
                    ...node.data.ai,
                    narrative,
                  },
                },
              };
            }),
            lastSavedAt: now(),
            projectDirty: true,
          });
        } finally {
          set({ isEnrichingNarrative: false });
        }
      },
      resetSimulation: () =>
        set({
          nodes: initialNodes,
          edges: initialEdges,
          selectedNodeId: "activity-1",
          mode: "build",
          currentLevel: 3,
          lastSavedAt: now(),
          projectDirty: true,
        }),
    }),
    {
      name: "simulador-ia-editor-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        nodes: cleanNodesForStorage(state.nodes),
        edges: cleanEdgesForStorage(state.edges),
        tenantId: state.tenantId,
        tenantName: state.tenantName,
        tenantRole: state.tenantRole,
        userName: state.userName,
        projectId: state.projectId,
        projectName: state.projectName,
        projectSector: state.projectSector,
        projectDirty: state.projectDirty,
        isEnrichingNarrative: state.isEnrichingNarrative,
        selectedNodeId: state.selectedNodeId,
        mode: state.mode,
        currentLevel: state.currentLevel,
        lastSavedAt: state.lastSavedAt,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        state.nodes = cleanNodesForStorage(state.nodes);
        state.edges = cleanEdgesForStorage(state.edges);
        state.setHasHydrated(true);
      },
    },
  ),
);
