"use client";

import clsx from "clsx";
import { levels } from "@/lib/simulator/catalog";
import { useEditorStore } from "@/store/editor-store";

export function LevelGuide() {
  const nodes = useEditorStore((state) => state.nodes);
  const currentLevel = useEditorStore((state) => state.currentLevel);
  const setCurrentLevel = useEditorStore((state) => state.setCurrentLevel);
  const setSelectedNodeId = useEditorStore((state) => state.setSelectedNodeId);

  return (
    <div className="absolute left-5 top-5 z-10 max-w-5xl">
      <div className="flex gap-2">
        {levels.map((level, index) => {
          const hasNode = nodes.some((node) => level.nodeTypes.includes(node.data.type));

          return (
            <button
              key={level.label}
              onClick={() => {
                setCurrentLevel(index);
                const targetNode = nodes.find((node) => level.nodeTypes.includes(node.data.type));
                if (targetNode) setSelectedNodeId(targetNode.id);
              }}
              title={level.description}
              className={clsx(
                "rounded-xl border px-3 py-2 text-left transition",
                index === currentLevel
                  ? "border-white/40 bg-white text-black"
                  : "border-white/10 bg-black/35 text-white/55 backdrop-blur hover:bg-white/10 hover:text-white",
              )}
            >
              <span className="flex items-center gap-2 text-xs font-semibold">
                <span>{index}. {level.label}</span>
                <span
                  className={clsx(
                    "h-1.5 w-1.5 rounded-full",
                    hasNode ? (index === currentLevel ? "bg-black/70" : "bg-blue-200/80") : "bg-white/20",
                  )}
                />
              </span>
              <span className="block text-[10px]">{level.hint}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-2 max-w-xl rounded-xl border border-white/10 bg-black/46 px-3 py-2 text-xs leading-5 text-white/58 backdrop-blur">
        {levels[currentLevel]?.description}
      </div>
    </div>
  );
}
