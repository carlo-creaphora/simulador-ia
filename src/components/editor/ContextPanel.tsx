"use client";

import { Plus, Zap } from "lucide-react";
import clsx from "clsx";
import { nodeMeta } from "@/lib/simulator/catalog";
import { formatHours, formatMoney, formatMonths, formatPercent } from "@/lib/simulator/impact";
import type { PainLevel, SimNodeData, SimNodeType } from "@/lib/simulator/types";
import { useEditorStore } from "@/store/editor-store";

const activityFlags = [
  ["manual", "Manual"],
  ["repetitive", "Repetitiva"],
  ["unstructured", "Texto/docs"],
  ["humanReview", "Revision humana"],
  ["rulesDriven", "Reglas"],
  ["needsRouting", "Enrutamiento"],
  ["knowledgeLookup", "Consulta interna"],
  ["generatesText", "Redacta"],
] as const;

const painLevels: PainLevel[] = ["bajo", "medio", "alto"];

export function ContextPanel() {
  const nodes = useEditorStore((state) => state.nodes);
  const edges = useEditorStore((state) => state.edges);
  const selectedNodeId = useEditorStore((state) => state.selectedNodeId);
  const updateNode = useEditorStore((state) => state.updateNode);
  const createConnectedNode = useEditorStore((state) => state.createConnectedNode);
  const selectedNode = nodes.find((node) => node.id === selectedNodeId);

  const updateSelected = (patch: Partial<SimNodeData>) => {
    if (selectedNode) updateNode(selectedNode.id, patch);
  };

  return (
    <aside className="min-h-0 overflow-y-auto border-l border-white/10 bg-white/[0.035]">
      <div className="border-b border-white/10 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/38">Panel</p>
        <p className="mt-2 text-sm text-white/68">Edita el nodo seleccionado sin romper el mapa.</p>
      </div>

      {selectedNode ? (
        <div className="space-y-5 p-4">
          <NodeIdentity type={selectedNode.data.type} id={selectedNode.id} />

          <QuickActions
            type={selectedNode.data.type}
            onCreate={(nodeType) => createConnectedNode(selectedNode.id, nodeType)}
          />

          <RelationList
            nodeId={selectedNode.id}
            nodes={nodes}
            edges={edges}
          />

          <label className="block">
            <span className="text-xs font-medium text-white/54">Nombre</span>
            <input
              value={selectedNode.data.label}
              onChange={(event) => updateSelected({ label: event.target.value })}
              className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none transition focus:border-blue-300/70"
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-white/54">Subtitulo</span>
            <input
              value={selectedNode.data.subtitle}
              onChange={(event) => updateSelected({ subtitle: event.target.value })}
              className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none transition focus:border-blue-300/70"
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-white/54">Descripcion</span>
            <textarea
              value={selectedNode.data.description ?? ""}
              onChange={(event) => updateSelected({ description: event.target.value })}
              rows={4}
              className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none transition focus:border-blue-300/70"
            />
          </label>

          {selectedNode.data.type === "activity" ? (
            <div className="rounded-2xl border border-white/10 bg-black/24 p-4">
              <p className="text-sm font-semibold">Datos de simulacion</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <MetricInput
                  label="Volumen"
                  value={selectedNode.data.metrics?.volume ?? ""}
                  onChange={(volume) => updateSelected({ metrics: { ...selectedNode.data.metrics, volume } })}
                />
                <MetricInput
                  label="Tiempo/caso"
                  value={selectedNode.data.metrics?.time ?? ""}
                  onChange={(time) => updateSelected({ metrics: { ...selectedNode.data.metrics, time } })}
                />
                <MetricInput
                  label="Personas"
                  value={selectedNode.data.metrics?.people ?? ""}
                  onChange={(people) => updateSelected({ metrics: { ...selectedNode.data.metrics, people } })}
                />
                <MetricInput
                  label="Costo/hora"
                  value={selectedNode.data.metrics?.hourlyCost ?? ""}
                  onChange={(hourlyCost) => updateSelected({ metrics: { ...selectedNode.data.metrics, hourlyCost } })}
                />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {activityFlags.map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() =>
                      updateSelected({
                        flags: {
                          ...selectedNode.data.flags,
                          [key]: !selectedNode.data.flags?.[key],
                        },
                      })
                    }
                    className={clsx(
                      "rounded-lg border px-3 py-2 text-xs transition",
                      selectedNode.data.flags?.[key]
                        ? "border-blue-300/60 bg-blue-300/15 text-blue-100"
                        : "border-white/10 bg-white/5 text-white/50",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {painLevels.map((level) => (
                  <button
                    key={level}
                    onClick={() => updateSelected({ painLevel: level, status: level === "alto" ? "candidate" : "ready" })}
                    className={clsx(
                      "rounded-lg border px-3 py-2 text-xs capitalize transition",
                      selectedNode.data.painLevel === level
                        ? "border-rose-300/70 bg-rose-300/15 text-rose-100"
                        : "border-white/10 bg-white/5 text-white/50",
                    )}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {selectedNode.data.type === "ai" ? (
            <div className="rounded-2xl border border-blue-300/20 bg-blue-300/10 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-blue-100">
                <Zap size={16} />
                Intervencion sugerida
              </div>
              <p className="mt-2 text-xs leading-5 text-blue-50/62">
                Esta propuesta sale del primer matcher local de patrones. El siguiente motor la convertira en costo,
                esfuerzo y escenarios.
              </p>
              {selectedNode.data.ai ? (
                <div className="mt-4 space-y-3 text-xs text-blue-50/70">
                  <div className="grid grid-cols-2 gap-2">
                    <MetricPill label="Score" value={`${selectedNode.data.ai.score}`} />
                    <MetricPill label="Complejidad" value={selectedNode.data.ai.complexity} />
                  </div>
                  <div>
                    <p className="font-semibold text-blue-50">Por que aplica</p>
                    <p className="mt-1 leading-5">{selectedNode.data.ai.rationale}</p>
                  </div>
                  {selectedNode.data.ai.evidence?.length ? (
                    <EvidenceList title="Evidencia detectada" items={selectedNode.data.ai.evidence} tone="blue" />
                  ) : null}
                  {selectedNode.data.ai.missing?.length ? (
                    <EvidenceList title="Para afinar" items={selectedNode.data.ai.missing} tone="amber" />
                  ) : null}
                  {selectedNode.data.ai.riskNotes?.length ? (
                    <EvidenceList title="Riesgos" items={selectedNode.data.ai.riskNotes} tone="rose" />
                  ) : null}
                  <div>
                    <p className="font-semibold text-blue-50">Rol humano</p>
                    <p className="mt-1 leading-5">{selectedNode.data.ai.humanRole}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-blue-50">Impacto inicial</p>
                    <p className="mt-1 leading-5">{selectedNode.data.ai.impactRange}</p>
                  </div>
                  {selectedNode.data.ai.narrative ? (
                    <div className="rounded-xl border border-violet-200/20 bg-violet-300/10 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold text-violet-50">Narrativa contextual</p>
                        <span className="rounded-md bg-white/8 px-2 py-1 text-[10px] uppercase tracking-[0.12em] text-violet-50/52">
                          {selectedNode.data.ai.narrative.provider}
                        </span>
                      </div>
                      <p className="mt-2 leading-5 text-violet-50/70">{selectedNode.data.ai.narrative.executiveSummary}</p>
                      <p className="mt-2 leading-5 text-violet-50/58">{selectedNode.data.ai.narrative.implementationLogic}</p>
                    </div>
                  ) : null}
                  {selectedNode.data.ai.impact ? (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-blue-200/15 bg-black/18 p-3">
                        <p className="font-semibold text-blue-50">Escenarios</p>
                        <div className="mt-3 space-y-2">
                          {selectedNode.data.ai.impact.scenarios.map((scenario) => (
                            <div
                              key={scenario.type}
                              className="grid grid-cols-[1fr_auto] gap-2 rounded-lg border border-white/8 bg-white/6 px-3 py-2"
                            >
                              <div>
                                <p className="capitalize text-blue-50">{scenario.type}</p>
                                <p className="mt-1 text-[11px] text-blue-50/52">
                                  {formatPercent(scenario.reductionPercent)} menos tiempo
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-blue-50">{formatHours(scenario.hoursSaved)}</p>
                                <p className="mt-1 text-[11px] text-blue-50/52">
                                  neto {formatMoney(scenario.netMonthlyImpact)}
                                </p>
                              </div>
                              <div className="col-span-2 grid grid-cols-3 gap-1.5 text-[11px] text-blue-50/52">
                                <span>Impl. {formatMoney(scenario.setupCost)}</span>
                                <span>IA/mes {formatMoney(scenario.aiMonthlyCost)}</span>
                                <span>Payback {formatMonths(scenario.paybackMonths)}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-xl border border-blue-200/15 bg-black/18 p-3">
                        <p className="font-semibold text-blue-50">Matriz de costo</p>
                        <p className="mt-1 text-[11px] leading-4 text-blue-50/50">
                          {selectedNode.data.ai.impact.toolCostEstimate.basis}
                        </p>
                        <div className="mt-3 space-y-2">
                          {selectedNode.data.ai.impact.toolCostEstimate.components.slice(0, 4).map((component) => (
                            <div key={component.component} className="rounded-lg border border-white/8 bg-white/6 px-3 py-2">
                              <div className="flex items-center justify-between gap-3">
                                <p className="text-blue-50">{component.component}</p>
                                <p className="text-blue-50">{formatMoney(component.monthlyExpected)}/mes</p>
                              </div>
                              <p className="mt-1 text-[11px] text-blue-50/46">{component.assumption}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="p-4 text-sm text-white/50">Selecciona un nodo para editarlo.</div>
      )}
    </aside>
  );
}

function RelationList({
  nodeId,
  nodes,
  edges,
}: {
  nodeId: string;
  nodes: ReturnType<typeof useEditorStore.getState>["nodes"];
  edges: ReturnType<typeof useEditorStore.getState>["edges"];
}) {
  const relations = edges
    .filter((edge) => edge.source === nodeId || edge.target === nodeId)
    .map((edge) => {
      const isSource = edge.source === nodeId;
      const otherNode = nodes.find((node) => node.id === (isSource ? edge.target : edge.source));
      return {
        id: edge.id,
        direction: isSource ? "hacia" : "desde",
        label: edge.data?.semanticLabel ?? String(edge.label ?? "relaciona"),
        otherLabel: otherNode?.data.label ?? "Nodo",
        otherType: otherNode?.data.type,
      };
    });

  if (!relations.length) return null;

  return (
    <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/38">Relaciones</p>
      <div className="mt-3 space-y-2">
        {relations.slice(0, 6).map((relation) => (
          <div key={relation.id} className="rounded-lg border border-white/8 bg-white/5 px-3 py-2">
            <p className="text-xs text-white/72">
              <span className="text-white/38">{relation.direction}</span>{" "}
              <span className="font-semibold text-white">{relation.otherLabel}</span>
            </p>
            <p className="mt-1 text-[11px] text-blue-100/58">{relation.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function EvidenceList({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone: "blue" | "amber" | "rose";
}) {
  const toneClass = {
    blue: "border-blue-200/15 bg-blue-50/8 text-blue-50/70",
    amber: "border-amber-200/20 bg-amber-200/8 text-amber-50/72",
    rose: "border-rose-200/20 bg-rose-200/8 text-rose-50/72",
  }[tone];

  return (
    <div className={clsx("rounded-xl border p-3", toneClass)}>
      <p className="font-semibold text-white">{title}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {items.map((item) => (
          <span key={item} className="rounded-md bg-white/8 px-2 py-1 text-[11px]">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

function QuickActions({
  type,
  onCreate,
}: {
  type: SimNodeType;
  onCreate: (nodeType: SimNodeType) => void;
}) {
  const actions = getQuickActions(type);

  if (!actions.length) return null;

  return (
    <div className="rounded-2xl border border-white/10 bg-black/20 p-3">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/38">Acciones rapidas</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {actions.map((action) => (
          <button
            key={action.type}
            onClick={() => onCreate(action.type)}
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-left text-xs text-white/66 transition hover:border-blue-300/50 hover:bg-blue-300/10 hover:text-blue-50"
          >
            <Plus size={14} />
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function getQuickActions(type: SimNodeType) {
  const actions: Partial<Record<SimNodeType, Array<{ label: string; type: SimNodeType }>>> = {
    organization: [
      { label: "Agregar area", type: "area" },
      { label: "Agregar proceso", type: "process" },
    ],
    area: [
      { label: "Agregar proceso", type: "process" },
      { label: "Agregar actividad", type: "activity" },
    ],
    process: [
      { label: "Agregar actividad", type: "activity" },
      { label: "Agregar actor", type: "actor" },
      { label: "Agregar entregable", type: "output" },
    ],
    activity: [
      { label: "Agregar insumo", type: "input" },
      { label: "Agregar herramienta", type: "tool" },
      { label: "Agregar regla", type: "rule" },
      { label: "Agregar dolor", type: "pain" },
      { label: "Agregar objetivo", type: "objective" },
      { label: "Agregar entregable", type: "output" },
    ],
  };

  return actions[type] ?? [];
}

function MetricInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-[10px] uppercase tracking-[0.12em] text-white/36">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full rounded-lg border border-white/10 bg-black/30 px-2 py-2 text-xs outline-none transition focus:border-blue-300/70"
      />
    </label>
  );
}

function MetricPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-blue-200/15 bg-blue-50/8 px-3 py-2">
      <p className="text-[10px] uppercase tracking-[0.14em] text-blue-50/40">{label}</p>
      <p className="mt-1 capitalize text-blue-50">{value}</p>
    </div>
  );
}

function NodeIdentity({ type, id }: { type: SimNodeData["type"]; id: string }) {
  const meta = nodeMeta[type];
  const Icon = meta.icon;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
      <div className="flex items-center gap-3">
        <span className={clsx("flex h-10 w-10 items-center justify-center rounded-lg border", meta.accent)}>
          <Icon size={18} />
        </span>
        <div>
          <p className="text-sm font-semibold">{meta.label}</p>
          <p className="text-xs text-white/46">{id.slice(0, 18)}</p>
        </div>
      </div>
    </div>
  );
}
