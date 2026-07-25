# RecoverPoint 🔄

RecoverPoint is a high-density, checkpoint-and-recovery control panel for LLM agents. When an agent crashes, times out, or encounters a runtime error mid-task, RecoverPoint allows it to resume from its last successful checkpoint instead of starting from scratch. It also provides a visual trace timeline and log replay to inspect the system state right before failure.

## Key Abstractions

- **State Visibility**: Real-time structured tracking of prompts, tool inputs/outputs, conversation history, and agent memory snapshots.
- **Recovery Mechanics**: Drastically reduces latency and token costs by reusing cached states of completed steps during resumptions.
- **Developer Console Aesthetic**: Styled as a high-density, neutral-dark control dashboard (resembling Datadog, Temporal UI, and Grafana) with monospace telemetry formatting and cyan state indicator accents.

---

## Repository Architecture

The project is managed as a monorepo via `pnpm` workspaces:

```
recoverpoint/
├── packages/
│   └── core/                  # @recoverpoint/core — Framework-agnostic checkpoint engine
│       ├── src/
│       │   ├── types.ts       # Shared TypeScript schemas (Source of Truth)
│       │   ├── storage.ts     # SQLite database adapter behind a Storage interface
│       │   ├── checkpoint.ts  # save / get / resume core logic
│       │   └── index.ts       # Public package exports
│       └── package.json
├── apps/
│   └── web/                   # Next.js 14 Web UI Console
│       ├── app/               # App Router pages and API routing
│       ├── components/        # Stepper Timeline, Inspector Panel, and Demo Controls
│       ├── lib/               # Toy multi-step agent and cost estimation helpers
│       └── package.json
├── package.json
└── pnpm-workspace.yaml
```

---

## Core Engine APIs (`@recoverpoint/core`)

The framework-agnostic core engine implements SQLite persistence for agent states behind a generic `Storage` interface:

### 1. `withCheckpoint<T>(fn: () => Promise<T>, ctx: Context): Promise<T>`
Wraps an individual agent step. Saves a checkpoint with status `completed` on success. On throw, it saves a checkpoint with status `crashed` along with structured diagnostics before rethrowing the exception.

### 2. `resumeFrom(sessionId: string, stepNumber: number): Promise<AgentCheckpoint>`
Restores the state from the target step and prepares the environment for resuming.

### 3. `getLatestCheckpoint(sessionId: string): Promise<AgentCheckpoint | null>`
Retrieves the latest checkpoint metadata for the given session.

### 4. `getCheckpoints(sessionId: string): Promise<AgentCheckpoint[]>`
Fetches the ordered chronological checkpoints for a session.

---

## Getting Started

### Prerequisites
- Node.js (v18+)
- `pnpm` package manager

### 1. Installation
Clone the repository and install all workspace dependencies:
```bash
pnpm install
```

### 2. Run the Development Server
Launch the Next.js console dashboard locally:
```bash
pnpm dev
```
The server will start at `http://localhost:3000`.

---

## Console Features & Usage

### 🚀 Running the Agent
1. Enter your prompt/task parameters in the **Task Parameters** panel.
2. Click **RUN_AGENT (ALL_STEPS)**.
3. The timeline will transition steps from `PENDING` (gray) to `RUNNING` (pulsing cyan) to `RECOVERED` (green).

### 💥 Simulating a Crash
1. Set the **Simulated Failure Index** slider (e.g., Step 3).
2. Click **SIMULATE_CRASH_AT_STEP_X**.
3. When the agent reaches the target step, it will crash. The timeline node turns red (`FAILED`).
4. Click on the failed step to inspect the **Error Diagnostics** panel, displaying a structured call stack trace, failed tool identifiers (e.g., `llm_planner_node`, `data_collector`, `analyser`), exception timestamps, and the raw checkpoint references.

### 🔄 Resuming from Checkpoint
1. Click **RESUME_FROM_LAST_CHECKPOINT**.
2. The agent restores state from the last successful step (e.g., restoring Step 2 to execute Steps 3-7).
3. The dashboard prints a technical telemetry log detailing the recovery mechanism:
   `Restored checkpoint #2 → re-executing steps 3–7 with cached tool outputs`
4. The **Savings Report** outputs exact statistics on steps skipped, latency, and tokens saved versus a full restart.
