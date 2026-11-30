/**
 * Frontend-only system load and bottleneck simulation for Stage 05 Lesson 6.
 * Never executes real commands, never reads /proc or host metrics,
 * never inspects host CPU/memory/disk/network, never changes system state.
 * All load tables, metric values, and timelines are fictional in-memory data.
 */

import type { SimulateResult } from "@/lib/simulate-terminal-command";

export const SIMULATED_LOAD_USER = "bunsal";
export const SIMULATED_LOAD_HOST = "load-lab";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type LoadConditionId =
  | "healthy"
  | "cpu-saturation"
  | "io-wait-load"
  | "memory-pressure"
  | "disk-io-bottleneck"
  | "network-latency"
  | "app-dependency"
  | "mixed-bottleneck";

export type MetricStatus = "normal" | "warning" | "critical";

export type LoadProcess = {
  pid: number;
  user: string;
  command: string;
  state: "R" | "S" | "D" | "Z" | "I";
  cpuPercent: number;
  memPercent: number;
  rssMiB: number;
};

export type CpuMetrics = {
  us: number;
  sy: number;
  ni: number;
  id: number;
  wa: number;
  hi: number;
  si: number;
  st: number;
  utilPercent: number;
};

export type MemoryMetrics = {
  totalMiB: number;
  usedMiB: number;
  availMiB: number;
  buffersMiB: number;
  cachedMiB: number;
  swapTotalMiB: number;
  swapUsedMiB: number;
  swapInKBs: number;
  swapOutKBs: number;
};

export type DiskMetrics = {
  utilPercent: number;
  awaitMs: number;
  queueDepth: number;
  rkBs: number;
  wkBs: number;
  device: string;
};

export type NetworkMetrics = {
  rxMbps: number;
  txMbps: number;
  latencyMs: number;
  packetLossPercent: number;
  established: number;
  listen: number;
  timeWait: number;
};

export type TimelineSample = {
  t: number; // minutes offset
  cpuUtilPercent: number;
  memAvailMiB: number;
  diskAwaitMs: number;
  netLatencyMs: number;
  appResponseMs: number;
};

export type SimulatedLoadState = {
  conditionId: LoadConditionId;
  hostname: string;
  uptime: string;
  clockTime: string;
  logicalCpus: number;
  loadAvg: readonly [number, number, number];
  cpu: CpuMetrics;
  runnableTasks: number;
  blockedTasks: number;
  totalTasks: number;
  memory: MemoryMetrics;
  disk: DiskMetrics;
  network: NetworkMetrics;
  appResponseMs: number;
  processes: readonly LoadProcess[];
  interpretation: string;
  timelineSamples: readonly TimelineSample[];
  dependencyLatencyMs: number;
};

export type LoadConditionMeta = {
  id: LoadConditionId;
  label: string;
  symptom: string;
  rootCause: string;
};

export type SimulateLoadResult = {
  result: SimulateResult;
  state: SimulatedLoadState;
};

// ---------------------------------------------------------------------------
// Condition metadata
// ---------------------------------------------------------------------------

export const LOAD_CONDITIONS: readonly LoadConditionMeta[] = [
  {
    id: "healthy",
    label: "Healthy Baseline",
    symptom:
      "All resources within normal ranges; application responds quickly.",
    rootCause: "Moderate mixed workload within capacity on a 4-CPU host.",
  },
  {
    id: "cpu-saturation",
    label: "CPU Saturation",
    symptom: "Load far above CPU count; application latency rises sharply.",
    rootCause:
      "A `node` compute loop consumes all CPU cycles — high `us`, runnable queue long.",
  },
  {
    id: "io-wait-load",
    label: "I/O-Wait Induced Load",
    symptom:
      "Load is high yet CPU utilisation looks moderate — high `wa` and many D-state tasks.",
    rootCause:
      "Many processes blocked waiting on disk — load rises through `blockedTasks`, not through CPU burn.",
  },
  {
    id: "memory-pressure",
    label: "Memory Pressure",
    symptom: "Available RAM is very low; swap in/out active; app slows.",
    rootCause:
      "A Java service leaks heap until physical RAM is exhausted and the kernel pages to swap.",
  },
  {
    id: "disk-io-bottleneck",
    label: "Disk I/O Bottleneck",
    symptom:
      "Disk await and utilisation are high; app slows even though CPU is not saturated.",
    rootCause:
      "Burst of sequential writes saturates the storage queue — high disk await drives app latency.",
  },
  {
    id: "network-latency",
    label: "Network Latency",
    symptom:
      "CPU, memory, and disk all look healthy but app responses are slow.",
    rootCause:
      "External network path has elevated latency — host resources are fine but every roundtrip is expensive.",
  },
  {
    id: "app-dependency",
    label: "Application Dependency Bottleneck",
    symptom:
      "Host resources appear healthy yet app is slow; depends on a sluggish database.",
    rootCause:
      "Database query latency is very high — the app waits on the dependency, not on host resources.",
  },
  {
    id: "mixed-bottleneck",
    label: "Mixed Bottleneck",
    symptom:
      "Several metrics are abnormal simultaneously; memory pressure drives swap I/O, inflating load.",
    rootCause:
      "Memory exhaustion triggers swap paging which saturates disk I/O, raising load average through blocked tasks.",
  },
] as const;

// ---------------------------------------------------------------------------
// Pre-defined timeline incident datasets
// ---------------------------------------------------------------------------

export type TimelineIncident = {
  id: string;
  label: string;
  description: string;
  teachingPoint: string;
  question: string;
  answerKey: string; // which metric drove the incident
  samples: readonly TimelineSample[];
};

export const TIMELINE_INCIDENTS: readonly TimelineIncident[] = [
  {
    id: "cpu-spike",
    label: "CPU Spike Incident",
    description:
      "At T=5 a compute-heavy batch job starts. CPU utilization and app latency climb together while memory and disk stay flat. The job finishes at T=11.",
    teachingPoint:
      "When CPU util and app latency track each other closely while disk/mem stay flat, the bottleneck is compute. Load rises through the runnable queue.",
    question:
      "Which metric climbs at T=5 and falls at T=11, correlating most strongly with the app latency spike?",
    answerKey: "cpuUtilPercent",
    samples: [
      {
        t: 0,
        cpuUtilPercent: 14,
        memAvailMiB: 4200,
        diskAwaitMs: 2,
        netLatencyMs: 4,
        appResponseMs: 95,
      },
      {
        t: 1,
        cpuUtilPercent: 16,
        memAvailMiB: 4180,
        diskAwaitMs: 2,
        netLatencyMs: 4,
        appResponseMs: 100,
      },
      {
        t: 2,
        cpuUtilPercent: 18,
        memAvailMiB: 4150,
        diskAwaitMs: 2,
        netLatencyMs: 4,
        appResponseMs: 102,
      },
      {
        t: 3,
        cpuUtilPercent: 22,
        memAvailMiB: 4120,
        diskAwaitMs: 2,
        netLatencyMs: 4,
        appResponseMs: 110,
      },
      {
        t: 4,
        cpuUtilPercent: 30,
        memAvailMiB: 4100,
        diskAwaitMs: 2,
        netLatencyMs: 4,
        appResponseMs: 140,
      },
      {
        t: 5,
        cpuUtilPercent: 72,
        memAvailMiB: 4080,
        diskAwaitMs: 3,
        netLatencyMs: 4,
        appResponseMs: 480,
      },
      {
        t: 6,
        cpuUtilPercent: 88,
        memAvailMiB: 4060,
        diskAwaitMs: 3,
        netLatencyMs: 5,
        appResponseMs: 820,
      },
      {
        t: 7,
        cpuUtilPercent: 92,
        memAvailMiB: 4040,
        diskAwaitMs: 3,
        netLatencyMs: 5,
        appResponseMs: 950,
      },
      {
        t: 8,
        cpuUtilPercent: 91,
        memAvailMiB: 4020,
        diskAwaitMs: 3,
        netLatencyMs: 5,
        appResponseMs: 920,
      },
      {
        t: 9,
        cpuUtilPercent: 90,
        memAvailMiB: 4010,
        diskAwaitMs: 3,
        netLatencyMs: 4,
        appResponseMs: 900,
      },
      {
        t: 10,
        cpuUtilPercent: 88,
        memAvailMiB: 4000,
        diskAwaitMs: 3,
        netLatencyMs: 4,
        appResponseMs: 870,
      },
      {
        t: 11,
        cpuUtilPercent: 20,
        memAvailMiB: 3980,
        diskAwaitMs: 2,
        netLatencyMs: 4,
        appResponseMs: 110,
      },
      {
        t: 12,
        cpuUtilPercent: 15,
        memAvailMiB: 3980,
        diskAwaitMs: 2,
        netLatencyMs: 4,
        appResponseMs: 98,
      },
      {
        t: 13,
        cpuUtilPercent: 14,
        memAvailMiB: 3960,
        diskAwaitMs: 2,
        netLatencyMs: 4,
        appResponseMs: 97,
      },
      {
        t: 14,
        cpuUtilPercent: 13,
        memAvailMiB: 3950,
        diskAwaitMs: 2,
        netLatencyMs: 4,
        appResponseMs: 95,
      },
    ],
  },
  {
    id: "io-storm",
    label: "I/O-Wait Load Storm",
    description:
      "At T=4 a database backup starts. Disk await and load average jump while CPU util stays moderate. I/O wait (`wa`) climbs through T=10.",
    teachingPoint:
      "High load with moderate CPU util and elevated `wa` signals an I/O-bound bottleneck. Disk await is the leading indicator — not CPU utilization.",
    question:
      "Which metric rises at T=4 and best explains why load is high even though CPU is not fully utilized?",
    answerKey: "diskAwaitMs",
    samples: [
      {
        t: 0,
        cpuUtilPercent: 18,
        memAvailMiB: 3800,
        diskAwaitMs: 2,
        netLatencyMs: 4,
        appResponseMs: 110,
      },
      {
        t: 1,
        cpuUtilPercent: 20,
        memAvailMiB: 3780,
        diskAwaitMs: 2,
        netLatencyMs: 4,
        appResponseMs: 115,
      },
      {
        t: 2,
        cpuUtilPercent: 22,
        memAvailMiB: 3760,
        diskAwaitMs: 3,
        netLatencyMs: 4,
        appResponseMs: 118,
      },
      {
        t: 3,
        cpuUtilPercent: 24,
        memAvailMiB: 3740,
        diskAwaitMs: 4,
        netLatencyMs: 4,
        appResponseMs: 125,
      },
      {
        t: 4,
        cpuUtilPercent: 38,
        memAvailMiB: 3700,
        diskAwaitMs: 42,
        netLatencyMs: 4,
        appResponseMs: 480,
      },
      {
        t: 5,
        cpuUtilPercent: 42,
        memAvailMiB: 3680,
        diskAwaitMs: 68,
        netLatencyMs: 4,
        appResponseMs: 740,
      },
      {
        t: 6,
        cpuUtilPercent: 44,
        memAvailMiB: 3660,
        diskAwaitMs: 82,
        netLatencyMs: 4,
        appResponseMs: 920,
      },
      {
        t: 7,
        cpuUtilPercent: 40,
        memAvailMiB: 3640,
        diskAwaitMs: 90,
        netLatencyMs: 4,
        appResponseMs: 980,
      },
      {
        t: 8,
        cpuUtilPercent: 38,
        memAvailMiB: 3620,
        diskAwaitMs: 88,
        netLatencyMs: 4,
        appResponseMs: 970,
      },
      {
        t: 9,
        cpuUtilPercent: 40,
        memAvailMiB: 3610,
        diskAwaitMs: 84,
        netLatencyMs: 4,
        appResponseMs: 940,
      },
      {
        t: 10,
        cpuUtilPercent: 36,
        memAvailMiB: 3600,
        diskAwaitMs: 72,
        netLatencyMs: 4,
        appResponseMs: 820,
      },
      {
        t: 11,
        cpuUtilPercent: 22,
        memAvailMiB: 3600,
        diskAwaitMs: 8,
        netLatencyMs: 4,
        appResponseMs: 140,
      },
      {
        t: 12,
        cpuUtilPercent: 20,
        memAvailMiB: 3600,
        diskAwaitMs: 2,
        netLatencyMs: 4,
        appResponseMs: 115,
      },
      {
        t: 13,
        cpuUtilPercent: 19,
        memAvailMiB: 3590,
        diskAwaitMs: 2,
        netLatencyMs: 4,
        appResponseMs: 112,
      },
      {
        t: 14,
        cpuUtilPercent: 18,
        memAvailMiB: 3580,
        diskAwaitMs: 2,
        netLatencyMs: 4,
        appResponseMs: 110,
      },
    ],
  },
  {
    id: "memory-leak",
    label: "Memory Leak and Swap Pressure",
    description:
      "Starting at T=0 a Java service leaks heap memory. Available RAM falls steadily. Swap activity starts at T=6. Disk await, app latency, and load all worsen as the kernel pages out.",
    teachingPoint:
      "Memory pressure cascades: RAM exhaustion triggers swap, swap inflates disk I/O, disk I/O blocks tasks, raising load. The root cause (memory leak) manifests first as shrinking `memAvail`.",
    question:
      "Which metric falls first and signals the root cause of the eventual load and disk await increases?",
    answerKey: "memAvailMiB",
    samples: [
      {
        t: 0,
        cpuUtilPercent: 20,
        memAvailMiB: 3900,
        diskAwaitMs: 2,
        netLatencyMs: 4,
        appResponseMs: 120,
      },
      {
        t: 1,
        cpuUtilPercent: 22,
        memAvailMiB: 3400,
        diskAwaitMs: 2,
        netLatencyMs: 4,
        appResponseMs: 125,
      },
      {
        t: 2,
        cpuUtilPercent: 24,
        memAvailMiB: 2800,
        diskAwaitMs: 2,
        netLatencyMs: 4,
        appResponseMs: 135,
      },
      {
        t: 3,
        cpuUtilPercent: 26,
        memAvailMiB: 2200,
        diskAwaitMs: 3,
        netLatencyMs: 4,
        appResponseMs: 150,
      },
      {
        t: 4,
        cpuUtilPercent: 28,
        memAvailMiB: 1600,
        diskAwaitMs: 4,
        netLatencyMs: 4,
        appResponseMs: 190,
      },
      {
        t: 5,
        cpuUtilPercent: 30,
        memAvailMiB: 1100,
        diskAwaitMs: 8,
        netLatencyMs: 4,
        appResponseMs: 280,
      },
      {
        t: 6,
        cpuUtilPercent: 36,
        memAvailMiB: 680,
        diskAwaitMs: 28,
        netLatencyMs: 4,
        appResponseMs: 520,
      },
      {
        t: 7,
        cpuUtilPercent: 40,
        memAvailMiB: 420,
        diskAwaitMs: 55,
        netLatencyMs: 4,
        appResponseMs: 820,
      },
      {
        t: 8,
        cpuUtilPercent: 44,
        memAvailMiB: 310,
        diskAwaitMs: 72,
        netLatencyMs: 4,
        appResponseMs: 1100,
      },
      {
        t: 9,
        cpuUtilPercent: 46,
        memAvailMiB: 260,
        diskAwaitMs: 85,
        netLatencyMs: 4,
        appResponseMs: 1350,
      },
      {
        t: 10,
        cpuUtilPercent: 48,
        memAvailMiB: 220,
        diskAwaitMs: 92,
        netLatencyMs: 4,
        appResponseMs: 1500,
      },
      {
        t: 11,
        cpuUtilPercent: 50,
        memAvailMiB: 190,
        diskAwaitMs: 98,
        netLatencyMs: 4,
        appResponseMs: 1620,
      },
      {
        t: 12,
        cpuUtilPercent: 52,
        memAvailMiB: 170,
        diskAwaitMs: 102,
        netLatencyMs: 4,
        appResponseMs: 1750,
      },
      {
        t: 13,
        cpuUtilPercent: 54,
        memAvailMiB: 160,
        diskAwaitMs: 108,
        netLatencyMs: 4,
        appResponseMs: 1900,
      },
      {
        t: 14,
        cpuUtilPercent: 56,
        memAvailMiB: 150,
        diskAwaitMs: 112,
        netLatencyMs: 4,
        appResponseMs: 2050,
      },
    ],
  },
] as const;

// ---------------------------------------------------------------------------
// Scenario state builders
// ---------------------------------------------------------------------------

function baseProcesses(): LoadProcess[] {
  return [
    {
      pid: 1,
      user: "root",
      command: "systemd",
      state: "S",
      cpuPercent: 0.0,
      memPercent: 0.1,
      rssMiB: 10,
    },
    {
      pid: 420,
      user: "root",
      command: "sshd",
      state: "S",
      cpuPercent: 0.1,
      memPercent: 0.2,
      rssMiB: 14,
    },
    {
      pid: 1104,
      user: "www-data",
      command: "nginx",
      state: "S",
      cpuPercent: 0.8,
      memPercent: 0.9,
      rssMiB: 48,
    },
    {
      pid: 1840,
      user: "postgres",
      command: "postgres",
      state: "S",
      cpuPercent: 2.1,
      memPercent: 7.2,
      rssMiB: 480,
    },
    {
      pid: 2210,
      user: "app",
      command: "node",
      state: "S",
      cpuPercent: 3.2,
      memPercent: 5.4,
      rssMiB: 360,
    },
    {
      pid: 2388,
      user: "app",
      command: "java",
      state: "S",
      cpuPercent: 2.4,
      memPercent: 11.0,
      rssMiB: 740,
    },
    {
      pid: 2501,
      user: "redis",
      command: "redis-server",
      state: "S",
      cpuPercent: 0.6,
      memPercent: 1.8,
      rssMiB: 120,
    },
    {
      pid: 3100,
      user: "backup",
      command: "backup-worker",
      state: "S",
      cpuPercent: 0.2,
      memPercent: 0.8,
      rssMiB: 54,
    },
  ];
}

function healthyState(): SimulatedLoadState {
  return {
    conditionId: "healthy",
    hostname: SIMULATED_LOAD_HOST,
    uptime: "14 days, 6:12",
    clockTime: "10:44:08",
    logicalCpus: 4,
    loadAvg: [0.72, 0.84, 0.91],
    cpu: {
      us: 10,
      sy: 3,
      ni: 0,
      id: 86,
      wa: 1,
      hi: 0,
      si: 0,
      st: 0,
      utilPercent: 14,
    },
    runnableTasks: 2,
    blockedTasks: 0,
    totalTasks: 18,
    memory: {
      totalMiB: 8192,
      usedMiB: 2880,
      availMiB: 4620,
      buffersMiB: 180,
      cachedMiB: 1600,
      swapTotalMiB: 2048,
      swapUsedMiB: 0,
      swapInKBs: 0,
      swapOutKBs: 0,
    },
    disk: {
      device: "sda",
      utilPercent: 6,
      awaitMs: 1.8,
      queueDepth: 0.1,
      rkBs: 220,
      wkBs: 180,
    },
    network: {
      rxMbps: 42,
      txMbps: 28,
      latencyMs: 4,
      packetLossPercent: 0,
      established: 48,
      listen: 12,
      timeWait: 6,
    },
    appResponseMs: 95,
    processes: baseProcesses(),
    interpretation:
      "Load well below 4 CPUs, CPU is mostly idle, I/O wait minimal, memory comfortable, disk and network healthy. This is a normal workload.",
    timelineSamples: TIMELINE_INCIDENTS[0]!.samples.slice(0, 5),
    dependencyLatencyMs: 12,
  };
}

function cpuSaturationState(): SimulatedLoadState {
  const processes: LoadProcess[] = [
    ...baseProcesses().filter((p) => p.command !== "node"),
    {
      pid: 2210,
      user: "app",
      command: "node",
      state: "R",
      cpuPercent: 91.4,
      memPercent: 6.8,
      rssMiB: 450,
    },
    {
      pid: 2211,
      user: "app",
      command: "node: worker",
      state: "R",
      cpuPercent: 4.2,
      memPercent: 2.1,
      rssMiB: 140,
    },
  ];
  return {
    conditionId: "cpu-saturation",
    hostname: SIMULATED_LOAD_HOST,
    uptime: "14 days, 6:14",
    clockTime: "10:46:30",
    logicalCpus: 4,
    loadAvg: [5.82, 4.21, 3.08],
    cpu: {
      us: 86,
      sy: 7,
      ni: 0,
      id: 5,
      wa: 2,
      hi: 0,
      si: 0,
      st: 0,
      utilPercent: 93,
    },
    runnableTasks: 7,
    blockedTasks: 0,
    totalTasks: 20,
    memory: {
      totalMiB: 8192,
      usedMiB: 3100,
      availMiB: 4280,
      buffersMiB: 180,
      cachedMiB: 1500,
      swapTotalMiB: 2048,
      swapUsedMiB: 0,
      swapInKBs: 0,
      swapOutKBs: 0,
    },
    disk: {
      device: "sda",
      utilPercent: 8,
      awaitMs: 2.0,
      queueDepth: 0.2,
      rkBs: 240,
      wkBs: 200,
    },
    network: {
      rxMbps: 44,
      txMbps: 30,
      latencyMs: 4,
      packetLossPercent: 0,
      established: 50,
      listen: 12,
      timeWait: 8,
    },
    appResponseMs: 850,
    processes,
    interpretation:
      "Load 5.82 >> 4 CPUs; CPU us is 86%; runnableTasks is 7 (more than CPUs). I/O wait is low, so this is compute-bound, not I/O-bound. Memory is healthy.",
    timelineSamples: TIMELINE_INCIDENTS[0]!.samples,
    dependencyLatencyMs: 14,
  };
}

function ioWaitLoadState(): SimulatedLoadState {
  const processes: LoadProcess[] = [
    ...baseProcesses().filter(
      (p) => !["postgres", "backup-worker"].includes(p.command),
    ),
    {
      pid: 1840,
      user: "postgres",
      command: "postgres",
      state: "D",
      cpuPercent: 0.4,
      memPercent: 7.2,
      rssMiB: 480,
    },
    {
      pid: 1841,
      user: "postgres",
      command: "postgres: worker",
      state: "D",
      cpuPercent: 0.2,
      memPercent: 3.1,
      rssMiB: 206,
    },
    {
      pid: 1842,
      user: "postgres",
      command: "postgres: worker",
      state: "D",
      cpuPercent: 0.2,
      memPercent: 2.8,
      rssMiB: 188,
    },
    {
      pid: 3100,
      user: "backup",
      command: "backup-worker",
      state: "D",
      cpuPercent: 0.1,
      memPercent: 0.8,
      rssMiB: 54,
    },
    {
      pid: 3101,
      user: "backup",
      command: "backup-worker: child",
      state: "D",
      cpuPercent: 0.1,
      memPercent: 0.5,
      rssMiB: 32,
    },
  ];
  return {
    conditionId: "io-wait-load",
    hostname: SIMULATED_LOAD_HOST,
    uptime: "14 days, 6:18",
    clockTime: "10:50:12",
    logicalCpus: 4,
    loadAvg: [4.44, 3.82, 2.91],
    cpu: {
      us: 20,
      sy: 8,
      ni: 0,
      id: 34,
      wa: 38,
      hi: 0,
      si: 0,
      st: 0,
      utilPercent: 28,
    },
    runnableTasks: 2,
    blockedTasks: 5,
    totalTasks: 24,
    memory: {
      totalMiB: 8192,
      usedMiB: 3200,
      availMiB: 4200,
      buffersMiB: 180,
      cachedMiB: 1500,
      swapTotalMiB: 2048,
      swapUsedMiB: 0,
      swapInKBs: 0,
      swapOutKBs: 0,
    },
    disk: {
      device: "sda",
      utilPercent: 72,
      awaitMs: 68,
      queueDepth: 4.2,
      rkBs: 2400,
      wkBs: 3800,
    },
    network: {
      rxMbps: 42,
      txMbps: 28,
      latencyMs: 4,
      packetLossPercent: 0,
      established: 48,
      listen: 12,
      timeWait: 6,
    },
    appResponseMs: 1100,
    processes,
    interpretation:
      "Load 4.44 is above 4 CPUs but CPU us is only 20%. I/O wait is 38% and there are 5 blocked (D-state) tasks. Load comes from blocked work, not compute — this is I/O-bound.",
    timelineSamples: TIMELINE_INCIDENTS[1]!.samples,
    dependencyLatencyMs: 14,
  };
}

function memoryPressureState(): SimulatedLoadState {
  const processes: LoadProcess[] = [
    ...baseProcesses().filter((p) => p.command !== "java"),
    {
      pid: 2388,
      user: "app",
      command: "java",
      state: "S",
      cpuPercent: 18.4,
      memPercent: 46.2,
      rssMiB: 3100,
    },
  ];
  return {
    conditionId: "memory-pressure",
    hostname: SIMULATED_LOAD_HOST,
    uptime: "14 days, 6:22",
    clockTime: "10:54:40",
    logicalCpus: 4,
    loadAvg: [2.12, 1.88, 1.64],
    cpu: {
      us: 26,
      sy: 7,
      ni: 0,
      id: 60,
      wa: 7,
      hi: 0,
      si: 0,
      st: 0,
      utilPercent: 33,
    },
    runnableTasks: 3,
    blockedTasks: 1,
    totalTasks: 20,
    memory: {
      totalMiB: 8192,
      usedMiB: 7620,
      availMiB: 420,
      buffersMiB: 60,
      cachedMiB: 420,
      swapTotalMiB: 2048,
      swapUsedMiB: 580,
      swapInKBs: 182,
      swapOutKBs: 94,
    },
    disk: {
      device: "sda",
      utilPercent: 32,
      awaitMs: 22,
      queueDepth: 1.4,
      rkBs: 480,
      wkBs: 820,
    },
    network: {
      rxMbps: 42,
      txMbps: 28,
      latencyMs: 4,
      packetLossPercent: 0,
      established: 50,
      listen: 12,
      timeWait: 8,
    },
    appResponseMs: 640,
    processes,
    interpretation:
      "Available memory is only 420 MiB; swap is in use with active si/so. `java` RSS dominates. The disk I/O elevation comes from swap paging, not from application writes.",
    timelineSamples: TIMELINE_INCIDENTS[2]!.samples,
    dependencyLatencyMs: 14,
  };
}

function diskIoBottleneckState(): SimulatedLoadState {
  const processes: LoadProcess[] = [
    ...baseProcesses().filter((p) => p.command !== "backup-worker"),
    {
      pid: 3100,
      user: "backup",
      command: "backup-worker",
      state: "D",
      cpuPercent: 0.4,
      memPercent: 1.2,
      rssMiB: 82,
    },
    {
      pid: 3101,
      user: "backup",
      command: "backup-worker: child",
      state: "D",
      cpuPercent: 0.2,
      memPercent: 0.6,
      rssMiB: 42,
    },
    {
      pid: 3102,
      user: "backup",
      command: "backup-worker: child",
      state: "D",
      cpuPercent: 0.2,
      memPercent: 0.5,
      rssMiB: 38,
    },
  ];
  return {
    conditionId: "disk-io-bottleneck",
    hostname: SIMULATED_LOAD_HOST,
    uptime: "14 days, 6:28",
    clockTime: "11:00:05",
    logicalCpus: 4,
    loadAvg: [3.21, 2.64, 2.1],
    cpu: {
      us: 18,
      sy: 6,
      ni: 0,
      id: 50,
      wa: 26,
      hi: 0,
      si: 0,
      st: 0,
      utilPercent: 24,
    },
    runnableTasks: 2,
    blockedTasks: 3,
    totalTasks: 22,
    memory: {
      totalMiB: 8192,
      usedMiB: 3100,
      availMiB: 4200,
      buffersMiB: 180,
      cachedMiB: 1600,
      swapTotalMiB: 2048,
      swapUsedMiB: 0,
      swapInKBs: 0,
      swapOutKBs: 0,
    },
    disk: {
      device: "sda",
      utilPercent: 94,
      awaitMs: 112,
      queueDepth: 8.6,
      rkBs: 1800,
      wkBs: 42000,
    },
    network: {
      rxMbps: 42,
      txMbps: 28,
      latencyMs: 4,
      packetLossPercent: 0,
      established: 48,
      listen: 12,
      timeWait: 6,
    },
    appResponseMs: 980,
    processes,
    interpretation:
      "Disk is 94% utilized with 112 ms await and queue depth 8.6. CPU is not saturated. The backup workers are stuck in D state. The bottleneck is storage throughput.",
    timelineSamples: TIMELINE_INCIDENTS[1]!.samples,
    dependencyLatencyMs: 14,
  };
}

function networkLatencyState(): SimulatedLoadState {
  return {
    conditionId: "network-latency",
    hostname: SIMULATED_LOAD_HOST,
    uptime: "14 days, 6:34",
    clockTime: "11:06:18",
    logicalCpus: 4,
    loadAvg: [0.84, 0.9, 0.95],
    cpu: {
      us: 12,
      sy: 4,
      ni: 0,
      id: 83,
      wa: 1,
      hi: 0,
      si: 0,
      st: 0,
      utilPercent: 16,
    },
    runnableTasks: 2,
    blockedTasks: 0,
    totalTasks: 18,
    memory: {
      totalMiB: 8192,
      usedMiB: 2900,
      availMiB: 4500,
      buffersMiB: 180,
      cachedMiB: 1600,
      swapTotalMiB: 2048,
      swapUsedMiB: 0,
      swapInKBs: 0,
      swapOutKBs: 0,
    },
    disk: {
      device: "sda",
      utilPercent: 7,
      awaitMs: 2,
      queueDepth: 0.1,
      rkBs: 220,
      wkBs: 180,
    },
    network: {
      rxMbps: 42,
      txMbps: 28,
      latencyMs: 280,
      packetLossPercent: 1.2,
      established: 42,
      listen: 12,
      timeWait: 24,
    },
    appResponseMs: 1200,
    processes: baseProcesses(),
    interpretation:
      "CPU, memory, and disk all look healthy. Network latency is 280 ms with 1.2% packet loss. The app is slow because every external call is expensive — host resources are not the problem.",
    timelineSamples: TIMELINE_INCIDENTS[0]!.samples.map((s) => ({
      ...s,
      netLatencyMs: s.appResponseMs > 200 ? 280 : 4,
    })),
    dependencyLatencyMs: 14,
  };
}

function appDependencyState(): SimulatedLoadState {
  return {
    conditionId: "app-dependency",
    hostname: SIMULATED_LOAD_HOST,
    uptime: "14 days, 6:40",
    clockTime: "11:12:44",
    logicalCpus: 4,
    loadAvg: [0.92, 0.98, 1.02],
    cpu: {
      us: 14,
      sy: 4,
      ni: 0,
      id: 81,
      wa: 1,
      hi: 0,
      si: 0,
      st: 0,
      utilPercent: 18,
    },
    runnableTasks: 2,
    blockedTasks: 0,
    totalTasks: 18,
    memory: {
      totalMiB: 8192,
      usedMiB: 2920,
      availMiB: 4480,
      buffersMiB: 180,
      cachedMiB: 1600,
      swapTotalMiB: 2048,
      swapUsedMiB: 0,
      swapInKBs: 0,
      swapOutKBs: 0,
    },
    disk: {
      device: "sda",
      utilPercent: 6,
      awaitMs: 2,
      queueDepth: 0.1,
      rkBs: 220,
      wkBs: 160,
    },
    network: {
      rxMbps: 40,
      txMbps: 26,
      latencyMs: 4,
      packetLossPercent: 0,
      established: 48,
      listen: 12,
      timeWait: 6,
    },
    appResponseMs: 1400,
    processes: baseProcesses(),
    interpretation:
      "All host resources are within normal ranges. App is slow (1400 ms) despite healthy CPU/mem/disk/network. The database dependency is responding in 1240 ms — investigate the dependency, not the host.",
    timelineSamples: TIMELINE_INCIDENTS[0]!.samples.slice(0, 8),
    dependencyLatencyMs: 1240,
  };
}

function mixedBottleneckState(): SimulatedLoadState {
  const processes: LoadProcess[] = [
    ...baseProcesses().filter(
      (p) => !["java", "backup-worker"].includes(p.command),
    ),
    {
      pid: 2388,
      user: "app",
      command: "java",
      state: "S",
      cpuPercent: 22.1,
      memPercent: 50.4,
      rssMiB: 3380,
    },
    {
      pid: 3100,
      user: "backup",
      command: "backup-worker",
      state: "D",
      cpuPercent: 0.3,
      memPercent: 1.0,
      rssMiB: 70,
    },
    {
      pid: 3101,
      user: "backup",
      command: "backup-worker: child",
      state: "D",
      cpuPercent: 0.1,
      memPercent: 0.5,
      rssMiB: 36,
    },
  ];
  return {
    conditionId: "mixed-bottleneck",
    hostname: SIMULATED_LOAD_HOST,
    uptime: "14 days, 6:48",
    clockTime: "11:20:02",
    logicalCpus: 4,
    loadAvg: [4.88, 4.14, 3.42],
    cpu: {
      us: 28,
      sy: 8,
      ni: 0,
      id: 24,
      wa: 40,
      hi: 0,
      si: 0,
      st: 0,
      utilPercent: 36,
    },
    runnableTasks: 3,
    blockedTasks: 4,
    totalTasks: 24,
    memory: {
      totalMiB: 8192,
      usedMiB: 7840,
      availMiB: 240,
      buffersMiB: 40,
      cachedMiB: 320,
      swapTotalMiB: 2048,
      swapUsedMiB: 1240,
      swapInKBs: 480,
      swapOutKBs: 210,
    },
    disk: {
      device: "sda",
      utilPercent: 82,
      awaitMs: 94,
      queueDepth: 6.8,
      rkBs: 2200,
      wkBs: 32000,
    },
    network: {
      rxMbps: 42,
      txMbps: 28,
      latencyMs: 5,
      packetLossPercent: 0,
      established: 52,
      listen: 12,
      timeWait: 14,
    },
    appResponseMs: 1800,
    processes,
    interpretation:
      "Memory is nearly exhausted (240 MiB avail) with heavy swap activity. Swap paging drives disk utilization to 82% and await to 94 ms. Blocked tasks inflate load. The primary root cause is memory exhaustion — fix the leak first.",
    timelineSamples: TIMELINE_INCIDENTS[2]!.samples,
    dependencyLatencyMs: 16,
  };
}

// ---------------------------------------------------------------------------
// Public constructors
// ---------------------------------------------------------------------------

export function createInitialLoadState(
  conditionId: LoadConditionId = "healthy",
): SimulatedLoadState {
  switch (conditionId) {
    case "cpu-saturation":
      return cpuSaturationState();
    case "io-wait-load":
      return ioWaitLoadState();
    case "memory-pressure":
      return memoryPressureState();
    case "disk-io-bottleneck":
      return diskIoBottleneckState();
    case "network-latency":
      return networkLatencyState();
    case "app-dependency":
      return appDependencyState();
    case "mixed-bottleneck":
      return mixedBottleneckState();
    case "healthy":
    default:
      return healthyState();
  }
}

export function cloneLoadState(state: SimulatedLoadState): SimulatedLoadState {
  return {
    ...state,
    loadAvg: [...state.loadAvg] as [number, number, number],
    cpu: { ...state.cpu },
    memory: { ...state.memory },
    disk: { ...state.disk },
    network: { ...state.network },
    processes: state.processes.map((p) => ({ ...p })),
    timelineSamples: state.timelineSamples.map((s) => ({ ...s })),
  };
}

export function isLoadConditionId(value: string): value is LoadConditionId {
  return LOAD_CONDITIONS.some((c) => c.id === value);
}

export function getLoadCondition(id: LoadConditionId): LoadConditionMeta {
  return LOAD_CONDITIONS.find((c) => c.id === id) ?? LOAD_CONDITIONS[0]!;
}

export function loadMetricStatus(
  kind:
    | "load"
    | "cpu"
    | "iowait"
    | "memory"
    | "swap"
    | "disk"
    | "network"
    | "app-response",
  state: SimulatedLoadState,
): MetricStatus {
  switch (kind) {
    case "load":
      if (state.loadAvg[0] > state.logicalCpus * 1.5) return "critical";
      if (state.loadAvg[0] > state.logicalCpus) return "warning";
      return "normal";
    case "cpu":
      if (state.cpu.utilPercent >= 90) return "critical";
      if (state.cpu.utilPercent >= 70) return "warning";
      return "normal";
    case "iowait":
      if (state.cpu.wa >= 30) return "critical";
      if (state.cpu.wa >= 15) return "warning";
      return "normal";
    case "memory":
      if (state.memory.availMiB < 500) return "critical";
      if (state.memory.availMiB < 1500) return "warning";
      return "normal";
    case "swap":
      if (state.memory.swapUsedMiB > 800) return "critical";
      if (state.memory.swapUsedMiB > 100) return "warning";
      return "normal";
    case "disk":
      if (state.disk.utilPercent >= 90 || state.disk.awaitMs >= 100)
        return "critical";
      if (state.disk.utilPercent >= 70 || state.disk.awaitMs >= 40)
        return "warning";
      return "normal";
    case "network":
      if (
        state.network.latencyMs >= 200 ||
        state.network.packetLossPercent >= 1
      )
        return "critical";
      if (
        state.network.latencyMs >= 80 ||
        state.network.packetLossPercent >= 0.5
      )
        return "warning";
      return "normal";
    case "app-response":
      if (state.appResponseMs >= 1000) return "critical";
      if (state.appResponseMs >= 400) return "warning";
      return "normal";
    default:
      return "normal";
  }
}

export function formatSystemLoadPrompt(): string {
  return `${SIMULATED_LOAD_USER}@${SIMULATED_LOAD_HOST}:~$`;
}

export const DEFAULT_SYSTEM_LOAD_SUGGESTIONS = [
  "uptime",
  "top",
  "vmstat",
  "vmstat 1 5",
  "mpstat",
  "mpstat -P ALL",
  "iostat -x",
  "free -h",
  "ps aux --sort=-%cpu",
  "ss -s",
  "help",
] as const;

export const FINAL_LOAD_CONDITION: LoadConditionId = "io-wait-load";
export const FINAL_IMPROVED_CONDITION: LoadConditionId = "healthy";

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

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

function fmtLoad(v: number): string {
  return v.toFixed(2);
}

function fmtPct(v: number): string {
  return v.toFixed(1);
}

// ---------------------------------------------------------------------------
// Command output formatters
// ---------------------------------------------------------------------------

function formatUptime(state: SimulatedLoadState): string[] {
  const loads = state.loadAvg.map(fmtLoad).join(", ");
  return [
    ` ${state.clockTime} up ${state.uptime},  2 users,  load average: ${loads}`,
  ];
}

function formatTop(state: SimulatedLoadState): string[] {
  const loads = state.loadAvg.map(fmtLoad).join(", ");
  const { cpu, memory } = state;
  const lines = [
    `top - ${state.clockTime} up ${state.uptime},  2 users,  load average: ${loads}`,
    `Tasks: ${state.totalTasks} total,   ${state.runnableTasks} running,   ${state.blockedTasks} blocked,   ${state.totalTasks - state.runnableTasks - state.blockedTasks} sleeping`,
    `%Cpu(s): ${padStart(fmtPct(cpu.us), 5)} us, ${padStart(fmtPct(cpu.sy), 5)} sy, ${padStart(fmtPct(cpu.ni), 5)} ni, ${padStart(fmtPct(cpu.id), 5)} id, ${padStart(fmtPct(cpu.wa), 5)} wa, ${padStart(fmtPct(cpu.hi), 4)} hi, ${padStart(fmtPct(cpu.si), 4)} si, ${padStart(fmtPct(cpu.st), 4)} st`,
    `MiB Mem : ${padStart(memory.totalMiB, 7)} total, ${padStart(memory.availMiB, 7)} free, ${padStart(memory.usedMiB, 7)} used, ${padStart(memory.buffersMiB + memory.cachedMiB, 7)} buff/cache`,
    `MiB Swap: ${padStart(memory.swapTotalMiB, 7)} total, ${padStart(memory.swapTotalMiB - memory.swapUsedMiB, 7)} free, ${padStart(memory.swapUsedMiB, 7)} used. ${padStart(memory.availMiB, 7)} avail Mem`,
    "",
    `${pad("PID", 6)} ${pad("USER", 10)} ${pad("S", 2)} ${pad("%CPU", 5)} ${pad("%MEM", 5)} ${pad("RSS", 7)} COMMAND`,
  ];
  const sorted = [...state.processes].sort(
    (a, b) => b.cpuPercent - a.cpuPercent,
  );
  for (const p of sorted) {
    lines.push(
      `${pad(p.pid, 6)} ${pad(p.user, 10)} ${pad(p.state, 2)} ${pad(fmtPct(p.cpuPercent), 5)} ${pad(fmtPct(p.memPercent), 5)} ${pad(p.rssMiB * 1024, 7)} ${p.command}`,
    );
  }
  lines.push("", "(simulated top — not live host data)");
  return lines;
}

function formatVmstat(state: SimulatedLoadState, repeat?: boolean): string[] {
  const { cpu, memory } = state;
  const lines = [
    `procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----`,
    ` r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st`,
  ];

  function row(r: number, b: number, extraWa?: number): string {
    const wa = extraWa ?? cpu.wa;
    const idleAdj = Math.max(0, cpu.id - (extraWa ?? 0 - cpu.wa));
    return ` ${pad(r, 2)} ${pad(b, 2)} ${pad(memory.swapUsedMiB * 1024, 6)} ${pad(memory.availMiB * 1024, 6)} ${pad(memory.buffersMiB * 1024, 6)} ${pad(memory.cachedMiB * 1024, 6)} ${pad(memory.swapInKBs, 4)} ${pad(memory.swapOutKBs, 4)} ${pad(Math.round(state.disk.rkBs / 4), 5)} ${pad(Math.round(state.disk.wkBs / 4), 5)} ${pad(1200, 5)} ${pad(4800, 5)} ${pad(cpu.us, 2)} ${pad(cpu.sy, 2)} ${pad(idleAdj, 2)} ${pad(wa, 2)} ${pad(cpu.st, 2)}`;
  }

  if (!repeat) {
    lines.push(row(state.runnableTasks, state.blockedTasks));
    lines.push("", "(simulated vmstat — educational overview only)");
    lines.push(
      "  r = runnable tasks  b = blocked (uninterruptible) tasks",
      "  wa = CPU time spent waiting for I/O  swpd = swap used (kB)",
    );
    return lines;
  }

  for (let i = 1; i <= 5; i++) {
    const jitter = i === 1 ? 0 : Math.random() > 0.5 ? 1 : -1;
    lines.push(
      row(
        Math.max(0, state.runnableTasks + (i > 1 ? jitter : 0)),
        Math.max(0, state.blockedTasks + (i > 1 ? jitter : 0)),
      ),
    );
  }
  lines.push("", "(simulated vmstat 1 5 — 5 intervals shown)");
  return lines;
}

function formatMpstat(state: SimulatedLoadState, perCpu?: boolean): string[] {
  const { cpu } = state;
  const header = `${pad("CPU", 4)} ${pad("%usr", 6)} ${pad("%nice", 6)} ${pad("%sys", 6)} ${pad("%iowait", 8)} ${pad("%irq", 5)} ${pad("%soft", 6)} ${pad("%steal", 7)} ${pad("%idle", 6)}`;
  const allRow = `${pad("all", 4)} ${pad(fmtPct(cpu.us), 6)} ${pad(fmtPct(cpu.ni), 6)} ${pad(fmtPct(cpu.sy), 6)} ${pad(fmtPct(cpu.wa), 8)} ${pad(fmtPct(cpu.hi), 5)} ${pad(fmtPct(cpu.si), 6)} ${pad(fmtPct(cpu.st), 7)} ${pad(fmtPct(cpu.id), 6)}`;
  const lines = [
    `Linux (${state.hostname})   ${state.clockTime}  _x86_64_  (${state.logicalCpus} CPU)`,
    "",
    `${state.clockTime} ${header}`,
    `${state.clockTime} ${allRow}`,
  ];
  if (perCpu) {
    for (let i = 0; i < state.logicalCpus; i++) {
      const spread = i === 0 ? cpu.us * 1.4 : cpu.us * 0.7;
      const idleSpread = Math.max(0, 100 - spread - cpu.sy - cpu.wa);
      lines.push(
        `${state.clockTime} ${pad(i, 4)} ${pad(fmtPct(Math.min(99, spread)), 6)} ${pad(fmtPct(cpu.ni), 6)} ${pad(fmtPct(cpu.sy), 6)} ${pad(fmtPct(cpu.wa), 8)} ${pad(fmtPct(cpu.hi), 5)} ${pad(fmtPct(cpu.si), 6)} ${pad(fmtPct(cpu.st), 7)} ${pad(fmtPct(idleSpread), 6)}`,
      );
    }
  }
  lines.push("", "(simulated mpstat — not live host CPU counters)");
  return lines;
}

function formatIostat(state: SimulatedLoadState, extended?: boolean): string[] {
  const { disk } = state;
  const lines = [
    `Linux (${state.hostname})   ${state.clockTime}  _x86_64_  (${state.logicalCpus} CPU)`,
    "",
  ];
  if (!extended) {
    lines.push(
      `avg-cpu: %user  %nice  %system  %iowait  %steal  %idle`,
      `         ${pad(fmtPct(state.cpu.us), 6)} ${pad(fmtPct(state.cpu.ni), 6)} ${pad(fmtPct(state.cpu.sy + state.cpu.hi), 8)}  ${pad(fmtPct(state.cpu.wa), 7)}  ${pad(fmtPct(state.cpu.st), 6)}  ${pad(fmtPct(state.cpu.id), 5)}`,
      "",
      `Device             tps    kB_read/s    kB_wrtn/s    kB_read    kB_wrtn`,
      `${pad(disk.device, 18)} ${pad(fmtPct((disk.rkBs + disk.wkBs) / 4096), 6)} ${pad(fmtPct(disk.rkBs), 12)} ${pad(fmtPct(disk.wkBs), 12)} ${pad(disk.rkBs * 60, 10)} ${pad(disk.wkBs * 60, 10)}`,
    );
  } else {
    lines.push(
      `${pad("Device", 10)} ${pad("r/s", 7)} ${pad("w/s", 7)} ${pad("rkB/s", 10)} ${pad("wkB/s", 10)} ${pad("r_await", 8)} ${pad("w_await", 8)} ${pad("aqu-sz", 7)} ${pad("%util", 6)}`,
      `${pad(disk.device, 10)} ${pad(fmtPct(disk.rkBs / 64), 7)} ${pad(fmtPct(disk.wkBs / 64), 7)} ${pad(fmtPct(disk.rkBs), 10)} ${pad(fmtPct(disk.wkBs), 10)} ${pad(fmtPct(disk.awaitMs * 0.8), 8)} ${pad(fmtPct(disk.awaitMs * 1.2), 8)} ${pad(fmtPct(disk.queueDepth), 7)} ${pad(fmtPct(disk.utilPercent), 6)}`,
    );
  }
  lines.push("", "(simulated iostat — educational data only)");
  return lines;
}

function formatFreeH(state: SimulatedLoadState): string[] {
  const { memory } = state;
  function fmt(mib: number): string {
    if (mib >= 1024) return `${(mib / 1024).toFixed(1)}Gi`;
    return `${mib}Mi`;
  }
  return [
    `              total        used        free      shared  buff/cache   available`,
    `Mem:        ${padStart(fmt(memory.totalMiB), 8)}   ${padStart(fmt(memory.usedMiB), 8)}   ${padStart(fmt(Math.max(0, memory.totalMiB - memory.usedMiB - memory.buffersMiB - memory.cachedMiB)), 8)}   ${padStart("0Mi", 8)}   ${padStart(fmt(memory.buffersMiB + memory.cachedMiB), 8)}   ${padStart(fmt(memory.availMiB), 8)}`,
    `Swap:       ${padStart(fmt(memory.swapTotalMiB), 8)}   ${padStart(fmt(memory.swapUsedMiB), 8)}   ${padStart(fmt(memory.swapTotalMiB - memory.swapUsedMiB), 8)}`,
    "",
    "(simulated free -h — not live host memory)",
  ];
}

function formatSar(
  state: SimulatedLoadState,
  flag: "u" | "r" | "d" | "none",
): string[] {
  const header = `Linux (${state.hostname})   ${state.clockTime}  _x86_64_  (${state.logicalCpus} CPU)`;
  if (flag === "u") {
    return [
      header,
      "",
      `${state.clockTime} CPU     %user   %nice %system %iowait  %steal   %idle`,
      `${state.clockTime} all    ${padStart(fmtPct(state.cpu.us), 7)} ${padStart(fmtPct(state.cpu.ni), 7)} ${padStart(fmtPct(state.cpu.sy), 7)} ${padStart(fmtPct(state.cpu.wa), 7)} ${padStart(fmtPct(state.cpu.st), 7)} ${padStart(fmtPct(state.cpu.id), 7)}`,
      "",
      "(simulated sar -u — CPU utilization summary)",
    ];
  }
  if (flag === "r") {
    return [
      header,
      "",
      `${state.clockTime} kbmemfree kbmemused %memused kbbuffers  kbcached kbswpused %swpused`,
      `${state.clockTime} ${padStart(state.memory.availMiB * 1024, 10)} ${padStart(state.memory.usedMiB * 1024, 10)} ${padStart(fmtPct((state.memory.usedMiB / state.memory.totalMiB) * 100), 8)} ${padStart(state.memory.buffersMiB * 1024, 10)} ${padStart(state.memory.cachedMiB * 1024, 8)} ${padStart(state.memory.swapUsedMiB * 1024, 10)} ${padStart(fmtPct((state.memory.swapUsedMiB / state.memory.swapTotalMiB) * 100), 8)}`,
      "",
      "(simulated sar -r — memory utilization summary)",
    ];
  }
  if (flag === "d") {
    return [
      header,
      "",
      `${state.clockTime} DEV     tps  rd_sec/s  wr_sec/s avgrq-sz avgqu-sz  await svctm %util`,
      `${state.clockTime} ${pad(state.disk.device, 7)} ${padStart(fmtPct((state.disk.rkBs + state.disk.wkBs) / 4096), 6)} ${padStart(fmtPct(state.disk.rkBs * 2), 9)} ${padStart(fmtPct(state.disk.wkBs * 2), 9)} ${padStart("128.0", 8)} ${padStart(fmtPct(state.disk.queueDepth), 8)} ${padStart(fmtPct(state.disk.awaitMs), 6)} ${padStart(fmtPct(state.disk.awaitMs * 0.5), 6)} ${padStart(fmtPct(state.disk.utilPercent), 5)}`,
      "",
      "(simulated sar -d — disk activity summary)",
    ];
  }
  return [
    header,
    "",
    "Available sar options in this lab: sar -u, sar -r, sar -d",
    "(simulated sar — not live host data)",
  ];
}

function formatPsAux(state: SimulatedLoadState, sortByCpu?: boolean): string[] {
  const list = [...state.processes];
  if (sortByCpu) list.sort((a, b) => b.cpuPercent - a.cpuPercent);
  const lines = [
    `${pad("USER", 10)} ${pad("PID", 6)} ${pad("%CPU", 5)} ${pad("%MEM", 5)} ${pad("RSS", 7)} ${pad("STAT", 4)} COMMAND`,
  ];
  for (const p of list) {
    lines.push(
      `${pad(p.user, 10)} ${pad(p.pid, 6)} ${pad(fmtPct(p.cpuPercent), 5)} ${pad(fmtPct(p.memPercent), 5)} ${pad(p.rssMiB * 1024, 7)} ${pad(p.state, 4)} ${p.command}`,
    );
  }
  lines.push("", "(simulated ps aux — fictional process table only)");
  return lines;
}

function formatSs(state: SimulatedLoadState): string[] {
  const { network } = state;
  return [
    "Total: 72",
    `TCP:   ${network.established + network.listen + network.timeWait + 8} (estab ${network.established}, closed 2, orphaned 0, timewait ${network.timeWait})`,
    "",
    "Transport Total  IP  IPv6",
    `RAW       1      1   0`,
    `UDP       8      8   0`,
    `TCP       ${network.established + network.listen + network.timeWait + 8}      ${network.established + network.listen + network.timeWait + 6}   2`,
    `INET      ${network.established + network.listen + network.timeWait + 17}      ${network.established + network.listen + network.timeWait + 15}   2`,
    `FRAG      0      0   0`,
    "",
    "(simulated ss -s — connection summary only)",
  ];
}

function formatHostname(state: SimulatedLoadState): string[] {
  return [state.hostname];
}

function formatNproc(state: SimulatedLoadState): string[] {
  return [String(state.logicalCpus)];
}

const HELP_OUTPUT = [
  "Available commands:",
  "",
  "  help                   Show this help message",
  "  hostname               Show the simulated hostname",
  "  nproc                  Show the number of logical CPUs",
  "  uptime                 Show uptime and load averages",
  "  top                    Show a top-style resource snapshot",
  "  vmstat                 Show virtual memory / CPU statistics",
  "  vmstat 1 5             Show 5 vmstat intervals",
  "  mpstat                 Show per-CPU-aggregate statistics",
  "  mpstat -P ALL          Show per-CPU statistics",
  "  iostat                 Show I/O statistics",
  "  iostat -x              Show extended I/O statistics",
  "  free -h                Show memory and swap usage",
  "  sar                    SAR overview",
  "  sar -u                 SAR CPU utilization",
  "  sar -r                 SAR memory utilization",
  "  sar -d                 SAR disk activity",
  "  ps aux                 List processes",
  "  ps aux --sort=-%cpu    List processes sorted by CPU",
  "  ss -s                  Show socket summary",
  "  clear                  Clear the terminal screen",
  "",
  "Examples:",
  "  vmstat 1 5",
  "  mpstat -P ALL",
  "  iostat -x",
  "  sar -d",
] as const;

const UNSUPPORTED = [
  "Command not available in this learning terminal.",
  'Try "help" to see available commands.',
] as const;

// ---------------------------------------------------------------------------
// Command dispatcher
// ---------------------------------------------------------------------------

function normalise(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

export function simulateSystemLoadCommand(
  raw: string,
  state: SimulatedLoadState,
): SimulateLoadResult {
  const next = cloneLoadState(state);
  const command = normalise(raw);

  if (command === "") {
    return { result: { kind: "empty" }, state: next };
  }

  if (command === "clear") {
    return { result: { kind: "clear" }, state: next };
  }

  if (command === "help") {
    return { result: { kind: "output", lines: [...HELP_OUTPUT] }, state: next };
  }

  if (command === "hostname") {
    return {
      result: { kind: "output", lines: formatHostname(next) },
      state: next,
    };
  }

  if (command === "nproc") {
    return {
      result: { kind: "output", lines: formatNproc(next) },
      state: next,
    };
  }

  if (command === "uptime") {
    return {
      result: { kind: "output", lines: formatUptime(next) },
      state: next,
    };
  }

  if (command === "top") {
    return { result: { kind: "output", lines: formatTop(next) }, state: next };
  }

  if (command === "vmstat") {
    return {
      result: { kind: "output", lines: formatVmstat(next) },
      state: next,
    };
  }

  if (command === "vmstat 1 5" || command === "vmstat 1 5 --no-first") {
    return {
      result: { kind: "output", lines: formatVmstat(next, true) },
      state: next,
    };
  }

  if (
    command === "mpstat" ||
    command === "mpstat 1" ||
    command === "mpstat -u"
  ) {
    return {
      result: { kind: "output", lines: formatMpstat(next, false) },
      state: next,
    };
  }

  if (command === "mpstat -P ALL" || command === "mpstat -P ALL 1") {
    return {
      result: { kind: "output", lines: formatMpstat(next, true) },
      state: next,
    };
  }

  if (command === "iostat") {
    return {
      result: { kind: "output", lines: formatIostat(next, false) },
      state: next,
    };
  }

  if (command === "iostat -x" || command === "iostat -xz") {
    return {
      result: { kind: "output", lines: formatIostat(next, true) },
      state: next,
    };
  }

  if (command === "free -h" || command === "free") {
    return {
      result: { kind: "output", lines: formatFreeH(next) },
      state: next,
    };
  }

  if (command === "sar") {
    return {
      result: { kind: "output", lines: formatSar(next, "none") },
      state: next,
    };
  }

  if (command === "sar -u" || command === "sar -u 1 3") {
    return {
      result: { kind: "output", lines: formatSar(next, "u") },
      state: next,
    };
  }

  if (command === "sar -r" || command === "sar -r 1 3") {
    return {
      result: { kind: "output", lines: formatSar(next, "r") },
      state: next,
    };
  }

  if (command === "sar -d" || command === "sar -d 1 3") {
    return {
      result: { kind: "output", lines: formatSar(next, "d") },
      state: next,
    };
  }

  if (command === "ps aux") {
    return {
      result: { kind: "output", lines: formatPsAux(next, false) },
      state: next,
    };
  }

  if (command === "ps aux --sort=-%cpu" || command === "ps aux --sort=-pcpu") {
    return {
      result: { kind: "output", lines: formatPsAux(next, true) },
      state: next,
    };
  }

  if (command === "ss -s" || command === "ss -s -t" || command === "ss -ts") {
    return { result: { kind: "output", lines: formatSs(next) }, state: next };
  }

  return {
    result: { kind: "output", lines: [...UNSUPPORTED] },
    state: next,
  };
}
