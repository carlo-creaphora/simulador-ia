"use client";

import { useEffect, useState } from "react";
import { CanvasWorkspace } from "./CanvasWorkspace";
import { ContextPanel } from "./ContextPanel";
import { NodePalette } from "./NodePalette";
import { ReportView } from "./ReportView";
import { TopBar } from "./TopBar";
import { useEditorStore } from "@/store/editor-store";

declare global {
  interface Window {
    __simuladorLoadHrDemo?: () => Promise<void>;
  }
}

export function EditorShell() {
  const suggestAi = useEditorStore((state) => state.suggestAi);
  const enrichRecommendations = useEditorStore((state) => state.enrichRecommendations);
  const loadHumanResourcesDemo = useEditorStore((state) => state.loadHumanResourcesDemo);
  const mode = useEditorStore((state) => state.mode);
  const [focusSignal, setFocusSignal] = useState(0);

  const handleRunSimulation = async () => {
    const recommendations = suggestAi();
    setFocusSignal((signal) => signal + 1);
    if (recommendations.length) {
      window.setTimeout(() => {
        void enrichRecommendations();
      }, 100);
    }
  };

  useEffect(() => {
    const loadDemo = async () => {
      loadHumanResourcesDemo();
      setFocusSignal((signal) => signal + 1);
      window.setTimeout(() => {
        const recommendations = useEditorStore.getState().suggestAi();
        if (recommendations.length) {
          void useEditorStore.getState().enrichRecommendations();
        }
        useEditorStore.getState().setMode("report");
      }, 100);
    };

    window.__simuladorLoadHrDemo = loadDemo;

    if (new URLSearchParams(window.location.search).get("demo") === "rrhh") {
      window.history.replaceState(null, "", "/");
      void loadDemo();
    }

    return () => {
      delete window.__simuladorLoadHrDemo;
    };
  }, [loadHumanResourcesDemo]);

  return (
    <main className="min-h-screen overflow-hidden bg-[#090a0f] text-white">
      <div className="flex h-screen flex-col">
        <TopBar onRunSimulation={handleRunSimulation} />
        {mode === "report" ? (
          <ReportView />
        ) : (
          <section className="grid min-h-0 flex-1 grid-cols-[280px_1fr_340px]">
            <NodePalette />
            <CanvasWorkspace focusSignal={focusSignal} />
            <ContextPanel />
          </section>
        )}
      </div>
    </main>
  );
}
