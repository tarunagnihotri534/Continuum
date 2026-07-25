/**
 * Toy multi-step agent.
 *
 * Each step simulates calling an LLM (stubbed so the demo works without an
 * API key; swap the stub for a real Anthropic/OpenAI call when needed).
 *
 * A crash can be forced at any step by passing `crashAtStep`.
 *
 * All LLM calls stay server-side — this module is imported only from API routes.
 */

import {
  withCheckpoint,
  getLatestCheckpoint,
} from "@recoverpoint/core";
import type { AgentCheckpoint, Message } from "@recoverpoint/core";

// ------------------------------------------------------------------
// Types
// ------------------------------------------------------------------

export interface RunOptions {
  sessionId: string;
  task: string;
  /** If set, the agent will throw a simulated crash at this step number. */
  crashAtStep?: number;
  /** If set, resume from this step (skipping earlier ones). */
  resumeFromStep?: number;
}

export interface StepResult {
  stepNumber: number;
  output: string;
}

// ------------------------------------------------------------------
// Stubbed LLM call — replace with real SDK usage when you have a key
// ------------------------------------------------------------------

// ------------------------------------------------------------------
// Dynamic Task Parser for Heuristic Fallback
// ------------------------------------------------------------------

interface ParsedTask {
  action: string;
  subject: string;
  output: string;
  finalAnswer: string;
}

function parseTask(task: string): ParsedTask {
  const normalized = task.trim().toLowerCase();

  // Handle conversational greeting greetings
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
      finalAnswer: "Hello! How can I help you today? I'm RecoverPoint's built-in agent, ready to assist you with checkpointing, debugging, or analyzing data.",
    };
  }

  let action = "Analyze";
  let subject = task;
  let output = "summary report";
  let finalAnswer = `Processed task: "${task}". All steps completed successfully and output verified.`;

  // Extract action verb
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
  };

  if (verbs[firstWord]) {
    action = verbs[firstWord];
    const remaining = task.substring(firstWord.length).trim();
    if (remaining) {
      subject = remaining;
    }
  }

  // Extract target output from sentences (e.g. "and produce a report")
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
      if (parsedSubject) {
        subject = parsedSubject;
      }
    }
  }

  // Clean subject
  subject = subject.replace(/^(a|an|the|to)\s+/i, "");

  // Tailor final answer
  if (action === "Analyze" || action === "Calculate") {
    finalAnswer = `Analysis of "${subject}" completed. Identified key trends, anomalies, and summarized findings into the "${output}". Output validated.`;
  } else if (action === "Create" || action === "Write" || action === "Build") {
    finalAnswer = `Successfully created "${subject}". Formatted and verified the output format matching the "${output}" requirements.`;
  } else if (action === "Debug and fix") {
    finalAnswer = `Located root cause of issues in "${subject}". Successfully patched and verified that all test cases pass.`;
  }

  return { action, subject, output, finalAnswer };
}

// ------------------------------------------------------------------
// Actual LLM Integration & Dynamic Heuristics
// ------------------------------------------------------------------

async function callOpenAI(task: string, step: number, history: Message[]): Promise<string> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are an LLM agent executing step ${step} of 7 for the task: "${task}".
Respond with a concise, single-sentence status update of what you accomplished in this step.
Step 1: Planning / requirements analysis.
Step 2: Information gathering / context scanning.
Step 3: Strategy drafting.
Step 4: Executing Stage 1 (collection / checking constraints).
Step 5: Executing Stage 2 (deep processing / synthesis).
Step 6: Formatting and preparing output.
Step 7: Final summary response answering the user's task.
Keep response concise and direct.`,
        },
        ...history.map((h) => ({ role: h.role, content: h.content })),
      ],
      max_tokens: 150,
    }),
  });
  const data = await response.json();
  return data.choices[0].message.content.trim();
}

async function callAnthropic(task: string, step: number, history: Message[]): Promise<string> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY || "",
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-3-5-sonnet-20240620",
      max_tokens: 150,
      system: `You are an LLM agent executing step ${step} of 7 for the task: "${task}".
Respond with a concise, single-sentence status update of what you accomplished in this step.
Step 1: Planning / requirements analysis.
Step 2: Information gathering / context scanning.
Step 3: Strategy drafting.
Step 4: Executing Stage 1 (collection / checking constraints).
Step 5: Executing Stage 2 (deep processing / synthesis).
Step 6: Formatting and preparing output.
Step 7: Final summary response answering the user's task.
Keep response concise and direct.`,
      messages: history.map((h) => ({
        role: h.role === "user" ? "user" : "assistant",
        content: h.content,
      })),
    }),
  });
  const data = await response.json();
  return data.content[0].text.trim();
}

async function callGemini(task: string, step: number, history: Message[]): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `You are an LLM agent executing step ${step} of 7 for the task: "${task}".
Respond with a concise, single-sentence status update of what you accomplished in this step.
Step 1: Planning / requirements analysis.
Step 2: Information gathering / context scanning.
Step 3: Strategy drafting.
Step 4: Executing Stage 1 (collection / checking constraints).
Step 5: Executing Stage 2 (deep processing / synthesis).
Step 6: Formatting and preparing output.
Step 7: Final summary response answering the user's task.
Keep response concise and direct.
Current Conversation History:
${history.map((h) => `${h.role}: ${h.content}`).join("\n")}`,
              },
            ],
          },
        ],
        generationConfig: {
          maxOutputTokens: 150,
        },
      }),
    }
  );
  const data = await response.json();
  return data.candidates[0].content.parts[0].text.trim();
}

async function callLLM(step: number, task: string, history: Message[]): Promise<string> {
  // Try real API calls if keys are present
  try {
    if (process.env.OPENAI_API_KEY) {
      return await callOpenAI(task, step, history);
    }
    if (process.env.ANTHROPIC_API_KEY) {
      return await callAnthropic(task, step, history);
    }
    if (process.env.GEMINI_API_KEY) {
      return await callGemini(task, step, history);
    }
  } catch (err) {
    console.error("Failed calling real LLM, falling back to dynamic parser:", err);
  }

  // Fallback to high-quality dynamic templates
  await new Promise((r) => setTimeout(r, 120));
  const parsed = parseTask(task);

  const templates: Record<number, string> = {
    1: `Understood task: "${task}". Planning requirements for action "${parsed.action}" on "${parsed.subject}" to deliver "${parsed.output}".`,
    2: `Scanning workspace context and memory logs related to "${parsed.subject}".`,
    3: `Drafted a 3-stage execution plan to compile the final "${parsed.output}".`,
    4: `Executing Stage 1: retrieving data and validating constraints for "${parsed.subject}".`,
    5: `Executing Stage 2: performing deep processing and processing logic on "${parsed.subject}".`,
    6: `Consolidating insights and compiling final results into the "${parsed.output}" format.`,
    7: parsed.finalAnswer,
  };

  return templates[step] ?? `Processed step ${step} for task "${task}".`;
}

// ------------------------------------------------------------------
// Agent runner
// ------------------------------------------------------------------

const TOTAL_STEPS = 7;

export async function runAgent(options: RunOptions): Promise<StepResult[]> {
  const { sessionId, task, crashAtStep, resumeFromStep = 1 } = options;

  const results: StepResult[] = [];
  const memory: Record<string, unknown> = { task };
  const history: Message[] = [{ role: "user", content: task }];

  for (let step = resumeFromStep; step <= TOTAL_STEPS; step++) {
    const output = await withCheckpoint(
      async () => {
        if (crashAtStep !== undefined && step === crashAtStep) {
          throw new Error(`Simulated crash at step ${step}`);
        }
        const text = await callLLM(step, task, history);
        history.push({ role: "assistant", content: text });
        memory[`step${step}`] = text;
        return text;
      },
      {
        sessionId,
        stepNumber: step,
        currentTask: `${task} — step ${step}/${TOTAL_STEPS}`,
        memory: { ...memory },
        toolsCalled: step === 4 ? ["data_collector"] : step === 5 ? ["analyser"] : [],
        conversationHistory: [...history],
      }
    );

    results.push({ stepNumber: step, output });
  }

  return results;
}

/**
 * Resume a session from its latest crashed checkpoint.
 * Returns the step number we're resuming from and the agent results.
 */
export async function resumeAgent(
  sessionId: string,
  task: string
): Promise<{ resumedFromStep: number; results: StepResult[] }> {
  const latest = await getLatestCheckpoint(sessionId);
  if (!latest) {
    throw new Error(`No checkpoint found for session "${sessionId}"`);
  }
  const resumedFromStep = latest.status === "crashed" ? latest.stepNumber : latest.stepNumber + 1;
  const results = await runAgent({ sessionId, task, resumeFromStep: resumedFromStep });
  return { resumedFromStep, results };
}

// ------------------------------------------------------------------
// Cost/time estimate helper (shown in the UI after a resume)
// ------------------------------------------------------------------

export function estimateSavings(checkpoint: AgentCheckpoint): {
  stepsSkipped: number;
  estimatedTimeSavedMs: number;
  estimatedTokensSaved: number;
} {
  const stepsSkipped = checkpoint.stepNumber;
  // Rough estimates: 120 ms + 500 tokens per step
  return {
    stepsSkipped,
    estimatedTimeSavedMs: stepsSkipped * 120,
    estimatedTokensSaved: stepsSkipped * 500,
  };
}
