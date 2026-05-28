"use client";

import { FileText, LayoutDashboard, Plus, Rows3, RotateCcw, Save, Wand2, Workflow } from "lucide-react";
import clsx from "clsx";
import { useEffect } from "react";
import { useEditorStore } from "@/store/editor-store";
import type { EditorMode } from "@/lib/simulator/types";

const modes: EditorMode[] = ["build", "simulate", "report"];

export function TopBar({ onRunSimulation }: { onRunSimulation: () => Promise<void> }) {
  const mode = useEditorStore((state) => state.mode);
  const lastSavedAt = useEditorStore((state) => state.lastSavedAt);
  const hasHydrated = useEditorStore((state) => state.hasHydrated);
  const tenantName = useEditorStore((state) => state.tenantName);
  const projectId = useEditorStore((state) => state.projectId);
  const projectName = useEditorStore((state) => state.projectName);
  const projectDirty = useEditorStore((state) => state.projectDirty);
  const projects = useEditorStore((state) => state.projects);
  const isEnrichingNarrative = useEditorStore((state) => state.isEnrichingNarrative);
  const setMode = useEditorStore((state) => state.setMode);
  const resetSimulation = useEditorStore((state) => state.resetSimulation);
  const layoutCanvas = useEditorStore((state) => state.layoutCanvas);
  const hydrateProjectCatalog = useEditorStore((state) => state.hydrateProjectCatalog);
  const saveCurrentProject = useEditorStore((state) => state.saveCurrentProject);
  const createProject = useEditorStore((state) => state.createProject);
  const loadProject = useEditorStore((state) => state.loadProject);

  useEffect(() => {
    if (hasHydrated) hydrateProjectCatalog();
  }, [hasHydrated, hydrateProjectCatalog]);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-black/35 px-5 backdrop-blur-xl">
      <div className="flex min-w-[190px] items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/8">
          <LayoutDashboard size={19} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold">Simulador IA</p>
          <p className="truncate text-xs text-white/48">Canvas de implementacion operativa</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/6 p-1">
        {modes.map((item) => (
          <button
            key={item}
            className={clsx(
              "flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition",
              item === "simulate"
                ? mode === item
                  ? "bg-blue-300 text-blue-950"
                  : "bg-blue-300/10 text-blue-100 hover:bg-blue-300/18"
                : mode === item
                  ? "bg-white text-black"
                  : "text-white/64 hover:bg-white/10 hover:text-white",
            )}
            onClick={() => {
              if (item === "simulate") {
                void onRunSimulation();
                return;
              }
              setMode(item);
            }}
          >
            {item === "build" ? (
              <>
                <Workflow size={14} />
                Construir
              </>
            ) : item === "simulate" ? (
              <>
                <Wand2 size={14} />
                {isEnrichingNarrative ? "Simulando" : "Simular IA"}
              </>
            ) : (
              <>
                <FileText size={14} />
                Reporte
              </>
            )}
          </button>
        ))}
      </div>

      <div className="flex min-w-0 items-center gap-2">
        <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-white/6 px-3 py-2 xl:flex">
          <div className="max-w-[140px]">
            <p className="truncate text-[10px] uppercase tracking-[0.14em] text-white/36">{tenantName}</p>
            <p className="truncate text-xs font-semibold text-white/76">{projectName}</p>
          </div>
          <select
            value={projectId}
            onChange={(event) => loadProject(event.target.value)}
            className="max-w-[130px] rounded-lg border border-white/10 bg-black/40 px-2 py-1.5 text-xs text-white/68 outline-none"
            title="Cambiar proyecto"
          >
            <option value={projectId}>{projectName}</option>
            {projects
              .filter((project) => project.id !== projectId)
              .map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
          </select>
        </div>
        <p className="hidden whitespace-nowrap text-xs text-white/42 2xl:block">
          {projectDirty
            ? "Cambios sin guardar"
            : hasHydrated && lastSavedAt
              ? `Guardado ${new Date(lastSavedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
              : "Autosave local"}
        </p>
        <button
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/6 text-white/64 transition hover:bg-white/10 hover:text-white"
          onClick={saveCurrentProject}
          title="Guardar proyecto"
        >
          <Save size={16} />
        </button>
        <button
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/6 text-white/64 transition hover:bg-white/10 hover:text-white"
          onClick={createProject}
          title="Nuevo proyecto"
        >
          <Plus size={16} />
        </button>
        <button
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/6 text-white/64 transition hover:bg-white/10 hover:text-white"
          onClick={layoutCanvas}
          title="Ordenar canvas"
        >
          <Rows3 size={16} />
        </button>
        <button
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/6 text-white/64 transition hover:bg-white/10 hover:text-white"
          onClick={resetSimulation}
          title="Reiniciar demo"
        >
          <RotateCcw size={16} />
        </button>
      </div>
    </header>
  );
}
