"use client";

import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowInstance,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { DragEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getDraggedNodeType } from "./NodePalette";
import { SimNode } from "./SimNode";
import { LevelGuide } from "./LevelGuide";
import { BottomIntelligenceBar } from "./BottomIntelligenceBar";
import { levels } from "@/lib/simulator/catalog";
import { getExpectedImpact } from "@/lib/simulator/impact";
import { buildOperationalModel, getModelCompleteness } from "@/lib/simulator/operational-model";
import { canConnectNodes } from "@/lib/simulator/relations";
import { getRuleAssessment, getSemanticHealth, getSimulationStats, getValidationGaps } from "@/lib/simulator/rules";
import type { SimEdge, SimNode as SimNodeModel } from "@/lib/simulator/types";
import { useEditorStore } from "@/store/editor-store";

const nodeTypes = { simNode: SimNode };
const defaultEdgeOptions = {
  style: { stroke: "rgba(226, 232, 240, 0.58)", strokeWidth: 1.8 },
};

export function CanvasWorkspace({ focusSignal }: { focusSignal: number }) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const nodesRef = useRef<SimNodeModel[]>([]);
  const didMountLevelFocusRef = useRef(false);
  const [reactFlow, setReactFlow] = useState<ReactFlowInstance<SimNodeModel, SimEdge> | null>(null);

  const nodes = useEditorStore((state) => state.nodes);
  const edges = useEditorStore((state) => state.edges);
  const currentLevel = useEditorStore((state) => state.currentLevel);
  const createNode = useEditorStore((state) => state.createNode);
  const createStarterModel = useEditorStore((state) => state.createStarterModel);
  const setSelectedNodeId = useEditorStore((state) => state.setSelectedNodeId);
  const onNodesChange = useEditorStore((state) => state.onNodesChange);
  const onEdgesChange = useEditorStore((state) => state.onEdgesChange);
  const onConnect = useEditorStore((state) => state.onConnect);

  const stats = useMemo(() => getSimulationStats(nodes), [nodes]);
  const validation = useMemo(() => getValidationGaps(nodes, stats), [nodes, stats]);
  const expectedImpact = useMemo(() => getExpectedImpact(nodes), [nodes]);
  const semanticHealth = useMemo(() => getSemanticHealth(nodes, edges), [nodes, edges]);
  const ruleAssessment = useMemo(() => getRuleAssessment(nodes, edges), [nodes, edges]);
  const model = useMemo(() => buildOperationalModel(nodes, edges), [nodes, edges]);
  const modelCompleteness = useMemo(() => getModelCompleteness(model), [model]);

  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  useEffect(() => {
    if (!reactFlow || focusSignal === 0) return;
    window.setTimeout(() => reactFlow.fitView({ padding: 0.24, maxZoom: 1, duration: 450 }), 80);
  }, [focusSignal, reactFlow]);

  useEffect(() => {
    if (!reactFlow) return;
    if (!didMountLevelFocusRef.current) {
      didMountLevelFocusRef.current = true;
      return;
    }

    const currentNodes = nodesRef.current;
    if (!currentNodes.length) return;
    const level = levels[currentLevel];
    const levelNodes = currentNodes.filter((node) => level?.nodeTypes.includes(node.data.type));
    if (!levelNodes.length) return;

    window.setTimeout(() => {
      reactFlow.fitView({
        nodes: levelNodes.map((node) => ({ id: node.id })),
        padding: 0.42,
        maxZoom: 1.12,
        duration: 360,
      });
    }, 60);
  }, [currentLevel, reactFlow]);

  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const type = getDraggedNodeType(event);
      if (!type || !reactFlow || !wrapperRef.current) return;
      const bounds = wrapperRef.current.getBoundingClientRect();
      const position = reactFlow.screenToFlowPosition({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      });
      createNode(type, position);
    },
    [createNode, reactFlow],
  );

  return (
    <section ref={wrapperRef} className="relative min-h-0">
      <LevelGuide />

      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        isValidConnection={(connection) => {
          const sourceNode = nodes.find((node) => node.id === connection.source);
          const targetNode = nodes.find((node) => node.id === connection.target);
          return canConnectNodes(sourceNode, targetNode);
        }}
        onInit={setReactFlow}
        onDrop={onDrop}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
        }}
        onNodeClick={(_, node) => setSelectedNodeId(node.id)}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        fitViewOptions={{ padding: 0.24, maxZoom: 1 }}
        className="bg-[#090a0f]"
      >
        <Background color="#ffffff16" gap={24} size={1} variant={BackgroundVariant.Dots} />
        <Controls className="!border-white/10 !bg-black/60 !text-white" />
        <MiniMap
          className="!border !border-white/10 !bg-black/55"
          nodeColor={(node) => {
            const type = node.data.type;
            if (type === "pain") return "#fb7185";
            if (type === "ai") return "#93c5fd";
            if (type === "activity") return "#cbd5e1";
            if (type === "area") return "#38bdf8";
            return "#a1a1aa";
          }}
        />
      </ReactFlow>

      {!nodes.length ? (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <div className="pointer-events-auto max-w-sm rounded-2xl border border-white/12 bg-black/72 p-5 text-center shadow-2xl backdrop-blur-xl">
            <p className="text-sm font-semibold text-white">Canvas vacio</p>
            <p className="mt-2 text-sm leading-6 text-white/58">
              Crea la caja principal para volver a iniciar el mapa con organizacion, area, proceso y actividad base.
            </p>
            <button
              onClick={() => {
                createStarterModel();
                window.setTimeout(() => reactFlow?.fitView({ padding: 0.24, maxZoom: 1, duration: 350 }), 80);
              }}
              className="mt-4 rounded-xl bg-blue-300 px-4 py-2 text-sm font-semibold text-blue-950 transition hover:bg-blue-200"
            >
              Crear caja principal
            </button>
          </div>
        </div>
      ) : null}

      <BottomIntelligenceBar
        nodeCount={nodes.length}
        edgeCount={edges.length}
        stats={stats}
        validation={validation}
        expectedImpact={expectedImpact}
        semanticHealth={semanticHealth}
        modelCompleteness={modelCompleteness}
        ruleAssessment={ruleAssessment}
      />
    </section>
  );
}
