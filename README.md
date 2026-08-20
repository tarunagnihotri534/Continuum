<p align="center">
  <img src="assets/logo.svg" width="128" height="128" alt="RecoverPoint Logo" />
</p>

<h1 align="center">RecoverPoint</h1>

<p align="center">
  <strong>Deterministic State Checkpointing &amp; Failure Recovery Engine for Autonomous LLM Agents</strong>
</p>

<p align="center">
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.4-blue.svg?style=flat-square" alt="TypeScript" /></a>
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-%3E%3D18.0.0-green.svg?style=flat-square" alt="Node.js" /></a>
  <a href="https://pnpm.io/"><img src="https://img.shields.io/badge/pnpm-monorepo-orange.svg?style=flat-square" alt="pnpm" /></a>
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-14.2-black.svg?style=flat-square" alt="Next.js" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square" alt="License" /></a>
</p>

RecoverPoint is an enterprise-grade checkpointing and time-travel recovery framework designed for multi-stage LLM agent pipelines. When an agent experiences an API rate-limit, network timeout, or unhandled runtime exception mid-execution, **RecoverPoint restores the agent's memory state from the last healthy SQLite checkpoint**—bypassing redundant step re-computations and saving up to **70%+ in token costs and execution latency**.

---

## Key Capabilities

* 🛡️ **Atomic State Snapshots**: Wrap agent execution steps with `withCheckpoint()`. Automatically persists agent memory, conversation logs, tool invocations, and return outputs into ACID-compliant SQLite storage.
* 🔄 **Zero-Loss Recovery**: When a failure occurs, resume execution directly from the last healthy snapshot ($N-1$). Prior steps are skipped entirely, eliminating duplicate LLM API tokens.
* 🧭 **Pipeline Execution DAG**: Visual 7-stage DAG monitor tracking step statuses (`Healthy`, `Running`, `Crashed`, `Pending`) in real time.
* 🔬 **Deep Inspector Deck**:
  * **Overview**: Tool activation logs and step return values.
  * **Diagnostics**: Call stack trace and root cause failure vectors.
  * **State & Memory Diff**: Visual key-value memory inspector highlighting added (`+N`) and modified state variables.
  * **Message Trace**: Chronological conversation history with role badges.
* ⏱️ **Time-Travel Scrubbing**: Interactive playback bar to scrub through historical execution snapshots step by step.
* ⚡ **Efficiency Telemetry**: Real-time calculation of bypassed steps, latency saved (seconds), and token cost savings vs. a cold restart.

---

## Monorepo Architecture

RecoverPoint is structured as a `pnpm` monorepo separating core engine logic from the web console:

```
recoverpoint/
├── packages/
│   └── core/                  # @recoverpoint/core — Framework-agnostic engine
│       ├── src/
│       │   ├── types.ts       # Shared AgentCheckpoint & Message schemas
│       │   ├── storage.ts     # SQLite persistence adapter (node:sqlite)
│       │   ├── checkpoint.ts  # save / get / delete / resume core methods
│       │   └── index.ts       # Public package surface
│       └── package.json
├── apps/
│   └── web/                   # Next.js 14 Developer Console
│       ├── app/               # App Router pages & REST API endpoints
│       ├── components/        # Pipeline DAG, Inspector Deck, Controls, Replay Slider
│       ├── lib/               # Client-safe step definitions & server agent runner
│       └── package.json
├── package.json
└── pnpm-workspace.yaml
```

---

## Core API Reference (`@recoverpoint/core`)

### 1. `withCheckpoint<T>(fn, context)`
Wraps an individual agent step with automatic SQLite state snapshotting.

```typescript
import { withCheckpoint } from "@recoverpoint/core";

const output = await withCheckpoint(
  async () => {
    // Perform step logic or tool call
    return await executeTool("data_collector", inputs);
  },
  {
    sessionId: "sess_982a1b",
    stepNumber: 4,
    currentTask: "Data Extraction & Validation",
    memory: { ...agentMemory },
    toolsCalled: ["data_collector"],
    conversationHistory: messages,
  }
);
```

### 2. `getCheckpoints(sessionId: string)`
Retrieves all chronological checkpoints recorded for a session.

```typescript
import { getCheckpoints } from "@recoverpoint/core";

const snapshots = await getCheckpoints("sess_982a1b");
```

### 3. `getLatestCheckpoint(sessionId: string)`
Fetches the most recent snapshot (healthy or crashed) for a session.

```typescript
import { getLatestCheckpoint } from "@recoverpoint/core";

const latest = await getLatestCheckpoint("sess_982a1b");
```

### 4. `deleteCheckpoints(sessionId: string)`
Wipes all recorded state checkpoints for a given session.

```typescript
import { deleteCheckpoints } from "@recoverpoint/core";

await deleteCheckpoints("sess_982a1b");
```

---

## Getting Started

### Prerequisites
* **Node.js**: v18.0.0 or higher (v22+ recommended for built-in `node:sqlite`)
* **Package Manager**: `pnpm` (v8+)

### 1. Installation

Clone the repository and install dependencies across the monorepo:

```bash
git clone https://github.com/tarunagnihotri534/Continuum.git
cd Continuum
pnpm install
```

### 2. Build Core Library

Compile `@recoverpoint/core` TypeScript sources:

```bash
pnpm --filter @recoverpoint/core build
```

### 3. Run Development Server

Launch the Next.js console web dashboard:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Web Console Workflows

1. **Run Full Pipeline**:
   Select a workload preset (e.g. *Financial Audit*, *Security Audit*, *DB Migration*) or enter a custom prompt, then click **Run Pipeline (7 Stages)**. Watch the execution DAG progress through all 7 stages.

2. **Simulate a Mid-Execution Crash**:
   Set the **Simulated Failure Point** slider (e.g. Step 3) and click **Simulate Failure at Step 3**. Stage 3 will trigger an exception, transitioning to a `Crashed` red state while saving Checkpoints 1–2 safely in SQLite.

3. **Inspect Crash Diagnostics**:
   Click on the crashed stage node in the DAG to view the stack trace, failure vector, and memory state at the exact moment of failure.

4. **Zero-Loss Resumption**:
   Click **Resume from Checkpoint**. RecoverPoint reloads Checkpoint #2, bypassing Steps 1–2, and executes Steps 3 through 7 to completion while logging the token/latency savings report.

---

## Verification & Testing

To run a production build and verify typescript types across the workspace:

```bash
pnpm build
```

To run API endpoints programmatically:

```bash
# Execute Step 1
curl -X POST http://localhost:3000/api/sessions/sess_demo/step \
  -H "Content-Type: application/json" \
  -d '{"task": "Analyze Q3 sales data", "step": 1}'

# Resume Session
curl -X POST http://localhost:3000/api/sessions/sess_demo/resume \
  -H "Content-Type: application/json" \
  -d '{"task": "Analyze Q3 sales data"}'
```

---

## License

MIT © [RecoverPoint Contributors](LICENSE)
