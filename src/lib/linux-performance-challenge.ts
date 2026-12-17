/**
 * Frontend-only Linux Performance Challenge for Stage 05 Lesson 12 (Step 73).
 *
 * All metrics, processes, logs, boot times, application numbers, and
 * remediations are fictional in-memory teaching data generated from the
 * companion simulator (`simulate-performance-challenge.ts`). Nothing here runs
 * a real shell or reads host metrics.
 *
 * Structure mirrors the Stage 04 Linux Security Challenge: typed categories and
 * tasks, evidence snapshots rendered from a scenario's simulated state, a shared
 * mutable environment for optimization/incident validation, deterministic
 * scoring, and answer validation (single/multi choice, text, command, and
 * remediation).
 */

import {
  PERF_CHALLENGE_HOST,
  PERF_CHALLENGE_USER,
  createInitialPerfChallengeState,
  isPerfChallengeScenarioId,
  resetPerfChallengeState,
  simulatePerfChallengeCommand,
  PERF_CHALLENGE_SCENARIO_IDS,
} from "@/lib/simulate-performance-challenge";
import type {
  PerfChallengeScenarioId,
  SimulatedPerfChallengeState,
} from "@/lib/simulate-performance-challenge";

// Re-export scenario helpers so UI/terminal can import everything from the
// challenge library (or import the simulator directly — both work).
export {
  PERF_CHALLENGE_HOST,
  PERF_CHALLENGE_USER,
  createInitialPerfChallengeState,
  isPerfChallengeScenarioId,
  resetPerfChallengeState,
  simulatePerfChallengeCommand,
  PERF_CHALLENGE_SCENARIO_IDS,
};
export type { PerfChallengeScenarioId, SimulatedPerfChallengeState };

export const PERFORMANCE_CHALLENGE_HOST = PERF_CHALLENGE_HOST;
export const PERFORMANCE_CHALLENGE_USER = PERF_CHALLENGE_USER;

// ---------------------------------------------------------------------------
// Category and task identifiers
// ---------------------------------------------------------------------------

export type PerformanceChallengeCategoryId =
  | "fundamentals"
  | "cpu-monitoring"
  | "memory-and-swap"
  | "disk-io"
  | "process-performance"
  | "system-load"
  | "network-performance"
  | "logs-diagnosis"
  | "boot-performance"
  | "application-performance"
  | "optimization"
  | "integrated-incident";

export type PerformanceChallengeTaskId =
  | "fund-1"
  | "fund-2"
  | "fund-3"
  | "cpu-1"
  | "cpu-2"
  | "cpu-3"
  | "mem-1"
  | "mem-2"
  | "mem-3"
  | "disk-1"
  | "disk-2"
  | "disk-3"
  | "proc-1"
  | "proc-2"
  | "proc-3"
  | "load-1"
  | "load-2"
  | "load-3"
  | "net-1"
  | "net-2"
  | "net-3"
  | "logs-1"
  | "logs-2"
  | "logs-3"
  | "boot-1"
  | "boot-2"
  | "boot-3"
  | "app-1"
  | "app-2"
  | "app-3"
  | "opt-1"
  | "opt-2"
  | "opt-3"
  | "inc-1"
  | "inc-2"
  | "inc-3";

export type PerformanceChallengeDifficulty = "easy" | "medium" | "hard";

export type PerformanceChallengeAnswerKind =
  "single-choice" | "multi-choice" | "text" | "command" | "remediation";

export type PerformanceChallengeOption = {
  key: string;
  label: string;
};

export type PerformanceChallengeRemediationAction = {
  id: string;
  label: string;
  description: string;
};

export type PerformanceChallengeCategory = {
  id: PerformanceChallengeCategoryId;
  number: number;
  title: string;
  sectionId: string;
  description: string;
  reviewHref: `/learn/performance/${string}`;
  reviewLabel: string;
  taskIds: readonly PerformanceChallengeTaskId[];
};

export type PerformanceChallengeEvidence = {
  id: string;
  title: string;
  command: string;
  output: string;
};

// ---------------------------------------------------------------------------
// Shared environment state (optimization + integrated incidents)
// ---------------------------------------------------------------------------

export type PerformanceChallengePrimaryBottleneck =
  "cpu" | "memory" | "disk" | "network" | "application" | "unknown";

export type PerformanceChallengeEnvState = {
  primaryBottleneck: PerformanceChallengePrimaryBottleneck;
  optimizationApplied: boolean;
  optimizationId: string | null;
  validatedAfterChange: boolean;
  incidentADiagnosed: boolean;
  incidentBDiagnosed: boolean;
  incidentCDiagnosed: boolean;
};

export function createInitialChallengeEnv(): PerformanceChallengeEnvState {
  return {
    primaryBottleneck: "unknown",
    optimizationApplied: false,
    optimizationId: null,
    validatedAfterChange: false,
    incidentADiagnosed: false,
    incidentBDiagnosed: false,
    incidentCDiagnosed: false,
  };
}

/**
 * Apply fictional optimization / incident remediations to the shared env.
 * Used by the practice UI so that before/after and incident tasks can validate
 * against accumulated state.
 */
export function applyRemediations(
  env: PerformanceChallengeEnvState,
  actionIds: readonly string[],
): PerformanceChallengeEnvState {
  const next: PerformanceChallengeEnvState = { ...env };
  for (const id of actionIds) {
    switch (id) {
      case "apply-cpu-renice":
      case "throttle-report-build":
        next.optimizationApplied = true;
        next.optimizationId = id;
        next.primaryBottleneck = "cpu";
        break;
      case "tune-db-dependency":
        next.optimizationApplied = true;
        next.optimizationId = next.optimizationId ?? id;
        break;
      case "validate-after-change":
        next.validatedAfterChange = true;
        break;
      case "diagnose-incident-a":
        next.incidentADiagnosed = true;
        next.primaryBottleneck = "memory";
        break;
      case "diagnose-incident-b":
        next.incidentBDiagnosed = true;
        next.primaryBottleneck = "network";
        break;
      case "diagnose-incident-c":
        next.incidentCDiagnosed = true;
        break;
      default:
        break;
    }
  }
  return next;
}

// ---------------------------------------------------------------------------
// Validation context + task type
// ---------------------------------------------------------------------------

export type PerformanceChallengeValidationContext = {
  selectedKeys: readonly string[];
  textAnswer: string;
  selectedRemediations: readonly string[];
  /** Last terminal command run in the challenge terminal. */
  lastCommand: string;
  /** Every command run during the task attempt. */
  commandsRun: readonly string[];
  env: PerformanceChallengeEnvState;
};

export type PerformanceChallengeTask = {
  id: PerformanceChallengeTaskId;
  categoryId: PerformanceChallengeCategoryId;
  title: string;
  difficulty: PerformanceChallengeDifficulty;
  scenario: string;
  instructions: string;
  /** Which simulator overlay this task observes. */
  scenarioId: PerfChallengeScenarioId;
  /** Evidence snapshot ids (may be empty for terminal-only tasks). */
  evidenceIds: readonly string[];
  /** True for command tasks and other hands-on practical tasks. */
  requiresTerminal?: boolean;
  /** Normalized accepted commands for `command` tasks. */
  expectedCommands?: readonly string[];
  hint: string;
  explanation: string;
  answerKind: PerformanceChallengeAnswerKind;
  options?: readonly PerformanceChallengeOption[];
  correctKeys?: readonly string[];
  acceptedAnswers?: readonly string[];
  remediationActions?: readonly PerformanceChallengeRemediationAction[];
  correctRemediationIds?: readonly string[];
  validate?: (ctx: PerformanceChallengeValidationContext) => boolean;
  basePoints: number;
};

// ---------------------------------------------------------------------------
// Scoring (mirrors the security challenge model)
// ---------------------------------------------------------------------------

export const PERFORMANCE_CHALLENGE_SCORING = {
  firstAttemptMultiplier: 1,
  retryMultiplier: 0.7,
  hintPenaltyFraction: 0.1,
  minMultiplier: 0.4,
} as const;

export function scoreTaskAttempt(options: {
  basePoints: number;
  attemptsBeforeSuccess: number;
  hintsUsed: number;
}): number {
  const { basePoints, attemptsBeforeSuccess, hintsUsed } = options;
  const attemptMultiplier =
    attemptsBeforeSuccess <= 1
      ? PERFORMANCE_CHALLENGE_SCORING.firstAttemptMultiplier
      : PERFORMANCE_CHALLENGE_SCORING.retryMultiplier;
  const hintMultiplier = Math.max(
    PERFORMANCE_CHALLENGE_SCORING.minMultiplier,
    1 - hintsUsed * PERFORMANCE_CHALLENGE_SCORING.hintPenaltyFraction,
  );
  return Math.round(basePoints * attemptMultiplier * hintMultiplier);
}

// ---------------------------------------------------------------------------
// Normalization + validation helpers
// ---------------------------------------------------------------------------

function normalizeText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/** Normalize a command: trim, lowercase, collapse internal whitespace. */
export function normalizeCommand(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function setsEqual(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) {
    return false;
  }
  const sortedA = [...a].map(normalizeText).sort();
  const sortedB = [...b].map(normalizeText).sort();
  return sortedA.every((value, index) => value === sortedB[index]);
}

function commandMatches(
  ctx: PerformanceChallengeValidationContext,
  expected: readonly string[],
): boolean {
  const normalizedExpected = expected.map(normalizeCommand);
  const last = normalizeCommand(ctx.lastCommand);
  if (last && normalizedExpected.includes(last)) {
    return true;
  }
  return ctx.commandsRun.some((cmd) =>
    normalizedExpected.includes(normalizeCommand(cmd)),
  );
}

export function validateTaskAnswer(
  task: PerformanceChallengeTask,
  ctx: PerformanceChallengeValidationContext,
): boolean {
  if (task.validate) {
    return task.validate(ctx);
  }

  if (task.answerKind === "command") {
    return commandMatches(ctx, task.expectedCommands ?? []);
  }

  if (
    task.answerKind === "single-choice" ||
    task.answerKind === "multi-choice"
  ) {
    return setsEqual(ctx.selectedKeys, task.correctKeys ?? []);
  }

  if (task.answerKind === "text") {
    const answer = normalizeText(ctx.textAnswer);
    return (task.acceptedAnswers ?? []).some(
      (accepted) => normalizeText(accepted) === answer,
    );
  }

  if (task.answerKind === "remediation") {
    return setsEqual(
      ctx.selectedRemediations,
      task.correctRemediationIds ?? [],
    );
  }

  return false;
}

// ---------------------------------------------------------------------------
// Evidence snapshots (rendered from a scenario's simulated state)
// ---------------------------------------------------------------------------

function runCmd(state: SimulatedPerfChallengeState, command: string): string {
  const { result } = simulatePerfChallengeCommand(command, state);
  if (result.kind === "output") {
    return result.lines.join("\n");
  }
  return "";
}

function formatAppMetrics(state: SimulatedPerfChallengeState): string {
  const a = state.app;
  return [
    "metric                value",
    "--------------------  -----------------",
    `requests/sec          ${a.rps}`,
    `p50 latency           ${a.p50Ms} ms`,
    `p95 latency           ${a.p95Ms} ms`,
    `p99 latency           ${a.p99Ms} ms`,
    `error rate            ${a.errorRatePercent} %`,
    `workers               ${a.workersUsed}/${a.workersMax}`,
    `queued requests       ${a.queuedRequests}`,
    `db pool               ${a.dbPoolUsed}/${a.dbPoolMax}`,
    `cache hit ratio       ${a.cacheHitPercent} %`,
    `dependency (${a.dependencyName})  ${a.dependencyLatencyMs} ms`,
    "",
    "(simulated rean-metrics — fictional application telemetry)",
  ].join("\n");
}

/**
 * Build the common evidence snapshots for a scenario by rendering simulated
 * command output. Tasks reference these by `evidenceIds`.
 */
export function buildChallengeEvidence(
  scenarioId: PerfChallengeScenarioId,
): Record<string, PerformanceChallengeEvidence> {
  const state = createInitialPerfChallengeState(scenarioId);
  const make = (
    id: string,
    title: string,
    command: string,
  ): PerformanceChallengeEvidence => ({
    id,
    title,
    command,
    output: runCmd(state, command),
  });

  return {
    uptime: make("uptime", "Load averages and uptime", "uptime"),
    top: make("top", "Process / CPU / memory overview", "top"),
    psCpu: make("psCpu", "Processes by CPU", "ps aux --sort=-%cpu"),
    psMem: make("psMem", "Processes by memory", "ps aux --sort=-%mem"),
    free: make("free", "Memory and swap", "free -h"),
    vmstat: make("vmstat", "CPU / memory / swap / I/O summary", "vmstat"),
    mpstat: make("mpstat", "Per-CPU averages", "mpstat"),
    iostat: make("iostat", "Block device statistics", "iostat"),
    iotop: make("iotop", "I/O by process", "iotop"),
    ss: make("ss", "Socket summary", "ss -s"),
    ssTan: make("ssTan", "TCP connection table", "ss -tan"),
    ipLink: make("ipLink", "Interface counters", "ip -s link"),
    journalErr: make(
      "journalErr",
      "Error-priority journal",
      "journalctl -p err",
    ),
    journalApi: make(
      "journalApi",
      "rean-api journal",
      "journalctl -u rean-api",
    ),
    dmesg: make("dmesg", "Kernel ring buffer", "dmesg"),
    analyze: make("analyze", "Boot timing summary", "systemd-analyze"),
    blame: make("blame", "Per-unit startup time", "systemd-analyze blame"),
    criticalChain: make(
      "criticalChain",
      "Boot critical chain",
      "systemd-analyze critical-chain",
    ),
    ping: make("ping", "ICMP latency to gateway", "ping 192.168.1.1"),
    dig: make("dig", "DNS resolution timing", "dig payments-svc.internal"),
    df: make("df", "Filesystem capacity", "df -h"),
    appMetrics: {
      id: "appMetrics",
      title: "Application telemetry",
      command: "rean-metrics --summary",
      output: formatAppMetrics(state),
    },
  };
}

/** Convenience wrapper: evidence snapshots for a specific task's scenario. */
export function buildChallengeEvidenceForTask(
  task: PerformanceChallengeTask,
): Record<string, PerformanceChallengeEvidence> {
  return buildChallengeEvidence(task.scenarioId);
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export const PERFORMANCE_CHALLENGE_CATEGORIES: readonly PerformanceChallengeCategory[] =
  [
    {
      id: "fundamentals",
      number: 1,
      title: "Performance Fundamentals",
      sectionId: "challenge-1-fundamentals",
      description:
        "Apply latency vs throughput, utilization vs saturation, and baseline thinking to rean-perf-01.",
      reviewHref: "/learn/performance/fundamentals",
      reviewLabel: "Linux Performance Fundamentals",
      taskIds: ["fund-1", "fund-2", "fund-3"],
    },
    {
      id: "cpu-monitoring",
      number: 2,
      title: "CPU Monitoring and Analysis",
      sectionId: "challenge-2-cpu-monitoring",
      description:
        "Read CPU utilization breakdowns, load averages, I/O wait, and find CPU-bound processes.",
      reviewHref: "/learn/performance/cpu-monitoring",
      reviewLabel: "CPU Monitoring and Analysis",
      taskIds: ["cpu-1", "cpu-2", "cpu-3"],
    },
    {
      id: "memory-and-swap",
      number: 3,
      title: "Memory and Swap Management",
      sectionId: "challenge-3-memory-and-swap",
      description:
        "Interpret available memory, cache/buffers, swap activity, and memory pressure.",
      reviewHref: "/learn/performance/memory-and-swap",
      reviewLabel: "Memory and Swap Management",
      taskIds: ["mem-1", "mem-2", "mem-3"],
    },
    {
      id: "disk-io",
      number: 4,
      title: "Disk I/O Performance",
      sectionId: "challenge-4-disk-io",
      description:
        "Separate IOPS, throughput, latency, and queue depth to recognize storage bottlenecks.",
      reviewHref: "/learn/performance/disk-io-performance",
      reviewLabel: "Disk I/O Performance",
      taskIds: ["disk-1", "disk-2", "disk-3"],
    },
    {
      id: "process-performance",
      number: 5,
      title: "Process Performance Troubleshooting",
      sectionId: "challenge-5-process-performance",
      description:
        "Read process states, resource consumption, relationships, and scheduling priority.",
      reviewHref: "/learn/performance/process-performance",
      reviewLabel: "Process Performance Troubleshooting",
      taskIds: ["proc-1", "proc-2", "proc-3"],
    },
    {
      id: "system-load",
      number: 6,
      title: "System Load and Resource Bottlenecks",
      sectionId: "challenge-6-system-load",
      description:
        "Relate load to CPU count, distinguish runnable vs uninterruptible, and find the primary bottleneck.",
      reviewHref: "/learn/performance/system-load-and-bottlenecks",
      reviewLabel: "System Load and Resource Bottlenecks",
      taskIds: ["load-1", "load-2", "load-3"],
    },
    {
      id: "network-performance",
      number: 7,
      title: "Network Performance Troubleshooting",
      sectionId: "challenge-7-network-performance",
      description:
        "Diagnose latency, jitter, packet loss, DNS delay, and TCP behavior.",
      reviewHref: "/learn/performance/network-performance",
      reviewLabel: "Network Performance Troubleshooting",
      taskIds: ["net-1", "net-2", "net-3"],
    },
    {
      id: "logs-diagnosis",
      number: 8,
      title: "System Logs and Performance Diagnosis",
      sectionId: "challenge-8-logs-diagnosis",
      description:
        "Read log severity, kernel/app messages, timelines, and separate symptom from root cause.",
      reviewHref: "/learn/performance/logs-and-performance-diagnosis",
      reviewLabel: "System Logs and Performance Diagnosis",
      taskIds: ["logs-1", "logs-2", "logs-3"],
    },
    {
      id: "boot-performance",
      number: 9,
      title: "Boot Performance and Startup Troubleshooting",
      sectionId: "challenge-9-boot-performance",
      description:
        "Interpret boot stages, slow services, dependencies, and the critical chain.",
      reviewHref: "/learn/performance/boot-performance",
      reviewLabel: "Boot Performance and Startup Troubleshooting",
      taskIds: ["boot-1", "boot-2", "boot-3"],
    },
    {
      id: "application-performance",
      number: 10,
      title: "Application Performance Troubleshooting",
      sectionId: "challenge-10-application-performance",
      description:
        "Read percentiles, worker saturation, DB pool pressure, cache, and dependencies.",
      reviewHref: "/learn/performance/application-performance",
      reviewLabel: "Application Performance Troubleshooting",
      taskIds: ["app-1", "app-2", "app-3"],
    },
    {
      id: "optimization",
      number: 11,
      title: "Linux Performance Optimization",
      sectionId: "challenge-11-optimization",
      description:
        "Select targeted optimizations, weigh trade-offs, and validate before/after without regressions.",
      reviewHref: "/learn/performance/optimization",
      reviewLabel: "Linux Performance Optimization",
      taskIds: ["opt-1", "opt-2", "opt-3"],
    },
    {
      id: "integrated-incident",
      number: 12,
      title: "Integrated Performance Incident",
      sectionId: "challenge-12-integrated-incident",
      description:
        "Work three progressive incidents: resource pressure, application/network degradation, and a combined incident.",
      reviewHref: "/learn/performance/optimization",
      reviewLabel: "Linux Performance Optimization",
      taskIds: ["inc-1", "inc-2", "inc-3"],
    },
  ];

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------

export const PERFORMANCE_CHALLENGE_TASKS: Record<
  PerformanceChallengeTaskId,
  PerformanceChallengeTask
> = {
  // --- Category 1: Fundamentals -------------------------------------------
  "fund-1": {
    id: "fund-1",
    categoryId: "fundamentals",
    title: "Latency vs throughput",
    difficulty: "easy",
    scenario:
      "The baseline for rean-perf-01 shows ~150 requests/sec with a p95 response time of 92 ms.",
    instructions:
      "Which statement correctly distinguishes latency from throughput?",
    scenarioId: "baseline",
    evidenceIds: ["appMetrics", "uptime"],
    hint: "One measures how long a single request takes; the other measures how many complete per unit time.",
    explanation:
      "Latency is how long one request takes (e.g. p95 = 92 ms). Throughput is how much work completes per unit time (e.g. 150 req/s). They are related but distinct — a system can have high throughput and still have poor tail latency.",
    answerKind: "single-choice",
    options: [
      {
        key: "A",
        label:
          "Latency is time per request (p95 = 92 ms); throughput is requests completed per second (150 req/s)",
      },
      {
        key: "B",
        label: "Latency and throughput are two names for the same metric",
      },
      { key: "C", label: "Throughput is measured in milliseconds per request" },
      {
        key: "D",
        label: "Latency can only be measured after throughput reaches zero",
      },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },
  "fund-2": {
    id: "fund-2",
    categoryId: "fundamentals",
    title: "Utilization vs saturation",
    difficulty: "medium",
    scenario:
      "On a CPU-heavy overlay, CPU utilization is near 100% and the run queue (runnable tasks) is well above the number of CPUs.",
    instructions:
      "Which observation best indicates saturation rather than mere high utilization?",
    scenarioId: "cpu-bound",
    evidenceIds: ["top", "uptime"],
    hint: "Utilization is how busy a resource is; saturation is how much extra work is waiting that the resource cannot serve yet.",
    explanation:
      "High utilization alone means a resource is busy. Saturation is indicated by queued/waiting work the resource cannot serve immediately — here, a run queue longer than the CPU count. 100% utilization with a backlog is saturation.",
    answerKind: "single-choice",
    options: [
      {
        key: "A",
        label:
          "A run queue longer than the CPU count while CPUs are ~100% busy",
      },
      { key: "B", label: "CPU utilization at 60% with an empty run queue" },
      { key: "C", label: "Any non-zero idle percentage" },
      { key: "D", label: "A single short latency spike with no queued work" },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },
  "fund-3": {
    id: "fund-3",
    categoryId: "fundamentals",
    title: "Capture the baseline",
    difficulty: "easy",
    scenario:
      "Before diagnosing anything, you want a quick read of how loaded the system is and how long it has been up.",
    instructions:
      "In the terminal, run the single command that prints the load averages and uptime.",
    scenarioId: "baseline",
    evidenceIds: [],
    requiresTerminal: true,
    expectedCommands: ["uptime"],
    hint: "It is a one-word command that also appears at the top of `top`.",
    explanation:
      "`uptime` prints how long the system has run and the 1/5/15-minute load averages — a fast first read before deeper investigation. Establishing this baseline is step one of an investigate-before-optimize workflow.",
    answerKind: "command",
    basePoints: 10,
  },

  // --- Category 2: CPU monitoring -----------------------------------------
  "cpu-1": {
    id: "cpu-1",
    categoryId: "cpu-monitoring",
    title: "Read the CPU breakdown",
    difficulty: "easy",
    scenario:
      "`top` shows %Cpu(s) with user time around 92%, system ~6%, I/O wait ~1%, and idle near 0%.",
    instructions: "What does this CPU-time breakdown most directly indicate?",
    scenarioId: "cpu-bound",
    evidenceIds: ["top", "mpstat"],
    hint: "Compare the user (us) number against I/O wait (wa).",
    explanation:
      "High %user with very low %iowait means the CPUs are busy executing user-space code — a compute/CPU-bound condition. It is not an I/O wait problem (which would show high %wa) and not idle.",
    answerKind: "single-choice",
    options: [
      {
        key: "A",
        label: "The CPUs are busy running user-space work (CPU-bound)",
      },
      { key: "B", label: "The CPUs are mostly waiting on disk I/O" },
      { key: "C", label: "The CPUs are idle and under-used" },
      { key: "D", label: "The system is blocked on network sockets" },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },
  "cpu-2": {
    id: "cpu-2",
    categoryId: "cpu-monitoring",
    title: "Find the CPU-bound process",
    difficulty: "medium",
    scenario:
      "CPU is saturated. You need to see which process is consuming the most CPU, sorted descending.",
    instructions:
      "Run a command that lists processes sorted by CPU usage (highest first).",
    scenarioId: "cpu-bound",
    evidenceIds: ["psCpu"],
    requiresTerminal: true,
    expectedCommands: [
      "ps aux --sort=-%cpu",
      "ps aux --sort=-pcpu",
      "ps -aux --sort=-%cpu",
    ],
    hint: "Use `ps aux` with a sort flag on the %CPU column (descending uses a leading minus).",
    explanation:
      "`ps aux --sort=-%cpu` lists processes with the biggest CPU consumers first. Here it surfaces the fictional report-build job dominating the cores. `top` also works interactively, but the challenge expects the sorted `ps` form.",
    answerKind: "command",
    basePoints: 10,
  },
  "cpu-3": {
    id: "cpu-3",
    categoryId: "cpu-monitoring",
    title: "Interpret high I/O wait",
    difficulty: "medium",
    scenario:
      "On a different overlay, %user is modest but %iowait is around 46% and several tasks sit in the D state.",
    instructions: "What is the most accurate reading of this CPU picture?",
    scenarioId: "io-wait",
    evidenceIds: ["top", "vmstat"],
    hint: "I/O wait is CPU time spent idle because runnable work is blocked waiting for I/O.",
    explanation:
      "High %iowait with low %user means the CPU is not the limit — it is idle waiting for slow I/O to complete. Adding CPU or renicing processes would not help; the storage path is the real constraint.",
    answerKind: "single-choice",
    options: [
      {
        key: "A",
        label:
          "The system is I/O-bound — CPUs wait on slow storage, not computation",
      },
      { key: "B", label: "The system is CPU-bound and needs more cores" },
      { key: "C", label: "I/O wait always means the network is down" },
      { key: "D", label: "High %iowait proves a memory leak" },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },

  // --- Category 3: Memory and swap ----------------------------------------
  "mem-1": {
    id: "mem-1",
    categoryId: "memory-and-swap",
    title: "Available vs free memory",
    difficulty: "medium",
    scenario:
      "`free -h` shows little 'free' memory but a separate 'available' column that is also low (~0.3Gi), with buff/cache shrunk.",
    instructions:
      "Why is the 'available' column a better pressure signal than 'free'?",
    scenarioId: "memory-pressure",
    evidenceIds: ["free", "appMetrics"],
    hint: "Linux deliberately uses spare RAM for cache; 'available' estimates what apps can get back without swapping.",
    explanation:
      "'free' excludes reclaimable page cache, so it looks low even on healthy systems. 'available' estimates memory obtainable without swapping. When available is also very low (and cache has already shrunk), that is genuine memory pressure.",
    answerKind: "single-choice",
    options: [
      {
        key: "A",
        label:
          "'available' accounts for reclaimable cache; low 'free' alone is normal, low 'available' signals real pressure",
      },
      {
        key: "B",
        label: "'free' and 'available' are always identical on Linux",
      },
      { key: "C", label: "'available' only counts swap, never RAM" },
      {
        key: "D",
        label: "Low 'free' always means the system is out of memory",
      },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },
  "mem-2": {
    id: "mem-2",
    categoryId: "memory-and-swap",
    title: "Inspect memory and swap",
    difficulty: "easy",
    scenario:
      "You want a human-readable snapshot of RAM, buffers/cache, available memory, and swap usage.",
    instructions:
      "Run the command that shows memory and swap totals in human-readable units.",
    scenarioId: "memory-pressure",
    evidenceIds: [],
    requiresTerminal: true,
    expectedCommands: ["free -h", "free -m", "free"],
    hint: "A short command with a `-h` flag for human-readable sizes.",
    explanation:
      "`free -h` prints total/used/free/shared/buff-cache/available for memory and swap in human-readable units — the quickest way to read memory pressure and swap usage.",
    answerKind: "command",
    basePoints: 10,
  },
  "mem-3": {
    id: "mem-3",
    categoryId: "memory-and-swap",
    title: "Swap thrashing interpretation",
    difficulty: "medium",
    scenario:
      "`vmstat` shows swap-in (si) and swap-out (so) both in the thousands of KB/s, with elevated I/O wait.",
    instructions:
      "Which response is the LEAST appropriate first action for this thrashing host?",
    scenarioId: "swap-thrash",
    evidenceIds: ["vmstat", "free"],
    hint: "The root problem is a memory shortfall — think about which action hides the symptom instead of fixing it.",
    explanation:
      "Sustained high si/so is thrashing driven by a real memory shortfall. Disabling swap removes a safety valve and raises OOM risk without adding RAM — the least appropriate first action. Reducing memory demand or adding RAM addresses the cause.",
    answerKind: "single-choice",
    options: [
      {
        key: "A",
        label: "Immediately run `swapoff` to make swap usage disappear",
      },
      {
        key: "B",
        label: "Identify and reduce the process driving memory demand",
      },
      { key: "C", label: "Add RAM or move workload off the host" },
      { key: "D", label: "Correlate si/so with the top memory consumers" },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },

  // --- Category 4: Disk I/O -----------------------------------------------
  "disk-1": {
    id: "disk-1",
    categoryId: "disk-io",
    title: "IOPS, throughput, and latency",
    difficulty: "medium",
    scenario:
      "`iostat` for nvme0n1 shows moderate throughput but high await (~29 ms) and a deep average queue.",
    instructions:
      "Which metric best explains why individual requests feel slow here?",
    scenarioId: "disk-latency",
    evidenceIds: ["iostat"],
    hint: "Throughput and IOPS describe volume; await describes how long each request waits.",
    explanation:
      "await (average service + queue time per I/O) is the latency metric. High await with a deep queue means each request waits a long time even if total throughput is only moderate — a latency-bound disk.",
    answerKind: "single-choice",
    options: [
      { key: "A", label: "await (per-request latency) is high" },
      { key: "B", label: "Throughput in MB/s is the only thing that matters" },
      { key: "C", label: "IOPS alone proves the disk is healthy" },
      {
        key: "D",
        label: "Disk latency cannot affect application response time",
      },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },
  "disk-2": {
    id: "disk-2",
    categoryId: "disk-io",
    title: "Measure block device stats",
    difficulty: "easy",
    scenario:
      "I/O wait is high and you want per-device statistics: await, queue size, and %util.",
    instructions:
      "Run the command that reports CPU and block-device I/O statistics.",
    scenarioId: "io-wait",
    evidenceIds: [],
    requiresTerminal: true,
    expectedCommands: ["iostat", "iostat -x", "iostat -xz 1"],
    hint: "A single command whose name combines 'I/O' and 'stat'.",
    explanation:
      "`iostat` (often `iostat -x` for extended stats) reports per-device r/s, w/s, await, aqu-sz, and %util — the core evidence for diagnosing a saturated or latency-bound disk.",
    answerKind: "command",
    basePoints: 10,
  },
  "disk-3": {
    id: "disk-3",
    categoryId: "disk-io",
    title: "Queue depth and saturation",
    difficulty: "medium",
    scenario:
      "On the I/O-wait overlay, %util is ~98% with a large average queue size, and a writer process sits in the D state.",
    instructions: "What does this combination most strongly indicate?",
    scenarioId: "io-wait",
    evidenceIds: ["iostat", "iotop"],
    hint: "%util near 100% with a growing queue means the device cannot keep up.",
    explanation:
      "%util near 100% plus a deep queue and a D-state writer means the device is saturated — requests pile up faster than the disk can serve them. The fix targets the I/O workload or storage, not CPU scheduling.",
    answerKind: "single-choice",
    options: [
      {
        key: "A",
        label: "The storage device is saturated and is the bottleneck",
      },
      { key: "B", label: "The disk is idle and over-provisioned" },
      { key: "C", label: "The CPU scheduler is misconfigured" },
      { key: "D", label: "The network card is dropping packets" },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },

  // --- Category 5: Process performance ------------------------------------
  "proc-1": {
    id: "proc-1",
    categoryId: "process-performance",
    title: "Decode process states",
    difficulty: "medium",
    scenario:
      "In `top`, the export-dump process shows state D while the report job shows R.",
    instructions: "What does the D (uninterruptible sleep) state usually mean?",
    scenarioId: "io-wait",
    evidenceIds: ["top", "psCpu"],
    hint: "D-state tasks are blocked and cannot be interrupted — typically waiting on something slow.",
    explanation:
      "D (uninterruptible sleep) almost always means the process is blocked waiting on I/O (disk or similar) and cannot be killed with a normal signal until it returns. Many D-state tasks correlate with high I/O wait.",
    answerKind: "single-choice",
    options: [
      { key: "A", label: "Blocked in uninterruptible I/O wait (usually disk)" },
      { key: "B", label: "Actively running on a CPU core" },
      { key: "C", label: "Stopped by the user with Ctrl-Z" },
      { key: "D", label: "A zombie whose parent has not reaped it" },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },
  "proc-2": {
    id: "proc-2",
    categoryId: "process-performance",
    title: "Find the memory hog",
    difficulty: "medium",
    scenario:
      "Memory is under pressure. You want processes ordered by memory consumption, highest first.",
    instructions:
      "Run a command that lists processes sorted by memory usage (descending).",
    scenarioId: "memory-pressure",
    evidenceIds: ["psMem"],
    requiresTerminal: true,
    expectedCommands: [
      "ps aux --sort=-%mem",
      "ps aux --sort=-pmem",
      "ps -aux --sort=-%mem",
    ],
    hint: "Like the CPU sort, but target the %MEM column.",
    explanation:
      "`ps aux --sort=-%mem` ranks processes by memory footprint, surfacing the biggest consumer (here the rean-api server). It is the counterpart to sorting by %cpu when the pressure is memory, not compute.",
    answerKind: "command",
    basePoints: 10,
  },
  "proc-3": {
    id: "proc-3",
    categoryId: "process-performance",
    title: "Scheduling priority choice",
    difficulty: "medium",
    scenario:
      "A low-importance report-build job at nice 0 is competing with latency-sensitive API workers for CPU.",
    instructions:
      "Which action reduces the batch job's CPU priority without killing it?",
    scenarioId: "cpu-bound",
    evidenceIds: ["top", "psCpu"],
    hint: "A higher nice value means a lower scheduling priority.",
    explanation:
      "Renicing the batch job to a higher nice value (e.g. 10) lowers its scheduling priority so interactive workers get CPU first. Renicing to a negative value would raise its priority; killing it may not be acceptable for a batch job.",
    answerKind: "single-choice",
    options: [
      { key: "A", label: "renice the job to a higher nice value (e.g. 10)" },
      { key: "B", label: "renice the job to a negative nice value (e.g. -10)" },
      { key: "C", label: "Give every process nice 0 so none has priority" },
      {
        key: "D",
        label: "Raise the API workers to real-time priority immediately",
      },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },

  // --- Category 6: System load --------------------------------------------
  "load-1": {
    id: "load-1",
    categoryId: "system-load",
    title: "Load average vs CPU count",
    difficulty: "easy",
    scenario:
      "rean-perf-01 has 4 logical CPUs and the 1-minute load average is about 7.6.",
    instructions: "How should you read a load average of 7.6 on 4 CPUs?",
    scenarioId: "load-saturation",
    evidenceIds: ["uptime", "mpstat"],
    hint: "Compare the load number to the number of CPUs — roughly, load == CPU count means fully busy.",
    explanation:
      "Load average counts runnable (and, on Linux, uninterruptible) tasks. ~7.6 on 4 CPUs means nearly twice as much runnable work as cores can serve — the system is oversubscribed and work is queuing.",
    answerKind: "single-choice",
    options: [
      {
        key: "A",
        label: "Demand is ~1.9x the CPUs — the system is oversubscribed",
      },
      {
        key: "B",
        label: "Load of 7.6 is always healthy regardless of CPU count",
      },
      { key: "C", label: "It means exactly 7.6% CPU utilization" },
      { key: "D", label: "Load average has no relationship to CPU count" },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },
  "load-2": {
    id: "load-2",
    categoryId: "system-load",
    title: "Inspect runnable vs blocked",
    difficulty: "medium",
    scenario:
      "You want the r (runnable) and b (blocked) columns plus swap and I/O in one view during a process storm.",
    instructions:
      "Run the command whose first columns are 'r' and 'b' for runnable and blocked tasks.",
    scenarioId: "process-storm",
    evidenceIds: [],
    requiresTerminal: true,
    expectedCommands: ["vmstat", "vmstat 1", "vmstat 1 5"],
    hint: "A compact virtual-memory statistics command; its leftmost columns are procs r and b.",
    explanation:
      "`vmstat` shows r (runnable) and b (blocked/uninterruptible) process counts alongside swap si/so and I/O bi/bo. A high r points to CPU pressure; a high b points to I/O blocking — key to separating load causes.",
    answerKind: "command",
    basePoints: 10,
  },
  "load-3": {
    id: "load-3",
    categoryId: "system-load",
    title: "Correlate to the primary bottleneck",
    difficulty: "hard",
    scenario:
      "An overlay shows load ~7 on 4 CPUs, available memory ~300 MiB with active swap in/out, and moderate I/O wait. CPU %user is only ~42%.",
    instructions:
      "Correlating all signals, what is the PRIMARY bottleneck driving this load?",
    scenarioId: "incident-a",
    evidenceIds: ["uptime", "free", "vmstat", "iostat"],
    hint: "CPU user time is modest; look at what is forcing swap activity and I/O wait.",
    explanation:
      "User CPU is only ~42%, so this is not primarily compute. Very low available memory plus active swap-in/out is forcing paging, which raises I/O wait and load. The primary bottleneck is memory pressure cascading into load and I/O.",
    answerKind: "single-choice",
    options: [
      { key: "A", label: "Memory pressure (low available RAM forcing swap)" },
      { key: "B", label: "Pure CPU saturation from user-space compute" },
      { key: "C", label: "A saturated network link" },
      { key: "D", label: "An idle, healthy system" },
    ],
    correctKeys: ["A"],
    basePoints: 12,
  },

  // --- Category 7: Network performance ------------------------------------
  "net-1": {
    id: "net-1",
    categoryId: "network-performance",
    title: "Latency, jitter, and loss",
    difficulty: "medium",
    scenario:
      "`ping` to the gateway shows ~182 ms RTT with large variation, 2.6% packet loss, and interface counters show dropped packets.",
    instructions: "Which description matches these symptoms most precisely?",
    scenarioId: "network-latency",
    evidenceIds: ["ping", "ipLink"],
    hint: "Separate the average delay, its variability, and the fraction of packets lost.",
    explanation:
      "High RTT is latency; large RTT variation is jitter; the 2.6% figure is packet loss. Together with retransmits they point to a degraded network path — distinct from a bandwidth-only problem.",
    answerKind: "single-choice",
    options: [
      {
        key: "A",
        label: "High latency with jitter and packet loss — a degraded path",
      },
      { key: "B", label: "A pure bandwidth saturation problem only" },
      { key: "C", label: "Normal, healthy network behavior" },
      { key: "D", label: "A disk latency issue misreported as network" },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },
  "net-2": {
    id: "net-2",
    categoryId: "network-performance",
    title: "Measure path latency",
    difficulty: "easy",
    scenario:
      "You want to measure round-trip latency and packet loss to the default gateway at 192.168.1.1.",
    instructions:
      "Run the command that sends ICMP echo requests to the gateway.",
    scenarioId: "network-latency",
    evidenceIds: [],
    requiresTerminal: true,
    expectedCommands: ["ping 192.168.1.1", "ping", "ping -c 4 192.168.1.1"],
    hint: "The classic ICMP latency tool, given the gateway address.",
    explanation:
      "`ping 192.168.1.1` sends ICMP echoes to the gateway and reports min/avg/max RTT and packet loss — the first measurement of raw network path health.",
    answerKind: "command",
    basePoints: 10,
  },
  "net-3": {
    id: "net-3",
    categoryId: "network-performance",
    title: "Latency in the data path or DNS?",
    difficulty: "medium",
    scenario:
      "On another overlay, `ping` to the gateway is fast (~1 ms) but `dig` for a service name takes ~860 ms, and the app is slow.",
    instructions: "Where is the latency actually coming from?",
    scenarioId: "dns-delay",
    evidenceIds: ["ping", "dig"],
    hint: "A fast ping rules out the raw path; compare it with the DNS query time.",
    explanation:
      "A fast ping shows the data path is fine, but the ~860 ms DNS query time means name resolution is the bottleneck. The fix targets the resolver/DNS configuration, not the link or TCP tuning.",
    answerKind: "single-choice",
    options: [
      {
        key: "A",
        label: "DNS resolution is slow — fix the resolver, not the link",
      },
      { key: "B", label: "The raw network path is congested" },
      { key: "C", label: "The CPU is saturated" },
      { key: "D", label: "The disk is the bottleneck" },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },

  // --- Category 8: Logs and diagnosis -------------------------------------
  "logs-1": {
    id: "logs-1",
    categoryId: "logs-diagnosis",
    title: "Read log severity",
    difficulty: "easy",
    scenario:
      "`journalctl -p err` returns kernel and systemd lines about a killed process, while routine info lines are filtered out.",
    instructions: "What does the `-p err` filter do?",
    scenarioId: "log-oom",
    evidenceIds: ["journalErr"],
    hint: "Priority filtering keeps messages at or above a severity level.",
    explanation:
      "`-p err` shows journal entries at priority 'err' (3) and more severe, hiding info/notice noise. It is the fast way to focus on error-level evidence during an incident.",
    answerKind: "single-choice",
    options: [
      { key: "A", label: "Shows only entries at 'err' priority and above" },
      { key: "B", label: "Shows every message including debug" },
      { key: "C", label: "Deletes error messages from the journal" },
      { key: "D", label: "Filters by process name, not severity" },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },
  "logs-2": {
    id: "logs-2",
    categoryId: "logs-diagnosis",
    title: "Filter the journal by severity",
    difficulty: "easy",
    scenario:
      "You want to see only error-priority entries in the systemd journal to find the root event quickly.",
    instructions:
      "Run the journalctl command that shows only error-priority (and worse) entries.",
    scenarioId: "log-oom",
    evidenceIds: [],
    requiresTerminal: true,
    expectedCommands: [
      "journalctl -p err",
      "journalctl -p 3",
      "journalctl -p err -b",
    ],
    hint: "Use `journalctl` with the priority flag set to err.",
    explanation:
      "`journalctl -p err` restricts output to error-and-worse messages, surfacing the OOM-killer and service-failure lines without wading through info noise.",
    answerKind: "command",
    basePoints: 10,
  },
  "logs-3": {
    id: "logs-3",
    categoryId: "logs-diagnosis",
    title: "Symptom vs root cause",
    difficulty: "medium",
    scenario:
      "The journal and dmesg show the kernel OOM-killer terminated a runaway process; the API also logged request errors at the same time.",
    instructions:
      "Which line is the ROOT CAUSE rather than a downstream symptom?",
    scenarioId: "log-oom",
    evidenceIds: ["journalErr", "dmesg", "free"],
    hint: "Ask which event forced the others to happen.",
    explanation:
      "The OOM-killer terminating a process due to exhausted memory is the root cause; the API request errors are a downstream symptom of that process being killed. Fixing memory demand addresses the cause.",
    answerKind: "single-choice",
    options: [
      {
        key: "A",
        label: "'Out of memory: Killed process …' from the kernel OOM-killer",
      },
      { key: "B", label: "The API's generic 'request failed' error lines" },
      { key: "C", label: "A routine 'health check ok' info line" },
      { key: "D", label: "The nginx configuration reload message" },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },

  // --- Category 9: Boot performance ---------------------------------------
  "boot-1": {
    id: "boot-1",
    categoryId: "boot-performance",
    title: "Which boot phase dominates",
    difficulty: "easy",
    scenario:
      "`systemd-analyze` reports firmware 3.1s + loader 2.0s + kernel 3.4s + userspace 58.4s.",
    instructions: "Which boot phase is responsible for the slow startup?",
    scenarioId: "boot-slow",
    evidenceIds: ["analyze"],
    hint: "Compare the four phase durations directly.",
    explanation:
      "Firmware, loader, and kernel are all a few seconds; userspace is ~58s. The delay is in userspace service startup, so that is where to investigate (via blame and critical-chain).",
    answerKind: "single-choice",
    options: [
      { key: "A", label: "Userspace (systemd services)" },
      { key: "B", label: "Firmware (BIOS/UEFI)" },
      { key: "C", label: "The bootloader" },
      { key: "D", label: "The kernel initialization" },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },
  "boot-2": {
    id: "boot-2",
    categoryId: "boot-performance",
    title: "Rank slow startup units",
    difficulty: "easy",
    scenario:
      "Userspace boot is slow and you want each unit's startup time, slowest first.",
    instructions:
      "Run the systemd-analyze subcommand that lists per-unit startup times.",
    scenarioId: "boot-slow",
    evidenceIds: [],
    requiresTerminal: true,
    expectedCommands: ["systemd-analyze blame"],
    hint: "A systemd-analyze subcommand whose name means 'who is at fault'.",
    explanation:
      "`systemd-analyze blame` lists units by how long each took to initialize. Here it points at rean-api.service (and its warmup) as the dominant startup cost.",
    answerKind: "command",
    basePoints: 10,
  },
  "boot-3": {
    id: "boot-3",
    categoryId: "boot-performance",
    title: "Read the critical chain",
    difficulty: "medium",
    scenario:
      "blame shows rean-api.service at ~42s, and the critical-chain output lists it with a large '+42.310s'.",
    instructions: "Which unit should you target first to shorten boot time?",
    scenarioId: "boot-slow",
    evidenceIds: ["blame", "criticalChain"],
    hint: "The critical chain shows the serialized dependency that gates reaching the target.",
    explanation:
      "The critical chain shows rean-api.service adding ~42s on the path to multi-user.target. It is the dominant serialized delay, so optimizing its startup (or its warmup dependency) gives the biggest boot-time win.",
    answerKind: "single-choice",
    options: [
      { key: "A", label: "rean-api.service" },
      { key: "B", label: "redis-server.service" },
      { key: "C", label: "nginx.service" },
      { key: "D", label: "systemd-journald.service" },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },

  // --- Category 10: Application performance --------------------------------
  "app-1": {
    id: "app-1",
    categoryId: "application-performance",
    title: "Interpret percentiles",
    difficulty: "medium",
    scenario:
      "Application telemetry shows p50 = 180 ms, p95 = 1400 ms, p99 = 2200 ms while the request queue is deep.",
    instructions: "What does the gap between p50 and p95/p99 tell you?",
    scenarioId: "app-pool-exhaust",
    evidenceIds: ["appMetrics"],
    hint: "Percentiles describe the distribution — a big p50→p95 gap means a long tail.",
    explanation:
      "A small p50 but large p95/p99 means most requests are okay while a significant tail is very slow — typical of queueing/contention. Averages would hide this; percentiles expose the tail that users feel.",
    answerKind: "single-choice",
    options: [
      {
        key: "A",
        label:
          "A heavy latency tail — many requests are slow even if the median is okay",
      },
      { key: "B", label: "All requests take exactly 180 ms" },
      { key: "C", label: "The system is faster than the baseline" },
      { key: "D", label: "Percentiles cannot reveal tail latency" },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },
  "app-2": {
    id: "app-2",
    categoryId: "application-performance",
    title: "Check the service and workers",
    difficulty: "easy",
    scenario:
      "You suspect worker saturation and want the rean-api service status, including worker counts.",
    instructions:
      "Run the command that shows the status of the rean-api service.",
    scenarioId: "app-pool-exhaust",
    evidenceIds: ["appMetrics"],
    requiresTerminal: true,
    expectedCommands: [
      "systemctl status rean-api",
      "systemctl status rean-api.service",
    ],
    hint: "Use `systemctl status` with the unit name rean-api.",
    explanation:
      "`systemctl status rean-api` shows the service's active state, memory, CPU, and (in this simulation) worker usage — confirming the pool is saturated at 16/16 with a deep queue.",
    answerKind: "command",
    basePoints: 10,
  },
  "app-3": {
    id: "app-3",
    categoryId: "application-performance",
    title: "Worker pool or dependency?",
    difficulty: "hard",
    scenario:
      "The DB pool reads 20/20, queries exceed 5000 ms, cache hit ratio is low (~61%), yet host CPU is mostly idle.",
    instructions:
      "Would raising the worker count fix this, and what is the real bottleneck?",
    scenarioId: "app-db-slow",
    evidenceIds: ["appMetrics", "journalApi"],
    hint: "Workers are waiting on something external — adding more may make it worse.",
    explanation:
      "The pool is fully used and queries are slow, so workers block on the database dependency, not on CPU. Adding workers would increase contention on the saturated pool. The real bottleneck is the slow DB dependency (and low cache hit).",
    answerKind: "single-choice",
    options: [
      {
        key: "A",
        label:
          "No — the DB dependency is the bottleneck; more workers would worsen pool contention",
      },
      { key: "B", label: "Yes — just add workers; the database is irrelevant" },
      { key: "C", label: "No — the bottleneck is host CPU saturation" },
      { key: "D", label: "Yes — raising workers always reduces latency" },
    ],
    correctKeys: ["A"],
    basePoints: 12,
  },

  // --- Category 11: Optimization ------------------------------------------
  "opt-1": {
    id: "opt-1",
    categoryId: "optimization",
    title: "Pick the targeted optimization",
    difficulty: "medium",
    scenario:
      "Before any change: CPU is saturated by a report-build job while API workers starve. Memory, disk, and network are fine.",
    instructions:
      "Which optimization targets the actual bottleneck on this host?",
    scenarioId: "opt-cpu-before",
    evidenceIds: ["top", "psCpu"],
    hint: "Fix the resource that is actually saturated; ignore resources that look healthy.",
    explanation:
      "CPU is the bottleneck, so reducing the report-build job's CPU priority (renice) or throttling it is the targeted fix. Dropping caches, enlarging the DB pool, or disabling swap address resources that are not the limit.",
    answerKind: "single-choice",
    options: [
      {
        key: "A",
        label: "Renice/throttle the CPU-hungry report-build job",
      },
      { key: "B", label: "Drop the page cache to 'free memory'" },
      { key: "C", label: "Increase the database connection pool" },
      { key: "D", label: "Disable swap to clean up metrics" },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },
  "opt-2": {
    id: "opt-2",
    categoryId: "optimization",
    title: "Weigh the trade-off",
    difficulty: "medium",
    scenario:
      "You plan to renice the report-build job to a higher nice value to protect API latency.",
    instructions: "What is the honest trade-off of this change?",
    scenarioId: "opt-cpu-before",
    evidenceIds: ["top"],
    hint: "Lowering a job's priority helps the foreground but affects that job.",
    explanation:
      "Renicing lowers the batch job's CPU priority, so interactive API work speeds up but the report-build job itself takes longer to finish. That is an acceptable trade when batch latency is not critical — but it is a real cost to acknowledge.",
    answerKind: "single-choice",
    options: [
      {
        key: "A",
        label:
          "API latency improves, but the batch report takes longer to complete",
      },
      { key: "B", label: "There is no trade-off; everything gets faster" },
      { key: "C", label: "It permanently deletes the batch job" },
      { key: "D", label: "It adds CPU cores to the host" },
    ],
    correctKeys: ["A"],
    basePoints: 10,
  },
  "opt-3": {
    id: "opt-3",
    categoryId: "optimization",
    title: "Apply and validate the change",
    difficulty: "hard",
    scenario:
      "Apply the targeted optimization for the CPU-bound host, then plan how to confirm it worked without introducing a regression.",
    instructions:
      "Select the remediation set that fixes the real bottleneck AND validates the result.",
    scenarioId: "opt-cpu-after",
    evidenceIds: ["top", "appMetrics"],
    requiresTerminal: false,
    hint: "Change the thing that is saturated, then re-measure before/after to confirm no regression.",
    explanation:
      "The correct set throttles/renices the report-build job (fixing CPU) and then validates by re-measuring load and p95 before/after. After the change the simulated host shows load and p95 dropping with throughput recovered — a validated, regression-free optimization. Dropping caches or disabling swap are distractors that do not target CPU.",
    answerKind: "remediation",
    remediationActions: [
      {
        id: "apply-cpu-renice",
        label: "Renice the report-build job (lower CPU priority)",
        description: "Targets the actual CPU bottleneck.",
      },
      {
        id: "validate-after-change",
        label: "Re-measure load and p95 before/after",
        description: "Confirms improvement and checks for regressions.",
      },
      {
        id: "drop-page-cache",
        label: "Drop the page cache",
        description: "Does not address CPU; can hurt I/O.",
      },
      {
        id: "disable-swap",
        label: "Disable swap",
        description: "Irrelevant to a CPU bottleneck.",
      },
    ],
    correctRemediationIds: ["apply-cpu-renice", "validate-after-change"],
    basePoints: 12,
  },

  // --- Category 12: Integrated incidents ----------------------------------
  "inc-1": {
    id: "inc-1",
    categoryId: "integrated-incident",
    title: "Incident A — Resource pressure",
    difficulty: "hard",
    scenario:
      "Incident A on rean-perf-01: load ~7 on 4 CPUs, available memory ~300 MiB with active swap in/out, moderate I/O wait, and CPU %user only ~42%. Use the evidence panels and terminal.",
    instructions: "Identify the primary bottleneck for Incident A.",
    scenarioId: "incident-a",
    evidenceIds: ["uptime", "free", "vmstat", "iostat", "top"],
    requiresTerminal: true,
    hint: "User CPU is modest; follow the swap activity and available memory to the cause.",
    explanation:
      "The dominant signal is memory pressure: very low available RAM forces swap-in/out, which raises I/O wait and inflates load, even though user CPU is only ~42%. Relieving memory demand is the primary fix; CPU is not the limiter.",
    answerKind: "single-choice",
    options: [
      { key: "A", label: "Memory pressure (low available RAM forcing swap)" },
      { key: "B", label: "CPU saturation from user compute" },
      { key: "C", label: "A congested network path" },
      { key: "D", label: "A slow DNS resolver" },
    ],
    correctKeys: ["A"],
    basePoints: 15,
  },
  "inc-2": {
    id: "inc-2",
    categoryId: "integrated-incident",
    title: "Incident B — Application and network degradation",
    difficulty: "hard",
    scenario:
      "Incident B: host CPU is mostly idle and memory is healthy, but network RTT/loss are high, the dependency is slow, and app p95 is ~1500 ms.",
    instructions:
      "Where is the bottleneck for Incident B, and what should you NOT do first?",
    scenarioId: "incident-b",
    evidenceIds: ["uptime", "top", "ping", "appMetrics", "journalApi"],
    requiresTerminal: true,
    hint: "Local resources look fine; the slowness is arriving from outside the host.",
    explanation:
      "CPU and memory are healthy, so the bottleneck is external: a degraded network path and a slow upstream/DB dependency drive the app's p95. Adding CPU or workers locally would not help and could amplify load on the struggling dependency.",
    answerKind: "single-choice",
    options: [
      {
        key: "A",
        label:
          "Network + dependency latency is the bottleneck; do not just add local CPU/workers",
      },
      { key: "B", label: "Host CPU saturation; add more cores immediately" },
      { key: "C", label: "Disk saturation; replace the SSD first" },
      { key: "D", label: "A memory leak; reboot to clear it" },
    ],
    correctKeys: ["A"],
    basePoints: 15,
  },
  "inc-3": {
    id: "inc-3",
    categoryId: "integrated-incident",
    title: "Incident C — Combined performance incident",
    difficulty: "hard",
    scenario:
      "Incident C: an inefficient report-build job adds CPU and I/O contention, the DB dependency is slow (pool near full), and cache hit is low — several factors interact at once.",
    instructions:
      "Select the investigation + remediation set that untangles a combined incident correctly.",
    scenarioId: "incident-c",
    evidenceIds: ["top", "iostat", "appMetrics", "journalErr"],
    requiresTerminal: true,
    hint: "Isolate contributors one at a time and re-measure; do not stack blind changes or reboot.",
    explanation:
      "For a combined incident you throttle the contending report-build job, address the slow DB dependency, and then validate by re-measuring before/after — isolating one factor at a time. Rebooting the host or disabling swap are blind actions that hide signal without fixing the interacting causes.",
    answerKind: "remediation",
    remediationActions: [
      {
        id: "throttle-report-build",
        label: "Throttle/renice the contending report-build job",
        description: "Removes the CPU + I/O contention it adds.",
      },
      {
        id: "tune-db-dependency",
        label: "Address the slow DB dependency",
        description: "Targets the external latency source.",
      },
      {
        id: "validate-after-change",
        label: "Re-measure before/after each change",
        description: "Isolates one factor at a time; detects regressions.",
      },
      {
        id: "reboot-host",
        label: "Reboot the host immediately",
        description: "Hides signal without fixing causes.",
      },
      {
        id: "disable-swap",
        label: "Disable swap",
        description: "Irrelevant distraction for this incident.",
      },
    ],
    correctRemediationIds: [
      "throttle-report-build",
      "tune-db-dependency",
      "validate-after-change",
    ],
    basePoints: 20,
  },
};

// ---------------------------------------------------------------------------
// Aggregate exports + lookups
// ---------------------------------------------------------------------------

export const TOTAL_PERFORMANCE_CHALLENGE_TASKS = Object.keys(
  PERFORMANCE_CHALLENGE_TASKS,
).length;

export const MAX_PERFORMANCE_CHALLENGE_SCORE = Object.values(
  PERFORMANCE_CHALLENGE_TASKS,
).reduce((sum, task) => sum + task.basePoints, 0);

export function getPerformanceChallengeCategory(
  id: PerformanceChallengeCategoryId,
): PerformanceChallengeCategory | undefined {
  return PERFORMANCE_CHALLENGE_CATEGORIES.find(
    (category) => category.id === id,
  );
}

export function getPerformanceChallengeTask(
  id: PerformanceChallengeTaskId,
): PerformanceChallengeTask | undefined {
  return PERFORMANCE_CHALLENGE_TASKS[id];
}

export function getTasksForPerformanceCategory(
  categoryId: PerformanceChallengeCategoryId,
): readonly PerformanceChallengeTask[] {
  const category = getPerformanceChallengeCategory(categoryId);
  if (!category) {
    return [];
  }
  return category.taskIds.map((id) => PERFORMANCE_CHALLENGE_TASKS[id]);
}

export function taskNeedsReview(attempts: number, hintsUsed: number): boolean {
  return attempts >= 3 || hintsUsed >= 1;
}
