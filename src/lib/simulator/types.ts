import type { Edge, Node } from "@xyflow/react";

export type EditorMode = "build" | "simulate" | "report";

export type SimNodeType =
  | "organization"
  | "area"
  | "process"
  | "activity"
  | "actor"
  | "input"
  | "tool"
  | "output"
  | "rule"
  | "pain"
  | "objective"
  | "constraint"
  | "ai";

export type PainLevel = "bajo" | "medio" | "alto";

export type AIPatternSlug =
  | "document_extraction"
  | "classification"
  | "rule_validation"
  | "knowledge_assistant"
  | "response_generation"
  | "summarization"
  | "smart_routing"
  | "analyst_copilot";

export type SimNodeData = {
  type: SimNodeType;
  label: string;
  subtitle: string;
  description?: string;
  level?: number;
  status?: "draft" | "ready" | "warning" | "candidate";
  painLevel?: PainLevel;
  metrics?: {
    volume?: string;
    time?: string;
    people?: string;
    errorRate?: string;
    hourlyCost?: string;
  };
  flags?: {
    manual?: boolean;
    repetitive?: boolean;
    unstructured?: boolean;
    humanReview?: boolean;
    rulesDriven?: boolean;
    needsRouting?: boolean;
    knowledgeLookup?: boolean;
    generatesText?: boolean;
  };
  ai?: {
    patternSlug: AIPatternSlug;
    targetActivityId?: string;
    score: number;
    impactRange: string;
    complexity: "baja" | "media" | "alta";
    rationale: string;
    humanRole: string;
    evidence?: string[];
    missing?: string[];
    riskNotes?: string[];
    narrative?: LlmRecommendationNarrative;
    impact?: ImpactProjection;
  };
};

export type LlmRecommendationNarrative = {
  provider: "local" | "anthropic";
  executiveSummary: string;
  implementationLogic: string;
  buyerArgument: string;
  questionsToValidate: string[];
  generatedAt: number;
};

export type SimNode = Node<SimNodeData>;

export type RelationType =
  | "contains"
  | "participates_in"
  | "executes"
  | "uses"
  | "produces"
  | "applies"
  | "affects"
  | "depends_on"
  | "assists"
  | "automates"
  | "relates_to";

export type SimEdgeData = {
  relationType: RelationType;
  semanticLabel: string;
};

export type SimEdge = Edge<SimEdgeData>;

export type LevelDefinition = {
  label: string;
  hint: string;
  description: string;
  nodeTypes: SimNodeType[];
};

export type SimulationStats = {
  counts: Record<string, number>;
  candidateActivities: SimNode[];
};

export type RuleDiagnosticSeverity = "blocker" | "warning" | "info";

export type RuleDiagnostic = {
  id: string;
  severity: RuleDiagnosticSeverity;
  title: string;
  detail: string;
  targetNodeId?: string;
};

export type RuleAssessment = {
  score: number;
  label: string;
  blockers: RuleDiagnostic[];
  warnings: RuleDiagnostic[];
  info: RuleDiagnostic[];
  nextActions: string[];
};

export type AIPattern = {
  slug: AIPatternSlug;
  name: string;
  shortName: string;
  description: string;
  impactRange: string;
  reductionRange: {
    conservative: number;
    expected: number;
    optimistic: number;
  };
  costProfile: {
    setupMin: number;
    setupExpected: number;
    setupMax: number;
    monthlyMin: number;
    monthlyExpected: number;
    monthlyMax: number;
    weeksMin: number;
    weeksExpected: number;
    weeksMax: number;
  };
  complexity: "baja" | "media" | "alta";
  humanRole: string;
  requiredSignals: string[];
  exclusionSignals: string[];
  calibration?: PatternCalibration;
};

export type PatternCalibration = {
  confidence: "real" | "benchmark" | "estimated";
  sampleSize: number;
  sourceSummary: string;
  lastReviewedAt: string;
  notes: string[];
};

export type PatternMatch = {
  pattern: AIPattern;
  targetActivity: SimNode;
  score: number;
  rationale: string;
  evidence: string[];
  missing: string[];
  riskNotes: string[];
};

export type ImpactScenarioType = "conservador" | "esperado" | "optimista";

export type ImpactScenario = {
  type: ImpactScenarioType;
  reductionPercent: number;
  baselineMonthlyHours: number;
  projectedMonthlyHours: number;
  hoursSaved: number;
  baselineMonthlyCost: number | null;
  projectedMonthlyCost: number | null;
  monthlySavings: number | null;
  aiMonthlyCost: number;
  netMonthlyImpact: number | null;
  setupCost: number;
  paybackMonths: number | null;
  implementationWeeks: number;
};

export type ImpactProjection = {
  volumePerMonth: number | null;
  minutesPerCase: number | null;
  hourlyCost: number | null;
  confidence: "estimado" | "incompleto";
  toolCostEstimate: ToolCostEstimate;
  scenarios: ImpactScenario[];
};

export type ToolCostLine = {
  component: string;
  driver: string;
  assumption: string;
  monthlyMin: number;
  monthlyExpected: number;
  monthlyMax: number;
};

export type ToolCostEstimate = {
  basis: string;
  volumePerMonth: number;
  people: number;
  components: ToolCostLine[];
  monthlyMin: number;
  monthlyExpected: number;
  monthlyMax: number;
};

export type OperationalEntity = {
  id: string;
  label: string;
  description?: string;
  nodeType: SimNodeType;
};

export type OperationalActivity = OperationalEntity & {
  nodeType: "activity";
  areaIds: string[];
  actorIds: string[];
  inputIds: string[];
  toolIds: string[];
  outputIds: string[];
  ruleIds: string[];
  painIds: string[];
  objectiveIds: string[];
  constraintIds: string[];
  interventionIds: string[];
  metrics: SimNodeData["metrics"];
  flags: SimNodeData["flags"];
  painLevel?: PainLevel;
};

export type OperationalProcess = OperationalEntity & {
  nodeType: "process";
  areaIds: string[];
  activityIds: string[];
  outputIds: string[];
};

export type OperationalModel = {
  organization?: OperationalEntity;
  areas: OperationalEntity[];
  processes: OperationalProcess[];
  activities: OperationalActivity[];
  actors: OperationalEntity[];
  inputs: OperationalEntity[];
  tools: OperationalEntity[];
  outputs: OperationalEntity[];
  rules: OperationalEntity[];
  pains: OperationalEntity[];
  objectives: OperationalEntity[];
  constraints: OperationalEntity[];
  interventions: OperationalEntity[];
};
