export interface StepMetadata {
  stepNumber: number;
  name: string;
  shortName: string;
  category: "planning" | "context" | "strategy" | "ingestion" | "analysis" | "validation" | "delivery";
  tool: string;
  description: string;
  icon: string;
}

export const TOTAL_STEPS = 7;

export const AGENT_STEPS: StepMetadata[] = [
  {
    stepNumber: 1,
    name: "Task Breakdown & Intent Planning",
    shortName: "Planning",
    category: "planning",
    tool: "llm_planner_node",
    description: "Deconstructing prompt into structured DAG sub-goals and constraints",
    icon: "compass",
  },
  {
    stepNumber: 2,
    name: "Context Scanning & Memory Ingestion",
    shortName: "Context",
    category: "context",
    tool: "workspace_indexer",
    description: "Indexing prior memory state, dependencies, and grounding constraints",
    icon: "database",
  },
  {
    stepNumber: 3,
    name: "Execution Strategy Formulation",
    shortName: "Strategy",
    category: "strategy",
    tool: "strategy_evaluator",
    description: "Formulating optimal execution path, caching targets, and fallback bounds",
    icon: "cpu",
  },
  {
    stepNumber: 4,
    name: "Data Ingestion & Extraction",
    shortName: "Ingestion",
    category: "ingestion",
    tool: "data_collector",
    description: "Querying raw telemetry data sources and parsing schema invariants",
    icon: "download",
  },
  {
    stepNumber: 5,
    name: "Deep Processing & Synthesis",
    shortName: "Analysis",
    category: "analysis",
    tool: "analyser_node",
    description: "Running analytical aggregation pipeline, anomaly checks, and metric computation",
    icon: "sparkles",
  },
  {
    stepNumber: 6,
    name: "Schema Verification & Output Prep",
    shortName: "Validation",
    category: "validation",
    tool: "schema_validator",
    description: "Validating output against required contracts, sanitizing artifacts",
    icon: "shield-check",
  },
  {
    stepNumber: 7,
    name: "Final Deliverable Generation",
    shortName: "Delivery",
    category: "delivery",
    tool: "response_synthesizer",
    description: "Formatting final deliverable and verifying completion criteria",
    icon: "check-circle",
  },
];
