"use client";

import { Bot, BriefcaseBusiness, Grip, PlusCircle } from "lucide-react";
import type { DragEvent } from "react";
import clsx from "clsx";
import { nodeMeta, palette } from "@/lib/simulator/catalog";
import type { SimNodeType } from "@/lib/simulator/types";
import { useEditorStore } from "@/store/editor-store";

export function NodePalette() {
  const createNode = useEditorStore((state) => state.createNode);
  const createStarterModel = useEditorStore((state) => state.createStarterModel);
  const nodes = useEditorStore((state) => state.nodes);
  const tenantName = useEditorStore((state) => state.tenantName);
  const tenantRole = useEditorStore((state) => state.tenantRole);
  const userName = useEditorStore((state) => state.userName);
  const projectName = useEditorStore((state) => state.projectName);
  const projectSector = useEditorStore((state) => state.projectSector);
  const updateWorkspaceMeta = useEditorStore((state) => state.updateWorkspaceMeta);

  return (
    <aside className="flex min-h-0 flex-col overflow-hidden border-r border-white/10 bg-white/[0.035]">
      <div className="border-b border-white/10 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/38">Bloques</p>
        <p className="mt-2 text-sm text-white/68">Arrastra elementos al canvas o haz clic para agregarlos.</p>
        {!nodes.length ? (
          <button
            onClick={createStarterModel}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-300 px-3 py-2 text-sm font-semibold text-blue-950 transition hover:bg-blue-200"
          >
            <PlusCircle size={16} />
            Crear caja principal
          </button>
        ) : null}
      </div>

      <div className="grid gap-2 overflow-y-auto p-3">
        {palette.map((type) => {
          const meta = nodeMeta[type];
          const Icon = meta.icon;
          return (
            <button
              key={type}
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData("application/sim-node", type);
                event.dataTransfer.effectAllowed = "move";
              }}
              onClick={() => createNode(type)}
              className="group flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.045] p-3 text-left transition hover:border-white/24 hover:bg-white/[0.075]"
            >
              <span className={clsx("flex h-9 w-9 items-center justify-center rounded-lg border", meta.accent)}>
                <Icon size={17} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{meta.label}</span>
                <span className="block truncate text-xs text-white/44">{meta.description}</span>
              </span>
              <Grip className="text-white/24 group-hover:text-white/60" size={16} />
            </button>
          );
        })}
      </div>

      <div className="mt-auto space-y-3 border-t border-white/10 p-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-white/82">
            <BriefcaseBusiness size={16} />
            Espacio de trabajo
          </div>
          <div className="mt-3 space-y-2">
            <WorkspaceInput
              label="Organizacion"
              value={tenantName}
              onChange={(tenantName) => updateWorkspaceMeta({ tenantName })}
            />
            <WorkspaceInput
              label="Usuario"
              value={userName}
              onChange={(userName) => updateWorkspaceMeta({ userName })}
            />
            <WorkspaceInput
              label="Proyecto"
              value={projectName}
              onChange={(projectName) => updateWorkspaceMeta({ projectName })}
            />
            <WorkspaceInput
              label="Sector"
              value={projectSector}
              onChange={(projectSector) => updateWorkspaceMeta({ projectSector })}
            />
            <div className="rounded-lg border border-white/10 bg-black/20 px-3 py-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/34">Sesion</p>
              <p className="mt-1 text-xs capitalize text-white/72">{tenantRole} demo</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-blue-300/20 bg-blue-300/10 p-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-blue-100">
            <Bot size={16} />
            Copiloto local
          </div>
          <p className="mt-2 text-xs leading-5 text-blue-50/62">
            Las primeras sugerencias salen de reglas locales. Luego conectaremos ranking y narrativa con LLM.
          </p>
        </div>
      </div>
    </aside>
  );
}

function WorkspaceInput({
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
      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/34">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full rounded-lg border border-white/10 bg-black/24 px-3 py-2 text-xs text-white/76 outline-none transition focus:border-blue-300/60"
      />
    </label>
  );
}

export function getDraggedNodeType(event: DragEvent) {
  return event.dataTransfer.getData("application/sim-node") as SimNodeType;
}
