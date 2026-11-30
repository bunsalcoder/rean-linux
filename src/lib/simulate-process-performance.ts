/**
 * Frontend-only process performance simulation for Stage 05 Lesson 5.
 * Never inspects real processes, never executes real shell commands,
 * never changes real priorities, and never reads host CPU or memory.
 * All process tables, states, and scheduling outcomes are fictional
 * in-memory data for education only.
 */

import type { SimulateResult } from "@/lib/simulate-terminal-command";

export const SIMULATED_PROCESS_USER = "bunsal";
export const SIMULATED_PROCESS_HOST = "proc-lab";

export type ProcessConditionId =
  | "healthy"
  | "cpu-intensive"
  | "memory-intensive"
  | "zombie-accumulation"
  | "uninterruptible-sleep"
  | "excessive-background"
  | "high-thread-count"
  | "poor-scheduling";

export type ProcessStateCode = "R" | "S" | "D" | "T" | "Z" | "I";

export type MetricStatus = "normal" | "warning" | "critical";

export type SimulatedProcess = {
  pid: number;
  ppid: number;
  user: string;
  command: string;
  state: ProcessStateCode;
  cpu: number;
  mem: number;
  rssMiB: number;
  vszMiB: number;
  nice: number;
  priority: number;
  threads: number;
  elapsed: string;
  contextSwitches: number;
  /** Optional role label for tree / dashboard explanations. */
  role: string;
};

export type SimulatedProcessPerformanceState = {
  conditionId: ProcessConditionId;
  hostname: string;
  clockTime: string;
  uptimeHuman: string;
  usersLoggedIn: number;
  logicalCpus: number;
  loadAvg: readonly [number, number, number];
  cpuUserPercent: number;
  cpuSystemPercent: number;
  cpuNicePercent: number;
  cpuIdlePercent: number;
  cpuIowaitPercent: number;
  memoryTotalMiB: number;
  memoryAvailableMiB: number;
  memoryUsedMiB: number;
  swapUsedMiB: number;
  appResponseMs: number;
  totalThreads: number;
  runnableCount: number;
  sleepingCount: number;
  stoppedCount: number;
  zombieCount: number;
  idleCount: number;
  uninterruptibleCount: number;
  processes: SimulatedProcess[];
  interpretation: string;
  appNote: string;
  /** Optional memory trend samples for memory-intensive scenarios. */
  memoryTrendMiB: readonly number[];
};

export type ProcessConditionMeta = {
  id: ProcessConditionId;
  label: string;
  symptom: string;
  rootCause: string;
};

export type SimulateProcessPerformanceResult = {
  result: SimulateResult;
  state: SimulatedProcessPerformanceState;
};

export type SchedulingShare = {
  pid: number;
  command: string;
  nice: number;
  priority: number;
  weight: number;
  sharePercent: number;
  estimatedCpuPercent: number;
};

export const PROCESS_CONDITIONS: readonly ProcessConditionMeta[] = [
  {
    id: "healthy",
    label: "Healthy Workload",
    symptom: "Balanced CPU and memory with ordinary process states.",
    rootCause: "Typical mixed application traffic on a quiet host.",
  },
  {
    id: "cpu-intensive",
    label: "CPU-Intensive Process",
    symptom: "One application process dominates %CPU and response time rises.",
    rootCause: "`node` is stuck in a compute-heavy loop.",
  },
  {
    id: "memory-intensive",
    label: "Memory-Intensive Process",
    symptom: "RSS for a Java process climbs while available memory shrinks.",
    rootCause: "`java` retains a growing heap; VSZ and RSS both look large.",
  },
  {
    id: "zombie-accumulation",
    label: "Zombie Process Accumulation",
    symptom: "Several zombie children remain after workers exit.",
    rootCause: "A parent (`python-worker`) is not reaping exited children.",
  },
  {
    id: "uninterruptible-sleep",
    label: "Uninterruptible Sleep",
    symptom: "A process stays in state D while I/O wait rises.",
    rootCause: "`backup-worker` is blocked on slow disk I/O.",
  },
  {
    id: "excessive-background",
    label: "Excessive Background Workload",
    symptom: "Several background workers compete for CPU at once.",
    rootCause: "backup, python, and redis workers keep CPUs runnable together.",
  },
  {
    id: "high-thread-count",
    label: "High Thread Count",
    symptom: "One application creates hundreds of threads.",
    rootCause: "`java` thread explosion increases scheduling overhead.",
  },
  {
    id: "poor-scheduling",
    label: "Poor Scheduling Priority",
    symptom: "A low-priority batch job still crowds latency-sensitive work.",
    rootCause: "`backup-worker` runs with a too-aggressive nice value.",
  },
] as const;

const HELP_OUTPUT = [
  "Available commands:",
  "",
  "  help                              Show this help message",
  "  hostname                          Show the simulated hostname",
  "  uptime                            Show uptime and load averages",
  "  ps aux                            List processes (BSD style)",
  "  ps -ef                            List processes (System V style)",
  "  ps -p <pid>                       Show one process by PID",
  "  ps aux --sort=-%cpu               Sort by CPU (descending)",
  "  ps aux --sort=-%mem               Sort by memory (descending)",
  "  top                               Show a top-style snapshot",
  "  htop                              Show an htop-style snapshot",
  "  pgrep <name>                      Find PIDs by name",
  "  pidof <name>                      Show PIDs for a command name",
  "  pstree                            Show a process tree",
  "  nice                              Explain nice (educational)",
  "  renice <nice> -p <pid>            Change simulated nice value",
  "  kill <pid>                        Educational note about signals",
  "  clear                             Clear the terminal screen",
  "",
  "Examples:",
  "  ps aux --sort=-%cpu",
  "  ps -p 2210",
  "  pgrep node",
  "  pstree",
  "  renice 10 -p 3100",
] as const;

const UNSUPPORTED_MESSAGE = [
  "Command not available in this learning terminal.",
  'Try "help" to see available commands.',
] as const;

function niceToPriority(nice: number): number {
  return 20 + nice;
}

/** Educational weight model — not the real Linux CFS formula. */
export function niceToWeight(nice: number): number {
  const clamped = Math.max(-20, Math.min(19, nice));
  return Math.round(1024 * Math.pow(1.25, -clamped));
}

function countByState(
  processes: readonly SimulatedProcess[],
  state: ProcessStateCode,
): number {
  return processes.filter((process) => process.state === state).length;
}

function sumThreads(processes: readonly SimulatedProcess[]): number {
  return processes.reduce((sum, process) => sum + process.threads, 0);
}

function baseProcesses(): SimulatedProcess[] {
  return [
    {
      pid: 1,
      ppid: 0,
      user: "root",
      command: "systemd",
      state: "S",
      cpu: 0.0,
      mem: 0.2,
      rssMiB: 12,
      vszMiB: 180,
      nice: 0,
      priority: 20,
      threads: 1,
      elapsed: "6-03:42:11",
      contextSwitches: 4200,
      role: "init / daemon",
    },
    {
      pid: 2,
      ppid: 0,
      user: "root",
      command: "kthreadd",
      state: "S",
      cpu: 0.0,
      mem: 0.0,
      rssMiB: 0,
      vszMiB: 0,
      nice: 0,
      priority: 20,
      threads: 1,
      elapsed: "6-03:42:11",
      contextSwitches: 80,
      role: "kernel thread parent",
    },
    {
      pid: 18,
      ppid: 2,
      user: "root",
      command: "kworker/0:1-events",
      state: "I",
      cpu: 0.0,
      mem: 0.0,
      rssMiB: 0,
      vszMiB: 0,
      nice: 0,
      priority: 20,
      threads: 1,
      elapsed: "0-01:12:04",
      contextSwitches: 240,
      role: "idle kernel thread",
    },
    {
      pid: 420,
      ppid: 1,
      user: "root",
      command: "sshd",
      state: "S",
      cpu: 0.1,
      mem: 0.3,
      rssMiB: 18,
      vszMiB: 96,
      nice: 0,
      priority: 20,
      threads: 1,
      elapsed: "6-03:40:02",
      contextSwitches: 890,
      role: "daemon",
    },
    {
      pid: 1104,
      ppid: 1,
      user: "root",
      command: "nginx",
      state: "S",
      cpu: 0.4,
      mem: 0.8,
      rssMiB: 42,
      vszMiB: 210,
      nice: 0,
      priority: 20,
      threads: 1,
      elapsed: "2-14:08:33",
      contextSwitches: 3100,
      role: "web master",
    },
    {
      pid: 1105,
      ppid: 1104,
      user: "www-data",
      command: "nginx",
      state: "S",
      cpu: 1.1,
      mem: 1.2,
      rssMiB: 58,
      vszMiB: 240,
      nice: 0,
      priority: 20,
      threads: 1,
      elapsed: "2-14:08:33",
      contextSwitches: 8200,
      role: "web worker",
    },
    {
      pid: 1106,
      ppid: 1104,
      user: "www-data",
      command: "nginx",
      state: "S",
      cpu: 0.9,
      mem: 1.1,
      rssMiB: 54,
      vszMiB: 236,
      nice: 0,
      priority: 20,
      threads: 1,
      elapsed: "2-14:08:33",
      contextSwitches: 7600,
      role: "web worker",
    },
    {
      pid: 1840,
      ppid: 1,
      user: "postgres",
      command: "postgres",
      state: "S",
      cpu: 2.2,
      mem: 8.4,
      rssMiB: 512,
      vszMiB: 2400,
      nice: 0,
      priority: 20,
      threads: 8,
      elapsed: "4-09:21:18",
      contextSwitches: 18400,
      role: "database",
    },
    {
      pid: 1841,
      ppid: 1840,
      user: "postgres",
      command: "postgres: worker",
      state: "S",
      cpu: 1.4,
      mem: 3.2,
      rssMiB: 198,
      vszMiB: 980,
      nice: 0,
      priority: 20,
      threads: 1,
      elapsed: "0-03:11:44",
      contextSwitches: 9200,
      role: "database worker",
    },
    {
      pid: 1842,
      ppid: 1840,
      user: "postgres",
      command: "postgres: worker",
      state: "S",
      cpu: 1.1,
      mem: 2.8,
      rssMiB: 172,
      vszMiB: 940,
      nice: 0,
      priority: 20,
      threads: 1,
      elapsed: "0-02:48:09",
      contextSwitches: 8100,
      role: "database worker",
    },
    {
      pid: 2210,
      ppid: 1,
      user: "app",
      command: "node",
      state: "S",
      cpu: 3.4,
      mem: 6.1,
      rssMiB: 380,
      vszMiB: 1450,
      nice: 0,
      priority: 20,
      threads: 12,
      elapsed: "1-06:22:51",
      contextSwitches: 22100,
      role: "application",
    },
    {
      pid: 2388,
      ppid: 1,
      user: "app",
      command: "java",
      state: "S",
      cpu: 2.8,
      mem: 14.2,
      rssMiB: 890,
      vszMiB: 4200,
      nice: 0,
      priority: 20,
      threads: 48,
      elapsed: "3-11:04:27",
      contextSwitches: 35600,
      role: "application",
    },
    {
      pid: 2501,
      ppid: 1,
      user: "redis",
      command: "redis",
      state: "S",
      cpu: 0.7,
      mem: 2.4,
      rssMiB: 148,
      vszMiB: 420,
      nice: 0,
      priority: 20,
      threads: 4,
      elapsed: "5-02:19:33",
      contextSwitches: 6400,
      role: "cache daemon",
    },
    {
      pid: 3100,
      ppid: 1,
      user: "backup",
      command: "backup-worker",
      state: "S",
      cpu: 0.3,
      mem: 1.1,
      rssMiB: 64,
      vszMiB: 220,
      nice: 10,
      priority: 30,
      threads: 2,
      elapsed: "0-00:42:18",
      contextSwitches: 1100,
      role: "background task",
    },
    {
      pid: 3200,
      ppid: 1,
      user: "app",
      command: "python-worker",
      state: "S",
      cpu: 1.6,
      mem: 3.5,
      rssMiB: 210,
      vszMiB: 780,
      nice: 5,
      priority: 25,
      threads: 6,
      elapsed: "0-08:14:02",
      contextSwitches: 5400,
      role: "background worker",
    },
  ];
}

function withCounts(
  conditionId: ProcessConditionId,
  processes: SimulatedProcess[],
  extras: {
    loadAvg: readonly [number, number, number];
    cpuUserPercent: number;
    cpuSystemPercent: number;
    cpuNicePercent: number;
    cpuIdlePercent: number;
    cpuIowaitPercent: number;
    memoryAvailableMiB: number;
    memoryUsedMiB: number;
    swapUsedMiB?: number;
    appResponseMs: number;
    interpretation: string;
    appNote: string;
    memoryTrendMiB?: readonly number[];
  },
): SimulatedProcessPerformanceState {
  const runnableCount = countByState(processes, "R");
  const sleepingCount = countByState(processes, "S");
  const stoppedCount = countByState(processes, "T");
  const zombieCount = countByState(processes, "Z");
  const idleCount = countByState(processes, "I");
  const uninterruptibleCount = countByState(processes, "D");

  return {
    conditionId,
    hostname: SIMULATED_PROCESS_HOST,
    clockTime: "11:24:18",
    uptimeHuman: "6 days, 3:42",
    usersLoggedIn: 2,
    logicalCpus: 4,
    loadAvg: extras.loadAvg,
    cpuUserPercent: extras.cpuUserPercent,
    cpuSystemPercent: extras.cpuSystemPercent,
    cpuNicePercent: extras.cpuNicePercent,
    cpuIdlePercent: extras.cpuIdlePercent,
    cpuIowaitPercent: extras.cpuIowaitPercent,
    memoryTotalMiB: 8192,
    memoryAvailableMiB: extras.memoryAvailableMiB,
    memoryUsedMiB: extras.memoryUsedMiB,
    swapUsedMiB: extras.swapUsedMiB ?? 0,
    appResponseMs: extras.appResponseMs,
    totalThreads: sumThreads(processes),
    runnableCount,
    sleepingCount,
    stoppedCount,
    zombieCount,
    idleCount,
    uninterruptibleCount,
    processes,
    interpretation: extras.interpretation,
    appNote: extras.appNote,
    memoryTrendMiB: extras.memoryTrendMiB ?? [890, 900, 910, 905, 915, 920],
  };
}

function mapPid(
  processes: SimulatedProcess[],
  pid: number,
  update: Partial<SimulatedProcess>,
): SimulatedProcess[] {
  return processes.map((process) =>
    process.pid === pid ? { ...process, ...update } : process,
  );
}

function healthyState(): SimulatedProcessPerformanceState {
  return withCounts("healthy", baseProcesses(), {
    loadAvg: [0.85, 0.92, 1.05],
    cpuUserPercent: 12,
    cpuSystemPercent: 3,
    cpuNicePercent: 1,
    cpuIdlePercent: 83,
    cpuIowaitPercent: 1,
    memoryAvailableMiB: 4200,
    memoryUsedMiB: 2800,
    appResponseMs: 95,
    interpretation:
      "Processes look ordinary: most are sleeping (S), a few are lightly runnable, and no zombies or D-state stalls stand out. High resource use is not automatic trouble — context matters.",
    appNote: "Application responses stay near 95 ms on this quiet snapshot.",
  });
}

function cpuIntensiveState(): SimulatedProcessPerformanceState {
  let processes = baseProcesses();
  processes = mapPid(processes, 2210, {
    state: "R",
    cpu: 92.4,
    mem: 7.8,
    rssMiB: 460,
    threads: 14,
    contextSwitches: 88000,
  });
  processes = mapPid(processes, 1105, { cpu: 2.1, state: "S" });
  processes = mapPid(processes, 2388, { cpu: 4.2, state: "S" });
  return withCounts("cpu-intensive", processes, {
    loadAvg: [3.8, 2.9, 2.1],
    cpuUserPercent: 78,
    cpuSystemPercent: 8,
    cpuNicePercent: 1,
    cpuIdlePercent: 11,
    cpuIowaitPercent: 2,
    memoryAvailableMiB: 3900,
    memoryUsedMiB: 3100,
    appResponseMs: 820,
    interpretation:
      "`node` (PID 2210) is runnable and consumes most CPU. Memory still has headroom — this looks compute-bound, not memory-bound.",
    appNote: "API latency climbed to about 820 ms while node stayed on CPU.",
  });
}

function memoryIntensiveState(): SimulatedProcessPerformanceState {
  let processes = baseProcesses();
  processes = mapPid(processes, 2388, {
    state: "S",
    cpu: 18.6,
    mem: 48.5,
    rssMiB: 3120,
    vszMiB: 9800,
    threads: 64,
    contextSwitches: 52000,
  });
  processes = mapPid(processes, 2210, { cpu: 4.1, mem: 6.4, rssMiB: 400 });
  return withCounts("memory-intensive", processes, {
    loadAvg: [1.9, 1.6, 1.4],
    cpuUserPercent: 28,
    cpuSystemPercent: 6,
    cpuNicePercent: 0,
    cpuIdlePercent: 62,
    cpuIowaitPercent: 4,
    memoryAvailableMiB: 680,
    memoryUsedMiB: 7100,
    swapUsedMiB: 420,
    appResponseMs: 640,
    interpretation:
      "`java` RSS and VSZ dominate the process table. Available memory is low and swap is in use — investigate the heap before blaming CPU alone.",
    appNote: "Responses slow as the JVM footprint grows.",
    memoryTrendMiB: [1200, 1680, 2140, 2580, 2910, 3120],
  });
}

function zombieAccumulationState(): SimulatedProcessPerformanceState {
  const processes = baseProcesses();
  processes.push(
    {
      pid: 4210,
      ppid: 3200,
      user: "app",
      command: "python-worker <defunct>",
      state: "Z",
      cpu: 0,
      mem: 0,
      rssMiB: 0,
      vszMiB: 0,
      nice: 0,
      priority: 20,
      threads: 1,
      elapsed: "0-00:18:44",
      contextSwitches: 0,
      role: "zombie child",
    },
    {
      pid: 4211,
      ppid: 3200,
      user: "app",
      command: "python-worker <defunct>",
      state: "Z",
      cpu: 0,
      mem: 0,
      rssMiB: 0,
      vszMiB: 0,
      nice: 0,
      priority: 20,
      threads: 1,
      elapsed: "0-00:12:09",
      contextSwitches: 0,
      role: "zombie child",
    },
    {
      pid: 4212,
      ppid: 3200,
      user: "app",
      command: "python-worker <defunct>",
      state: "Z",
      cpu: 0,
      mem: 0,
      rssMiB: 0,
      vszMiB: 0,
      nice: 0,
      priority: 20,
      threads: 1,
      elapsed: "0-00:07:31",
      contextSwitches: 0,
      role: "zombie child",
    },
    {
      pid: 4213,
      ppid: 3200,
      user: "app",
      command: "python-worker <defunct>",
      state: "Z",
      cpu: 0,
      mem: 0,
      rssMiB: 0,
      vszMiB: 0,
      nice: 0,
      priority: 20,
      threads: 1,
      elapsed: "0-00:03:18",
      contextSwitches: 0,
      role: "zombie child",
    },
  );
  const next = mapPid(processes, 3200, {
    state: "S",
    cpu: 2.4,
    threads: 8,
  });
  return withCounts("zombie-accumulation", next, {
    loadAvg: [1.1, 1.0, 0.95],
    cpuUserPercent: 14,
    cpuSystemPercent: 4,
    cpuNicePercent: 1,
    cpuIdlePercent: 80,
    cpuIowaitPercent: 1,
    memoryAvailableMiB: 4100,
    memoryUsedMiB: 2900,
    appResponseMs: 120,
    interpretation:
      "Several zombie (Z) children hang under `python-worker`. Zombies hold a PID entry until the parent reaps them — killing the zombie itself is not the fix.",
    appNote: "Latency is nearly normal; the issue is process bookkeeping.",
  });
}

function uninterruptibleSleepState(): SimulatedProcessPerformanceState {
  let processes = baseProcesses();
  processes = mapPid(processes, 3100, {
    state: "D",
    cpu: 0.2,
    mem: 1.4,
    rssMiB: 72,
    contextSwitches: 180,
    nice: 10,
    priority: 30,
  });
  processes = mapPid(processes, 1840, { state: "D", cpu: 0.8 });
  return withCounts("uninterruptible-sleep", processes, {
    loadAvg: [2.6, 2.1, 1.7],
    cpuUserPercent: 18,
    cpuSystemPercent: 5,
    cpuNicePercent: 1,
    cpuIdlePercent: 38,
    cpuIowaitPercent: 38,
    memoryAvailableMiB: 4000,
    memoryUsedMiB: 3000,
    appResponseMs: 1400,
    interpretation:
      "`backup-worker` and a postgres worker sit in uninterruptible sleep (D). Signals usually cannot wake D-state tasks — investigate the underlying I/O path.",
    appNote: "Requests stall while storage waits complete.",
  });
}

function excessiveBackgroundState(): SimulatedProcessPerformanceState {
  let processes = baseProcesses();
  processes = mapPid(processes, 3100, {
    state: "R",
    cpu: 28.4,
    nice: 0,
    priority: 20,
    threads: 4,
  });
  processes = mapPid(processes, 3200, {
    state: "R",
    cpu: 24.1,
    nice: 0,
    priority: 20,
    threads: 10,
  });
  processes = mapPid(processes, 2501, {
    state: "R",
    cpu: 18.6,
    threads: 6,
  });
  processes = mapPid(processes, 2210, { state: "R", cpu: 16.2 });
  return withCounts("excessive-background", processes, {
    loadAvg: [5.4, 4.2, 3.1],
    cpuUserPercent: 72,
    cpuSystemPercent: 10,
    cpuNicePercent: 2,
    cpuIdlePercent: 14,
    cpuIowaitPercent: 2,
    memoryAvailableMiB: 3600,
    memoryUsedMiB: 3400,
    appResponseMs: 540,
    interpretation:
      "Several background workers are runnable together and share the CPUs. Contention shows up as elevated load and slower foreground responses — priorities and workload timing matter.",
    appNote: "Foreground API work competes with batch workers.",
  });
}

function highThreadCountState(): SimulatedProcessPerformanceState {
  let processes = baseProcesses();
  processes = mapPid(processes, 2388, {
    state: "R",
    cpu: 41.2,
    mem: 22.4,
    rssMiB: 1420,
    vszMiB: 7600,
    threads: 420,
    contextSwitches: 210000,
  });
  return withCounts("high-thread-count", processes, {
    loadAvg: [6.8, 5.1, 3.6],
    cpuUserPercent: 55,
    cpuSystemPercent: 18,
    cpuNicePercent: 1,
    cpuIdlePercent: 24,
    cpuIowaitPercent: 2,
    memoryAvailableMiB: 2400,
    memoryUsedMiB: 4800,
    appResponseMs: 710,
    interpretation:
      "`java` shows hundreds of threads and a high context-switch rate. Thread explosion adds scheduling and memory overhead even when each thread does little work.",
    appNote: "Latency rises with scheduling overhead, not only with %CPU.",
  });
}

function poorSchedulingState(): SimulatedProcessPerformanceState {
  let processes = baseProcesses();
  processes = mapPid(processes, 3100, {
    state: "R",
    cpu: 48.6,
    nice: -5,
    priority: 15,
    threads: 3,
    contextSwitches: 44000,
  });
  processes = mapPid(processes, 2210, {
    state: "R",
    cpu: 12.4,
    nice: 10,
    priority: 30,
  });
  processes = mapPid(processes, 1105, { cpu: 3.2, nice: 5, priority: 25 });
  return withCounts("poor-scheduling", processes, {
    loadAvg: [3.2, 2.8, 2.2],
    cpuUserPercent: 52,
    cpuSystemPercent: 7,
    cpuNicePercent: 8,
    cpuIdlePercent: 30,
    cpuIowaitPercent: 3,
    memoryAvailableMiB: 4000,
    memoryUsedMiB: 3000,
    appResponseMs: 480,
    interpretation:
      "`backup-worker` runs with a more favorable nice value than the latency-sensitive `node` service. Priority alone did not create the backup work — but it makes the contention worse.",
    appNote:
      "Raising nice on the batch job is a mitigation, not a root-cause fix.",
  });
}

export function formatProcessPerformancePrompt(): string {
  return `${SIMULATED_PROCESS_USER}@${SIMULATED_PROCESS_HOST}:~$`;
}

export const DEFAULT_PROCESS_PERFORMANCE_SUGGESTIONS = [
  "ps aux",
  "ps -ef",
  "ps aux --sort=-%cpu",
  "top",
  "htop",
  "pgrep node",
  "pidof java",
  "pstree",
  "renice 10 -p 3100",
  "help",
] as const;

export function isProcessConditionId(
  value: string,
): value is ProcessConditionId {
  return PROCESS_CONDITIONS.some((condition) => condition.id === value);
}

export function getProcessCondition(
  id: ProcessConditionId,
): ProcessConditionMeta {
  return (
    PROCESS_CONDITIONS.find((condition) => condition.id === id) ??
    PROCESS_CONDITIONS[0]!
  );
}

export function createInitialProcessPerformanceState(
  conditionId: ProcessConditionId = "healthy",
): SimulatedProcessPerformanceState {
  switch (conditionId) {
    case "cpu-intensive":
      return cpuIntensiveState();
    case "memory-intensive":
      return memoryIntensiveState();
    case "zombie-accumulation":
      return zombieAccumulationState();
    case "uninterruptible-sleep":
      return uninterruptibleSleepState();
    case "excessive-background":
      return excessiveBackgroundState();
    case "high-thread-count":
      return highThreadCountState();
    case "poor-scheduling":
      return poorSchedulingState();
    case "healthy":
    default:
      return healthyState();
  }
}

export function cloneProcessPerformanceState(
  state: SimulatedProcessPerformanceState,
): SimulatedProcessPerformanceState {
  return {
    ...state,
    loadAvg: [...state.loadAvg] as [number, number, number],
    processes: state.processes.map((process) => ({ ...process })),
    memoryTrendMiB: [...state.memoryTrendMiB],
  };
}

export function processMetricStatus(
  kind:
    | "cpu"
    | "memory"
    | "zombies"
    | "uninterruptible"
    | "threads"
    | "app-response"
    | "load",
  state: SimulatedProcessPerformanceState,
): MetricStatus {
  switch (kind) {
    case "cpu":
      if (state.cpuUserPercent + state.cpuSystemPercent >= 85)
        return "critical";
      if (state.cpuUserPercent + state.cpuSystemPercent >= 60) return "warning";
      return "normal";
    case "memory":
      if (state.memoryAvailableMiB < 900) return "critical";
      if (state.memoryAvailableMiB < 2000) return "warning";
      return "normal";
    case "zombies":
      if (state.zombieCount >= 3) return "critical";
      if (state.zombieCount >= 1) return "warning";
      return "normal";
    case "uninterruptible":
      if (state.uninterruptibleCount >= 2) return "critical";
      if (state.uninterruptibleCount >= 1) return "warning";
      return "normal";
    case "threads":
      if (state.totalThreads >= 400) return "critical";
      if (state.totalThreads >= 120) return "warning";
      return "normal";
    case "app-response":
      if (state.appResponseMs >= 700) return "critical";
      if (state.appResponseMs >= 300) return "warning";
      return "normal";
    case "load":
      if (state.loadAvg[0] > state.logicalCpus * 1.4) return "critical";
      if (state.loadAvg[0] > state.logicalCpus) return "warning";
      return "normal";
    default:
      return "normal";
  }
}

export function summarizeProcessTable(
  state: SimulatedProcessPerformanceState,
): {
  total: number;
  running: number;
  sleeping: number;
  stopped: number;
  zombie: number;
  threads: number;
} {
  return {
    total: state.processes.length,
    running: state.runnableCount,
    sleeping: state.sleepingCount,
    stopped: state.stoppedCount,
    zombie: state.zombieCount,
    threads: state.totalThreads,
  };
}

export function findProcessChildren(
  state: SimulatedProcessPerformanceState,
  pid: number,
): SimulatedProcess[] {
  return state.processes.filter((process) => process.ppid === pid);
}

export function buildProcessTree(state: SimulatedProcessPerformanceState): {
  process: SimulatedProcess;
  children: ReturnType<typeof buildProcessTree>;
}[] {
  const byParent = new Map<number, SimulatedProcess[]>();
  for (const process of state.processes) {
    const list = byParent.get(process.ppid) ?? [];
    list.push(process);
    byParent.set(process.ppid, list);
  }

  function walk(ppid: number): {
    process: SimulatedProcess;
    children: ReturnType<typeof walk>;
  }[] {
    const children = byParent.get(ppid) ?? [];
    return children.map((process) => ({
      process,
      children: walk(process.pid),
    }));
  }

  return walk(0);
}

export function computeSchedulingShares(
  processes: readonly SimulatedProcess[],
  availableCpuPercent = 100,
): SchedulingShare[] {
  const eligible = processes.filter(
    (process) => process.state === "R" || process.state === "S",
  );
  const weights = eligible.map((process) => ({
    process,
    weight: niceToWeight(process.nice),
  }));
  const totalWeight = weights.reduce((sum, item) => sum + item.weight, 0) || 1;

  return weights
    .map(({ process, weight }) => {
      const sharePercent = (weight / totalWeight) * 100;
      return {
        pid: process.pid,
        command: process.command,
        nice: process.nice,
        priority: process.priority,
        weight,
        sharePercent: Math.round(sharePercent * 10) / 10,
        estimatedCpuPercent:
          Math.round((weight / totalWeight) * availableCpuPercent * 10) / 10,
      };
    })
    .sort((a, b) => b.sharePercent - a.sharePercent);
}

export function applySimulatedNice(
  state: SimulatedProcessPerformanceState,
  pid: number,
  nice: number,
): SimulatedProcessPerformanceState {
  const next = cloneProcessPerformanceState(state);
  const index = next.processes.findIndex((process) => process.pid === pid);
  if (index < 0) {
    return next;
  }
  const process = next.processes[index]!;
  next.processes[index] = {
    ...process,
    nice,
    priority: niceToPriority(nice),
  };
  return next;
}

function pad(value: string | number, width: number): string {
  const text = String(value);
  if (text.length >= width) return text;
  return text + " ".repeat(width - text.length);
}

function padStart(value: string | number, width: number): string {
  const text = String(value);
  if (text.length >= width) return text;
  return " ".repeat(width - text.length) + text;
}

function formatPercent(value: number): string {
  return value.toFixed(1);
}

function formatLoad(value: number): string {
  return value.toFixed(2);
}

function sortedProcesses(
  state: SimulatedProcessPerformanceState,
  sort: "cpu" | "mem" | "none" = "none",
): SimulatedProcess[] {
  const list = [...state.processes];
  if (sort === "cpu") {
    list.sort((a, b) => b.cpu - a.cpu);
  } else if (sort === "mem") {
    list.sort((a, b) => b.mem - a.mem);
  }
  return list;
}

function formatPsAux(
  state: SimulatedProcessPerformanceState,
  sort: "cpu" | "mem" | "none" = "none",
): string[] {
  const lines = [
    `${pad("USER", 8)} ${pad("PID", 6)} ${pad("%CPU", 5)} ${pad("%MEM", 5)} ${pad("VSZ", 6)} ${pad("RSS", 6)} ${pad("STAT", 4)} ${pad("START", 8)} ${pad("TIME", 8)} COMMAND`,
  ];

  for (const process of sortedProcesses(state, sort)) {
    lines.push(
      `${pad(process.user, 8)} ${pad(process.pid, 6)} ${pad(formatPercent(process.cpu), 5)} ${pad(formatPercent(process.mem), 5)} ${pad(Math.round(process.vszMiB * 1024), 6)} ${pad(Math.round(process.rssMiB * 1024), 6)} ${pad(process.state, 4)} ${pad("11:00", 8)} ${pad(process.elapsed.slice(-8), 8)} ${process.command}`,
    );
  }

  lines.push(
    "",
    "(simulated ps aux — fictional processes only)",
    "STAT: R=running, S=sleep, D=uninterruptible, T=stopped, Z=zombie, I=idle",
  );
  return lines;
}

function formatPsEf(state: SimulatedProcessPerformanceState): string[] {
  const lines = [
    `${pad("UID", 8)} ${pad("PID", 6)} ${pad("PPID", 6)} ${pad("C", 3)} ${pad("STIME", 6)} ${pad("TTY", 5)} ${pad("TIME", 8)} CMD`,
  ];
  for (const process of state.processes) {
    lines.push(
      `${pad(process.user, 8)} ${pad(process.pid, 6)} ${pad(process.ppid, 6)} ${pad(Math.round(process.cpu), 3)} ${pad("11:00", 6)} ${pad("?", 5)} ${pad("00:00:01", 8)} ${process.command}`,
    );
  }
  lines.push("", "(simulated ps -ef — notice PID and PPID relationships)");
  return lines;
}

function formatPsP(
  state: SimulatedProcessPerformanceState,
  pid: number,
): string[] {
  const process = state.processes.find((item) => item.pid === pid);
  if (!process) {
    return [`ps: process ${pid} not found in this simulation`];
  }
  return [
    `${pad("PID", 6)} ${pad("PPID", 6)} ${pad("STAT", 4)} ${pad("%CPU", 5)} ${pad("%MEM", 5)} ${pad("RSS", 6)} ${pad("VSZ", 6)} ${pad("NI", 4)} ${pad("THR", 4)} ${pad("ELAPSED", 12)} COMMAND`,
    `${pad(process.pid, 6)} ${pad(process.ppid, 6)} ${pad(process.state, 4)} ${pad(formatPercent(process.cpu), 5)} ${pad(formatPercent(process.mem), 5)} ${pad(Math.round(process.rssMiB * 1024), 6)} ${pad(Math.round(process.vszMiB * 1024), 6)} ${pad(process.nice, 4)} ${pad(process.threads, 4)} ${pad(process.elapsed, 12)} ${process.command}`,
    "",
    `Role: ${process.role} · context switches (sim): ${process.contextSwitches}`,
    "(simulated ps -p — single-process inspection)",
  ];
}

function formatTop(state: SimulatedProcessPerformanceState): string[] {
  const loads = state.loadAvg.map(formatLoad).join(", ");
  const lines = [
    `top - ${state.clockTime} up ${state.uptimeHuman},  ${state.usersLoggedIn} users,  load average: ${loads}`,
    `Tasks: ${state.processes.length} total,   ${state.runnableCount} running,   ${state.sleepingCount} sleeping,   ${state.stoppedCount} stopped,   ${state.zombieCount} zombie`,
    `%Cpu(s): ${padStart(state.cpuUserPercent.toFixed(1), 5)} us, ${padStart(state.cpuSystemPercent.toFixed(1), 5)} sy, ${padStart(state.cpuNicePercent.toFixed(1), 5)} ni, ${padStart(state.cpuIdlePercent.toFixed(1), 5)} id, ${padStart(state.cpuIowaitPercent.toFixed(1), 5)} wa`,
    `MiB Mem : ${padStart(state.memoryTotalMiB, 6)} total, ${padStart(state.memoryUsedMiB, 6)} used, ${padStart(state.memoryAvailableMiB, 6)} avail`,
    `MiB Swap: ${padStart(2048, 6)} total, ${padStart(state.swapUsedMiB, 6)} used`,
    "",
    `${pad("PID", 6)} ${pad("USER", 8)} ${pad("PR", 3)} ${pad("NI", 3)} ${pad("VIRT", 7)} ${pad("RES", 6)} ${pad("S", 2)} ${pad("%CPU", 5)} ${pad("%MEM", 5)} ${pad("TIME+", 8)} COMMAND`,
  ];

  for (const process of sortedProcesses(state, "cpu")) {
    lines.push(
      `${pad(process.pid, 6)} ${pad(process.user, 8)} ${pad(process.priority, 3)} ${pad(process.nice, 3)} ${pad(Math.round(process.vszMiB * 1024), 7)} ${pad(Math.round(process.rssMiB * 1024), 6)} ${pad(process.state, 2)} ${pad(formatPercent(process.cpu), 5)} ${pad(formatPercent(process.mem), 5)} ${pad("0:01.00", 8)} ${process.command}`,
    );
  }

  lines.push(
    "",
    `Threads (sim total): ${state.totalThreads}`,
    "(simulated top snapshot — not live host metrics)",
  );
  return lines;
}

function formatHtop(state: SimulatedProcessPerformanceState): string[] {
  const lines = [
    `htop - ${SIMULATED_PROCESS_HOST} · ${state.logicalCpus} CPUs · load ${state.loadAvg.map(formatLoad).join(" ")}`,
    `Mem[||||||||            ] ${state.memoryUsedMiB}/${state.memoryTotalMiB} MiB (simulated)`,
    `Swp[|                   ] ${state.swapUsedMiB}/2048 MiB (simulated)`,
    "",
    `${pad("PID", 6)} ${pad("USER", 8)} ${pad("PRI", 3)} ${pad("NI", 3)} ${pad("S", 2)} ${pad("CPU%", 5)} ${pad("MEM%", 5)} ${pad("THR", 4)} Command`,
  ];
  for (const process of sortedProcesses(state, "cpu").slice(0, 12)) {
    lines.push(
      `${pad(process.pid, 6)} ${pad(process.user, 8)} ${pad(process.priority, 3)} ${pad(process.nice, 3)} ${pad(process.state, 2)} ${pad(formatPercent(process.cpu), 5)} ${pad(formatPercent(process.mem), 5)} ${pad(process.threads, 4)} ${process.command}`,
    );
  }
  lines.push("", "(simulated htop-style view — educational only)");
  return lines;
}

function formatPgrep(
  state: SimulatedProcessPerformanceState,
  name: string,
): string[] {
  const matches = state.processes.filter((process) =>
    process.command.toLowerCase().includes(name.toLowerCase()),
  );
  if (matches.length === 0) {
    return [`(no matching processes for "${name}" in this simulation)`];
  }
  return [
    ...matches.map((process) => String(process.pid)),
    "",
    `(simulated pgrep — ${matches.length} match${matches.length === 1 ? "" : "es"})`,
  ];
}

function formatPidof(
  state: SimulatedProcessPerformanceState,
  name: string,
): string[] {
  const matches = state.processes.filter(
    (process) =>
      process.command === name || process.command.startsWith(`${name} `),
  );
  if (matches.length === 0) {
    return [`(no pidof match for "${name}" in this simulation)`];
  }
  return [
    matches.map((process) => process.pid).join(" "),
    "",
    "(simulated pidof)",
  ];
}

function formatPstree(state: SimulatedProcessPerformanceState): string[] {
  const tree = buildProcessTree(state);
  const lines: string[] = [];

  function walk(
    nodes: ReturnType<typeof buildProcessTree>,
    prefix: string,
    isLastList: boolean[],
  ) {
    nodes.forEach((node, index) => {
      const isLast = index === nodes.length - 1;
      const branch = isLast ? "`-" : "|-";
      const connector =
        prefix.length === 0
          ? ""
          : isLastList.map((last) => (last ? "  " : "| ")).join("") + branch;
      lines.push(
        `${connector}${node.process.command}(${node.process.pid}) [${node.process.state}]`,
      );
      walk(node.children, prefix + "  ", [...isLastList, isLast]);
    });
  }

  walk(tree, "", []);
  lines.push(
    "",
    "(simulated pstree — parent/child relationships help map application structure)",
  );
  return lines;
}

function parseRenice(command: string): { nice: number; pid: number } | null {
  const match = /^renice\s+(-?\d+)\s+-p\s+(\d+)$/.exec(command);
  if (!match) return null;
  const nice = Number(match[1]);
  const pid = Number(match[2]);
  if (!Number.isFinite(nice) || !Number.isFinite(pid)) return null;
  if (nice < -20 || nice > 19) return null;
  return { nice, pid };
}

function applyRenice(
  state: SimulatedProcessPerformanceState,
  nice: number,
  pid: number,
): { state: SimulatedProcessPerformanceState; lines: string[] } {
  const next = cloneProcessPerformanceState(state);
  const index = next.processes.findIndex((process) => process.pid === pid);
  if (index < 0) {
    return {
      state: next,
      lines: [
        `renice: failed to set priority for ${pid} (process not found in simulation)`,
      ],
    };
  }
  const process = next.processes[index]!;
  next.processes[index] = {
    ...process,
    nice,
    priority: niceToPriority(nice),
  };
  return {
    state: next,
    lines: [
      `${pid}: old priority ${process.priority}, new priority ${niceToPriority(nice)}`,
      "",
      "(simulated renice — changes only this in-memory process table)",
      "Note: nice values influence scheduling preference. They do not guarantee exact CPU allocation,",
      "and they are not a substitute for fixing an underlying bottleneck.",
    ],
  };
}

function normalizeCommand(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

export function simulateProcessPerformanceCommand(
  raw: string,
  state: SimulatedProcessPerformanceState,
): SimulateProcessPerformanceResult {
  let nextState = cloneProcessPerformanceState(state);
  const command = normalizeCommand(raw);

  if (command === "") {
    return { result: { kind: "empty" }, state: nextState };
  }

  if (command === "clear") {
    return { result: { kind: "clear" }, state: nextState };
  }

  if (command === "help") {
    return {
      result: { kind: "output", lines: [...HELP_OUTPUT] },
      state: nextState,
    };
  }

  if (command === "hostname") {
    return {
      result: { kind: "output", lines: [nextState.hostname] },
      state: nextState,
    };
  }

  if (command === "uptime") {
    const loads = nextState.loadAvg.map(formatLoad).join(", ");
    return {
      result: {
        kind: "output",
        lines: [
          ` ${nextState.clockTime} up ${nextState.uptimeHuman},  ${nextState.usersLoggedIn} users,  load average: ${loads}`,
        ],
      },
      state: nextState,
    };
  }

  if (command === "ps aux") {
    return {
      result: { kind: "output", lines: formatPsAux(nextState) },
      state: nextState,
    };
  }

  if (command === "ps aux --sort=-%cpu" || command === "ps aux --sort=-pcpu") {
    return {
      result: { kind: "output", lines: formatPsAux(nextState, "cpu") },
      state: nextState,
    };
  }

  if (command === "ps aux --sort=-%mem" || command === "ps aux --sort=-pmem") {
    return {
      result: { kind: "output", lines: formatPsAux(nextState, "mem") },
      state: nextState,
    };
  }

  if (command === "ps -ef") {
    return {
      result: { kind: "output", lines: formatPsEf(nextState) },
      state: nextState,
    };
  }

  const psP = /^ps -p (\d+)$/.exec(command);
  if (psP) {
    return {
      result: {
        kind: "output",
        lines: formatPsP(nextState, Number(psP[1])),
      },
      state: nextState,
    };
  }

  if (command === "top") {
    return {
      result: { kind: "output", lines: formatTop(nextState) },
      state: nextState,
    };
  }

  if (command === "htop") {
    return {
      result: { kind: "output", lines: formatHtop(nextState) },
      state: nextState,
    };
  }

  const pgrep = /^pgrep\s+(\S+)$/.exec(command);
  if (pgrep) {
    return {
      result: { kind: "output", lines: formatPgrep(nextState, pgrep[1]!) },
      state: nextState,
    };
  }

  const pidof = /^pidof\s+(\S+)$/.exec(command);
  if (pidof) {
    return {
      result: { kind: "output", lines: formatPidof(nextState, pidof[1]!) },
      state: nextState,
    };
  }

  if (command === "pstree") {
    return {
      result: { kind: "output", lines: formatPstree(nextState) },
      state: nextState,
    };
  }

  if (command === "nice" || command.startsWith("nice ")) {
    return {
      result: {
        kind: "output",
        lines: [
          "nice starts a new process with a niceness offset (lower = higher priority).",
          "In this lab, change an existing fictional process with:",
          "  renice <nice> -p <pid>",
          "Example: renice 10 -p 3100",
          "",
          "Nice values influence scheduling preference. They do not guarantee exact CPU share,",
          "and changing priority is not a substitute for fixing the underlying bottleneck.",
        ],
      },
      state: nextState,
    };
  }

  const renice = parseRenice(command);
  if (renice) {
    const applied = applyRenice(nextState, renice.nice, renice.pid);
    nextState = applied.state;
    return {
      result: { kind: "output", lines: applied.lines },
      state: nextState,
    };
  }

  if (command.startsWith("renice ")) {
    return {
      result: {
        kind: "output",
        lines: [
          "Usage: renice <nice> -p <pid>",
          "Example: renice 10 -p 3100",
          "Nice range in this simulator: -20 to 19",
        ],
      },
      state: nextState,
    };
  }

  const kill = /^kill(?:\s+-(\d+|\w+))?\s+(\d+)$/.exec(command);
  if (kill) {
    const pid = Number(kill[2]);
    const process = nextState.processes.find((item) => item.pid === pid);
    if (!process) {
      return {
        result: {
          kind: "output",
          lines: [`kill: (${pid}): No such process in this simulation`],
        },
        state: nextState,
      };
    }
    if (process.state === "Z") {
      return {
        result: {
          kind: "output",
          lines: [
            `kill: refusing to pretend that signaling zombie PID ${pid} cleans it up.`,
            "A zombie has already exited. Reap it by fixing or restarting the parent,",
            "or by letting init adopt and wait on the child after the parent exits.",
            "",
            "(educational simulation — no real signals were sent)",
          ],
        },
        state: nextState,
      };
    }
    if (process.state === "D") {
      return {
        result: {
          kind: "output",
          lines: [
            `PID ${pid} (${process.command}) is in uninterruptible sleep (D).`,
            "Signals often cannot wake D-state tasks promptly. Investigate the I/O or",
            "kernel wait underneath instead of assuming kill will finish immediately.",
            "",
            "(educational simulation — no real signals were sent)",
          ],
        },
        state: nextState,
      };
    }
    return {
      result: {
        kind: "output",
        lines: [
          `Would signal fictional PID ${pid} (${process.command}).`,
          "This learning terminal does not terminate processes. Prefer diagnosis before kill",
          "on a real system, and never practice destructive signals against production blindly.",
          "",
          "(educational simulation — no real signals were sent)",
        ],
      },
      state: nextState,
    };
  }

  if (command.startsWith("kill ")) {
    return {
      result: {
        kind: "output",
        lines: [
          "Usage: kill <pid>",
          "This lab only explains kill conceptually for the fictional process table.",
        ],
      },
      state: nextState,
    };
  }

  return {
    result: { kind: "output", lines: [...UNSUPPORTED_MESSAGE] },
    state: nextState,
  };
}

/** Final assessment starts on a multi-symptom incident. */
export const FINAL_PROCESS_CONDITION: ProcessConditionId = "cpu-intensive";

export const FINAL_IMPROVED_CONDITION: ProcessConditionId = "healthy";
