"use client";

import { Handle, NodeProps, Position } from "@xyflow/react";
import { Sparkles } from "lucide-react";
import clsx from "clsx";
import { nodeMeta } from "@/lib/simulator/catalog";
import { formatHours } from "@/lib/simulator/impact";
import type { SimNode as SimNodeModel } from "@/lib/simulator/types";

export function SimNode({ data, selected }: NodeProps<SimNodeModel>) {
  const meta = nodeMeta[data.type];
  const Icon = meta.icon;
  const isPain = data.painLevel === "alto" || data.type === "pain";
  const isCandidate = data.status === "candidate";

  return (
    <div
      className={clsx(
        "group relative min-w-56 overflow-hidden rounded-xl border p-3 text-white shadow-2xl backdrop-blur",
        meta.accent,
        meta.glow,
        selected && "ring-2 ring-white/80",
        isPain && "ring-2 ring-rose-300/40",
        isCandidate && "ring-2 ring-blue-300/50",
      )}
    >
      <Handle
        className="!z-20 !h-3.5 !w-3.5 !cursor-crosshair !border-zinc-950 !bg-white"
        type="target"
        position={Position.Left}
      />
      <Handle
        className="!z-20 !h-3.5 !w-3.5 !cursor-crosshair !border-zinc-950 !bg-white"
        type="source"
        position={Position.Right}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(255,255,255,0.18),transparent_30%)]" />
      <div className="relative flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10">
          <Icon size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold">{data.label}</p>
            {isCandidate ? <Sparkles className="shrink-0 text-blue-200" size={14} /> : null}
          </div>
          <p className="mt-1 text-xs text-white/64">{data.subtitle}</p>
        </div>
      </div>
      {data.ai ? (
        <div className="relative mt-3 flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/10 px-2 py-1.5 text-[10px] text-white/72">
          <span>{data.ai.impact?.scenarios[1] ? formatHours(data.ai.impact.scenarios[1].hoursSaved) : data.ai.impactRange}</span>
          <span className="rounded bg-white/12 px-1.5 py-0.5">{data.ai.score}</span>
        </div>
      ) : data.metrics ? (
        <div className="relative mt-3 grid grid-cols-3 gap-1.5 text-[10px] text-white/72">
          {data.metrics.volume ? <span className="rounded bg-white/10 px-2 py-1">{data.metrics.volume}</span> : null}
          {data.metrics.time ? <span className="rounded bg-white/10 px-2 py-1">{data.metrics.time}</span> : null}
          {data.metrics.people ? <span className="rounded bg-white/10 px-2 py-1">{data.metrics.people} pers.</span> : null}
        </div>
      ) : null}
    </div>
  );
}
