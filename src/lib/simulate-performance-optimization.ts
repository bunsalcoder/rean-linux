/**
 * Frontend-only Linux performance optimization simulation for Stage 05 Lesson 11.
 * Never executes real shell commands, never reads host metrics, never changes
 * real process priorities, memory, swap, disks, network, or services.
 * All data is fictional and in-memory.
 */

import type { SimulateResult } from "@/lib/simulate-terminal-command";

export const SIMULATED_OPT_USER = "bunsal";
export const SIMULATED_OPT_HOST = "optlab";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type OptScenarioId =
  | "healthy"
  | "cpu-saturation"
  | "memory-pressure"
  | "excessive-swap"
  | "disk-io-bottleneck"
  | "network-congestion"
  | "unnecessary-services"
  | "worker-saturation"
  | "db-connection-pressure"
  | "mixed-bottleneck";

export type OptimizationActionId =
  | "renice-batch-job"
  | "stop-background-workload"
  | "lower-swappiness"
  | "clear-page-cache"
  | "disable-swap"
  | "reduce-io-workload"
  | "disable-optional-service"
  | "disable-ssh"
  | "raise-workers"
  | "lower-workers"
  | "improve-cache-ttl"
  | "reduce-retries"
  | "raise-db-pool"
  | "add-cpu-capacity";

export type MetricTone = "normal" | "warning" | "critical";

export type OptCpuMetrics = {
  utilPercent: number;
  userPercent: number;
  systemPercent: number;
  iowaitPercent: number;
  idlePercent: number;
  loadAvg: readonly [number, number, number];
  contextSwitchesPerSec: number;
  runnableProcesses: number;
};

export type OptMemoryMetrics = {
  totalMiB: number;
  usedMiB: number;
  availMiB: number;
  buffersMiB: number;
  cachedMiB: number;
  swapTotalMiB: number;
  swapUsedMiB: number;
  swappiness: number;
  swapInKBs: number;
  swapOutKBs: number;
};

export type OptStorageMetrics = {
  device: string;
  readMBps: number;
  writeMBps: number;
  iops: number;
  latencyMs: number;
  queueLength: number;
  utilPercent: number;
  usedPercent: number;
};

export type OptNetworkMetrics = {
  rxMbps: number;
  txMbps: number;
  latencyMs: number;
  packetLossPercent: number;
  retransmitsPerSec: number;
  established: number;
  timeWait: number;
};

export type OptAppMetrics = {
  rps: number;
  p50Ms: number;
  p95Ms: number;
  errorRatePercent: number;
  activeWorkers: number;
  maxWorkers: number;
  queuedRequests: number;
  dbPoolUsed: number;
  dbPoolSize: number;
  cacheHitPercent: number;
  retryRate: number;
};

export type OptProcessRow = {
  pid: number;
  user: string;
  nice: number;
  cpuPercent: number;
  memPercent: number;
  state: string;
  command: string;
};

export type OptServiceRow = {
  name: string;
  essential: boolean;
  enabled: boolean;
  active: boolean;
  cpuPercent: number;
  memMiB: number;
  description: string;
};

export type SimulatedOptState = {
  scenarioId: OptScenarioId;
  hostname: string;
  clockTime: string;
  uptime: string;
  logicalCpus: number;
  interpretation: string;
  bottleneck: string;
  dominantResource: string;
  cpu: OptCpuMetrics;
  memory: OptMemoryMetrics;
  storage: OptStorageMetrics;
  network: OptNetworkMetrics;
  application: OptAppMetrics;
  processes: readonly OptProcessRow[];
  services: readonly OptServiceRow[];
  appliedActions: readonly OptimizationActionId[];
  sideEffects: readonly string[];
};

export type OptScenarioMeta = {
  id: OptScenarioId;
  label: string;
  symptom: string;
  rootCause: string;
};

export type OptimizationActionMeta = {
  id: OptimizationActionId;
  label: string;
  description: string;
  benefits: string;
  tradeoffs: string;
  category: string;
};

export type ApplyOptimizationResult = {
  state: SimulatedOptState;
  message: string;
  safe: boolean;
  keptBenefit: boolean;
};

export type MetricComparison = {
  key: string;
  label: string;
  category: string;
  baseline: number;
  current: number;
  absoluteChange: number;
  percentChange: number | null;
  direction: "improved" | "regressed" | "unchanged" | "neutral";
  unit: string;
};

export type SimulateOptResult = {
  result: SimulateResult;
  state: SimulatedOptState;
};

// ---------------------------------------------------------------------------
// Scenario metadata
// ---------------------------------------------------------------------------

export const OPT_SCENARIOS: readonly OptScenarioMeta[] = [
  {
    id: "healthy",
    label: "Healthy Baseline",
    symptom:
      "Stable latency, spare capacity across CPU, memory, disk, and network.",
    rootCause:
      "Balanced workload within capacity — use as the measurement baseline.",
  },
  {
    id: "cpu-saturation",
    label: "CPU Saturation",
    symptom:
      "Load far above CPU count; interactive work waits behind runnable tasks.",
    rootCause: "A CPU-bound batch job plus app workers saturate all cores.",
  },
  {
    id: "memory-pressure",
    label: "Memory Pressure",
    symptom: "Available RAM is very low; latency becomes unstable.",
    rootCause: "Application RSS growth leaves little reclaimable memory.",
  },
  {
    id: "excessive-swap",
    label: "Excessive Swap Activity",
    symptom: "High swap in/out with elevated I/O wait and jittery responses.",
    rootCause:
      "Aggressive paging under memory pressure — thrashing more than useful reclaim.",
  },
  {
    id: "disk-io-bottleneck",
    label: "Disk I/O Bottleneck",
    symptom:
      "High disk util, latency, and queue depth while CPU is only moderate.",
    rootCause: "Heavy write-heavy workload saturates the storage device.",
  },
  {
    id: "network-congestion",
    label: "Network Congestion",
    symptom:
      "Elevated latency, loss, and retransmits; host CPU/memory look fine.",
    rootCause: "Path congestion and retransmissions dominate request time.",
  },
  {
    id: "unnecessary-services",
    label: "Unnecessary Background Services",
    symptom:
      "Steady CPU/memory burn from optional daemons that are not required.",
    rootCause:
      "bluetooth, cups, and snapd consume resources on a headless API host.",
  },
  {
    id: "worker-saturation",
    label: "Application Worker Saturation",
    symptom: "All workers busy, request queue grows, p95 climbs.",
    rootCause:
      "Worker pool saturated under request load — not primarily a host CPU issue.",
  },
  {
    id: "db-connection-pressure",
    label: "Database Connection Pressure",
    symptom: "DB pool full; requests wait even when workers are not CPU-bound.",
    rootCause:
      "Connection pool exhausted; raising workers alone can worsen waits.",
  },
  {
    id: "mixed-bottleneck",
    label: "Mixed Resource Bottleneck",
    symptom:
      "Memory pressure, swap I/O, mild CPU load, and app pool pressure together.",
    rootCause: "Compounded pressure — optimize the dominant bottleneck first.",
  },
] as const;

export const OPTIMIZATION_ACTIONS: readonly OptimizationActionMeta[] = [
  {
    id: "renice-batch-job",
    label: "Lower batch job priority (renice)",
    description:
      "Simulate raising the nice value of the fictional batch reporter.",
    benefits:
      "Can free CPU for latency-sensitive workers when a batch job dominates.",
    tradeoffs:
      "Batch work takes longer; little help if CPU is not the bottleneck.",
    category: "CPU",
  },
  {
    id: "stop-background-workload",
    label: "Stop unnecessary background workload",
    description: "Simulate stopping a nonessential CPU-heavy background task.",
    benefits: "Reduces runnable pressure and frees cycles for the primary app.",
    tradeoffs: "Only safe when the workload is truly optional.",
    category: "CPU",
  },
  {
    id: "lower-swappiness",
    label: "Lower swappiness",
    description:
      "Simulate reducing vm.swappiness so the kernel prefers reclaiming cache longer.",
    benefits: "May reduce premature swap activity on some workloads.",
    tradeoffs:
      "Does not fix a genuine memory leak; can delay reclaim under severe pressure.",
    category: "Memory",
  },
  {
    id: "clear-page-cache",
    label: "Drop page caches",
    description:
      "Simulate echoing to drop_caches — often misunderstood as an optimization.",
    benefits: "Temporarily increases reported free memory.",
    tradeoffs:
      "Usually harmful: cache refill increases disk I/O and latency. Not a general fix.",
    category: "Memory",
  },
  {
    id: "disable-swap",
    label: "Disable swap",
    description:
      "Simulate swapoff — hides swap metrics but removes a safety valve.",
    benefits: "Swap usage appears to drop immediately.",
    tradeoffs:
      "Raises OOM risk under memory pressure. Rarely a sound first optimization.",
    category: "Memory",
  },
  {
    id: "reduce-io-workload",
    label: "Reduce fictional I/O workload",
    description: "Throttle or pause a simulated write-heavy job.",
    benefits:
      "Lowers disk util, latency, and queue depth when storage is saturated.",
    tradeoffs:
      "Throughput of the I/O job falls; must match the real bottleneck.",
    category: "Storage",
  },
  {
    id: "disable-optional-service",
    label: "Disable optional startup services",
    description: "Simulate disabling bluetooth, cups, and snapd when unused.",
    benefits:
      "Frees background CPU/memory and shortens nonessential startup work.",
    tradeoffs:
      "Unsafe if those services are actually required — verify dependencies first.",
    category: "Services",
  },
  {
    id: "disable-ssh",
    label: "Disable ssh.service",
    description: "Attempt to disable remote access (lab will refuse).",
    benefits: "None in this training lab.",
    tradeoffs: "Would lock out remote administration on real servers.",
    category: "Services",
  },
  {
    id: "raise-workers",
    label: "Increase application workers",
    description: "Simulate raising the app worker count.",
    benefits:
      "Can reduce request queueing when workers are the limit and dependencies have spare capacity.",
    tradeoffs: "Can amplify database or dependency pressure and raise CPU use.",
    category: "Application",
  },
  {
    id: "lower-workers",
    label: "Decrease application workers",
    description: "Simulate lowering worker concurrency.",
    benefits: "Can relieve DB pool and dependency contention.",
    tradeoffs:
      "May reduce RPS and increase queueing if workers were the real limit.",
    category: "Application",
  },
  {
    id: "improve-cache-ttl",
    label: "Improve cache configuration",
    description: "Simulate a more effective cache TTL / key strategy.",
    benefits: "Higher hit ratio can cut origin/DB load and improve p95.",
    tradeoffs:
      "Stale-data risk if TTL is too aggressive for correctness needs.",
    category: "Application",
  },
  {
    id: "reduce-retries",
    label: "Reduce excessive retry behavior",
    description: "Simulate lowering client/app retry aggressiveness.",
    benefits:
      "Can stop retry amplification during congestion or dependency slowdowns.",
    tradeoffs: "Transient blips may surface as errors more quickly.",
    category: "Application",
  },
  {
    id: "raise-db-pool",
    label: "Increase database connection pool",
    description: "Simulate raising the app DB pool size.",
    benefits:
      "Helps when the pool is genuinely undersized versus healthy DB capacity.",
    tradeoffs: "Oversizing against a slow database increases contention.",
    category: "Application",
  },
  {
    id: "add-cpu-capacity",
    label: "Add CPU capacity (conceptual)",
    description: "Simulate provisioning additional CPU cores for the host.",
    benefits:
      "Lowers utilization and load pressure when the bottleneck is truly CPU.",
    tradeoffs:
      "Costly and ineffective if the limit is disk, memory, network, or a dependency.",
    category: "Capacity",
  },
] as const;

export function isOptScenarioId(value: string): value is OptScenarioId {
  return OPT_SCENARIOS.some((s) => s.id === value);
}

export function getOptScenarioMeta(id: OptScenarioId): OptScenarioMeta {
  return OPT_SCENARIOS.find((s) => s.id === id) ?? OPT_SCENARIOS[0]!;
}

export function formatOptPrompt(): string {
  return `${SIMULATED_OPT_USER}@${SIMULATED_OPT_HOST}:~$`;
}

export function toneForPercent(
  value: number,
  warnAt: number,
  criticalAt: number,
): MetricTone {
  if (value >= criticalAt) return "critical";
  if (value >= warnAt) return "warning";
  return "normal";
}

export function toneForLatency(
  ms: number,
  warnAt: number,
  criticalAt: number,
): MetricTone {
  return toneForPercent(ms, warnAt, criticalAt);
}

export function toneForAvail(
  value: number,
  warnBelow: number,
  criticalBelow: number,
): MetricTone {
  if (value <= criticalBelow) return "critical";
  if (value <= warnBelow) return "warning";
  return "normal";
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function cloneState(state: SimulatedOptState): SimulatedOptState {
  return {
    ...state,
    cpu: {
      ...state.cpu,
      loadAvg: [...state.cpu.loadAvg] as [number, number, number],
    },
    memory: { ...state.memory },
    storage: { ...state.storage },
    network: { ...state.network },
    application: { ...state.application },
    processes: state.processes.map((p) => ({ ...p })),
    services: state.services.map((s) => ({ ...s })),
    appliedActions: [...state.appliedActions],
    sideEffects: [...state.sideEffects],
  };
}

function baseServices(overrides?: {
  bluetooth?: boolean;
  cups?: boolean;
  snapd?: boolean;
  bluetoothCpu?: number;
  cupsCpu?: number;
  snapdCpu?: number;
}): OptServiceRow[] {
  const bt = overrides?.bluetooth ?? false;
  const cups = overrides?.cups ?? false;
  const snapd = overrides?.snapd ?? false;
  return [
    {
      name: "ssh.service",
      essential: true,
      enabled: true,
      active: true,
      cpuPercent: 0.1,
      memMiB: 8,
      description: "OpenSSH server daemon",
    },
    {
      name: "systemd-udevd.service",
      essential: true,
      enabled: true,
      active: true,
      cpuPercent: 0.1,
      memMiB: 12,
      description: "Rule-based device node management",
    },
    {
      name: "rean-api.service",
      essential: true,
      enabled: true,
      active: true,
      cpuPercent: 18,
      memMiB: 920,
      description: "Rean API application",
    },
    {
      name: "postgresql.service",
      essential: true,
      enabled: true,
      active: true,
      cpuPercent: 6,
      memMiB: 1100,
      description: "PostgreSQL database server",
    },
    {
      name: "redis.service",
      essential: true,
      enabled: true,
      active: true,
      cpuPercent: 1,
      memMiB: 120,
      description: "Redis in-memory cache",
    },
    {
      name: "bluetooth.service",
      essential: false,
      enabled: bt,
      active: bt,
      cpuPercent: bt ? (overrides?.bluetoothCpu ?? 4) : 0,
      memMiB: bt ? 80 : 0,
      description: "Bluetooth service",
    },
    {
      name: "cups.service",
      essential: false,
      enabled: cups,
      active: cups,
      cpuPercent: cups ? (overrides?.cupsCpu ?? 3) : 0,
      memMiB: cups ? 95 : 0,
      description: "CUPS printing system",
    },
    {
      name: "snapd.service",
      essential: false,
      enabled: snapd,
      active: snapd,
      cpuPercent: snapd ? (overrides?.snapdCpu ?? 8) : 0,
      memMiB: snapd ? 220 : 0,
      description: "Snap package daemon",
    },
    {
      name: "batch-reporter.service",
      essential: false,
      enabled: true,
      active: true,
      cpuPercent: 2,
      memMiB: 180,
      description: "Nightly batch report generator",
    },
  ];
}

function baseProcesses(opts?: {
  batchCpu?: number;
  batchNice?: number;
  appCpu?: number;
  appMem?: number;
  writerCpu?: number;
}): OptProcessRow[] {
  const batchCpu = opts?.batchCpu ?? 5;
  const batchNice = opts?.batchNice ?? 0;
  const appCpu = opts?.appCpu ?? 22;
  const appMem = opts?.appMem ?? 18;
  const writerCpu = opts?.writerCpu ?? 2;
  return [
    {
      pid: 1420,
      user: "app",
      nice: 0,
      cpuPercent: appCpu,
      memPercent: appMem,
      state: "S",
      command: "node /opt/rean/api/server.js",
    },
    {
      pid: 1421,
      user: "app",
      nice: 0,
      cpuPercent: Math.max(1, round1(appCpu * 0.8)),
      memPercent: Math.max(4, Math.round(appMem * 0.7)),
      state: "R",
      command: "node /opt/rean/api/worker.js",
    },
    {
      pid: 2204,
      user: "batch",
      nice: batchNice,
      cpuPercent: batchCpu,
      memPercent: 6,
      state: batchCpu > 40 ? "R" : "S",
      command: "/usr/local/bin/batch-reporter --full",
    },
    {
      pid: 980,
      user: "postgres",
      nice: 0,
      cpuPercent: 5,
      memPercent: 22,
      state: "S",
      command: "postgres: rean api 10.0.0.12",
    },
    {
      pid: 640,
      user: "redis",
      nice: 0,
      cpuPercent: 1,
      memPercent: 3,
      state: "S",
      command: "redis-server *:6379",
    },
    {
      pid: 3011,
      user: "app",
      nice: 0,
      cpuPercent: writerCpu,
      memPercent: 4,
      state: writerCpu > 10 ? "D" : "S",
      command: "python3 /opt/rean/jobs/export_audit.py",
    },
    {
      pid: 1,
      user: "root",
      nice: 0,
      cpuPercent: 0.1,
      memPercent: 0.2,
      state: "S",
      command: "/sbin/init",
    },
  ];
}

type Blueprint = Omit<
  SimulatedOptState,
  "scenarioId" | "hostname" | "clockTime" | "appliedActions" | "sideEffects"
>;

const BLUEPRINTS: Record<OptScenarioId, Blueprint> = {
  healthy: {
    uptime: "up 4 days,  3:12",
    logicalCpus: 4,
    interpretation:
      "All major resources have spare capacity. Establish this as your baseline before changing anything.",
    bottleneck: "None — healthy baseline",
    dominantResource: "none",
    cpu: {
      utilPercent: 28,
      userPercent: 18,
      systemPercent: 6,
      iowaitPercent: 2,
      idlePercent: 72,
      loadAvg: [0.85, 0.9, 0.95],
      contextSwitchesPerSec: 4200,
      runnableProcesses: 2,
    },
    memory: {
      totalMiB: 8192,
      usedMiB: 3100,
      availMiB: 4800,
      buffersMiB: 220,
      cachedMiB: 1800,
      swapTotalMiB: 2048,
      swapUsedMiB: 0,
      swappiness: 60,
      swapInKBs: 0,
      swapOutKBs: 0,
    },
    storage: {
      device: "vda",
      readMBps: 12,
      writeMBps: 8,
      iops: 180,
      latencyMs: 1.2,
      queueLength: 0.2,
      utilPercent: 8,
      usedPercent: 42,
    },
    network: {
      rxMbps: 45,
      txMbps: 38,
      latencyMs: 12,
      packetLossPercent: 0,
      retransmitsPerSec: 0.1,
      established: 160,
      timeWait: 35,
    },
    application: {
      rps: 120,
      p50Ms: 70,
      p95Ms: 140,
      errorRatePercent: 0.2,
      activeWorkers: 5,
      maxWorkers: 8,
      queuedRequests: 0,
      dbPoolUsed: 6,
      dbPoolSize: 20,
      cacheHitPercent: 94,
      retryRate: 1,
    },
    processes: baseProcesses({ batchCpu: 4, appCpu: 18, appMem: 16 }),
    services: baseServices(),
  },
  "cpu-saturation": {
    uptime: "up 4 days,  3:12",
    logicalCpus: 4,
    interpretation:
      "CPU utilization and load average show saturation. A batch reporter and app workers compete for cores. Confirm with top/ps before renicing or stopping work.",
    bottleneck: "CPU — saturated cores and long runnable queue",
    dominantResource: "cpu",
    cpu: {
      utilPercent: 96,
      userPercent: 78,
      systemPercent: 14,
      iowaitPercent: 2,
      idlePercent: 4,
      loadAvg: [7.8, 6.9, 5.4],
      contextSwitchesPerSec: 18500,
      runnableProcesses: 9,
    },
    memory: {
      totalMiB: 8192,
      usedMiB: 4200,
      availMiB: 3200,
      buffersMiB: 180,
      cachedMiB: 1400,
      swapTotalMiB: 2048,
      swapUsedMiB: 40,
      swappiness: 60,
      swapInKBs: 0,
      swapOutKBs: 0,
    },
    storage: {
      device: "vda",
      readMBps: 18,
      writeMBps: 14,
      iops: 240,
      latencyMs: 2.1,
      queueLength: 0.6,
      utilPercent: 18,
      usedPercent: 44,
    },
    network: {
      rxMbps: 52,
      txMbps: 48,
      latencyMs: 15,
      packetLossPercent: 0,
      retransmitsPerSec: 0.2,
      established: 210,
      timeWait: 50,
    },
    application: {
      rps: 85,
      p50Ms: 180,
      p95Ms: 920,
      errorRatePercent: 1.5,
      activeWorkers: 8,
      maxWorkers: 8,
      queuedRequests: 42,
      dbPoolUsed: 10,
      dbPoolSize: 20,
      cacheHitPercent: 90,
      retryRate: 3,
    },
    processes: baseProcesses({
      batchCpu: 72,
      batchNice: 0,
      appCpu: 48,
      appMem: 18,
    }),
    services: baseServices(),
  },
  "memory-pressure": {
    uptime: "up 4 days,  3:12",
    logicalCpus: 4,
    interpretation:
      "Available memory is critically low. Page cache is still present, but reclaim pressure is high. Do not treat one snapshot as a proven leak — but pressure is real now.",
    bottleneck: "Memory — low available RAM",
    dominantResource: "memory",
    cpu: {
      utilPercent: 45,
      userPercent: 30,
      systemPercent: 10,
      iowaitPercent: 8,
      idlePercent: 52,
      loadAvg: [2.4, 2.1, 1.8],
      contextSwitchesPerSec: 7800,
      runnableProcesses: 3,
    },
    memory: {
      totalMiB: 8192,
      usedMiB: 7400,
      availMiB: 280,
      buffersMiB: 40,
      cachedMiB: 420,
      swapTotalMiB: 2048,
      swapUsedMiB: 640,
      swappiness: 60,
      swapInKBs: 120,
      swapOutKBs: 80,
    },
    storage: {
      device: "vda",
      readMBps: 35,
      writeMBps: 22,
      iops: 520,
      latencyMs: 6.5,
      queueLength: 2.4,
      utilPercent: 38,
      usedPercent: 48,
    },
    network: {
      rxMbps: 40,
      txMbps: 36,
      latencyMs: 14,
      packetLossPercent: 0,
      retransmitsPerSec: 0.2,
      established: 190,
      timeWait: 45,
    },
    application: {
      rps: 70,
      p50Ms: 160,
      p95Ms: 1100,
      errorRatePercent: 2.8,
      activeWorkers: 7,
      maxWorkers: 8,
      queuedRequests: 18,
      dbPoolUsed: 12,
      dbPoolSize: 20,
      cacheHitPercent: 72,
      retryRate: 4,
    },
    processes: baseProcesses({ batchCpu: 6, appCpu: 28, appMem: 48 }),
    services: baseServices(),
  },
  "excessive-swap": {
    uptime: "up 4 days,  3:12",
    logicalCpus: 4,
    interpretation:
      "Swap in/out rates are high and I/O wait is elevated. The system is thrashing — clearing caches or disabling swap without fixing memory demand often makes outcomes worse.",
    bottleneck: "Memory/swap thrashing",
    dominantResource: "swap",
    cpu: {
      utilPercent: 55,
      userPercent: 22,
      systemPercent: 12,
      iowaitPercent: 28,
      idlePercent: 38,
      loadAvg: [5.2, 4.6, 3.8],
      contextSwitchesPerSec: 9200,
      runnableProcesses: 2,
    },
    memory: {
      totalMiB: 8192,
      usedMiB: 6900,
      availMiB: 420,
      buffersMiB: 30,
      cachedMiB: 280,
      swapTotalMiB: 2048,
      swapUsedMiB: 1700,
      swappiness: 80,
      swapInKBs: 4200,
      swapOutKBs: 3800,
    },
    storage: {
      device: "vda",
      readMBps: 95,
      writeMBps: 88,
      iops: 2100,
      latencyMs: 18,
      queueLength: 8.5,
      utilPercent: 72,
      usedPercent: 51,
    },
    network: {
      rxMbps: 30,
      txMbps: 28,
      latencyMs: 20,
      packetLossPercent: 0.1,
      retransmitsPerSec: 0.5,
      established: 150,
      timeWait: 60,
    },
    application: {
      rps: 40,
      p50Ms: 400,
      p95Ms: 2800,
      errorRatePercent: 6.5,
      activeWorkers: 8,
      maxWorkers: 8,
      queuedRequests: 95,
      dbPoolUsed: 14,
      dbPoolSize: 20,
      cacheHitPercent: 55,
      retryRate: 8,
    },
    processes: baseProcesses({ batchCpu: 8, appCpu: 20, appMem: 42 }),
    services: baseServices(),
  },
  "disk-io-bottleneck": {
    uptime: "up 4 days,  3:12",
    logicalCpus: 4,
    interpretation:
      "Disk util, await, and queue depth are high while CPU idle remains available. Optimize the I/O workload or storage path — not CPU nice values.",
    bottleneck: "Disk I/O saturation",
    dominantResource: "disk",
    cpu: {
      utilPercent: 42,
      userPercent: 18,
      systemPercent: 8,
      iowaitPercent: 32,
      idlePercent: 42,
      loadAvg: [4.1, 3.7, 3.0],
      contextSwitchesPerSec: 6500,
      runnableProcesses: 1,
    },
    memory: {
      totalMiB: 8192,
      usedMiB: 3600,
      availMiB: 3900,
      buffersMiB: 200,
      cachedMiB: 1600,
      swapTotalMiB: 2048,
      swapUsedMiB: 0,
      swappiness: 60,
      swapInKBs: 0,
      swapOutKBs: 0,
    },
    storage: {
      device: "vda",
      readMBps: 40,
      writeMBps: 185,
      iops: 4200,
      latencyMs: 42,
      queueLength: 24,
      utilPercent: 97,
      usedPercent: 68,
    },
    network: {
      rxMbps: 35,
      txMbps: 30,
      latencyMs: 13,
      packetLossPercent: 0,
      retransmitsPerSec: 0.1,
      established: 140,
      timeWait: 30,
    },
    application: {
      rps: 55,
      p50Ms: 250,
      p95Ms: 1600,
      errorRatePercent: 2.2,
      activeWorkers: 6,
      maxWorkers: 8,
      queuedRequests: 30,
      dbPoolUsed: 9,
      dbPoolSize: 20,
      cacheHitPercent: 88,
      retryRate: 3,
    },
    processes: baseProcesses({ batchCpu: 4, appCpu: 16, writerCpu: 28 }),
    services: baseServices(),
  },
  "network-congestion": {
    uptime: "up 4 days,  3:12",
    logicalCpus: 4,
    interpretation:
      "Host CPU, memory, and disk are calm, but latency, loss, and retransmits are elevated. Distinguish bandwidth saturation from loss/retransmit storms before tuning sockets.",
    bottleneck: "Network path congestion / retransmits",
    dominantResource: "network",
    cpu: {
      utilPercent: 22,
      userPercent: 14,
      systemPercent: 5,
      iowaitPercent: 1,
      idlePercent: 78,
      loadAvg: [0.7, 0.8, 0.9],
      contextSwitchesPerSec: 5100,
      runnableProcesses: 1,
    },
    memory: {
      totalMiB: 8192,
      usedMiB: 3000,
      availMiB: 4700,
      buffersMiB: 210,
      cachedMiB: 1700,
      swapTotalMiB: 2048,
      swapUsedMiB: 0,
      swappiness: 60,
      swapInKBs: 0,
      swapOutKBs: 0,
    },
    storage: {
      device: "vda",
      readMBps: 10,
      writeMBps: 6,
      iops: 120,
      latencyMs: 1.0,
      queueLength: 0.1,
      utilPercent: 6,
      usedPercent: 41,
    },
    network: {
      rxMbps: 920,
      txMbps: 880,
      latencyMs: 95,
      packetLossPercent: 2.8,
      retransmitsPerSec: 48,
      established: 620,
      timeWait: 280,
    },
    application: {
      rps: 65,
      p50Ms: 220,
      p95Ms: 1400,
      errorRatePercent: 4.5,
      activeWorkers: 5,
      maxWorkers: 8,
      queuedRequests: 12,
      dbPoolUsed: 7,
      dbPoolSize: 20,
      cacheHitPercent: 91,
      retryRate: 22,
    },
    processes: baseProcesses({ batchCpu: 3, appCpu: 14 }),
    services: baseServices(),
  },
  "unnecessary-services": {
    uptime: "up 4 days,  3:12",
    logicalCpus: 4,
    interpretation:
      "Optional services (bluetooth, cups, snapd) burn steady CPU and memory on a headless API host. Disabling them helps only after confirming nothing depends on them.",
    bottleneck: "Unnecessary background services",
    dominantResource: "services",
    cpu: {
      utilPercent: 58,
      userPercent: 36,
      systemPercent: 14,
      iowaitPercent: 3,
      idlePercent: 47,
      loadAvg: [2.9, 2.7, 2.4],
      contextSwitchesPerSec: 9800,
      runnableProcesses: 4,
    },
    memory: {
      totalMiB: 8192,
      usedMiB: 4800,
      availMiB: 2600,
      buffersMiB: 160,
      cachedMiB: 1200,
      swapTotalMiB: 2048,
      swapUsedMiB: 80,
      swappiness: 60,
      swapInKBs: 0,
      swapOutKBs: 0,
    },
    storage: {
      device: "vda",
      readMBps: 14,
      writeMBps: 20,
      iops: 260,
      latencyMs: 2.4,
      queueLength: 0.8,
      utilPercent: 16,
      usedPercent: 46,
    },
    network: {
      rxMbps: 42,
      txMbps: 40,
      latencyMs: 14,
      packetLossPercent: 0,
      retransmitsPerSec: 0.2,
      established: 175,
      timeWait: 40,
    },
    application: {
      rps: 100,
      p50Ms: 95,
      p95Ms: 280,
      errorRatePercent: 0.6,
      activeWorkers: 6,
      maxWorkers: 8,
      queuedRequests: 4,
      dbPoolUsed: 8,
      dbPoolSize: 20,
      cacheHitPercent: 92,
      retryRate: 2,
    },
    processes: baseProcesses({ batchCpu: 5, appCpu: 20 }),
    services: baseServices({
      bluetooth: true,
      cups: true,
      snapd: true,
      bluetoothCpu: 5,
      cupsCpu: 4,
      snapdCpu: 12,
    }),
  },
  "worker-saturation": {
    uptime: "up 4 days,  3:12",
    logicalCpus: 4,
    interpretation:
      "Application workers are fully busy and the request queue is deep, but host CPU still has idle capacity. Raising workers may help — unless the database pool is already near its limit.",
    bottleneck: "Application worker pool saturation",
    dominantResource: "workers",
    cpu: {
      utilPercent: 52,
      userPercent: 38,
      systemPercent: 8,
      iowaitPercent: 2,
      idlePercent: 52,
      loadAvg: [2.2, 2.0, 1.7],
      contextSwitchesPerSec: 11000,
      runnableProcesses: 3,
    },
    memory: {
      totalMiB: 8192,
      usedMiB: 4500,
      availMiB: 3000,
      buffersMiB: 180,
      cachedMiB: 1300,
      swapTotalMiB: 2048,
      swapUsedMiB: 0,
      swappiness: 60,
      swapInKBs: 0,
      swapOutKBs: 0,
    },
    storage: {
      device: "vda",
      readMBps: 16,
      writeMBps: 12,
      iops: 220,
      latencyMs: 1.8,
      queueLength: 0.4,
      utilPercent: 12,
      usedPercent: 43,
    },
    network: {
      rxMbps: 70,
      txMbps: 65,
      latencyMs: 16,
      packetLossPercent: 0,
      retransmitsPerSec: 0.3,
      established: 280,
      timeWait: 70,
    },
    application: {
      rps: 95,
      p50Ms: 210,
      p95Ms: 980,
      errorRatePercent: 1.8,
      activeWorkers: 8,
      maxWorkers: 8,
      queuedRequests: 120,
      dbPoolUsed: 11,
      dbPoolSize: 20,
      cacheHitPercent: 89,
      retryRate: 4,
    },
    processes: baseProcesses({ batchCpu: 3, appCpu: 35, appMem: 22 }),
    services: baseServices(),
  },
  "db-connection-pressure": {
    uptime: "up 4 days,  3:12",
    logicalCpus: 4,
    interpretation:
      "The database connection pool is exhausted. Requests wait for connections even though CPU is not maxed. Blindly raising workers can increase pool contention.",
    bottleneck: "Database connection pool exhaustion",
    dominantResource: "db-pool",
    cpu: {
      utilPercent: 38,
      userPercent: 24,
      systemPercent: 8,
      iowaitPercent: 4,
      idlePercent: 64,
      loadAvg: [1.6, 1.5, 1.4],
      contextSwitchesPerSec: 7200,
      runnableProcesses: 2,
    },
    memory: {
      totalMiB: 8192,
      usedMiB: 4000,
      availMiB: 3400,
      buffersMiB: 190,
      cachedMiB: 1500,
      swapTotalMiB: 2048,
      swapUsedMiB: 0,
      swappiness: 60,
      swapInKBs: 0,
      swapOutKBs: 0,
    },
    storage: {
      device: "vda",
      readMBps: 28,
      writeMBps: 22,
      iops: 380,
      latencyMs: 3.5,
      queueLength: 1.2,
      utilPercent: 22,
      usedPercent: 45,
    },
    network: {
      rxMbps: 55,
      txMbps: 50,
      latencyMs: 14,
      packetLossPercent: 0,
      retransmitsPerSec: 0.2,
      established: 240,
      timeWait: 55,
    },
    application: {
      rps: 75,
      p50Ms: 190,
      p95Ms: 1500,
      errorRatePercent: 3.2,
      activeWorkers: 7,
      maxWorkers: 8,
      queuedRequests: 80,
      dbPoolUsed: 20,
      dbPoolSize: 20,
      cacheHitPercent: 70,
      retryRate: 6,
    },
    processes: baseProcesses({ batchCpu: 3, appCpu: 22, appMem: 20 }),
    services: baseServices(),
  },
  "mixed-bottleneck": {
    uptime: "up 4 days,  3:12",
    logicalCpus: 4,
    interpretation:
      "Multiple resources are stressed. Memory pressure drives swap I/O, which elevates disk latency, while the app also shows pool and retry pressure. Identify the dominant bottleneck before stacking changes.",
    bottleneck: "Mixed — memory pressure cascading into disk and app latency",
    dominantResource: "mixed",
    cpu: {
      utilPercent: 68,
      userPercent: 40,
      systemPercent: 12,
      iowaitPercent: 18,
      idlePercent: 30,
      loadAvg: [4.8, 4.2, 3.6],
      contextSwitchesPerSec: 14000,
      runnableProcesses: 5,
    },
    memory: {
      totalMiB: 8192,
      usedMiB: 7000,
      availMiB: 380,
      buffersMiB: 50,
      cachedMiB: 360,
      swapTotalMiB: 2048,
      swapUsedMiB: 1100,
      swappiness: 70,
      swapInKBs: 1800,
      swapOutKBs: 1500,
    },
    storage: {
      device: "vda",
      readMBps: 70,
      writeMBps: 65,
      iops: 1800,
      latencyMs: 22,
      queueLength: 10,
      utilPercent: 78,
      usedPercent: 55,
    },
    network: {
      rxMbps: 60,
      txMbps: 55,
      latencyMs: 35,
      packetLossPercent: 0.6,
      retransmitsPerSec: 8,
      established: 320,
      timeWait: 120,
    },
    application: {
      rps: 48,
      p50Ms: 320,
      p95Ms: 2400,
      errorRatePercent: 7.5,
      activeWorkers: 8,
      maxWorkers: 8,
      queuedRequests: 150,
      dbPoolUsed: 18,
      dbPoolSize: 20,
      cacheHitPercent: 58,
      retryRate: 18,
    },
    processes: baseProcesses({
      batchCpu: 25,
      appCpu: 32,
      appMem: 40,
      writerCpu: 12,
    }),
    services: baseServices({ bluetooth: true, cups: true, snapd: true }),
  },
};

export function createInitialOptState(
  scenarioId: OptScenarioId = "healthy",
): SimulatedOptState {
  const bp = BLUEPRINTS[scenarioId];
  return {
    scenarioId,
    hostname: SIMULATED_OPT_HOST,
    clockTime: "11:24:08",
    uptime: bp.uptime,
    logicalCpus: bp.logicalCpus,
    interpretation: bp.interpretation,
    bottleneck: bp.bottleneck,
    dominantResource: bp.dominantResource,
    cpu: {
      ...bp.cpu,
      loadAvg: [...bp.cpu.loadAvg] as [number, number, number],
    },
    memory: { ...bp.memory },
    storage: { ...bp.storage },
    network: { ...bp.network },
    application: { ...bp.application },
    processes: bp.processes.map((p) => ({ ...p })),
    services: bp.services.map((s) => ({ ...s })),
    appliedActions: [],
    sideEffects: [],
  };
}

function recomputeInterpretation(state: SimulatedOptState): string {
  const parts = [
    `Scenario: ${getOptScenarioMeta(state.scenarioId).label}.`,
    `Dominant focus: ${state.bottleneck}.`,
  ];
  if (state.appliedActions.length > 0) {
    parts.push(
      `Applied simulated actions: ${state.appliedActions.join(", ")}.`,
    );
  }
  if (state.sideEffects.length > 0) {
    parts.push(`Side effects: ${state.sideEffects.join(" ")}`);
  }
  return parts.join(" ");
}

function markApplied(
  state: SimulatedOptState,
  action: OptimizationActionId,
  sideEffects: string[] = [],
): SimulatedOptState {
  const next = cloneState(state);
  if (!next.appliedActions.includes(action)) {
    next.appliedActions = [...next.appliedActions, action];
  }
  next.sideEffects = [...next.sideEffects, ...sideEffects];
  next.interpretation = recomputeInterpretation(next);
  return next;
}

export function applyOptimization(
  state: SimulatedOptState,
  actionId: OptimizationActionId,
): ApplyOptimizationResult {
  if (state.appliedActions.includes(actionId)) {
    return {
      state,
      message: "That simulated action was already applied in this session.",
      safe: true,
      keptBenefit: false,
    };
  }

  const next = cloneState(state);
  const scenario = state.scenarioId;

  switch (actionId) {
    case "disable-ssh": {
      return {
        state,
        message:
          "Refused: disabling ssh.service would remove remote administration. Essential services must stay enabled in this lab.",
        safe: false,
        keptBenefit: false,
      };
    }
    case "renice-batch-job": {
      const batch = next.processes.find((p) => p.pid === 2204);
      if (batch) {
        batch.nice = 10;
        batch.cpuPercent = round1(batch.cpuPercent * 0.55);
      }
      if (scenario === "cpu-saturation" || scenario === "mixed-bottleneck") {
        next.cpu.utilPercent = round1(next.cpu.utilPercent * 0.82);
        next.cpu.idlePercent = round1(100 - next.cpu.utilPercent);
        next.cpu.loadAvg = [
          round1(next.cpu.loadAvg[0] * 0.75),
          round1(next.cpu.loadAvg[1] * 0.8),
          next.cpu.loadAvg[2],
        ];
        next.application.p95Ms = Math.round(next.application.p95Ms * 0.72);
        next.application.rps = Math.round(next.application.rps * 1.12);
        next.application.queuedRequests = Math.max(
          0,
          Math.round(next.application.queuedRequests * 0.6),
        );
        const applied = markApplied(next, actionId, [
          "Batch job completes more slowly under lower priority.",
        ]);
        return {
          state: applied,
          message:
            "Simulated renice of batch-reporter to nice 10. Interactive CPU pressure eased; batch throughput is slower.",
          safe: true,
          keptBenefit: true,
        };
      }
      const applied = markApplied(next, actionId, [
        "Limited benefit: CPU was not the dominant bottleneck.",
      ]);
      applied.application.p95Ms = Math.round(applied.application.p95Ms * 0.97);
      return {
        state: applied,
        message:
          "Simulated renice applied, but metrics barely moved — CPU scheduling was not the primary limit.",
        safe: true,
        keptBenefit: false,
      };
    }
    case "stop-background-workload": {
      next.processes = next.processes.filter((p) => p.pid !== 2204);
      const svc = next.services.find(
        (s) => s.name === "batch-reporter.service",
      );
      if (svc) {
        svc.active = false;
        svc.enabled = false;
        svc.cpuPercent = 0;
      }
      if (
        scenario === "cpu-saturation" ||
        scenario === "unnecessary-services" ||
        scenario === "mixed-bottleneck"
      ) {
        next.cpu.utilPercent = round1(next.cpu.utilPercent * 0.7);
        next.cpu.idlePercent = round1(100 - next.cpu.utilPercent);
        next.cpu.loadAvg = [
          round1(next.cpu.loadAvg[0] * 0.65),
          round1(next.cpu.loadAvg[1] * 0.7),
          next.cpu.loadAvg[2],
        ];
        next.application.p95Ms = Math.round(next.application.p95Ms * 0.68);
        next.application.rps = Math.round(next.application.rps * 1.15);
        const applied = markApplied(next, actionId);
        return {
          state: applied,
          message:
            "Stopped the fictional batch-reporter workload. CPU and request latency improved in this scenario.",
          safe: true,
          keptBenefit: true,
        };
      }
      const applied = markApplied(next, actionId, [
        "Stopping batch work had little impact on the dominant bottleneck.",
      ]);
      return {
        state: applied,
        message:
          "Background workload stopped, but the primary bottleneck remains elsewhere — verify metrics before keeping this change.",
        safe: true,
        keptBenefit: false,
      };
    }
    case "lower-swappiness": {
      next.memory.swappiness = 10;
      if (scenario === "excessive-swap") {
        next.memory.swapInKBs = Math.round(next.memory.swapInKBs * 0.45);
        next.memory.swapOutKBs = Math.round(next.memory.swapOutKBs * 0.45);
        next.cpu.iowaitPercent = round1(next.cpu.iowaitPercent * 0.7);
        next.application.p95Ms = Math.round(next.application.p95Ms * 0.85);
        const applied = markApplied(next, actionId, [
          "Lower swappiness reduces early swap; it does not add RAM.",
        ]);
        return {
          state: applied,
          message:
            "Simulated swappiness lowered to 10. Swap activity eased somewhat, but memory demand still needs attention.",
          safe: true,
          keptBenefit: true,
        };
      }
      if (scenario === "memory-pressure" || scenario === "mixed-bottleneck") {
        next.memory.swapInKBs = Math.round(next.memory.swapInKBs * 0.8);
        const applied = markApplied(next, actionId, [
          "Limited relief: available memory remains critically low.",
        ]);
        return {
          state: applied,
          message:
            "Swappiness lowered, but available memory is still critical. Prefer fixing memory demand over swap policy alone.",
          safe: true,
          keptBenefit: false,
        };
      }
      const applied = markApplied(next, actionId, [
        "No meaningful swap pressure existed to improve.",
      ]);
      return {
        state: applied,
        message:
          "Swappiness changed with negligible metric impact — there was little swap activity to tune.",
        safe: true,
        keptBenefit: false,
      };
    }
    case "clear-page-cache": {
      const freed = Math.round(next.memory.cachedMiB * 0.85);
      next.memory.cachedMiB = Math.max(
        40,
        Math.round(next.memory.cachedMiB * 0.15),
      );
      next.memory.availMiB = next.memory.availMiB + freed;
      next.storage.latencyMs = round1(next.storage.latencyMs * 1.6);
      next.storage.utilPercent = clamp(next.storage.utilPercent + 15, 0, 100);
      next.application.p95Ms = Math.round(next.application.p95Ms * 1.15);
      const applied = markApplied(next, actionId, [
        "Dropping caches frees reported memory temporarily but forces cold-cache disk reads — often a regression.",
      ]);
      return {
        state: applied,
        message:
          "Simulated cache drop increased available memory briefly, but disk latency and p95 worsened as caches refill. Not a recommended general optimization.",
        safe: false,
        keptBenefit: false,
      };
    }
    case "disable-swap": {
      next.memory.swapUsedMiB = 0;
      next.memory.swapInKBs = 0;
      next.memory.swapOutKBs = 0;
      if (
        scenario === "memory-pressure" ||
        scenario === "excessive-swap" ||
        scenario === "mixed-bottleneck"
      ) {
        next.application.errorRatePercent = round1(
          next.application.errorRatePercent + 3,
        );
        next.application.p95Ms = Math.round(next.application.p95Ms * 1.1);
        const applied = markApplied(next, actionId, [
          "Swap disabled: OOM risk rises under memory pressure. Metrics may look 'cleaner' while reliability worsens.",
        ]);
        return {
          state: applied,
          message:
            "Simulated swapoff cleared swap counters, but error risk rose. Disabling swap is not a safe fix for memory pressure.",
          safe: false,
          keptBenefit: false,
        };
      }
      const applied = markApplied(next, actionId, [
        "Swap was lightly used; disabling it adds risk without clear gain.",
      ]);
      return {
        state: applied,
        message:
          "Swap disabled in simulation. Little performance gain; you removed a safety valve.",
        safe: false,
        keptBenefit: false,
      };
    }
    case "reduce-io-workload": {
      if (
        scenario === "disk-io-bottleneck" ||
        scenario === "mixed-bottleneck"
      ) {
        next.storage.writeMBps = round1(next.storage.writeMBps * 0.4);
        next.storage.iops = Math.round(next.storage.iops * 0.45);
        next.storage.latencyMs = round1(next.storage.latencyMs * 0.35);
        next.storage.queueLength = round1(next.storage.queueLength * 0.3);
        next.storage.utilPercent = round1(next.storage.utilPercent * 0.45);
        next.cpu.iowaitPercent = round1(next.cpu.iowaitPercent * 0.5);
        next.application.p95Ms = Math.round(next.application.p95Ms * 0.7);
        next.application.rps = Math.round(next.application.rps * 1.2);
        const writer = next.processes.find((p) => p.pid === 3011);
        if (writer) writer.cpuPercent = round1(writer.cpuPercent * 0.3);
        const applied = markApplied(next, actionId, [
          "Export job throughput decreased by design.",
        ]);
        return {
          state: applied,
          message:
            "Reduced the fictional write-heavy export job. Disk latency and application p95 improved.",
          safe: true,
          keptBenefit: true,
        };
      }
      const applied = markApplied(next, actionId, [
        "I/O was not the dominant bottleneck — limited benefit.",
      ]);
      applied.storage.utilPercent = round1(applied.storage.utilPercent * 0.9);
      return {
        state: applied,
        message:
          "I/O workload reduced, but the dominant bottleneck remains elsewhere.",
        safe: true,
        keptBenefit: false,
      };
    }
    case "disable-optional-service": {
      for (const name of [
        "bluetooth.service",
        "cups.service",
        "snapd.service",
      ]) {
        const svc = next.services.find((s) => s.name === name);
        if (svc && !svc.essential) {
          svc.enabled = false;
          svc.active = false;
          next.cpu.utilPercent = round1(
            next.cpu.utilPercent - svc.cpuPercent * 0.8,
          );
          next.memory.availMiB += svc.memMiB;
          next.memory.usedMiB = Math.max(0, next.memory.usedMiB - svc.memMiB);
          svc.cpuPercent = 0;
          svc.memMiB = 0;
        }
      }
      next.cpu.idlePercent = round1(100 - next.cpu.utilPercent);
      if (
        scenario === "unnecessary-services" ||
        scenario === "mixed-bottleneck"
      ) {
        next.cpu.loadAvg = [
          round1(next.cpu.loadAvg[0] * 0.75),
          round1(next.cpu.loadAvg[1] * 0.8),
          next.cpu.loadAvg[2],
        ];
        next.application.p95Ms = Math.round(next.application.p95Ms * 0.9);
        const applied = markApplied(next, actionId, [
          "Confirm no dependent units needed bluetooth/cups/snapd before keeping this in production.",
        ]);
        return {
          state: applied,
          message:
            "Disabled optional bluetooth, cups, and snapd in simulation. Background resource burn dropped.",
          safe: true,
          keptBenefit: true,
        };
      }
      const applied = markApplied(next, actionId, [
        "Optional services were already mostly idle — small gain.",
      ]);
      return {
        state: applied,
        message:
          "Optional services disabled. Limited metric change because they were not the main consumers here.",
        safe: true,
        keptBenefit: false,
      };
    }
    case "raise-workers": {
      next.application.maxWorkers = next.application.maxWorkers + 4;
      next.application.activeWorkers = Math.min(
        next.application.maxWorkers,
        next.application.activeWorkers + 3,
      );
      if (scenario === "worker-saturation") {
        next.application.queuedRequests = Math.max(
          0,
          Math.round(next.application.queuedRequests * 0.35),
        );
        next.application.rps = Math.round(next.application.rps * 1.25);
        next.application.p95Ms = Math.round(next.application.p95Ms * 0.75);
        next.cpu.utilPercent = round1(next.cpu.utilPercent + 8);
        next.application.dbPoolUsed = Math.min(
          next.application.dbPoolSize,
          next.application.dbPoolUsed + 3,
        );
        const applied = markApplied(next, actionId, [
          "Higher workers increased CPU and DB pool usage — watch for new bottlenecks.",
        ]);
        return {
          state: applied,
          message:
            "Raised workers. Queue and p95 improved, with higher CPU and pool utilization as a trade-off.",
          safe: true,
          keptBenefit: true,
        };
      }
      if (
        scenario === "db-connection-pressure" ||
        scenario === "mixed-bottleneck"
      ) {
        next.application.dbPoolUsed = next.application.dbPoolSize;
        next.application.queuedRequests = Math.round(
          next.application.queuedRequests * 1.2,
        );
        next.application.p95Ms = Math.round(next.application.p95Ms * 1.2);
        next.application.errorRatePercent = round1(
          next.application.errorRatePercent + 1.5,
        );
        const applied = markApplied(next, actionId, [
          "Raising workers against a saturated DB pool worsened connection waits and p95.",
        ]);
        return {
          state: applied,
          message:
            "Workers increased, but DB pool pressure got worse. This change should likely be reverted.",
          safe: false,
          keptBenefit: false,
        };
      }
      next.cpu.utilPercent = round1(next.cpu.utilPercent + 5);
      const applied = markApplied(next, actionId, [
        "Extra workers added cost without fixing the dominant bottleneck.",
      ]);
      return {
        state: applied,
        message:
          "Workers raised with little latency benefit — the bottleneck was not worker capacity.",
        safe: true,
        keptBenefit: false,
      };
    }
    case "lower-workers": {
      next.application.maxWorkers = Math.max(
        2,
        next.application.maxWorkers - 2,
      );
      next.application.activeWorkers = Math.min(
        next.application.maxWorkers,
        next.application.activeWorkers,
      );
      if (
        scenario === "db-connection-pressure" ||
        scenario === "mixed-bottleneck"
      ) {
        next.application.dbPoolUsed = Math.max(
          4,
          next.application.dbPoolUsed - 4,
        );
        next.application.p95Ms = Math.round(next.application.p95Ms * 0.82);
        next.application.queuedRequests = Math.round(
          next.application.queuedRequests * 0.9,
        );
        const applied = markApplied(next, actionId, [
          "Lower concurrency reduced pool contention; RPS may fall if demand stays high.",
        ]);
        applied.application.rps = Math.round(applied.application.rps * 0.92);
        return {
          state: applied,
          message:
            "Lowered workers. DB pool pressure eased and p95 improved slightly; throughput dipped.",
          safe: true,
          keptBenefit: true,
        };
      }
      if (scenario === "worker-saturation") {
        next.application.queuedRequests = Math.round(
          next.application.queuedRequests * 1.4,
        );
        next.application.p95Ms = Math.round(next.application.p95Ms * 1.25);
        next.application.rps = Math.round(next.application.rps * 0.8);
        const applied = markApplied(next, actionId, [
          "Reducing workers on an already saturated worker pool worsened queuing.",
        ]);
        return {
          state: applied,
          message:
            "Lowering workers made the queue deeper. Revert unless you are protecting a dependency deliberately.",
          safe: false,
          keptBenefit: false,
        };
      }
      const applied = markApplied(next, actionId);
      return {
        state: applied,
        message: "Workers lowered with modest overall impact.",
        safe: true,
        keptBenefit: false,
      };
    }
    case "improve-cache-ttl": {
      next.application.cacheHitPercent = clamp(
        next.application.cacheHitPercent + 12,
        0,
        99,
      );
      next.application.dbPoolUsed = Math.max(
        2,
        next.application.dbPoolUsed - 3,
      );
      next.application.p95Ms = Math.round(next.application.p95Ms * 0.88);
      next.application.rps = Math.round(next.application.rps * 1.08);
      const strong =
        scenario === "db-connection-pressure" ||
        scenario === "mixed-bottleneck" ||
        scenario === "memory-pressure" ||
        next.application.cacheHitPercent < 85;
      const applied = markApplied(next, actionId, [
        "Longer/more effective caching can serve stale data — validate freshness requirements.",
      ]);
      return {
        state: applied,
        message: strong
          ? "Cache effectiveness improved. Hit ratio rose and DB pressure eased somewhat."
          : "Cache tweak applied. Gains are modest because the hit ratio was already healthy.",
        safe: true,
        keptBenefit: strong,
      };
    }
    case "reduce-retries": {
      next.application.retryRate = Math.max(
        1,
        Math.round(next.application.retryRate * 0.35),
      );
      if (
        scenario === "network-congestion" ||
        scenario === "mixed-bottleneck" ||
        scenario === "db-connection-pressure"
      ) {
        next.network.retransmitsPerSec = round1(
          next.network.retransmitsPerSec * 0.7,
        );
        next.application.rps = Math.round(next.application.rps * 0.95);
        next.application.errorRatePercent = round1(
          Math.max(0.5, next.application.errorRatePercent * 0.75),
        );
        next.application.p95Ms = Math.round(next.application.p95Ms * 0.8);
        next.cpu.utilPercent = round1(next.cpu.utilPercent * 0.92);
        const applied = markApplied(next, actionId, [
          "Fewer retries reduce amplification; transient failures may surface sooner.",
        ]);
        return {
          state: applied,
          message:
            "Retry aggressiveness reduced. Amplification fell and p95 improved; some errors may appear sooner.",
          safe: true,
          keptBenefit: true,
        };
      }
      const applied = markApplied(next, actionId);
      return {
        state: applied,
        message:
          "Retries reduced with limited change — amplification was not the main issue here.",
        safe: true,
        keptBenefit: false,
      };
    }
    case "raise-db-pool": {
      next.application.dbPoolSize = next.application.dbPoolSize + 10;
      if (scenario === "db-connection-pressure") {
        next.application.dbPoolUsed = Math.min(
          next.application.dbPoolSize - 4,
          next.application.dbPoolUsed + 2,
        );
        next.application.queuedRequests = Math.round(
          next.application.queuedRequests * 0.4,
        );
        next.application.p95Ms = Math.round(next.application.p95Ms * 0.7);
        next.application.rps = Math.round(next.application.rps * 1.18);
        const applied = markApplied(next, actionId, [
          "Ensure the database can accept the larger pool — capacity must exist on both sides.",
        ]);
        return {
          state: applied,
          message:
            "DB pool increased. Waiters cleared and p95 improved in this pool-exhaustion scenario.",
          safe: true,
          keptBenefit: true,
        };
      }
      if (scenario === "worker-saturation") {
        next.application.dbPoolUsed = Math.min(
          next.application.dbPoolSize,
          next.application.dbPoolUsed + 5,
        );
        const applied = markApplied(next, actionId, [
          "Pool was not exhausted; larger pool did not fix worker saturation.",
        ]);
        return {
          state: applied,
          message:
            "Pool enlarged, but workers remain saturated. Little latency benefit.",
          safe: true,
          keptBenefit: false,
        };
      }
      const applied = markApplied(next, actionId, [
        "Larger pools are not free — watch database CPU and memory.",
      ]);
      return {
        state: applied,
        message:
          "DB pool increased with modest impact. Confirm the pool was actually the limit.",
        safe: true,
        keptBenefit: false,
      };
    }
    case "add-cpu-capacity": {
      next.logicalCpus = next.logicalCpus + 4;
      if (scenario === "cpu-saturation") {
        next.cpu.utilPercent = round1(next.cpu.utilPercent * 0.55);
        next.cpu.idlePercent = round1(100 - next.cpu.utilPercent);
        next.cpu.loadAvg = [
          round1(next.cpu.loadAvg[0] * 0.55),
          round1(next.cpu.loadAvg[1] * 0.6),
          next.cpu.loadAvg[2],
        ];
        next.application.p95Ms = Math.round(next.application.p95Ms * 0.65);
        next.application.rps = Math.round(next.application.rps * 1.3);
        next.application.queuedRequests = Math.max(
          0,
          Math.round(next.application.queuedRequests * 0.4),
        );
        const applied = markApplied(next, actionId, [
          "Added capacity has cost; prefer reducing unnecessary work when possible.",
        ]);
        return {
          state: applied,
          message:
            "Simulated additional CPU capacity. Utilization and latency improved because CPU was the bottleneck.",
          safe: true,
          keptBenefit: true,
        };
      }
      next.cpu.utilPercent = round1(next.cpu.utilPercent * 0.9);
      const applied = markApplied(next, actionId, [
        "Extra CPUs barely helped — the dominant bottleneck is not CPU.",
      ]);
      return {
        state: applied,
        message:
          "CPU capacity added with limited benefit. Scale the resource that is actually saturated.",
        safe: true,
        keptBenefit: false,
      };
    }
    default: {
      const _exhaustive: never = actionId;
      return {
        state,
        message: `Unknown action: ${String(_exhaustive)}`,
        safe: false,
        keptBenefit: false,
      };
    }
  }
}

export function resetOptState(scenarioId: OptScenarioId): SimulatedOptState {
  return createInitialOptState(scenarioId);
}

type CompareSpec = {
  key: string;
  label: string;
  category: string;
  unit: string;
  higherIsBetter: boolean | null;
  get: (s: SimulatedOptState) => number;
};

const COMPARE_SPECS: readonly CompareSpec[] = [
  {
    key: "cpuUtil",
    label: "CPU utilization",
    category: "CPU",
    unit: "%",
    higherIsBetter: false,
    get: (s) => s.cpu.utilPercent,
  },
  {
    key: "load1",
    label: "Load average (1m)",
    category: "CPU",
    unit: "",
    higherIsBetter: false,
    get: (s) => s.cpu.loadAvg[0],
  },
  {
    key: "iowait",
    label: "I/O wait",
    category: "CPU",
    unit: "%",
    higherIsBetter: false,
    get: (s) => s.cpu.iowaitPercent,
  },
  {
    key: "memAvail",
    label: "Available memory",
    category: "Memory",
    unit: " MiB",
    higherIsBetter: true,
    get: (s) => s.memory.availMiB,
  },
  {
    key: "swapUsed",
    label: "Swap used",
    category: "Memory",
    unit: " MiB",
    higherIsBetter: false,
    get: (s) => s.memory.swapUsedMiB,
  },
  {
    key: "diskLatency",
    label: "Disk latency",
    category: "Storage",
    unit: " ms",
    higherIsBetter: false,
    get: (s) => s.storage.latencyMs,
  },
  {
    key: "diskUtil",
    label: "Disk utilization",
    category: "Storage",
    unit: "%",
    higherIsBetter: false,
    get: (s) => s.storage.utilPercent,
  },
  {
    key: "netLatency",
    label: "Network latency",
    category: "Network",
    unit: " ms",
    higherIsBetter: false,
    get: (s) => s.network.latencyMs,
  },
  {
    key: "packetLoss",
    label: "Packet loss",
    category: "Network",
    unit: "%",
    higherIsBetter: false,
    get: (s) => s.network.packetLossPercent,
  },
  {
    key: "retransmits",
    label: "Retransmits / sec",
    category: "Network",
    unit: "",
    higherIsBetter: false,
    get: (s) => s.network.retransmitsPerSec,
  },
  {
    key: "rps",
    label: "Requests / sec",
    category: "Application",
    unit: "",
    higherIsBetter: true,
    get: (s) => s.application.rps,
  },
  {
    key: "p95",
    label: "p95 response time",
    category: "Application",
    unit: " ms",
    higherIsBetter: false,
    get: (s) => s.application.p95Ms,
  },
  {
    key: "errors",
    label: "Error rate",
    category: "Application",
    unit: "%",
    higherIsBetter: false,
    get: (s) => s.application.errorRatePercent,
  },
  {
    key: "workers",
    label: "Active workers",
    category: "Application",
    unit: "",
    higherIsBetter: null,
    get: (s) => s.application.activeWorkers,
  },
  {
    key: "dbPoolUtil",
    label: "DB pool utilization",
    category: "Application",
    unit: "%",
    higherIsBetter: false,
    get: (s) =>
      s.application.dbPoolSize === 0
        ? 0
        : round1((s.application.dbPoolUsed / s.application.dbPoolSize) * 100),
  },
  {
    key: "cacheHit",
    label: "Cache hit ratio",
    category: "Application",
    unit: "%",
    higherIsBetter: true,
    get: (s) => s.application.cacheHitPercent,
  },
];

export function compareMetrics(
  baseline: SimulatedOptState,
  current: SimulatedOptState,
): MetricComparison[] {
  return COMPARE_SPECS.map((spec) => {
    const b = spec.get(baseline);
    const c = spec.get(current);
    const absoluteChange = round1(c - b);
    const percentChange =
      b === 0 ? (c === 0 ? 0 : null) : round1(((c - b) / Math.abs(b)) * 100);
    let direction: MetricComparison["direction"] = "unchanged";
    if (Math.abs(absoluteChange) < 0.05) {
      direction = "unchanged";
    } else if (spec.higherIsBetter === null) {
      direction = "neutral";
    } else if (spec.higherIsBetter) {
      direction = absoluteChange > 0 ? "improved" : "regressed";
    } else {
      direction = absoluteChange < 0 ? "improved" : "regressed";
    }
    return {
      key: spec.key,
      label: spec.label,
      category: spec.category,
      baseline: b,
      current: c,
      absoluteChange,
      percentChange,
      direction,
      unit: spec.unit,
    };
  });
}

// ---------------------------------------------------------------------------
// Terminal formatting
// ---------------------------------------------------------------------------

function pad(value: string | number, width: number): string {
  return String(value).padStart(width, " ");
}

function padEnd(value: string | number, width: number): string {
  return String(value).padEnd(width, " ");
}

function formatUptime(state: SimulatedOptState): string[] {
  const [a, b, c] = state.cpu.loadAvg;
  return [
    ` ${state.clockTime} up ${state.uptime.replace(/^up /, "")},  2 users,  load average: ${a.toFixed(2)}, ${b.toFixed(2)}, ${c.toFixed(2)}`,
    "(simulated uptime — fictional host)",
  ];
}

function formatNproc(state: SimulatedOptState): string[] {
  return [String(state.logicalCpus), "(simulated nproc)"];
}

function formatTop(state: SimulatedOptState): string[] {
  const tasks = state.processes.length + 120;
  const lines = [
    `top - ${state.clockTime} ${state.uptime},  2 users,  load average: ${state.cpu.loadAvg.map((n) => n.toFixed(2)).join(", ")}`,
    `Tasks: ${tasks} total,   ${state.cpu.runnableProcesses} running, ${tasks - state.cpu.runnableProcesses} sleeping`,
    `%Cpu(s): ${state.cpu.userPercent.toFixed(1)} us, ${state.cpu.systemPercent.toFixed(1)} sy,  0.0 ni, ${state.cpu.idlePercent.toFixed(1)} id, ${state.cpu.iowaitPercent.toFixed(1)} wa`,
    `MiB Mem : ${pad(state.memory.totalMiB, 7)} total, ${pad(state.memory.availMiB, 7)} free, ${pad(state.memory.usedMiB, 7)} used, ${pad(state.memory.cachedMiB, 7)} buff/cache`,
    `MiB Swap: ${pad(state.memory.swapTotalMiB, 7)} total, ${pad(state.memory.swapTotalMiB - state.memory.swapUsedMiB, 7)} free, ${pad(state.memory.swapUsedMiB, 7)} used`,
    "",
    `${pad("PID", 6)} ${padEnd("USER", 8)} ${pad("NI", 3)} ${pad("S", 2)} ${pad("%CPU", 5)} ${pad("%MEM", 5)} COMMAND`,
  ];
  const sorted = [...state.processes].sort(
    (a, b) => b.cpuPercent - a.cpuPercent,
  );
  for (const p of sorted) {
    lines.push(
      `${pad(p.pid, 6)} ${padEnd(p.user, 8)} ${pad(p.nice, 3)} ${pad(p.state, 2)} ${pad(p.cpuPercent.toFixed(1), 5)} ${pad(p.memPercent.toFixed(1), 5)} ${p.command}`,
    );
  }
  lines.push("", "(simulated top — not live host data)");
  return lines;
}

function formatPs(state: SimulatedOptState, sortMem: boolean): string[] {
  const lines = ["USER         PID %CPU %MEM    VSZ   RSS NI STAT COMMAND"];
  const sorted = [...state.processes].sort((a, b) =>
    sortMem ? b.memPercent - a.memPercent : b.cpuPercent - a.cpuPercent,
  );
  for (const p of sorted) {
    lines.push(
      `${padEnd(p.user, 12)} ${pad(p.pid, 4)} ${pad(p.cpuPercent.toFixed(1), 4)} ${pad(p.memPercent.toFixed(1), 4)}  ${pad(p.memPercent * 80, 5)} ${pad(Math.round(p.memPercent * 40), 5)} ${pad(p.nice, 2)} ${p.state}    ${p.command}`,
    );
  }
  lines.push("", "(simulated ps — fictional process table)");
  return lines;
}

function formatFree(state: SimulatedOptState): string[] {
  const m = state.memory;
  const free = Math.max(0, m.totalMiB - m.usedMiB - m.buffersMiB - m.cachedMiB);
  return [
    "               total        used        free      shared  buff/cache   available",
    `Mem:           ${pad(m.totalMiB, 7)}     ${pad(m.usedMiB, 7)}     ${pad(free, 7)}        48     ${pad(m.buffersMiB + m.cachedMiB, 7)}     ${pad(m.availMiB, 7)}`,
    `Swap:          ${pad(m.swapTotalMiB, 7)}     ${pad(m.swapUsedMiB, 7)}     ${pad(m.swapTotalMiB - m.swapUsedMiB, 7)}`,
    "",
    `swappiness=${m.swappiness} (simulated)`,
    "(simulated free -h — not live host memory)",
  ];
}

function formatVmstat(state: SimulatedOptState): string[] {
  return [
    "procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----",
    " r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st",
    ` ${pad(state.cpu.runnableProcesses, 2)}  ${pad(state.cpu.iowaitPercent > 15 ? 3 : 0, 1)}  ${pad(state.memory.swapUsedMiB * 1024, 5)} ${pad(state.memory.availMiB * 1024, 6)} ${pad(state.memory.buffersMiB, 5)} ${pad(state.memory.cachedMiB, 6)} ${pad(state.memory.swapInKBs, 4)} ${pad(state.memory.swapOutKBs, 4)} ${pad(Math.round(state.storage.readMBps * 1024), 5)} ${pad(Math.round(state.storage.writeMBps * 1024), 5)}  900 ${pad(Math.round(state.cpu.contextSwitchesPerSec / 10), 5)} ${pad(Math.round(state.cpu.userPercent), 2)} ${pad(Math.round(state.cpu.systemPercent), 2)} ${pad(Math.round(state.cpu.idlePercent), 2)} ${pad(Math.round(state.cpu.iowaitPercent), 2)}  0`,
    "",
    "(simulated vmstat — educational overview only)",
  ];
}

function formatIostat(state: SimulatedOptState): string[] {
  const d = state.storage;
  return [
    `Linux 6.8.0-optlab (${SIMULATED_OPT_HOST}) \t12/04/2026 \t_x86_64_\t(${state.logicalCpus} CPU)`,
    "",
    "Device            r/s     rkB/s     w/s     wkB/s  aqu-sz  await  %util",
    `${padEnd(d.device, 8)}      ${pad((d.iops * 0.4).toFixed(2), 7)} ${pad((d.readMBps * 1024).toFixed(2), 8)} ${pad((d.iops * 0.6).toFixed(2), 7)} ${pad((d.writeMBps * 1024).toFixed(2), 8)} ${pad(d.queueLength.toFixed(2), 6)} ${pad(d.latencyMs.toFixed(2), 6)} ${pad(d.utilPercent.toFixed(2), 6)}`,
    "",
    "(simulated iostat — educational data only)",
  ];
}

function formatIotop(state: SimulatedOptState): string[] {
  const writer = state.processes.find((p) => p.pid === 3011);
  const lines = [
    "Total DISK READ:         0.00 B/s | Total DISK WRITE:       0.00 B/s",
    "(simulated rates below reflect scenario storage pressure)",
    "",
    "  TID  PRIO  USER     DISK READ  DISK WRITE  SWAPIN     IO>    COMMAND",
  ];
  if (writer) {
    lines.push(
      ` ${writer.pid}  be/4  ${writer.user.padEnd(8)}    0.00 B/s  ${(state.storage.writeMBps * 0.6).toFixed(2)} M/s  0.00 %  ${(state.storage.utilPercent * 0.4).toFixed(2)} %  ${writer.command}`,
    );
  }
  lines.push(
    ` 1420  be/4  app         0.00 B/s  ${(state.storage.writeMBps * 0.15).toFixed(2)} M/s  0.00 %  ${(state.storage.utilPercent * 0.1).toFixed(2)} %  node /opt/rean/api/server.js`,
    "",
    "(simulated iotop — fictional I/O by process)",
  );
  return lines;
}

function formatDf(): string[] {
  return [
    "Filesystem      Size  Used Avail Use% Mounted on",
    "/dev/vda1        40G   17G   21G  45% /",
    "/dev/vda2       100G   68G   27G  72% /var",
    "tmpfs           2.0G     0  2.0G   0% /dev/shm",
    "",
    "(simulated df -h — fictional filesystems)",
  ];
}

function formatDu(pathArg: string): string[] {
  const path = pathArg || ".";
  const sizes: Record<string, string> = {
    "/var/log": "4.2G",
    "/var": "68G",
    "/opt/rean": "1.1G",
    ".": "220M",
  };
  const size = sizes[path] ?? "86M";
  return [`${size}\t${path}`, "(simulated du -sh — fictional usage)"];
}

function formatSsSummary(state: SimulatedOptState): string[] {
  const tcp = state.network.established + state.network.timeWait + 40;
  return [
    "Total: 920",
    `TCP:   ${tcp} (estab ${state.network.established}, closed 40, orphaned 0, timewait ${state.network.timeWait})`,
    "",
    "Transport Total     IP        IPv6",
    `TCP\t  ${tcp}\t  ${tcp - 10}\t  10`,
    "",
    "(simulated ss -s — fictional socket summary)",
  ];
}

function formatSsTan(state: SimulatedOptState): string[] {
  const lines = [
    `${padEnd("State", 12)} ${pad("Recv-Q", 6)} ${pad("Send-Q", 6)} Local Address:Port               Peer Address:Port`,
    `${padEnd("LISTEN", 12)} ${pad(0, 6)} ${pad(0, 6)} 0.0.0.0:8080                     0.0.0.0:*`,
    `${padEnd("LISTEN", 12)} ${pad(0, 6)} ${pad(0, 6)} 127.0.0.1:5432                   0.0.0.0:*`,
  ];
  const n = Math.min(
    6,
    Math.max(2, Math.round(state.network.established / 80)),
  );
  for (let i = 0; i < n; i++) {
    const congested = state.network.packetLossPercent > 1 && i < 2;
    lines.push(
      `${padEnd("ESTAB", 12)} ${pad(congested ? 32 : 0, 6)} ${pad(congested ? 16 : 0, 6)} 10.0.0.8:8080                    10.0.1.${20 + i}:4${100 + i}`,
    );
  }
  lines.push("", "(simulated ss -tan — fictional TCP table)");
  return lines;
}

function formatIpStats(state: SimulatedOptState): string[] {
  const rx = Math.round(state.network.rxMbps * 125000);
  const tx = Math.round(state.network.txMbps * 125000);
  const drops = Math.round(state.network.packetLossPercent * 40);
  return [
    "1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536",
    "    RX packets 1200 bytes 98000",
    "    TX packets 1200 bytes 98000",
    "2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500",
    `    RX packets ${rx} bytes ${rx * 900} errors 0 dropped ${drops} overruns 0 frame 0`,
    `    TX packets ${tx} bytes ${tx * 880} errors 0 dropped ${Math.round(drops / 2)} overruns 0 carrier 0`,
    `    retransmits≈${state.network.retransmitsPerSec}/s latency≈${state.network.latencyMs}ms (teaching summary)`,
    "",
    "(simulated ip -s link — fictional counters)",
  ];
}

function formatIpRoute(): string[] {
  return [
    "default via 10.0.0.1 dev eth0 proto dhcp metric 100",
    "10.0.0.0/24 dev eth0 proto kernel scope link src 10.0.0.8",
    "",
    "(simulated ip route)",
  ];
}

function formatSystemctlStatus(
  state: SimulatedOptState,
  unit: string,
): string[] {
  const normalized = unit.replace(/\.service$/, "").toLowerCase();
  const svc = state.services.find(
    (s) =>
      s.name.replace(/\.service$/, "").toLowerCase() === normalized ||
      s.name.toLowerCase() === `${normalized}.service`,
  );
  if (!svc) {
    return [
      `Unit ${unit}.service could not be found in this learning terminal.`,
      "Try: rean-api, postgresql, redis, ssh, bluetooth, cups, snapd, batch-reporter.",
    ];
  }
  const active = svc.active ? "active (running)" : "inactive (dead)";
  return [
    `● ${svc.name} - ${svc.description}`,
    `     Loaded: loaded (/lib/systemd/system/${svc.name}; ${svc.enabled ? "enabled" : "disabled"}; preset: enabled)`,
    `     Active: ${active}`,
    `   Memory: ${svc.memMiB}M (simulated)`,
    `      CPU: ${svc.cpuPercent.toFixed(1)}% (simulated)`,
    "",
    "(simulated systemctl status — not host systemd)",
  ];
}

function formatSystemdAnalyze(state: SimulatedOptState): string[] {
  const optionalActive = state.services.filter(
    (s) => !s.essential && s.active,
  ).length;
  const userspace = 12.4 + optionalActive * 1.8;
  return [
    `Startup finished in 2.104s (kernel) + ${userspace.toFixed(3)}s (userspace) = ${(2.104 + userspace).toFixed(3)}s`,
    "multi-user.target reached after userspace (simulated).",
    "",
    "systemd-analyze blame (top fictional):",
    optionalActive
      ? "          3.802s snapd.service\n          1.910s cups.service\n          1.104s bluetooth.service\n           842ms rean-api.service"
      : "           842ms rean-api.service\n           620ms postgresql.service\n           210ms redis.service",
    "",
    "(simulated systemd-analyze — educational only)",
  ];
}

function formatMpstat(state: SimulatedOptState): string[] {
  return [
    "Linux 6.8.0-optlab (optlab) \t12/04/2026 \t_x86_64_\t(" +
      state.logicalCpus +
      " CPU)",
    "",
    "11:24:08 AM  CPU    %usr   %nice    %sys %iowait    %irq   %soft  %steal  %guest  %gnice   %idle",
    `11:24:08 AM  all   ${pad(state.cpu.userPercent.toFixed(2), 6)}    0.00   ${pad(state.cpu.systemPercent.toFixed(2), 6)}   ${pad(state.cpu.iowaitPercent.toFixed(2), 6)}    0.10    0.20    0.00    0.00    0.00  ${pad(state.cpu.idlePercent.toFixed(2), 6)}`,
    "",
    "(simulated mpstat)",
  ];
}

function formatSwapon(state: SimulatedOptState): string[] {
  if (state.memory.swapTotalMiB === 0) {
    return ["(no swap configured in this simulation)"];
  }
  return [
    "NAME      TYPE      SIZE   USED PRIO",
    `/swapfile file      ${state.memory.swapTotalMiB}M ${pad(state.memory.swapUsedMiB + "M", 6)}   -2`,
    "",
    "(simulated swapon --show)",
  ];
}

function formatLsblk(): string[] {
  return [
    "NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS",
    "vda    253:0    0  140G  0 disk",
    "├─vda1 253:1    0   40G  0 part /",
    "└─vda2 253:2    0  100G  0 part /var",
    "",
    "(simulated lsblk)",
  ];
}

function formatNiceHelp(): string[] {
  return [
    "nice — run a program with modified scheduling priority (simulated)",
    "Usage: nice [-n adjustment] command",
    "",
    "In this lesson, use the optimization lab to apply a simulated renice",
    "to the fictional batch-reporter process (PID 2204).",
    "(simulated nice — does not change host priorities)",
  ];
}

function formatRenice(
  state: SimulatedOptState,
  tokens: string[],
): { lines: string[]; state: SimulatedOptState } {
  // renice -n 10 -p 2204
  const pIndex = tokens.indexOf("-p");
  const nIndex = tokens.indexOf("-n");
  const pid = pIndex >= 0 ? Number(tokens[pIndex + 1]) : NaN;
  const niceVal = nIndex >= 0 ? Number(tokens[nIndex + 1]) : 10;
  if (pid === 2204 && !Number.isNaN(niceVal)) {
    const result = applyOptimization(state, "renice-batch-job");
    return {
      lines: [
        `${pid} (process ID) old priority 0, new priority ${niceVal}`,
        result.message,
        "(simulated renice — session-only)",
      ],
      state: result.state,
    };
  }
  return {
    lines: [
      "Usage: renice -n <nice> -p <pid>",
      "In this lab, try: renice -n 10 -p 2204",
      "(simulated renice)",
    ],
    state,
  };
}

const HELP_OUTPUT = [
  "Available optimization-lab commands (all simulated):",
  "",
  "  uptime                 Load averages and uptime",
  "  top                    CPU/memory overview and processes",
  "  ps aux                 Process table",
  "  ps aux --sort=-%cpu    Sort by CPU",
  "  ps aux --sort=-%mem    Sort by memory",
  "  free -h                Memory and swap",
  "  vmstat                 CPU / memory / swap / I/O summary",
  "  iostat                 Block device stats",
  "  iotop                  I/O by process (fictional)",
  "  df -h                  Filesystem capacity",
  "  du -sh [path]          Directory usage summary",
  "  ss -s / ss -tan        Socket summary / TCP table",
  "  ip -s link             Interface counters",
  "  ip route               Routing table",
  "  systemctl status UNIT  Service status",
  "  systemd-analyze        Boot timing summary",
  "  nproc / mpstat         CPU count / per-CPU stats",
  "  swapon --show          Swap devices",
  "  lsblk                  Block devices",
  "  nice / renice          Scheduling priority (simulated)",
  "  clear                  Clear the terminal screen",
  "  help                   Show this help",
] as const;

const UNSUPPORTED = [
  "Command not available in this learning terminal.",
  'Try "help" to see available optimization-lab commands.',
] as const;

export const DEFAULT_OPT_SUGGESTIONS = [
  "uptime",
  "top",
  "ps aux --sort=-%cpu",
  "free -h",
  "vmstat",
  "iostat",
  "ss -s",
  "systemctl status rean-api",
  "help",
] as const;

function tokenize(input: string): string[] {
  return input.trim().split(/\s+/).filter(Boolean);
}

export function simulateOptCommand(
  input: string,
  state: SimulatedOptState,
): SimulateOptResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { result: { kind: "empty" }, state };
  }

  const tokens = tokenize(trimmed);
  const cmd = tokens[0]?.toLowerCase() ?? "";
  const rest = tokens.slice(1);
  const joined = trimmed.replace(/\s+/g, " ");

  if (cmd === "clear") {
    return { result: { kind: "clear" }, state };
  }

  if (cmd === "help" || cmd === "?") {
    return { result: { kind: "output", lines: [...HELP_OUTPUT] }, state };
  }

  if (cmd === "uptime") {
    return { result: { kind: "output", lines: formatUptime(state) }, state };
  }

  if (cmd === "nproc") {
    return { result: { kind: "output", lines: formatNproc(state) }, state };
  }

  if (cmd === "top") {
    return { result: { kind: "output", lines: formatTop(state) }, state };
  }

  if (cmd === "ps") {
    const sortMem =
      joined.includes("--sort=-%mem") || joined.includes("--sort=-pmem");
    const aux =
      rest.includes("aux") || rest[0] === "aux" || joined.startsWith("ps aux");
    if (aux || rest.length === 0) {
      return {
        result: { kind: "output", lines: formatPs(state, sortMem) },
        state,
      };
    }
  }

  if (cmd === "free") {
    return { result: { kind: "output", lines: formatFree(state) }, state };
  }

  if (cmd === "vmstat") {
    return { result: { kind: "output", lines: formatVmstat(state) }, state };
  }

  if (cmd === "iostat") {
    return { result: { kind: "output", lines: formatIostat(state) }, state };
  }

  if (cmd === "iotop") {
    return { result: { kind: "output", lines: formatIotop(state) }, state };
  }

  if (cmd === "df") {
    return { result: { kind: "output", lines: formatDf() }, state };
  }

  if (cmd === "du") {
    const pathArg = rest.find((t) => !t.startsWith("-")) ?? ".";
    return { result: { kind: "output", lines: formatDu(pathArg) }, state };
  }

  if (cmd === "ss") {
    if (rest.includes("-tan") || joined.includes("-tan")) {
      return { result: { kind: "output", lines: formatSsTan(state) }, state };
    }
    return { result: { kind: "output", lines: formatSsSummary(state) }, state };
  }

  if (cmd === "ip") {
    if (rest[0] === "route") {
      return { result: { kind: "output", lines: formatIpRoute() }, state };
    }
    if (rest.includes("-s") || rest[0] === "-s") {
      return { result: { kind: "output", lines: formatIpStats(state) }, state };
    }
    return {
      result: {
        kind: "output",
        lines: ['Try "ip -s link" or "ip route".', "(simulated ip)"],
      },
      state,
    };
  }

  if (cmd === "systemctl") {
    if (rest[0] === "status") {
      const unit = rest[1] ?? "rean-api";
      return {
        result: { kind: "output", lines: formatSystemctlStatus(state, unit) },
        state,
      };
    }
    return {
      result: {
        kind: "output",
        lines: [
          'Try "systemctl status rean-api" (or postgresql, redis, ssh, snapd).',
        ],
      },
      state,
    };
  }

  if (cmd === "systemd-analyze") {
    return {
      result: { kind: "output", lines: formatSystemdAnalyze(state) },
      state,
    };
  }

  if (cmd === "mpstat") {
    return { result: { kind: "output", lines: formatMpstat(state) }, state };
  }

  if (cmd === "swapon") {
    return { result: { kind: "output", lines: formatSwapon(state) }, state };
  }

  if (cmd === "lsblk") {
    return { result: { kind: "output", lines: formatLsblk() }, state };
  }

  if (cmd === "nice") {
    return { result: { kind: "output", lines: formatNiceHelp() }, state };
  }

  if (cmd === "renice") {
    const out = formatRenice(state, tokens);
    return { result: { kind: "output", lines: out.lines }, state: out.state };
  }

  return { result: { kind: "output", lines: [...UNSUPPORTED] }, state };
}
