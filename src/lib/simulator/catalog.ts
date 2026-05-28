import {
  Activity,
  AlertTriangle,
  Boxes,
  BrainCircuit,
  Building2,
  CircleDollarSign,
  FileInput,
  FileOutput,
  MousePointer2,
  Route,
  ScrollText,
  Target,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { LevelDefinition, SimNodeType } from "./types";

export const nodeMeta: Record<
  SimNodeType,
  {
    label: string;
    icon: LucideIcon;
    accent: string;
    glow: string;
    description: string;
    defaultSubtitle: string;
  }
> = {
  organization: {
    label: "Organizacion",
    icon: Building2,
    accent: "border-zinc-500 bg-zinc-950",
    glow: "shadow-zinc-900/50",
    description: "Contexto general de la simulacion.",
    defaultSubtitle: "Contexto",
  },
  area: {
    label: "Area",
    icon: Boxes,
    accent: "border-sky-400 bg-sky-950",
    glow: "shadow-sky-900/50",
    description: "Equipo, area o unidad involucrada.",
    defaultSubtitle: "Unidad organizacional",
  },
  process: {
    label: "Proceso",
    icon: Route,
    accent: "border-violet-400 bg-violet-950",
    glow: "shadow-violet-900/50",
    description: "Proceso problematico que se va a simular.",
    defaultSubtitle: "Flujo operativo",
  },
  activity: {
    label: "Actividad",
    icon: Activity,
    accent: "border-slate-300 bg-slate-950",
    glow: "shadow-slate-900/50",
    description: "Paso concreto dentro del proceso.",
    defaultSubtitle: "Paso del proceso",
  },
  actor: {
    label: "Actor",
    icon: MousePointer2,
    accent: "border-emerald-400 bg-emerald-950",
    glow: "shadow-emerald-900/50",
    description: "Persona, rol, cliente o tercero.",
    defaultSubtitle: "Responsable o participante",
  },
  input: {
    label: "Insumo",
    icon: FileInput,
    accent: "border-amber-300 bg-amber-950",
    glow: "shadow-amber-900/50",
    description: "Informacion, documento o dato que entra.",
    defaultSubtitle: "Entrada del proceso",
  },
  tool: {
    label: "Herramienta",
    icon: Wrench,
    accent: "border-cyan-300 bg-cyan-950",
    glow: "shadow-cyan-900/50",
    description: "Sistema o herramienta usada hoy.",
    defaultSubtitle: "Sistema actual",
  },
  output: {
    label: "Entregable",
    icon: FileOutput,
    accent: "border-lime-300 bg-lime-950",
    glow: "shadow-lime-900/50",
    description: "Resultado producido por el proceso.",
    defaultSubtitle: "Salida",
  },
  rule: {
    label: "Regla",
    icon: ScrollText,
    accent: "border-orange-300 bg-orange-950",
    glow: "shadow-orange-900/50",
    description: "Criterio, politica, umbral o validacion.",
    defaultSubtitle: "Criterio operativo",
  },
  pain: {
    label: "Dolor",
    icon: AlertTriangle,
    accent: "border-rose-400 bg-rose-950",
    glow: "shadow-rose-900/50",
    description: "Friccion, error, demora o retrabajo.",
    defaultSubtitle: "Friccion",
  },
  objective: {
    label: "Objetivo",
    icon: Target,
    accent: "border-teal-300 bg-teal-950",
    glow: "shadow-teal-900/50",
    description: "Resultado que se quiere mejorar.",
    defaultSubtitle: "Meta",
  },
  constraint: {
    label: "Restriccion",
    icon: CircleDollarSign,
    accent: "border-fuchsia-300 bg-fuchsia-950",
    glow: "shadow-fuchsia-900/50",
    description: "Limite de presupuesto, riesgo, datos o cambio.",
    defaultSubtitle: "Limite",
  },
  ai: {
    label: "Intervencion IA",
    icon: BrainCircuit,
    accent: "border-blue-300 bg-blue-950",
    glow: "shadow-blue-900/50",
    description: "Capa de IA sugerida sobre el proceso.",
    defaultSubtitle: "Simulacion",
  },
};

export const palette: SimNodeType[] = [
  "area",
  "process",
  "activity",
  "actor",
  "input",
  "tool",
  "output",
  "rule",
  "pain",
  "objective",
  "constraint",
];

export const levels: LevelDefinition[] = [
  {
    label: "Organizacion",
    hint: "Quien tiene el problema",
    description: "Define empresa, unidad o contexto general del caso.",
    nodeTypes: ["organization"],
  },
  {
    label: "Areas",
    hint: "Donde ocurre",
    description: "Ubica areas, equipos o responsables involucrados.",
    nodeTypes: ["area", "actor"],
  },
  {
    label: "Proceso",
    hint: "Que flujo duele",
    description: "Describe el proceso y las actividades concretas que consumen tiempo.",
    nodeTypes: ["process", "activity"],
  },
  {
    label: "Anatomia",
    hint: "Con que trabaja",
    description: "Conecta insumos, herramientas, reglas y entregables del proceso.",
    nodeTypes: ["input", "tool", "rule", "output"],
  },
  {
    label: "Metricas",
    hint: "Cuanto cuesta hoy",
    description: "Completa volumen, tiempo, personas, costo/hora y dolores.",
    nodeTypes: ["activity", "pain"],
  },
  {
    label: "Objetivos",
    hint: "Que debe mejorar",
    description: "Declara metas, restricciones, presupuesto o apetito de cambio.",
    nodeTypes: ["objective", "constraint"],
  },
  {
    label: "IA",
    hint: "Que solucion aplica",
    description: "Revisa intervenciones IA, impacto, costos y escenarios.",
    nodeTypes: ["ai"],
  },
];
