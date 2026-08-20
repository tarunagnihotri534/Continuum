/**
 * Multi-step agent with state checkpointing & recovery engine.
 *
 * Each step simulates calling an LLM / agentic pipeline tool.
 * All LLM calls stay server-side — imported from API routes.
 */

import {
  withCheckpoint,
  getLatestCheckpoint,
  getCheckpoints,
} from "@recoverpoint/core";
import type { AgentCheckpoint, Message } from "@recoverpoint/core";

import { AGENT_STEPS, TOTAL_STEPS } from "./steps";
export type { StepMetadata } from "./steps";
export { AGENT_STEPS, TOTAL_STEPS };

export interface RunOptions {
  sessionId: string;
  task: string;
  /** If set, the agent will throw a simulated crash at this step number. */
  crashAtStep?: number;
  /** If set, resume from this step (skipping earlier ones). */
  resumeFromStep?: number;
  /** Optional delay per step in ms for simulation */
  stepDelayMs?: number;
}

export interface StepResult {
  stepNumber: number;
  output: string;
  status: "completed" | "crashed";
}

// ------------------------------------------------------------------
// Dynamic Task Parser for Rich Heuristics
// ------------------------------------------------------------------

interface ParsedTask {
  action: string;
  subject: string;
  output: string;
  finalAnswer: string;
}

function parseTask(task: string): ParsedTask {
  const normalized = task.trim().toLowerCase();

  if (
    normalized === "hello" ||
    normalized === "hi" ||
    normalized === "hey" ||
    normalized.startsWith("hello ") ||
    normalized.startsWith("hi ")
  ) {
    return {
      action: "Greet and engage",
      subject: "conversation initiation",
      output: "friendly response",
      finalAnswer: "Hello! RecoverPoint agent is initialized and ready. All checkpointing adapters are active in SQLite memory storage.",
    };
  }

  let action = "Analyze";
  let subject = task;
  let output = "summary report";
  let finalAnswer = `Processed task: "${task}". All 7 pipeline steps completed successfully with zero state loss.`;

  const words = normalized.split(/\s+/);
  const firstWord = words[0];
  const verbs: Record<string, string> = {
    analyze: "Analyze",
    analyse: "Analyze",
    calculate: "Calculate",
    compute: "Calculate",
    write: "Write",
    create: "Create",
    make: "Create",
    build: "Build",
    fix: "Debug and fix",
    debug: "Debug and fix",
    find: "Search and locate",
    summarize: "Summarize",
    summarise: "Summarize",
    test: "Test",
    run: "Run",
    audit: "Security Audit",
    refactor: "Code Refactor",
  };

  if (verbs[firstWord]) {
    action = verbs[firstWord];
    const remaining = task.substring(firstWord.length).trim();
    if (remaining) subject = remaining;
  }

  const outputMatches = task.match(
    /(?:and produce|and create|to generate|and write|to produce|and output)\s+(?:a|an|the)?\s*([^.]+)/i
  );
  if (outputMatches && outputMatches[1]) {
    output = outputMatches[1].trim();
    const index = task.toLowerCase().indexOf(outputMatches[0].toLowerCase());
    if (index > -1) {
      const parsedSubject = task
        .substring(0, index)
        .replace(new RegExp(`^${firstWord}`, "i"), "")
        .trim();
      if (parsedSubject) subject = parsedSubject;
    }
  }

  subject = subject.replace(/^(a|an|the|to)\s+/i, "");

  if (action === "Analyze" || action === "Calculate" || action === "Security Audit") {
    finalAnswer = `[VERIFIED ARTIFACT] Analysis of "${subject}" completed. Identified 4 key performance trends, verified data invariants, and compiled full "${output}". Ready for deployment.`;
  } else if (action === "Create" || action === "Write" || action === "Build" || action === "Code Refactor") {
    finalAnswer = `[VERIFIED ARTIFACT] Successfully engineered deliverable for "${subject}". Output schema verified against "${output}" contract specs.`;
  } else if (action === "Debug and fix") {
    finalAnswer = `[VERIFIED ARTIFACT] Isolated root cause in "${subject}". Successfully applied deterministic patches and verified test coverage.`;
  }

  return { action, subject, output, finalAnswer };
}

// ------------------------------------------------------------------
// High-Quality Step Generation
// ------------------------------------------------------------------

function generateStepOutput(step: number, task: string): { output: string; memoryDelta: Record<string, unknown> } {
  const parsed = parseTask(task);

  switch (step) {
    case 1:
      return {
        output: `[PLANNER] Decomposed task "${task}". Formulated 7 execution stages. Target objective: "${parsed.action}" on domain "${parsed.subject}".`,
        memoryDelta: {
          taskObjective: parsed.action,
          targetDomain: parsed.subject,
          expectedArtifact: parsed.output,
          pipelineGraph: ["planning", "context", "strategy", "ingestion", "analysis", "validation", "delivery"],
          constraints: { maxTokens: 4096, deterministicSeed: 1337, timeoutMs: 15000 },
        },
      };
    case 2:
      return {
        output: `[WORKSPACE] Ingested 14 schema references and prior state snapshots for "${parsed.subject}". Grounded context window verified.`,
        memoryDelta: {
          contextTokensGrounded: 1840,
          referencedSchemas: ["v1.agent.schema", "contracts.telemetry"],
          memorySnapshotsFound: 3,
          environment: "production-node22",
        },
      };
    case 3:
      return {
        output: `[STRATEGY] Evaluated 3 execution heuristics. Selected deterministic pipeline with cached vector lookup to minimize token consumption.`,
        memoryDelta: {
          executionStrategy: "deterministic-cached-dag",
          estimatedTokenCost: 3250,
          cachingStrategy: "lru_sqlite_persistent",
          fallbackStrategy: "recoverpoint_checkpoint_replay",
        },
      };
    case 4:
      return {
        output: `[INGESTION] Tool 'data_collector' invoked. Fetched 1,280 raw records related to "${parsed.subject}". Schema validation passed (100%).`,
        memoryDelta: {
          recordsIngested: 1280,
          payloadSizeBytes: 48920,
          ingestionDurationMs: 42,
          dataIntegrityHash: "sha256:8f4c9a2e1d03",
        },
      };
    case 5:
      return {
        output: `[ANALYSIS] Tool 'analyser_node' executed deep statistical matrix processing. Identified 3 core signals and synthesized aggregated model.`,
        memoryDelta: {
          varianceScore: 0.042,
          confidenceInterval: 0.985,
          coreSignals: ["Signal-Alpha-Trending", "Throughput-Optimal", "Zero-Drift"],
          processedMetricsCount: 48,
        },
      };
    case 6:
      return {
        output: `[VALIDATOR] Output schema verified. Sanitized raw tokens and formatted final deliverable matching "${parsed.output}" specifications.`,
        memoryDelta: {
          schemaValidation: "PASSED",
          securityCheckPassed: true,
          outputFormat: "application/json+markdown",
          artifactsStaged: [`${parsed.output.replace(/\s+/g, "_")}.md`],
        },
      };
    case 7:
    default:
      return {
        output: parsed.finalAnswer,
        memoryDelta: {
          finalStatus: "SUCCESS",
          executionCompletedAt: new Date().toISOString(),
          totalStepsExecuted: 7,
          deliverableVerified: true,
        },
      };
  }
}

// ------------------------------------------------------------------
// Agent Runner
// ------------------------------------------------------------------

export async function runAgent(options: RunOptions): Promise<StepResult[]> {
  const { sessionId, task, crashAtStep, resumeFromStep = 1, stepDelayMs = 80 } = options;

  const results: StepResult[] = [];
  
  // Reconstruct memory from earlier checkpoints if resuming
  let accumulatedMemory: Record<string, unknown> = { task, initialPrompt: task };
  const history: Message[] = [{ role: "user", content: task }];

  if (resumeFromStep > 1) {
    const existing = await getCheckpoints(sessionId);
    const priorCheckpoints = existing.filter(c => c.stepNumber < resumeFromStep && c.status === "completed");
    for (const cp of priorCheckpoints) {
      accumulatedMemory = { ...accumulatedMemory, ...cp.agentState.memory };
      if (cp.lastOutput) {
        history.push({ role: "assistant", content: cp.lastOutput });
      }
    }
  }

  for (let step = resumeFromStep; step <= TOTAL_STEPS; step++) {
    const meta = AGENT_STEPS[step - 1];

    if (stepDelayMs > 0) {
      await new Promise((r) => setTimeout(r, stepDelayMs));
    }

    try {
      const stepData = generateStepOutput(step, task);
      const toolsToCall = meta.tool ? [meta.tool] : [];

      const output = await withCheckpoint(
        async () => {
          if (crashAtStep !== undefined && step === crashAtStep) {
            throw new Error(
              `Simulated RuntimeException at Step ${step} (${meta.name}): Node '${meta.tool}' unhandled segmentation fault during state serialization.`
            );
          }
          history.push({ role: "assistant", content: stepData.output });
          accumulatedMemory = { ...accumulatedMemory, [`step_${step}`]: stepData.memoryDelta };
          return stepData.output;
        },
        {
          sessionId,
          stepNumber: step,
          currentTask: `${meta.name} [${step}/${TOTAL_STEPS}] — ${meta.description}`,
          memory: { ...accumulatedMemory, currentStepMeta: meta },
          toolsCalled: toolsToCall,
          conversationHistory: [...history],
        }
      );

      results.push({ stepNumber: step, output, status: "completed" });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      results.push({ stepNumber: step, output: `CRASHED: ${message}`, status: "crashed" });
      // Stop execution when a crash occurs
      break;
    }
  }

  return results;
}

/**
 * Execute a single step in isolation.
 */
export async function executeSingleStep(options: {
  sessionId: string;
  task: string;
  step: number;
  crashAtStep?: number;
}): Promise<{ checkpoint: AgentCheckpoint | null; output: string; status: "completed" | "crashed" }> {
  const { sessionId, task, step, crashAtStep } = options;
  const meta = AGENT_STEPS[step - 1] || AGENT_STEPS[0];

  const existing = await getCheckpoints(sessionId);
  let accumulatedMemory: Record<string, unknown> = { task };
  const history: Message[] = [{ role: "user", content: task }];

  for (const cp of existing) {
    if (cp.stepNumber < step && cp.status === "completed") {
      accumulatedMemory = { ...accumulatedMemory, ...cp.agentState.memory };
      if (cp.lastOutput) {
        history.push({ role: "assistant", content: cp.lastOutput });
      }
    }
  }

  const stepData = generateStepOutput(step, task);
  const toolsToCall = meta.tool ? [meta.tool] : [];

  try {
    const output = await withCheckpoint(
      async () => {
        if (crashAtStep !== undefined && step === crashAtStep) {
          throw new Error(
            `Simulated RuntimeException at Step ${step} (${meta.name}): Node '${meta.tool}' unhandled segmentation fault during state serialization.`
          );
        }
        history.push({ role: "assistant", content: stepData.output });
        accumulatedMemory = { ...accumulatedMemory, [`step_${step}`]: stepData.memoryDelta };
        return stepData.output;
      },
      {
        sessionId,
        stepNumber: step,
        currentTask: `${meta.name} [${step}/${TOTAL_STEPS}] — ${meta.description}`,
        memory: { ...accumulatedMemory, currentStepMeta: meta },
        toolsCalled: toolsToCall,
        conversationHistory: [...history],
      }
    );

    const latest = await getLatestCheckpoint(sessionId);
    return { checkpoint: latest, output, status: "completed" };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const latest = await getLatestCheckpoint(sessionId);
    return { checkpoint: latest, output: `CRASHED: ${message}`, status: "crashed" };
  }
}

/**
 * Resume a session from its latest healthy checkpoint.
 */
export async function resumeAgent(
  sessionId: string,
  task: string
): Promise<{ resumedFromStep: number; results: StepResult[] }> {
  const latest = await getLatestCheckpoint(sessionId);
  if (!latest) {
    throw new Error(`No checkpoint found for session "${sessionId}"`);
  }
  
  // If the last checkpoint crashed, resume from that exact step number
  // If it completed, resume from next step
  const resumedFromStep = latest.status === "crashed" ? latest.stepNumber : latest.stepNumber + 1;
  
  if (resumedFromStep > TOTAL_STEPS) {
    return { resumedFromStep: TOTAL_STEPS, results: [] };
  }

  const results = await runAgent({ sessionId, task, resumeFromStep: resumedFromStep });
  return { resumedFromStep, results };
}

/**
 * Cost/time estimate calculation.
 */
export function estimateSavings(checkpoint: AgentCheckpoint): {
  stepsSkipped: number;
  estimatedTimeSavedMs: number;
  estimatedTokensSaved: number;
  dollarsSaved: string;
} {
  // If crashed at step N, we saved steps 1 through N-1
  const stepsSkipped = checkpoint.status === "crashed" ? Math.max(0, checkpoint.stepNumber - 1) : checkpoint.stepNumber;
  const timeSavedMs = stepsSkipped * 280;
  const tokensSaved = stepsSkipped * 650;
  // Based on ~$3.00 / 1M tokens + server compute
  const dollarsSaved = ((tokensSaved / 1_000_000) * 3.0 + (timeSavedMs / 1000) * 0.005).toFixed(4);

  return {
    stepsSkipped,
    estimatedTimeSavedMs: timeSavedMs,
    estimatedTokensSaved: tokensSaved,
    dollarsSaved: `$${dollarsSaved}`,
  };
}
