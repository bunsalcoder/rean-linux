/**
 * Frontend-only Linux Performance Challenge simulation for Stage 05 Lesson 12
 * (Step 73). Every metric, process, log line, boot time, and application number
 * is fictional in-memory teaching data. This module NEVER executes a real shell,
 * never reads host metrics, and never changes real processes, memory, swap,
 * disks, network, or services.
 *
 * A single fictional server — rean-perf-01 — is observed under a set of task
 * "overlays" (scenarios). Each scenario is internally consistent so that the
 * diagnostic commands (uptime, top, free, vmstat, iostat, ss, journalctl,
 * systemd-analyze, ping, dig, ...) all tell the same story.
 */

import type { SimulateResult } from "@/lib/simulate-terminal-command";

// ---------------------------------------------------------------------------
// Host identity (fixed)
// ---------------------------------------------------------------------------

export const PERF_CHALLENGE_HOST = "rean-perf-01";
export const PERF_CHALLENGE_USER = "bunsal";
export const PERF_CHALLENGE_LOGICAL_CPUS = 4;
export const PERF_CHALLENGE_TOTAL_MIB = 8192;
export const PERF_CHALLENGE_SWAP_MIB = 2048;
export const PERF_CHALLENGE_DISK = "nvme0n1";
export const PERF_CHALLENGE_NIC = "eth0";
export const PERF_CHALLENGE_IP = "192.168.1.20";
export const PERF_CHALLENGE_GATEWAY = "192.168.1.1";
export const PERF_CHALLENGE_CLOCK = "09:42:17";
export const PERF_CHALLENGE_DATE = "12/17/2026";
export const PERF_CHALLENGE_KERNEL = "6.8.0-rean";

// ---------------------------------------------------------------------------
// Scenario ids
// ---------------------------------------------------------------------------

export type PerfChallengeScenarioId =
  | "baseline"
  | "cpu-bound"
  | "io-wait"
  | "memory-pressure"
  | "swap-thrash"
  | "disk-latency"
  | "process-storm"
  | "load-saturation"
  | "network-latency"
  | "dns-delay"
  | "log-oom"
  | "boot-slow"
  | "app-pool-exhaust"
  | "app-db-slow"
  | "opt-cpu-before"
  | "opt-cpu-after"
  | "incident-a" // resource pressure: high load, memory pressure, some iowait
  | "incident-b" // healthy CPU/mem, network + db dependency slow
  | "incident-c"; // combined: inefficient app + contention + slow dependency

export const PERF_CHALLENGE_SCENARIO_IDS: readonly PerfChallengeScenarioId[] = [
  "baseline",
  "cpu-bound",
  "io-wait",
  "memory-pressure",
  "swap-thrash",
  "disk-latency",
  "process-storm",
  "load-saturation",
  "network-latency",
  "dns-delay",
  "log-oom",
  "boot-slow",
  "app-pool-exhaust",
  "app-db-slow",
  "opt-cpu-before",
  "opt-cpu-after",
  "incident-a",
  "incident-b",
  "incident-c",
];

export function isPerfChallengeScenarioId(
  value: string,
): value is PerfChallengeScenarioId {
  return (PERF_CHALLENGE_SCENARIO_IDS as readonly string[]).includes(value);
}

export type PerfPrimaryBottleneck =
  "cpu" | "memory" | "disk" | "network" | "application" | "none" | "mixed";

// ---------------------------------------------------------------------------
// State types
// ---------------------------------------------------------------------------

export type PerfCpuMetrics = {
  userPercent: number;
  systemPercent: number;
  idlePercent: number;
  iowaitPercent: number;
  stealPercent: number;
  loadAvg: readonly [number, number, number];
  contextSwitchesPerSec: number;
  runnable: number;
  blocked: number;
};

export type PerfMemoryMetrics = {
  totalMiB: number;
  usedMiB: number;
  availMiB: number;
  buffersMiB: number;
  cachedMiB: number;
  swapTotalMiB: number;
  swapUsedMiB: number;
  swapInKBs: number;
  swapOutKBs: number;
  swappiness: number;
};

export type PerfDiskMetrics = {
  device: string;
  iops: number;
  readMBps: number;
  writeMBps: number;
  latencyMs: number;
  awaitMs: number;
  avgQueueSz: number;
  utilPercent: number;
  usedPercent: number;
};

export type PerfNetworkMetrics = {
  iface: string;
  ip: string;
  gateway: string;
  rttMs: number;
  jitterMs: number;
  lossPercent: number;
  retransPerSec: number;
  dnsQueryMs: number;
  established: number;
  timeWait: number;
  closeWait: number;
  rxErrors: number;
  txErrors: number;
  rxDropped: number;
  txDropped: number;
};

export type PerfProcessRow = {
  pid: number;
  user: string;
  cpuPercent: number;
  memPercent: number;
  state: string;
  nice: number;
  command: string;
};

export type PerfBootBlameUnit = {
  unit: string;
  seconds: number;
};

export type PerfBootMetrics = {
  firmwareS: number;
  loaderS: number;
  kernelS: number;
  userspaceS: number;
  totalS: number;
  blame: readonly PerfBootBlameUnit[];
  criticalChain: readonly string[];
};

export type PerfAppMetrics = {
  rps: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  errorRatePercent: number;
  workersUsed: number;
  workersMax: number;
  queuedRequests: number;
  dbPoolUsed: number;
  dbPoolMax: number;
  cacheHitPercent: number;
  dependencyLatencyMs: number;
  dependencyName: string;
};

export type SimulatedPerfChallengeState = {
  scenarioId: PerfChallengeScenarioId;
  hostname: string;
  user: string;
  logicalCpus: number;
  clockTime: string;
  date: string;
  uptimeText: string;
  summary: string;
  primaryBottleneck: PerfPrimaryBottleneck;
  optimizationApplied: boolean;
  cpu: PerfCpuMetrics;
  memory: PerfMemoryMetrics;
  disk: PerfDiskMetrics;
  network: PerfNetworkMetrics;
  processes: readonly PerfProcessRow[];
  journalLines: readonly string[];
  journalErrorLines: readonly string[];
  apiJournalLines: readonly string[];
  bootJournalLines: readonly string[];
  dmesgLines: readonly string[];
  boot: PerfBootMetrics;
  app: PerfAppMetrics;
};

export type SimulatePerfChallengeResult = {
  result: SimulateResult;
  state: SimulatedPerfChallengeState;
};

// ---------------------------------------------------------------------------
// Small numeric helpers
// ---------------------------------------------------------------------------

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function pad(value: string | number, width: number): string {
  return String(value).padStart(width, " ");
}

function padEnd(value: string | number, width: number): string {
  return String(value).padEnd(width, " ");
}

// ---------------------------------------------------------------------------
// Base (healthy) building blocks
// ---------------------------------------------------------------------------

function baseProcesses(): PerfProcessRow[] {
  return [
    {
      pid: 1,
      user: "root",
      cpuPercent: 0.0,
      memPercent: 0.1,
      state: "S",
      nice: 0,
      command: "/sbin/init",
    },
    {
      pid: 712,
      user: "root",
      cpuPercent: 0.1,
      memPercent: 0.3,
      state: "S",
      nice: 0,
      command: "/lib/systemd/systemd-journald",
    },
    {
      pid: 760,
      user: "redis",
      cpuPercent: 0.4,
      memPercent: 1.8,
      state: "S",
      nice: 0,
      command: "redis-server 127.0.0.1:6379",
    },
    {
      pid: 980,
      user: "postgres",
      cpuPercent: 2.2,
      memPercent: 7.5,
      state: "S",
      nice: 0,
      command: "postgres: rean-api rean 192.168.1.20(54322) idle",
    },
    {
      pid: 1012,
      user: "www-data",
      cpuPercent: 0.6,
      memPercent: 1.2,
      state: "S",
      nice: 0,
      command: "nginx: worker process",
    },
    {
      pid: 1340,
      user: "rean",
      cpuPercent: 7.0,
      memPercent: 13.0,
      state: "S",
      nice: 0,
      command: "node /srv/rean-api/server.js",
    },
    {
      pid: 1341,
      user: "rean",
      cpuPercent: 4.5,
      memPercent: 9.0,
      state: "S",
      nice: 0,
      command: "node /srv/rean-api/worker.js --id=1",
    },
    {
      pid: 1342,
      user: "rean",
      cpuPercent: 3.5,
      memPercent: 8.5,
      state: "S",
      nice: 0,
      command: "node /srv/rean-api/worker.js --id=2",
    },
  ];
}

function baseBoot(): PerfBootMetrics {
  return {
    firmwareS: 3.102,
    loaderS: 2.004,
    kernelS: 3.421,
    userspaceS: 8.215,
    totalS: round2(3.102 + 2.004 + 3.421 + 8.215),
    blame: [
      { unit: "rean-api.service", seconds: 1.82 },
      { unit: "postgresql.service", seconds: 1.21 },
      { unit: "nginx.service", seconds: 0.9 },
      { unit: "redis-server.service", seconds: 0.41 },
      { unit: "systemd-journald.service", seconds: 0.3 },
    ],
    criticalChain: [
      "graphical.target @16.742s",
      "└─multi-user.target @16.740s",
      "  └─rean-api.service @14.900s +1.820s",
      "    └─postgresql.service @13.650s +1.210s",
      "      └─network-online.target @13.600s +0.004s",
    ],
  };
}

function baseApp(): PerfAppMetrics {
  return {
    rps: 150,
    p50Ms: 38,
    p95Ms: 92,
    p99Ms: 140,
    errorRatePercent: 0.1,
    workersUsed: 4,
    workersMax: 16,
    queuedRequests: 0,
    dbPoolUsed: 5,
    dbPoolMax: 20,
    cacheHitPercent: 96,
    dependencyLatencyMs: 14,
    dependencyName: "payments-svc",
  };
}

function createBaseState(): Omit<SimulatedPerfChallengeState, "scenarioId"> {
  return {
    hostname: PERF_CHALLENGE_HOST,
    user: PERF_CHALLENGE_USER,
    logicalCpus: PERF_CHALLENGE_LOGICAL_CPUS,
    clockTime: PERF_CHALLENGE_CLOCK,
    date: PERF_CHALLENGE_DATE,
    uptimeText: "up 6 days,  4:18",
    summary:
      "All four resource dimensions have spare capacity. Use this as the baseline before interpreting any incident.",
    primaryBottleneck: "none",
    optimizationApplied: false,
    cpu: {
      userPercent: 15,
      systemPercent: 5,
      idlePercent: 79,
      iowaitPercent: 1,
      stealPercent: 0,
      loadAvg: [0.62, 0.7, 0.66],
      contextSwitchesPerSec: 3800,
      runnable: 1,
      blocked: 0,
    },
    memory: {
      totalMiB: PERF_CHALLENGE_TOTAL_MIB,
      usedMiB: 2600,
      availMiB: 5200,
      buffersMiB: 180,
      cachedMiB: 1600,
      swapTotalMiB: PERF_CHALLENGE_SWAP_MIB,
      swapUsedMiB: 0,
      swapInKBs: 0,
      swapOutKBs: 0,
      swappiness: 60,
    },
    disk: {
      device: PERF_CHALLENGE_DISK,
      iops: 420,
      readMBps: 22,
      writeMBps: 15,
      latencyMs: 0.4,
      awaitMs: 0.5,
      avgQueueSz: 0.1,
      utilPercent: 6,
      usedPercent: 38,
    },
    network: {
      iface: PERF_CHALLENGE_NIC,
      ip: PERF_CHALLENGE_IP,
      gateway: PERF_CHALLENGE_GATEWAY,
      rttMs: 0.8,
      jitterMs: 0.2,
      lossPercent: 0,
      retransPerSec: 0.1,
      dnsQueryMs: 2,
      established: 120,
      timeWait: 20,
      closeWait: 2,
      rxErrors: 0,
      txErrors: 0,
      rxDropped: 0,
      txDropped: 0,
    },
    processes: baseProcesses(),
    journalLines: [
      `Dec 17 09:40:02 ${PERF_CHALLENGE_HOST} systemd[1]: Started Rean API application.`,
      `Dec 17 09:40:05 ${PERF_CHALLENGE_HOST} rean-api[1340]: listening on :3000 (4 workers ready)`,
      `Dec 17 09:41:11 ${PERF_CHALLENGE_HOST} nginx[1012]: configuration reload complete`,
      `Dec 17 09:42:00 ${PERF_CHALLENGE_HOST} rean-api[1340]: health check ok (p95=92ms)`,
    ],
    journalErrorLines: [],
    apiJournalLines: [
      `Dec 17 09:40:05 ${PERF_CHALLENGE_HOST} rean-api[1340]: listening on :3000 (4 workers ready)`,
      `Dec 17 09:42:00 ${PERF_CHALLENGE_HOST} rean-api[1340]: health check ok (p95=92ms)`,
    ],
    bootJournalLines: [
      `Dec 17 09:33:41 ${PERF_CHALLENGE_HOST} kernel: Linux version ${PERF_CHALLENGE_KERNEL} (gcc 12.3.0)`,
      `Dec 17 09:33:44 ${PERF_CHALLENGE_HOST} systemd[1]: Reached target network-online.target.`,
      `Dec 17 09:33:46 ${PERF_CHALLENGE_HOST} systemd[1]: Started PostgreSQL database server.`,
      `Dec 17 09:33:47 ${PERF_CHALLENGE_HOST} systemd[1]: Started Rean API application.`,
    ],
    dmesgLines: [
      "[    0.000000] Linux version 6.8.0-rean (gcc 12.3.0)",
      "[    3.142122] EXT4-fs (nvme0n1p1): mounted filesystem with ordered data mode",
      "[    4.882010] eth0: Link is Up - 1Gbps/Full - flow control rx/tx",
      "[    6.221847] systemd[1]: Detected architecture x86-64.",
    ],
    boot: baseBoot(),
    app: baseApp(),
  };
}

function normalizeCpuIdle(cpu: PerfCpuMetrics): void {
  cpu.idlePercent = round1(
    clamp(
      100 -
        cpu.userPercent -
        cpu.systemPercent -
        cpu.iowaitPercent -
        cpu.stealPercent,
      0,
      100,
    ),
  );
}

// ---------------------------------------------------------------------------
// Scenario overlays
// ---------------------------------------------------------------------------

function addProcess(
  state: SimulatedPerfChallengeState,
  row: PerfProcessRow,
): void {
  state.processes = [...state.processes, row];
}

function setReanServerMem(
  state: SimulatedPerfChallengeState,
  memPercent: number,
): void {
  const server = state.processes.find((p) => p.pid === 1340);
  if (server) {
    server.memPercent = memPercent;
  }
}

function applyScenario(
  state: SimulatedPerfChallengeState,
  id: PerfChallengeScenarioId,
): void {
  switch (id) {
    case "baseline":
      return;

    case "cpu-bound":
    case "load-saturation":
    case "opt-cpu-before": {
      state.cpu.userPercent = id === "load-saturation" ? 90 : 92;
      state.cpu.systemPercent = 6;
      state.cpu.iowaitPercent = 1;
      state.cpu.loadAvg =
        id === "load-saturation" ? [7.6, 7.1, 6.2] : [3.9, 3.4, 2.7];
      state.cpu.contextSwitchesPerSec = 21000;
      state.cpu.runnable = id === "load-saturation" ? 9 : 6;
      normalizeCpuIdle(state.cpu);
      addProcess(state, {
        pid: 4120,
        user: "rean",
        cpuPercent: 288.0,
        memPercent: 6.0,
        state: "R",
        nice: 0,
        command: "node /srv/rean-api/report-build.js --full",
      });
      for (const p of state.processes) {
        if (p.pid === 1341 || p.pid === 1342) {
          p.state = "R";
          p.cpuPercent = round1(p.cpuPercent * 2.2);
        }
      }
      state.app.p50Ms = 120;
      state.app.p95Ms = 760;
      state.app.p99Ms = 1180;
      state.app.rps = 92;
      state.app.queuedRequests = 34;
      state.app.errorRatePercent = 1.4;
      state.primaryBottleneck = "cpu";
      state.summary =
        id === "load-saturation"
          ? "Load average (7.6) is far above the 4 logical CPUs and the run queue is long, while idle is near zero — classic CPU saturation."
          : "User CPU is pinned near 92% with a long run queue. A report-build job is consuming multiple cores — a CPU-bound bottleneck.";
      return;
    }

    case "opt-cpu-after": {
      // Same host as opt-cpu-before, after a renice/throttle of the offender.
      state.cpu.userPercent = 34;
      state.cpu.systemPercent = 6;
      state.cpu.iowaitPercent = 1;
      state.cpu.loadAvg = [1.3, 2.2, 2.5];
      state.cpu.contextSwitchesPerSec = 7200;
      state.cpu.runnable = 2;
      normalizeCpuIdle(state.cpu);
      addProcess(state, {
        pid: 4120,
        user: "rean",
        cpuPercent: 58.0,
        memPercent: 6.0,
        state: "S",
        nice: 10,
        command: "node /srv/rean-api/report-build.js --full",
      });
      state.app.p50Ms = 44;
      state.app.p95Ms = 150;
      state.app.p99Ms = 240;
      state.app.rps = 148;
      state.app.queuedRequests = 1;
      state.app.errorRatePercent = 0.2;
      state.optimizationApplied = true;
      state.primaryBottleneck = "cpu";
      state.summary =
        "After renicing the report-build job to nice 10, load and p95 dropped sharply while interactive request throughput recovered — a successful, targeted optimization.";
      return;
    }

    case "io-wait": {
      state.cpu.userPercent = 18;
      state.cpu.systemPercent = 7;
      state.cpu.iowaitPercent = 46;
      state.cpu.loadAvg = [4.3, 3.9, 3.1];
      state.cpu.runnable = 1;
      state.cpu.blocked = 3;
      normalizeCpuIdle(state.cpu);
      state.disk.iops = 5200;
      state.disk.readMBps = 40;
      state.disk.writeMBps = 210;
      state.disk.latencyMs = 34;
      state.disk.awaitMs = 38;
      state.disk.avgQueueSz = 14.2;
      state.disk.utilPercent = 98;
      addProcess(state, {
        pid: 5210,
        user: "rean",
        cpuPercent: 3.0,
        memPercent: 4.0,
        state: "D",
        nice: 0,
        command: "node /srv/rean-api/export-dump.js",
      });
      state.app.p95Ms = 980;
      state.app.p99Ms = 1700;
      state.app.rps = 70;
      state.primaryBottleneck = "disk";
      state.summary =
        "CPU idle is modest but I/O wait is ~46% with a blocked (D-state) writer. The disk is saturated — an I/O-bound bottleneck, not a CPU one.";
      return;
    }

    case "disk-latency": {
      state.cpu.userPercent = 22;
      state.cpu.systemPercent = 6;
      state.cpu.iowaitPercent = 22;
      state.cpu.loadAvg = [2.6, 2.4, 2.0];
      state.cpu.blocked = 2;
      normalizeCpuIdle(state.cpu);
      state.disk.iops = 1400;
      state.disk.readMBps = 28;
      state.disk.writeMBps = 90;
      state.disk.latencyMs = 26;
      state.disk.awaitMs = 29;
      state.disk.avgQueueSz = 7.8;
      state.disk.utilPercent = 71;
      addProcess(state, {
        pid: 5210,
        user: "rean",
        cpuPercent: 2.0,
        memPercent: 4.0,
        state: "D",
        nice: 0,
        command: "node /srv/rean-api/export-dump.js",
      });
      state.app.p95Ms = 540;
      state.app.p99Ms = 900;
      state.primaryBottleneck = "disk";
      state.summary =
        "Disk await (~29ms) and queue depth are high while throughput is moderate — the device is latency-bound, so each I/O waits in a deep queue.";
      return;
    }

    case "memory-pressure": {
      state.cpu.userPercent = 30;
      state.cpu.systemPercent = 10;
      state.cpu.iowaitPercent = 7;
      state.cpu.loadAvg = [2.3, 2.0, 1.7];
      normalizeCpuIdle(state.cpu);
      state.memory.usedMiB = 7680;
      state.memory.availMiB = 320;
      state.memory.buffersMiB = 40;
      state.memory.cachedMiB = 300;
      state.memory.swapUsedMiB = 140;
      state.memory.swapInKBs = 60;
      state.memory.swapOutKBs = 90;
      setReanServerMem(state, 58);
      state.app.p95Ms = 820;
      state.app.p99Ms = 1300;
      state.app.rps = 86;
      state.app.errorRatePercent = 2.1;
      state.journalErrorLines = [
        `Dec 17 09:41:40 ${PERF_CHALLENGE_HOST} rean-api[1340]: WARN heap usage 92% — GC pauses increasing`,
      ];
      state.primaryBottleneck = "memory";
      state.summary =
        "Available memory is only ~320 MiB and cache has collapsed while the app RSS grew — real memory pressure with the start of swap activity.";
      return;
    }

    case "swap-thrash": {
      state.cpu.userPercent = 24;
      state.cpu.systemPercent = 14;
      state.cpu.iowaitPercent = 30;
      state.cpu.loadAvg = [5.4, 4.8, 3.9];
      state.cpu.blocked = 2;
      normalizeCpuIdle(state.cpu);
      state.memory.usedMiB = 7900;
      state.memory.availMiB = 180;
      state.memory.buffersMiB = 20;
      state.memory.cachedMiB = 150;
      state.memory.swapUsedMiB = 1820;
      state.memory.swapInKBs = 5200;
      state.memory.swapOutKBs = 4800;
      state.memory.swappiness = 80;
      state.disk.iops = 3100;
      state.disk.latencyMs = 16;
      state.disk.awaitMs = 18;
      state.disk.avgQueueSz = 9.0;
      state.disk.utilPercent = 82;
      setReanServerMem(state, 60);
      state.app.p95Ms = 2600;
      state.app.p99Ms = 4200;
      state.app.rps = 38;
      state.app.errorRatePercent = 6.4;
      state.journalErrorLines = [
        `Dec 17 09:41:30 ${PERF_CHALLENGE_HOST} kernel: rean-api invoked oom-aware reclaim; heavy swap-in/out`,
      ];
      state.primaryBottleneck = "memory";
      state.summary =
        "Swap in/out are both in the thousands of KB/s and I/O wait is high — the host is thrashing. Disabling swap or dropping caches would not fix the memory shortfall.";
      return;
    }

    case "process-storm": {
      state.cpu.userPercent = 86;
      state.cpu.systemPercent = 10;
      state.cpu.iowaitPercent = 1;
      state.cpu.loadAvg = [12.4, 10.1, 6.8];
      state.cpu.contextSwitchesPerSec = 48000;
      state.cpu.runnable = 14;
      normalizeCpuIdle(state.cpu);
      for (let i = 0; i < 10; i++) {
        addProcess(state, {
          pid: 6000 + i,
          user: "rean",
          cpuPercent: round1(70 - i * 2),
          memPercent: 2.0,
          state: "R",
          nice: 0,
          command: `node /srv/rean-api/jobs/fanout.js --shard=${i}`,
        });
      }
      state.app.p95Ms = 1100;
      state.app.rps = 60;
      state.app.queuedRequests = 80;
      state.primaryBottleneck = "cpu";
      state.summary =
        "Dozens of runnable fanout workers pushed the run queue past 14 and context switches above 48k/s — a process storm saturating all cores.";
      return;
    }

    case "network-latency": {
      state.cpu.userPercent = 14;
      state.cpu.systemPercent = 5;
      state.cpu.iowaitPercent = 1;
      state.cpu.loadAvg = [0.8, 0.9, 0.85];
      normalizeCpuIdle(state.cpu);
      state.network.rttMs = 182;
      state.network.jitterMs = 41;
      state.network.lossPercent = 2.6;
      state.network.retransPerSec = 46;
      state.network.established = 410;
      state.network.timeWait = 220;
      state.network.rxDropped = 180;
      state.network.txDropped = 90;
      state.app.p95Ms = 1350;
      state.app.p99Ms = 2100;
      state.app.rps = 64;
      state.app.errorRatePercent = 4.2;
      state.app.dependencyLatencyMs = 620;
      state.journalErrorLines = [
        `Dec 17 09:41:44 ${PERF_CHALLENGE_HOST} rean-api[1340]: WARN upstream payments-svc timeout (attempt 3/3)`,
      ];
      state.apiJournalLines = [
        ...state.apiJournalLines,
        `Dec 17 09:41:44 ${PERF_CHALLENGE_HOST} rean-api[1340]: WARN upstream payments-svc timeout (attempt 3/3)`,
      ];
      state.primaryBottleneck = "network";
      state.summary =
        "CPU, memory, and disk are calm, but RTT (~182ms), jitter, loss, and retransmits are high — request time is dominated by the network path and a slow upstream.";
      return;
    }

    case "dns-delay": {
      state.cpu.userPercent = 14;
      state.cpu.systemPercent = 5;
      state.cpu.loadAvg = [0.9, 0.95, 0.9];
      normalizeCpuIdle(state.cpu);
      state.network.rttMs = 1.0;
      state.network.jitterMs = 0.3;
      state.network.lossPercent = 0;
      state.network.dnsQueryMs = 860;
      state.app.p95Ms = 980;
      state.app.p99Ms = 1500;
      state.app.rps = 96;
      state.app.dependencyLatencyMs = 880;
      state.journalErrorLines = [
        `Dec 17 09:41:50 ${PERF_CHALLENGE_HOST} rean-api[1340]: WARN name resolution for payments-svc.internal took 861ms`,
      ];
      state.primaryBottleneck = "network";
      state.summary =
        "Ping RTT to the gateway is fast, yet DNS lookups take ~860ms. The latency is in name resolution, not the data path — fix the resolver, not the link.";
      return;
    }

    case "log-oom": {
      state.cpu.userPercent = 26;
      state.cpu.systemPercent = 9;
      state.cpu.iowaitPercent = 6;
      state.cpu.loadAvg = [2.8, 2.5, 2.1];
      normalizeCpuIdle(state.cpu);
      state.memory.usedMiB = 7200;
      state.memory.availMiB = 520;
      state.memory.cachedMiB = 360;
      state.memory.swapUsedMiB = 900;
      state.memory.swapInKBs = 400;
      state.memory.swapOutKBs = 600;
      state.app.p95Ms = 640;
      state.app.errorRatePercent = 3.0;
      state.journalErrorLines = [
        `Dec 17 09:40:58 ${PERF_CHALLENGE_HOST} kernel: Out of memory: Killed process 4120 (report-build.js) total-vm:5120000kB`,
        `Dec 17 09:40:58 ${PERF_CHALLENGE_HOST} systemd[1]: rean-report.service: Main process exited, code=killed, status=9/KILL`,
      ];
      state.dmesgLines = [
        ...state.dmesgLines,
        "[1298442.113201] report-build.js invoked oom-killer: gfp_mask=0x100cca, order=0",
        "[1298442.113640] Out of memory: Killed process 4120 (report-build.js) total-vm:5120000kB, anon-rss:4980000kB",
      ];
      state.primaryBottleneck = "memory";
      state.summary =
        "The kernel's OOM killer terminated a runaway report-build process. The log evidence points to a memory root cause; the API errors are a downstream symptom.";
      return;
    }

    case "boot-slow": {
      state.uptimeText = "up 3 min";
      state.boot = {
        firmwareS: 3.102,
        loaderS: 2.004,
        kernelS: 3.421,
        userspaceS: 58.42,
        totalS: round2(3.102 + 2.004 + 3.421 + 58.42),
        blame: [
          { unit: "rean-api.service", seconds: 42.31 },
          { unit: "rean-warmup.service", seconds: 15.9 },
          { unit: "postgresql.service", seconds: 1.21 },
          { unit: "nginx.service", seconds: 0.9 },
          { unit: "redis-server.service", seconds: 0.41 },
        ],
        criticalChain: [
          "graphical.target @67.95s",
          "└─multi-user.target @67.94s",
          "  └─rean-api.service @25.60s +42.310s",
          "    └─rean-warmup.service @9.68s +15.900s",
          "      └─network-online.target @9.60s +0.070s",
        ],
      };
      state.bootJournalLines = [
        ...state.bootJournalLines,
        `Dec 17 09:40:08 ${PERF_CHALLENGE_HOST} rean-api[1340]: warmup: preloading cache (this is slow)`,
        `Dec 17 09:40:50 ${PERF_CHALLENGE_HOST} systemd[1]: rean-api.service: start operation timed out branches retried`,
      ];
      state.primaryBottleneck = "application";
      state.summary =
        "Userspace boot took ~58s. systemd-analyze blame and the critical chain both point at rean-api.service (and its warmup) as the dominant startup delay.";
      return;
    }

    case "app-pool-exhaust": {
      state.cpu.userPercent = 20;
      state.cpu.systemPercent = 5;
      state.cpu.loadAvg = [1.4, 1.5, 1.3];
      normalizeCpuIdle(state.cpu);
      state.app.workersUsed = 16;
      state.app.workersMax = 16;
      state.app.queuedRequests = 140;
      state.app.p50Ms = 180;
      state.app.p95Ms = 1400;
      state.app.p99Ms = 2200;
      state.app.rps = 95;
      state.app.errorRatePercent = 2.6;
      state.app.dbPoolUsed = 9;
      state.app.cacheHitPercent = 90;
      state.journalErrorLines = [
        `Dec 17 09:41:20 ${PERF_CHALLENGE_HOST} rean-api[1340]: WARN worker pool saturated (16/16), queue depth 140`,
      ];
      state.primaryBottleneck = "application";
      state.summary =
        "Host CPU and memory are fine, but every worker is busy (16/16) and the request queue is deep. The limit is application concurrency, not host resources.";
      return;
    }

    case "app-db-slow": {
      state.cpu.userPercent = 18;
      state.cpu.systemPercent = 5;
      state.cpu.loadAvg = [1.1, 1.2, 1.1];
      normalizeCpuIdle(state.cpu);
      state.app.p50Ms = 160;
      state.app.p95Ms = 1600;
      state.app.p99Ms = 2600;
      state.app.rps = 72;
      state.app.errorRatePercent = 3.4;
      state.app.dbPoolUsed = 20;
      state.app.dbPoolMax = 20;
      state.app.cacheHitPercent = 61;
      state.app.dependencyLatencyMs = 540;
      state.app.dependencyName = "postgresql";
      const pg = state.processes.find((p) => p.pid === 980);
      if (pg) {
        pg.state = "D";
        pg.cpuPercent = 9.0;
        pg.command =
          "postgres: rean-api rean 192.168.1.20(54322) SELECT (slow)";
      }
      state.journalErrorLines = [
        `Dec 17 09:41:12 ${PERF_CHALLENGE_HOST} rean-api[1340]: ERROR db query exceeded 5000ms (connection pool 20/20)`,
      ];
      state.apiJournalLines = [
        ...state.apiJournalLines,
        `Dec 17 09:41:12 ${PERF_CHALLENGE_HOST} rean-api[1340]: ERROR db query exceeded 5000ms (connection pool 20/20)`,
      ];
      state.primaryBottleneck = "application";
      state.summary =
        "Workers wait on a fully-used DB pool (20/20) with slow queries and a low cache hit ratio. The bottleneck is the database dependency, not host CPU.";
      return;
    }

    case "incident-a": {
      // Resource pressure: high load, memory pressure, some iowait.
      state.cpu.userPercent = 42;
      state.cpu.systemPercent = 12;
      state.cpu.iowaitPercent = 18;
      state.cpu.loadAvg = [7.2, 6.4, 5.1];
      state.cpu.runnable = 5;
      state.cpu.blocked = 3;
      normalizeCpuIdle(state.cpu);
      state.memory.usedMiB = 7720;
      state.memory.availMiB = 300;
      state.memory.buffersMiB = 30;
      state.memory.cachedMiB = 260;
      state.memory.swapUsedMiB = 980;
      state.memory.swapInKBs = 1600;
      state.memory.swapOutKBs = 1400;
      state.memory.swappiness = 70;
      state.disk.iops = 2200;
      state.disk.latencyMs = 12;
      state.disk.awaitMs = 14;
      state.disk.avgQueueSz = 6.0;
      state.disk.utilPercent = 68;
      setReanServerMem(state, 56);
      state.app.p95Ms = 1800;
      state.app.rps = 55;
      state.app.errorRatePercent = 5.0;
      state.journalErrorLines = [
        `Dec 17 09:41:35 ${PERF_CHALLENGE_HOST} kernel: swap activity high; reclaim pressure elevated`,
        `Dec 17 09:41:36 ${PERF_CHALLENGE_HOST} rean-api[1340]: WARN heap usage 90%, GC pauses rising`,
      ];
      state.primaryBottleneck = "memory";
      state.summary =
        "Incident A: load is ~7 on 4 CPUs with only ~300 MiB available and active swap-in/out. The leading cause is memory pressure cascading into load and I/O wait.";
      return;
    }

    case "incident-b": {
      // Healthy CPU/mem, network + db dependency slow.
      state.cpu.userPercent = 16;
      state.cpu.systemPercent = 5;
      state.cpu.iowaitPercent = 1;
      state.cpu.loadAvg = [0.9, 1.0, 0.95];
      normalizeCpuIdle(state.cpu);
      state.memory.usedMiB = 2800;
      state.memory.availMiB = 5000;
      state.network.rttMs = 164;
      state.network.jitterMs = 36;
      state.network.lossPercent = 1.8;
      state.network.retransPerSec = 32;
      state.network.dnsQueryMs = 40;
      state.network.established = 360;
      state.network.timeWait = 180;
      state.app.p50Ms = 150;
      state.app.p95Ms = 1500;
      state.app.p99Ms = 2400;
      state.app.rps = 70;
      state.app.errorRatePercent = 4.0;
      state.app.dbPoolUsed = 18;
      state.app.dependencyLatencyMs = 560;
      state.journalErrorLines = [
        `Dec 17 09:41:40 ${PERF_CHALLENGE_HOST} rean-api[1340]: WARN upstream payments-svc slow (p95=1500ms), retrying`,
      ];
      state.apiJournalLines = [
        ...state.apiJournalLines,
        `Dec 17 09:41:40 ${PERF_CHALLENGE_HOST} rean-api[1340]: WARN upstream payments-svc slow (p95=1500ms), retrying`,
      ];
      state.primaryBottleneck = "network";
      state.summary =
        "Incident B: host CPU and memory are healthy, but network RTT/loss are high and the DB/dependency is slow, driving app p95 up. The bottleneck is external, not local resources.";
      return;
    }

    case "incident-c": {
      // Combined: inefficient app + contention + slow dependency.
      state.cpu.userPercent = 58;
      state.cpu.systemPercent = 9;
      state.cpu.iowaitPercent = 12;
      state.cpu.loadAvg = [4.9, 4.3, 3.6];
      state.cpu.runnable = 4;
      state.cpu.blocked = 2;
      normalizeCpuIdle(state.cpu);
      state.memory.usedMiB = 5600;
      state.memory.availMiB = 1800;
      state.memory.cachedMiB = 700;
      state.disk.iops = 1800;
      state.disk.latencyMs = 10;
      state.disk.awaitMs = 12;
      state.disk.avgQueueSz = 4.5;
      state.disk.utilPercent = 55;
      state.network.rttMs = 48;
      state.network.jitterMs = 10;
      state.network.lossPercent = 0.6;
      state.network.retransPerSec = 9;
      addProcess(state, {
        pid: 4120,
        user: "rean",
        cpuPercent: 150.0,
        memPercent: 10.0,
        state: "R",
        nice: 0,
        command: "node /srv/rean-api/report-build.js --full",
      });
      state.app.p50Ms = 220;
      state.app.p95Ms = 2400;
      state.app.p99Ms = 3800;
      state.app.rps = 48;
      state.app.errorRatePercent = 7.2;
      state.app.workersUsed = 15;
      state.app.dbPoolUsed = 19;
      state.app.cacheHitPercent = 58;
      state.app.dependencyLatencyMs = 430;
      state.journalErrorLines = [
        `Dec 17 09:41:05 ${PERF_CHALLENGE_HOST} rean-api[1340]: WARN worker pool near saturation (15/16)`,
        `Dec 17 09:41:12 ${PERF_CHALLENGE_HOST} rean-api[1340]: ERROR db query exceeded 4000ms (pool 19/20)`,
      ];
      state.primaryBottleneck = "mixed";
      state.summary =
        "Incident C: an inefficient report-build job adds CPU and I/O contention while the DB dependency is slow and cache hit is low. Several factors interact — isolate the dominant one before stacking fixes.";
      return;
    }

    default: {
      const _exhaustive: never = id;
      void _exhaustive;
      return;
    }
  }
}

export function createInitialPerfChallengeState(
  scenarioId: PerfChallengeScenarioId = "baseline",
): SimulatedPerfChallengeState {
  const base = createBaseState();
  const state: SimulatedPerfChallengeState = {
    scenarioId,
    ...base,
    cpu: {
      ...base.cpu,
      loadAvg: [...base.cpu.loadAvg] as [number, number, number],
    },
    memory: { ...base.memory },
    disk: { ...base.disk },
    network: { ...base.network },
    processes: base.processes.map((p) => ({ ...p })),
    journalLines: [...base.journalLines],
    journalErrorLines: [...base.journalErrorLines],
    apiJournalLines: [...base.apiJournalLines],
    bootJournalLines: [...base.bootJournalLines],
    dmesgLines: [...base.dmesgLines],
    boot: {
      ...base.boot,
      blame: base.boot.blame.map((b) => ({ ...b })),
      criticalChain: [...base.boot.criticalChain],
    },
    app: { ...base.app },
  };
  applyScenario(state, scenarioId);
  return state;
}

export function resetPerfChallengeState(
  scenarioId: PerfChallengeScenarioId,
): SimulatedPerfChallengeState {
  return createInitialPerfChallengeState(scenarioId);
}

// ---------------------------------------------------------------------------
// Terminal prompt + command formatting
// ---------------------------------------------------------------------------

export function formatPerfChallengePrompt(): string {
  return `${PERF_CHALLENGE_USER}@${PERF_CHALLENGE_HOST}:~$`;
}

function loadAvgText(state: SimulatedPerfChallengeState): string {
  return state.cpu.loadAvg.map((n) => n.toFixed(2)).join(", ");
}

function formatWhoami(): string[] {
  return [PERF_CHALLENGE_USER];
}

function formatHostname(): string[] {
  return [PERF_CHALLENGE_HOST];
}

function formatNproc(state: SimulatedPerfChallengeState): string[] {
  return [String(state.logicalCpus), "(simulated nproc)"];
}

function formatUptime(state: SimulatedPerfChallengeState): string[] {
  return [
    ` ${state.clockTime} ${state.uptimeText},  2 users,  load average: ${loadAvgText(state)}`,
    "(simulated uptime — fictional host)",
  ];
}

function formatTop(state: SimulatedPerfChallengeState): string[] {
  const total = state.processes.length + 118;
  const running = state.cpu.runnable;
  const lines = [
    `top - ${state.clockTime} ${state.uptimeText},  2 users,  load average: ${loadAvgText(state)}`,
    `Tasks: ${total} total,   ${running} running, ${total - running} sleeping,   0 stopped,   0 zombie`,
    `%Cpu(s): ${state.cpu.userPercent.toFixed(1)} us, ${state.cpu.systemPercent.toFixed(1)} sy,  0.0 ni, ${state.cpu.idlePercent.toFixed(1)} id, ${state.cpu.iowaitPercent.toFixed(1)} wa,  0.0 hi,  0.0 si, ${state.cpu.stealPercent.toFixed(1)} st`,
    `MiB Mem : ${pad(state.memory.totalMiB, 8)} total, ${pad(state.memory.availMiB, 8)} free, ${pad(state.memory.usedMiB, 8)} used, ${pad(state.memory.buffersMiB + state.memory.cachedMiB, 8)} buff/cache`,
    `MiB Swap: ${pad(state.memory.swapTotalMiB, 8)} total, ${pad(state.memory.swapTotalMiB - state.memory.swapUsedMiB, 8)} free, ${pad(state.memory.swapUsedMiB, 8)} used. ${pad(state.memory.availMiB, 8)} avail Mem`,
    "",
    `${pad("PID", 6)} ${padEnd("USER", 9)} ${pad("NI", 3)} ${pad("S", 2)} ${pad("%CPU", 6)} ${pad("%MEM", 6)}  COMMAND`,
  ];
  const sorted = [...state.processes].sort(
    (a, b) => b.cpuPercent - a.cpuPercent,
  );
  for (const p of sorted.slice(0, 12)) {
    lines.push(
      `${pad(p.pid, 6)} ${padEnd(p.user, 9)} ${pad(p.nice, 3)} ${pad(p.state, 2)} ${pad(p.cpuPercent.toFixed(1), 6)} ${pad(p.memPercent.toFixed(1), 6)}  ${p.command}`,
    );
  }
  lines.push("", "(simulated top — not live host data)");
  return lines;
}

function formatPs(
  state: SimulatedPerfChallengeState,
  sortMem: boolean,
): string[] {
  const lines = ["USER         PID %CPU %MEM    VSZ   RSS S  NI COMMAND"];
  const sorted = [...state.processes].sort((a, b) =>
    sortMem ? b.memPercent - a.memPercent : b.cpuPercent - a.cpuPercent,
  );
  for (const p of sorted) {
    const rss = Math.round(p.memPercent * 81.92 * 1024);
    const vsz = rss + 240000;
    lines.push(
      `${padEnd(p.user, 9)} ${pad(p.pid, 5)} ${pad(p.cpuPercent.toFixed(1), 4)} ${pad(p.memPercent.toFixed(1), 4)} ${pad(vsz, 7)} ${pad(rss, 6)} ${pad(p.state, 1)} ${pad(p.nice, 3)} ${p.command}`,
    );
  }
  lines.push("", "(simulated ps aux — fictional process table)");
  return lines;
}

function formatFree(
  state: SimulatedPerfChallengeState,
  human: boolean,
): string[] {
  const m = state.memory;
  const free = Math.max(0, m.totalMiB - m.usedMiB - m.buffersMiB - m.cachedMiB);
  const fmt = (mib: number): string =>
    human ? `${(mib / 1024).toFixed(1)}Gi` : String(mib);
  const w = human ? 9 : 10;
  return [
    `               ${pad("total", w)} ${pad("used", w)} ${pad("free", w)} ${pad("shared", w)} ${pad("buff/cache", w)} ${pad("available", w)}`,
    `Mem:           ${pad(fmt(m.totalMiB), w)} ${pad(fmt(m.usedMiB), w)} ${pad(fmt(free), w)} ${pad(human ? "48Mi" : 48, w)} ${pad(fmt(m.buffersMiB + m.cachedMiB), w)} ${pad(fmt(m.availMiB), w)}`,
    `Swap:          ${pad(fmt(m.swapTotalMiB), w)} ${pad(fmt(m.swapUsedMiB), w)} ${pad(fmt(m.swapTotalMiB - m.swapUsedMiB), w)}`,
    "",
    `(simulated free${human ? " -h" : ""} — not live host memory)`,
  ];
}

function formatVmstat(state: SimulatedPerfChallengeState): string[] {
  const c = state.cpu;
  const m = state.memory;
  return [
    "procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----",
    " r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st",
    ` ${pad(c.runnable, 2)} ${pad(c.blocked, 2)} ${pad(m.swapUsedMiB * 1024, 6)} ${pad(m.availMiB * 1024, 6)} ${pad(m.buffersMiB * 1024, 5)} ${pad(m.cachedMiB * 1024, 6)} ${pad(m.swapInKBs, 4)} ${pad(m.swapOutKBs, 4)} ${pad(Math.round(state.disk.readMBps * 1024), 5)} ${pad(Math.round(state.disk.writeMBps * 1024), 5)} ${pad(Math.round(c.contextSwitchesPerSec / 12), 4)} ${pad(c.contextSwitchesPerSec, 5)} ${pad(Math.round(c.userPercent), 2)} ${pad(Math.round(c.systemPercent), 2)} ${pad(Math.round(c.idlePercent), 2)} ${pad(Math.round(c.iowaitPercent), 2)} ${pad(Math.round(c.stealPercent), 2)}`,
    "",
    "(simulated vmstat — educational overview only)",
  ];
}

function formatMpstat(state: SimulatedPerfChallengeState): string[] {
  const c = state.cpu;
  return [
    `Linux ${PERF_CHALLENGE_KERNEL} (${PERF_CHALLENGE_HOST}) \t${state.date} \t_x86_64_\t(${state.logicalCpus} CPU)`,
    "",
    `${state.clockTime}     CPU    %usr   %nice    %sys %iowait    %irq   %soft  %steal   %idle`,
    `${state.clockTime}     all   ${pad(c.userPercent.toFixed(2), 6)}    0.00   ${pad(c.systemPercent.toFixed(2), 5)}  ${pad(c.iowaitPercent.toFixed(2), 6)}    0.05    0.15  ${pad(c.stealPercent.toFixed(2), 6)}  ${pad(c.idlePercent.toFixed(2), 6)}`,
    "",
    "(simulated mpstat — per-CPU averages)",
  ];
}

function formatIostat(state: SimulatedPerfChallengeState): string[] {
  const d = state.disk;
  const c = state.cpu;
  return [
    `Linux ${PERF_CHALLENGE_KERNEL} (${PERF_CHALLENGE_HOST}) \t${state.date} \t_x86_64_\t(${state.logicalCpus} CPU)`,
    "",
    "avg-cpu:  %user   %nice %system %iowait  %steal   %idle",
    `          ${pad(c.userPercent.toFixed(2), 5)}    0.00  ${pad(c.systemPercent.toFixed(2), 5)}  ${pad(c.iowaitPercent.toFixed(2), 5)}    ${pad(c.stealPercent.toFixed(2), 4)}  ${pad(c.idlePercent.toFixed(2), 5)}`,
    "",
    "Device            r/s     w/s     rkB/s     wkB/s  aqu-sz  await  %util",
    `${padEnd(d.device, 10)} ${pad((d.iops * 0.35).toFixed(1), 7)} ${pad((d.iops * 0.65).toFixed(1), 7)} ${pad((d.readMBps * 1024).toFixed(1), 9)} ${pad((d.writeMBps * 1024).toFixed(1), 9)} ${pad(d.avgQueueSz.toFixed(2), 6)} ${pad(d.awaitMs.toFixed(2), 6)} ${pad(d.utilPercent.toFixed(1), 6)}`,
    "",
    "(simulated iostat -x — educational data only)",
  ];
}

function formatIotop(state: SimulatedPerfChallengeState): string[] {
  const writer = state.processes.find(
    (p) => p.state === "D" || p.command.includes("export-dump"),
  );
  const lines = [
    `Total DISK READ: ${state.disk.readMBps.toFixed(2)} M/s | Total DISK WRITE: ${state.disk.writeMBps.toFixed(2)} M/s`,
    "",
    "  TID  PRIO  USER     DISK READ   DISK WRITE   IO>    COMMAND",
  ];
  if (writer) {
    lines.push(
      ` ${pad(writer.pid, 5)}  be/4  ${padEnd(writer.user, 8)} 0.00 B/s   ${(state.disk.writeMBps * 0.7).toFixed(2)} M/s  ${(state.disk.utilPercent * 0.6).toFixed(1)} %  ${writer.command}`,
    );
  }
  lines.push(
    ` 1340  be/4  rean     0.00 B/s   ${(state.disk.writeMBps * 0.1).toFixed(2)} M/s  ${(state.disk.utilPercent * 0.1).toFixed(1)} %  node /srv/rean-api/server.js`,
    "",
    "(simulated iotop — fictional I/O by process)",
  );
  return lines;
}

function formatDf(): string[] {
  return [
    "Filesystem      Size  Used Avail Use% Mounted on",
    "/dev/nvme0n1p1   40G   15G   23G  40% /",
    "/dev/nvme0n1p2  120G   58G   56G  51% /var",
    "tmpfs           4.0G     0  4.0G   0% /dev/shm",
    "",
    "(simulated df -h — fictional filesystems)",
  ];
}

function formatDu(pathArg: string): string[] {
  const path = pathArg || ".";
  const sizes: Record<string, string> = {
    "/var/log": "3.6G",
    "/var": "58G",
    "/srv/rean-api": "1.4G",
    "/srv/rean-api/releases": "980M",
    ".": "212M",
  };
  const size = sizes[path] ?? "84M";
  return [`${size}\t${path}`, "(simulated du -sh — fictional usage)"];
}

function formatSsSummary(state: SimulatedPerfChallengeState): string[] {
  const n = state.network;
  const total = n.established + n.timeWait + n.closeWait + 30;
  return [
    "Total: 640",
    `TCP:   ${total} (estab ${n.established}, closed 30, orphaned 0, timewait ${n.timeWait}, closewait ${n.closeWait})`,
    "",
    "Transport Total     IP        IPv6",
    `TCP\t  ${total}\t  ${total - 8}\t  8`,
    "",
    "(simulated ss -s — fictional socket summary)",
  ];
}

function formatSsTan(state: SimulatedPerfChallengeState): string[] {
  const lines = [
    `${padEnd("State", 10)} ${pad("Recv-Q", 7)} ${pad("Send-Q", 7)} Local Address:Port      Peer Address:Port`,
    `${padEnd("LISTEN", 10)} ${pad(0, 7)} ${pad(0, 7)} 0.0.0.0:3000            0.0.0.0:*`,
    `${padEnd("LISTEN", 10)} ${pad(0, 7)} ${pad(0, 7)} 0.0.0.0:80              0.0.0.0:*`,
    `${padEnd("LISTEN", 10)} ${pad(0, 7)} ${pad(0, 7)} 127.0.0.1:5432          0.0.0.0:*`,
  ];
  const congested = state.network.retransPerSec > 5;
  const rows = Math.min(
    6,
    Math.max(2, Math.round(state.network.established / 70)),
  );
  for (let i = 0; i < rows; i++) {
    const backlog = congested && i < 2;
    lines.push(
      `${padEnd("ESTAB", 10)} ${pad(backlog ? 128 : 0, 7)} ${pad(backlog ? 64 : 0, 7)} ${PERF_CHALLENGE_IP}:3000       10.0.2.${20 + i}:5${100 + i}`,
    );
  }
  lines.push("", "(simulated ss -tan — fictional TCP table)");
  return lines;
}

function formatIpLink(state: SimulatedPerfChallengeState): string[] {
  const n = state.network;
  return [
    "1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN",
    "    RX: bytes  packets  errors  dropped  overrun  mcast",
    "        984000    12000       0        0        0      0",
    `2: ${n.iface}: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP`,
    "    RX: bytes  packets  errors  dropped  overrun  mcast",
    `        ${pad(84000000, 10)} ${pad(920000, 8)} ${pad(n.rxErrors, 7)} ${pad(n.rxDropped, 8)}       0      0`,
    "    TX: bytes  packets  errors  dropped  carrier  collsns",
    `        ${pad(78000000, 10)} ${pad(880000, 8)} ${pad(n.txErrors, 7)} ${pad(n.txDropped, 8)}       0        0`,
    "",
    "(simulated ip -s link — fictional counters)",
  ];
}

function formatIpAddr(state: SimulatedPerfChallengeState): string[] {
  const n = state.network;
  return [
    "1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536",
    "    inet 127.0.0.1/8 scope host lo",
    `2: ${n.iface}: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP`,
    `    link/ether 52:54:00:a1:b2:c3 brd ff:ff:ff:ff:ff:ff`,
    `    inet ${n.ip}/24 brd 192.168.1.255 scope global ${n.iface}`,
    "",
    "(simulated ip addr)",
  ];
}

function formatIpRoute(state: SimulatedPerfChallengeState): string[] {
  const n = state.network;
  return [
    `default via ${n.gateway} dev ${n.iface} proto static metric 100`,
    `192.168.1.0/24 dev ${n.iface} proto kernel scope link src ${n.ip}`,
    "",
    "(simulated ip route)",
  ];
}

function formatJournal(
  state: SimulatedPerfChallengeState,
  args: string[],
): string[] {
  const joined = args.join(" ");
  if (
    joined.includes("-p err") ||
    joined.includes("-p 3") ||
    joined.includes("priority=err")
  ) {
    if (state.journalErrorLines.length === 0) {
      return ["-- No error-priority entries in this simulated window --"];
    }
    return [...state.journalErrorLines, "", "(simulated journalctl -p err)"];
  }
  if (joined.includes("-u rean-api") || joined.includes("rean-api")) {
    return [...state.apiJournalLines, "", "(simulated journalctl -u rean-api)"];
  }
  if (args.includes("-b") || joined.includes("--boot")) {
    return [...state.bootJournalLines, "", "(simulated journalctl -b)"];
  }
  return [
    ...state.journalLines,
    ...state.journalErrorLines,
    "",
    "(simulated journalctl — recent fictional entries)",
  ];
}

function formatDmesg(state: SimulatedPerfChallengeState): string[] {
  return [...state.dmesgLines, "", "(simulated dmesg — fictional ring buffer)"];
}

const SERVICE_META: Record<string, { description: string; enabled: boolean }> =
  {
    "rean-api": { description: "Rean API application", enabled: true },
    postgresql: { description: "PostgreSQL database server", enabled: true },
    nginx: { description: "nginx web server", enabled: true },
    redis: { description: "Redis in-memory cache", enabled: true },
    "redis-server": { description: "Redis in-memory cache", enabled: true },
    ssh: { description: "OpenSSH server daemon", enabled: true },
  };

function formatSystemctlStatus(
  state: SimulatedPerfChallengeState,
  unitRaw: string,
): string[] {
  const unit = unitRaw.replace(/\.service$/, "").toLowerCase();
  const meta = SERVICE_META[unit];
  if (!meta) {
    return [
      `Unit ${unitRaw} could not be found in this learning terminal.`,
      "Try: rean-api, postgresql, nginx, redis, ssh.",
    ];
  }
  const svcCpu =
    unit === "rean-api"
      ? state.processes
          .filter((p) => p.command.includes("/srv/rean-api/"))
          .reduce((sum, p) => sum + p.cpuPercent, 0)
      : unit === "postgresql"
        ? (state.processes.find((p) => p.pid === 980)?.cpuPercent ?? 2)
        : 0.6;
  const extra: string[] = [];
  if (unit === "rean-api") {
    extra.push(
      `   Tasks: ${state.app.workersUsed + 2} (workers ${state.app.workersUsed}/${state.app.workersMax})`,
      `  Metric: rps=${state.app.rps} p95=${state.app.p95Ms}ms errors=${state.app.errorRatePercent}% (simulated)`,
    );
  }
  return [
    `● ${unit}.service - ${meta.description}`,
    `     Loaded: loaded (/lib/systemd/system/${unit}.service; ${meta.enabled ? "enabled" : "disabled"}; preset: enabled)`,
    `     Active: active (running) since ${state.date} 03:24:01`,
    `   Memory: ${unit === "rean-api" ? "1.8G" : unit === "postgresql" ? "640M" : "96M"} (simulated)`,
    `      CPU: ${svcCpu.toFixed(1)}% (simulated)`,
    ...extra,
    "",
    "(simulated systemctl status — not host systemd)",
  ];
}

function formatSystemdAnalyze(
  state: SimulatedPerfChallengeState,
  args: string[],
): string[] {
  const sub = args[0]?.toLowerCase() ?? "";
  if (sub === "blame") {
    const lines = state.boot.blame.map(
      (b) =>
        `${pad(b.seconds >= 1 ? `${b.seconds.toFixed(3)}s` : `${Math.round(b.seconds * 1000)}ms`, 12)} ${b.unit}`,
    );
    lines.push(
      "",
      "(simulated systemd-analyze blame — fictional startup times)",
    );
    return lines;
  }
  if (sub === "critical-chain") {
    return [
      "The time when unit became active or started is printed after the '@' character.",
      "The time the unit took to start is printed after the '+' character.",
      "",
      ...state.boot.criticalChain,
      "",
      "(simulated systemd-analyze critical-chain)",
    ];
  }
  const b = state.boot;
  return [
    `Startup finished in ${b.firmwareS.toFixed(3)}s (firmware) + ${b.loaderS.toFixed(3)}s (loader) + ${b.kernelS.toFixed(3)}s (kernel) + ${b.userspaceS.toFixed(3)}s (userspace) = ${b.totalS.toFixed(3)}s`,
    `multi-user.target reached after ${b.userspaceS.toFixed(3)}s in userspace.`,
    "",
    "(simulated systemd-analyze — educational only)",
  ];
}

function formatPing(
  state: SimulatedPerfChallengeState,
  args: string[],
): string[] {
  const target =
    args.find((a) => !a.startsWith("-") && !/^\d+$/.test(a)) ??
    state.network.gateway;
  const n = state.network;
  const base = n.rttMs;
  const jitter = n.jitterMs;
  const samples = [
    base,
    base + jitter * 0.6,
    base - jitter * 0.4,
    base + jitter,
  ];
  const lines = [`PING ${target} (${target}) 56(84) bytes of data.`];
  samples.forEach((rtt, i) => {
    lines.push(
      `64 bytes from ${target}: icmp_seq=${i + 1} ttl=64 time=${Math.max(0.1, round2(rtt))} ms`,
    );
  });
  const min = round2(Math.max(0.1, base - jitter * 0.4));
  const max = round2(base + jitter);
  const avg = round2(base + jitter * 0.3);
  lines.push(
    "",
    `--- ${target} ping statistics ---`,
    `4 packets transmitted, ${n.lossPercent > 0 ? 3 : 4} received, ${n.lossPercent.toFixed(1)}% packet loss, time 3004ms`,
    `rtt min/avg/max/mdev = ${min}/${avg}/${max}/${round2(jitter)} ms`,
    "",
    "(simulated ping — fictional network path)",
  );
  return lines;
}

function formatDig(
  state: SimulatedPerfChallengeState,
  args: string[],
): string[] {
  const name =
    args.find(
      (a) => !a.startsWith("@") && !a.startsWith("-") && a.includes("."),
    ) ?? "payments-svc.internal";
  const q = state.network.dnsQueryMs;
  return [
    `; <<>> DiG 9.18 <<>> ${name}`,
    ";; global options: +cmd",
    ";; Got answer:",
    ";; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 42317",
    "",
    ";; QUESTION SECTION:",
    `;${name}.\t\tIN\tA`,
    "",
    ";; ANSWER SECTION:",
    `${name}.\t30\tIN\tA\t10.0.2.40`,
    "",
    `;; Query time: ${Math.round(q)} msec`,
    `;; SERVER: ${state.network.gateway}#53(${state.network.gateway})`,
    "",
    "(simulated dig — fictional DNS timing)",
  ];
}

const HELP_OUTPUT: readonly string[] = [
  "Available performance-challenge commands (all simulated on rean-perf-01):",
  "",
  "  whoami / hostname / nproc   Identity and CPU count",
  "  uptime                      Load averages and uptime",
  "  top                         CPU/memory overview and processes",
  "  ps aux [--sort=-%cpu|-%mem] Process table",
  "  free [-h]                   Memory and swap",
  "  vmstat                      CPU / memory / swap / I/O summary",
  "  mpstat                      Per-CPU average stats",
  "  iostat                      Block device + CPU stats",
  "  iotop                       I/O by process (fictional)",
  "  df -h / du -sh [path]       Filesystem capacity / directory usage",
  "  ss -s / ss -tan             Socket summary / TCP table",
  "  ip -s link / ip addr / ip route   Interface counters / addresses / routes",
  "  journalctl [-p err|-u rean-api|-b]   systemd journal",
  "  dmesg                       Kernel ring buffer",
  "  systemctl status UNIT       Service status (rean-api, postgresql, nginx, redis)",
  "  systemd-analyze [blame|critical-chain]   Boot timing",
  "  ping [host]                 ICMP latency to the gateway/host",
  "  dig [name]                  DNS resolution timing",
  "  clear / help                Clear screen / show this help",
];

const UNSUPPORTED: readonly string[] = [
  "Command not available in this performance learning terminal.",
  'Try "help" to see available commands.',
];

export const DEFAULT_PERF_CHALLENGE_SUGGESTIONS: readonly string[] = [
  "uptime",
  "top",
  "free -h",
  "vmstat",
  "iostat",
  "ss -s",
  "journalctl -p err",
  "systemd-analyze blame",
  "help",
];

function tokenize(input: string): string[] {
  return input.trim().split(/\s+/).filter(Boolean);
}

export function simulatePerfChallengeCommand(
  input: string,
  state: SimulatedPerfChallengeState,
): SimulatePerfChallengeResult {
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
  if (cmd === "whoami") {
    return { result: { kind: "output", lines: formatWhoami() }, state };
  }
  if (cmd === "hostname") {
    return { result: { kind: "output", lines: formatHostname() }, state };
  }
  if (cmd === "nproc") {
    return { result: { kind: "output", lines: formatNproc(state) }, state };
  }
  if (cmd === "uptime") {
    return { result: { kind: "output", lines: formatUptime(state) }, state };
  }
  if (cmd === "top") {
    return { result: { kind: "output", lines: formatTop(state) }, state };
  }
  if (cmd === "ps") {
    const sortMem =
      joined.includes("--sort=-%mem") || joined.includes("--sort=-pmem");
    return {
      result: { kind: "output", lines: formatPs(state, sortMem) },
      state,
    };
  }
  if (cmd === "free") {
    const human = rest.includes("-h") || joined.includes("-h");
    return {
      result: { kind: "output", lines: formatFree(state, human) },
      state,
    };
  }
  if (cmd === "vmstat") {
    return { result: { kind: "output", lines: formatVmstat(state) }, state };
  }
  if (cmd === "mpstat") {
    return { result: { kind: "output", lines: formatMpstat(state) }, state };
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
    if (
      rest.includes("-tan") ||
      joined.includes("-tan") ||
      rest.includes("-tn")
    ) {
      return { result: { kind: "output", lines: formatSsTan(state) }, state };
    }
    return { result: { kind: "output", lines: formatSsSummary(state) }, state };
  }
  if (cmd === "ip") {
    if (rest[0] === "route" || rest.includes("route")) {
      return { result: { kind: "output", lines: formatIpRoute(state) }, state };
    }
    if (rest.includes("addr") || rest.includes("a")) {
      return { result: { kind: "output", lines: formatIpAddr(state) }, state };
    }
    if (rest.includes("-s") || rest[0] === "-s") {
      return { result: { kind: "output", lines: formatIpLink(state) }, state };
    }
    return {
      result: {
        kind: "output",
        lines: [
          'Try "ip -s link", "ip addr", or "ip route".',
          "(simulated ip)",
        ],
      },
      state,
    };
  }
  if (cmd === "journalctl") {
    return {
      result: { kind: "output", lines: formatJournal(state, rest) },
      state,
    };
  }
  if (cmd === "dmesg") {
    return { result: { kind: "output", lines: formatDmesg(state) }, state };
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
          'Try "systemctl status rean-api" (or postgresql, nginx, redis).',
        ],
      },
      state,
    };
  }
  if (cmd === "systemd-analyze") {
    return {
      result: { kind: "output", lines: formatSystemdAnalyze(state, rest) },
      state,
    };
  }
  if (cmd === "ping") {
    return {
      result: { kind: "output", lines: formatPing(state, rest) },
      state,
    };
  }
  if (cmd === "dig" || cmd === "nslookup" || cmd === "host") {
    return { result: { kind: "output", lines: formatDig(state, rest) }, state };
  }

  return { result: { kind: "output", lines: [...UNSUPPORTED] }, state };
}
