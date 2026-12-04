/**
 * Frontend-only logs and performance diagnosis simulation for Stage 05 Lesson 8.
 * Never executes real shell commands, never reads host /var/log, never accesses
 * the systemd journal or kernel messages. All data is fictional and in-memory.
 */

import type { SimulateResult } from "@/lib/simulate-terminal-command";

export const SIMULATED_LOGPERF_USER = "bunsal";
export const SIMULATED_LOGPERF_HOST = "logperf-lab";

/** Deterministic simulated “now” for filters (not the host clock). */
export const SIMULATED_LOGPERF_NOW = {
  dateLabel: "Dec 04",
  isoDate: "2026-12-04",
  minutes: 14 * 60 + 30, // 14:30
} as const;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type LogPerfSeverity =
  "emerg" | "alert" | "crit" | "err" | "warning" | "notice" | "info" | "debug";

export type LogPerfSource =
  | "journal"
  | "kernel"
  | "syslog"
  | "auth"
  | "application"
  | "database"
  | "metric";

export type LogPerfCategory =
  | "oom"
  | "disk"
  | "filesystem"
  | "network"
  | "service"
  | "application"
  | "database"
  | "auth"
  | "boot"
  | "resource"
  | "general";

export type LogPerfScenarioId =
  | "healthy"
  | "memory-exhaustion"
  | "disk-io-errors"
  | "service-restart-loop"
  | "network-timeout"
  | "database-slow"
  | "mixed";

export type LogEntry = {
  id: string;
  /** Minutes since midnight on the simulated day. */
  minutes: number;
  time: string;
  severity: LogPerfSeverity;
  source: LogPerfSource;
  service: string;
  process: string;
  message: string;
  category: LogPerfCategory;
  /** Optional path this line also appears in for cat/tail/grep. */
  filePath?: string;
};

export type TimelineEventKind =
  "observed" | "symptom" | "suspected" | "confirmed";

export type TimelineEvent = {
  id: string;
  minutes: number;
  time: string;
  label: string;
  detail: string;
  source: LogPerfSource;
  kind: TimelineEventKind;
  relatedLogIds: readonly string[];
};

export type MetricSnapshot = {
  time: string;
  cpuPercent: number;
  memAvailMiB: number;
  swapUsedMiB: number;
  diskAwaitMs: number;
  netRetransmits: number;
  appResponseMs: number;
};

export type SimulatedLogPerfState = {
  scenarioId: LogPerfScenarioId;
  hostname: string;
  clockTime: string;
};

export type SimulateLogPerfResult = {
  result: SimulateResult;
  state: SimulatedLogPerfState;
};

export type LogPerfScenarioMeta = {
  id: LogPerfScenarioId;
  label: string;
  symptom: string;
  rootCause: string;
};

export type ReportEvidenceItem = {
  id: string;
  time: string;
  severity: LogPerfSeverity;
  service: string;
  message: string;
  category: LogPerfCategory;
  isSymptom: boolean;
  isLikelyCause: boolean;
};

export type ReportRootCauseOption = {
  id: string;
  label: string;
  correct: boolean;
};

export type ReportNextActionOption = {
  id: string;
  label: string;
  correct: boolean;
};

// ---------------------------------------------------------------------------
// Severity helpers
// ---------------------------------------------------------------------------

export const SEVERITY_RANK: Record<LogPerfSeverity, number> = {
  emerg: 0,
  alert: 1,
  crit: 2,
  err: 3,
  warning: 4,
  notice: 5,
  info: 6,
  debug: 7,
};

export const SEVERITY_LABELS: Record<LogPerfSeverity, string> = {
  emerg: "emergency",
  alert: "alert",
  crit: "critical",
  err: "error",
  warning: "warning",
  notice: "notice",
  info: "info",
  debug: "debug",
};

const PRIORITY_ALIASES: Record<string, LogPerfSeverity> = {
  emerg: "emerg",
  emergency: "emerg",
  "0": "emerg",
  alert: "alert",
  "1": "alert",
  crit: "crit",
  critical: "crit",
  "2": "crit",
  err: "err",
  error: "err",
  "3": "err",
  warning: "warning",
  warn: "warning",
  "4": "warning",
  notice: "notice",
  "5": "notice",
  info: "info",
  "6": "info",
  debug: "debug",
  "7": "debug",
};

const SINCE_PRESETS: Record<string, number> = {
  today: 0,
  "1 hour ago": SIMULATED_LOGPERF_NOW.minutes - 60,
  "30 minutes ago": SIMULATED_LOGPERF_NOW.minutes - 30,
  "2 hours ago": SIMULATED_LOGPERF_NOW.minutes - 120,
};

// ---------------------------------------------------------------------------
// Scenario metadata
// ---------------------------------------------------------------------------

export const LOGPERF_SCENARIOS: readonly LogPerfScenarioMeta[] = [
  {
    id: "healthy",
    label: "Healthy Baseline",
    symptom: "Services stable; routine info/notice messages only.",
    rootCause: "Normal operations — no performance incident.",
  },
  {
    id: "memory-exhaustion",
    label: "Memory Exhaustion",
    symptom: "App slows, then OOM killer terminates a process.",
    rootCause: "Memory pressure culminating in OOM kill of api-worker.",
  },
  {
    id: "disk-io-errors",
    label: "Disk I/O Errors",
    symptom: "Slow responses with storage warnings and high await.",
    rootCause: "Storage I/O errors and elevated disk latency.",
  },
  {
    id: "service-restart-loop",
    label: "Service Restart Loop",
    symptom: "Application repeatedly fails and restarts.",
    rootCause: "nginx misconfiguration causing restart loop.",
  },
  {
    id: "network-timeout",
    label: "Network Timeout",
    symptom: "Intermittent request failures and connection timeouts.",
    rootCause: "Interface resets and TCP connection failures.",
  },
  {
    id: "database-slow",
    label: "Database Performance",
    symptom: "App latency rises; DB shows slow queries / delays.",
    rootCause: "Slow PostgreSQL queries delaying the application.",
  },
  {
    id: "mixed",
    label: "Mixed Incident",
    symptom: "Multiple warnings and symptoms appear together.",
    rootCause:
      "Primary memory pressure; secondary disk and restart noise complicate the picture.",
  },
] as const;

export function isLogPerfScenarioId(value: string): value is LogPerfScenarioId {
  return LOGPERF_SCENARIOS.some((s) => s.id === value);
}

export function getLogPerfScenarioMeta(
  id: LogPerfScenarioId,
): LogPerfScenarioMeta {
  return LOGPERF_SCENARIOS.find((s) => s.id === id) ?? LOGPERF_SCENARIOS[0]!;
}

// ---------------------------------------------------------------------------
// Shared log catalog (explorer + terminal)
// ---------------------------------------------------------------------------

function entry(
  partial: Omit<LogEntry, "process"> & { process?: string },
): LogEntry {
  return {
    process: partial.process ?? partial.service,
    ...partial,
  };
}

/** Baseline + incident logs used by the interactive explorer. */
export const LOG_EXPLORER_ENTRIES: readonly LogEntry[] = [
  entry({
    id: "e01",
    minutes: 12 * 60 + 0,
    time: "12:00:01",
    severity: "info",
    source: "journal",
    service: "systemd",
    message: "Started Multi-User System.",
    category: "boot",
    filePath: "/var/log/syslog",
  }),
  entry({
    id: "e02",
    minutes: 12 * 60 + 5,
    time: "12:05:14",
    severity: "info",
    source: "journal",
    service: "nginx",
    message: "nginx worker process started",
    category: "service",
    filePath: "/var/log/nginx/error.log",
  }),
  entry({
    id: "e03",
    minutes: 12 * 60 + 10,
    time: "12:10:22",
    severity: "info",
    source: "application",
    service: "api-worker",
    message: "Request handler ready on :8080",
    category: "application",
    filePath: "/var/log/app/api.log",
  }),
  entry({
    id: "e04",
    minutes: 12 * 60 + 20,
    time: "12:20:03",
    severity: "info",
    source: "database",
    service: "postgresql",
    message: "database system is ready to accept connections",
    category: "database",
    filePath: "/var/log/postgresql/postgresql.log",
  }),
  entry({
    id: "e05",
    minutes: 13 * 60 + 0,
    time: "13:00:11",
    severity: "notice",
    source: "auth",
    service: "sshd",
    message: "Accepted publickey for bunsal from 10.0.0.42",
    category: "auth",
    filePath: "/var/log/auth.log",
  }),
  entry({
    id: "e06",
    minutes: 13 * 60 + 15,
    time: "13:15:40",
    severity: "warning",
    source: "application",
    service: "api-worker",
    message: "Response time p95 rose to 850ms (baseline 120ms)",
    category: "application",
    filePath: "/var/log/app/api.log",
  }),
  entry({
    id: "e07",
    minutes: 13 * 60 + 18,
    time: "13:18:02",
    severity: "warning",
    source: "journal",
    service: "systemd",
    message: "Memory pressure detected on host logperf-lab",
    category: "resource",
    filePath: "/var/log/syslog",
  }),
  entry({
    id: "e08",
    minutes: 13 * 60 + 22,
    time: "13:22:44",
    severity: "warning",
    source: "kernel",
    service: "kernel",
    message: "Memory cgroup out of memory: Kill process 4210 (api-worker)",
    category: "oom",
    filePath: "/var/log/kern.log",
  }),
  entry({
    id: "e09",
    minutes: 13 * 60 + 22,
    time: "13:22:45",
    severity: "err",
    source: "kernel",
    service: "kernel",
    message:
      "Out of memory: Killed process 4210 (api-worker) total-vm:3145728kB",
    category: "oom",
    filePath: "/var/log/dmesg",
  }),
  entry({
    id: "e10",
    minutes: 13 * 60 + 23,
    time: "13:23:01",
    severity: "err",
    source: "application",
    service: "api-worker",
    message: "Worker terminated unexpectedly (signal 9)",
    category: "application",
    filePath: "/var/log/app/api.log",
  }),
  entry({
    id: "e11",
    minutes: 13 * 60 + 30,
    time: "13:30:18",
    severity: "warning",
    source: "kernel",
    service: "kernel",
    message: "blk_update_request: I/O error, dev sda, sector 8847360",
    category: "disk",
    filePath: "/var/log/kern.log",
  }),
  entry({
    id: "e12",
    minutes: 13 * 60 + 31,
    time: "13:31:05",
    severity: "warning",
    source: "kernel",
    service: "kernel",
    message: "EXT4-fs warning (device sda1): ext4_end_bio: I/O error 10",
    category: "filesystem",
    filePath: "/var/log/kern.log",
  }),
  entry({
    id: "e13",
    minutes: 13 * 60 + 32,
    time: "13:32:40",
    severity: "err",
    source: "application",
    service: "api-worker",
    message: "Disk write failed for session store: EIO",
    category: "application",
    filePath: "/var/log/app/api.log",
  }),
  entry({
    id: "e14",
    minutes: 13 * 60 + 40,
    time: "13:40:02",
    severity: "err",
    source: "journal",
    service: "nginx",
    message: "nginx.service: Failed with result 'exit-code'.",
    category: "service",
    filePath: "/var/log/syslog",
  }),
  entry({
    id: "e15",
    minutes: 13 * 60 + 40,
    time: "13:40:03",
    severity: "err",
    source: "application",
    service: "nginx",
    message: "emerg: invalid directive in /etc/nginx/nginx.conf:42",
    category: "service",
    filePath: "/var/log/nginx/error.log",
  }),
  entry({
    id: "e16",
    minutes: 13 * 60 + 41,
    time: "13:41:03",
    severity: "warning",
    source: "journal",
    service: "systemd",
    message: "nginx.service: Scheduled restart job, restart counter is at 3.",
    category: "service",
    filePath: "/var/log/syslog",
  }),
  entry({
    id: "e17",
    minutes: 13 * 60 + 42,
    time: "13:42:03",
    severity: "err",
    source: "journal",
    service: "nginx",
    message: "nginx.service: Failed with result 'exit-code'.",
    category: "service",
    filePath: "/var/log/syslog",
  }),
  entry({
    id: "e18",
    minutes: 13 * 60 + 43,
    time: "13:43:03",
    severity: "warning",
    source: "journal",
    service: "systemd",
    message: "nginx.service: Scheduled restart job, restart counter is at 4.",
    category: "service",
    filePath: "/var/log/syslog",
  }),
  entry({
    id: "e19",
    minutes: 13 * 60 + 50,
    time: "13:50:11",
    severity: "warning",
    source: "kernel",
    service: "kernel",
    message: "eth0: Link is Down",
    category: "network",
    filePath: "/var/log/kern.log",
  }),
  entry({
    id: "e20",
    minutes: 13 * 60 + 50,
    time: "13:50:14",
    severity: "warning",
    source: "kernel",
    service: "kernel",
    message: "eth0: Link is Up - 1Gbps/Full - flow control off",
    category: "network",
    filePath: "/var/log/kern.log",
  }),
  entry({
    id: "e21",
    minutes: 13 * 60 + 51,
    time: "13:51:22",
    severity: "err",
    source: "application",
    service: "api-worker",
    message: "Upstream connect timeout to 10.0.0.55:5432 after 3000ms",
    category: "network",
    filePath: "/var/log/app/api.log",
  }),
  entry({
    id: "e22",
    minutes: 13 * 60 + 52,
    time: "13:52:08",
    severity: "warning",
    source: "journal",
    service: "systemd-networkd",
    message: "eth0: Connection timed out waiting for DHCPACK",
    category: "network",
    filePath: "/var/log/syslog",
  }),
  entry({
    id: "e23",
    minutes: 14 * 60 + 0,
    time: "14:00:05",
    severity: "warning",
    source: "database",
    service: "postgresql",
    message: "duration: 4821.332 ms  statement: SELECT * FROM orders WHERE ...",
    category: "database",
    filePath: "/var/log/postgresql/postgresql.log",
  }),
  entry({
    id: "e24",
    minutes: 14 * 60 + 1,
    time: "14:01:18",
    severity: "warning",
    source: "database",
    service: "postgresql",
    message: "could not receive data from client: Connection timed out",
    category: "database",
    filePath: "/var/log/postgresql/postgresql.log",
  }),
  entry({
    id: "e25",
    minutes: 14 * 60 + 2,
    time: "14:02:44",
    severity: "err",
    source: "application",
    service: "api-worker",
    message: "Database query exceeded 5s timeout on /api/orders",
    category: "application",
    filePath: "/var/log/app/api.log",
  }),
  entry({
    id: "e26",
    minutes: 14 * 60 + 5,
    time: "14:05:01",
    severity: "info",
    source: "journal",
    service: "cron",
    message: "Started hourly metrics collection job",
    category: "general",
    filePath: "/var/log/syslog",
  }),
  entry({
    id: "e27",
    minutes: 14 * 60 + 10,
    time: "14:10:33",
    severity: "warning",
    source: "application",
    service: "api-worker",
    message: "Thread pool saturation: 48/48 workers busy",
    category: "resource",
    filePath: "/var/log/app/api.log",
  }),
  entry({
    id: "e28",
    minutes: 14 * 60 + 12,
    time: "14:12:09",
    severity: "crit",
    source: "kernel",
    service: "kernel",
    message: "Buddy info: Node 0, zone Normal free pages critically low",
    category: "oom",
    filePath: "/var/log/dmesg",
  }),
  entry({
    id: "e29",
    minutes: 14 * 60 + 15,
    time: "14:15:50",
    severity: "notice",
    source: "syslog",
    service: "rsyslogd",
    message: "Log rotation completed for /var/log/syslog",
    category: "general",
    filePath: "/var/log/syslog",
  }),
  entry({
    id: "e30",
    minutes: 14 * 60 + 20,
    time: "14:20:17",
    severity: "debug",
    source: "application",
    service: "api-worker",
    message: "Cache miss rate 0.42 for session keys",
    category: "application",
    filePath: "/var/log/app/api.log",
  }),
] as const;

const SCENARIO_LOG_IDS: Record<LogPerfScenarioId, readonly string[]> = {
  healthy: ["e01", "e02", "e03", "e04", "e05", "e26", "e29", "e30"],
  "memory-exhaustion": [
    "e01",
    "e02",
    "e03",
    "e06",
    "e07",
    "e08",
    "e09",
    "e10",
    "e27",
    "e28",
  ],
  "disk-io-errors": ["e01", "e02", "e03", "e06", "e11", "e12", "e13", "e26"],
  "service-restart-loop": [
    "e01",
    "e02",
    "e14",
    "e15",
    "e16",
    "e17",
    "e18",
    "e26",
  ],
  "network-timeout": ["e01", "e03", "e19", "e20", "e21", "e22", "e26"],
  "database-slow": ["e01", "e03", "e04", "e06", "e23", "e24", "e25", "e27"],
  mixed: [
    "e01",
    "e06",
    "e07",
    "e08",
    "e09",
    "e11",
    "e14",
    "e16",
    "e21",
    "e23",
    "e25",
    "e27",
    "e28",
  ],
};

export function getLogEntriesForScenario(
  scenarioId: LogPerfScenarioId,
): readonly LogEntry[] {
  const ids = new Set(SCENARIO_LOG_IDS[scenarioId]);
  return LOG_EXPLORER_ENTRIES.filter((e) => ids.has(e.id));
}

export function getAllExplorerEntries(): readonly LogEntry[] {
  return LOG_EXPLORER_ENTRIES;
}

// ---------------------------------------------------------------------------
// Timeline data
// ---------------------------------------------------------------------------

export const INCIDENT_TIMELINE_EVENTS: readonly TimelineEvent[] = [
  {
    id: "t01",
    minutes: 13 * 60 + 15,
    time: "13:15:40",
    label: "App p95 latency rises",
    detail: "api-worker reports p95 850ms (observed application symptom).",
    source: "application",
    kind: "symptom",
    relatedLogIds: ["e06"],
  },
  {
    id: "t02",
    minutes: 13 * 60 + 18,
    time: "13:18:02",
    label: "Memory pressure warning",
    detail: "systemd journal records memory pressure on the host.",
    source: "journal",
    kind: "observed",
    relatedLogIds: ["e07"],
  },
  {
    id: "t03",
    minutes: 13 * 60 + 20,
    time: "13:20:00",
    label: "Available memory drops",
    detail: "Metric sample: mem avail falls from 2100 MiB to 180 MiB.",
    source: "metric",
    kind: "symptom",
    relatedLogIds: [],
  },
  {
    id: "t04",
    minutes: 13 * 60 + 22,
    time: "13:22:44",
    label: "OOM killer activates",
    detail: "Kernel kills api-worker (pid 4210). Strong causal candidate.",
    source: "kernel",
    kind: "suspected",
    relatedLogIds: ["e08", "e09"],
  },
  {
    id: "t05",
    minutes: 13 * 60 + 23,
    time: "13:23:01",
    label: "Worker exit confirmed",
    detail: "Application log shows unexpected termination (signal 9).",
    source: "application",
    kind: "confirmed",
    relatedLogIds: ["e10"],
  },
  {
    id: "t06",
    minutes: 13 * 60 + 30,
    time: "13:30:18",
    label: "Disk I/O error appears",
    detail:
      "Kernel reports blk_update_request I/O error on sda — separate trail.",
    source: "kernel",
    kind: "observed",
    relatedLogIds: ["e11"],
  },
  {
    id: "t07",
    minutes: 13 * 60 + 40,
    time: "13:40:02",
    label: "nginx enters failed state",
    detail: "Service failure after OOM window — may be secondary or unrelated.",
    source: "journal",
    kind: "observed",
    relatedLogIds: ["e14", "e15"],
  },
  {
    id: "t08",
    minutes: 14 * 60 + 0,
    time: "14:00:05",
    label: "Slow DB query logged",
    detail: "PostgreSQL logs a 4.8s statement — later than the OOM chain.",
    source: "database",
    kind: "observed",
    relatedLogIds: ["e23"],
  },
  {
    id: "t09",
    minutes: 14 * 60 + 2,
    time: "14:02:44",
    label: "App DB timeout",
    detail: "Application timeout on /api/orders — symptom after DB delay.",
    source: "application",
    kind: "symptom",
    relatedLogIds: ["e25"],
  },
] as const;

export const METRIC_TIMELINE: readonly MetricSnapshot[] = [
  {
    time: "13:10",
    cpuPercent: 22,
    memAvailMiB: 2400,
    swapUsedMiB: 0,
    diskAwaitMs: 4,
    netRetransmits: 2,
    appResponseMs: 110,
  },
  {
    time: "13:15",
    cpuPercent: 35,
    memAvailMiB: 1600,
    swapUsedMiB: 64,
    diskAwaitMs: 6,
    netRetransmits: 3,
    appResponseMs: 420,
  },
  {
    time: "13:18",
    cpuPercent: 48,
    memAvailMiB: 620,
    swapUsedMiB: 312,
    diskAwaitMs: 8,
    netRetransmits: 4,
    appResponseMs: 880,
  },
  {
    time: "13:22",
    cpuPercent: 71,
    memAvailMiB: 90,
    swapUsedMiB: 980,
    diskAwaitMs: 12,
    netRetransmits: 5,
    appResponseMs: 2400,
  },
  {
    time: "13:25",
    cpuPercent: 40,
    memAvailMiB: 1100,
    swapUsedMiB: 640,
    diskAwaitMs: 9,
    netRetransmits: 4,
    appResponseMs: 600,
  },
  {
    time: "13:30",
    cpuPercent: 38,
    memAvailMiB: 1050,
    swapUsedMiB: 620,
    diskAwaitMs: 85,
    netRetransmits: 6,
    appResponseMs: 720,
  },
  {
    time: "13:50",
    cpuPercent: 30,
    memAvailMiB: 1400,
    swapUsedMiB: 400,
    diskAwaitMs: 18,
    netRetransmits: 42,
    appResponseMs: 950,
  },
  {
    time: "14:00",
    cpuPercent: 44,
    memAvailMiB: 1300,
    swapUsedMiB: 380,
    diskAwaitMs: 14,
    netRetransmits: 12,
    appResponseMs: 1800,
  },
] as const;

// ---------------------------------------------------------------------------
// Incident report exercise catalog
// ---------------------------------------------------------------------------

export const REPORT_EVIDENCE_CATALOG: readonly ReportEvidenceItem[] = [
  {
    id: "re1",
    time: "13:15:40",
    severity: "warning",
    service: "api-worker",
    message: "Response time p95 rose to 850ms (baseline 120ms)",
    category: "application",
    isSymptom: true,
    isLikelyCause: false,
  },
  {
    id: "re2",
    time: "13:18:02",
    severity: "warning",
    service: "systemd",
    message: "Memory pressure detected on host logperf-lab",
    category: "resource",
    isSymptom: false,
    isLikelyCause: true,
  },
  {
    id: "re3",
    time: "13:22:45",
    severity: "err",
    service: "kernel",
    message: "Out of memory: Killed process 4210 (api-worker)",
    category: "oom",
    isSymptom: false,
    isLikelyCause: true,
  },
  {
    id: "re4",
    time: "13:23:01",
    severity: "err",
    service: "api-worker",
    message: "Worker terminated unexpectedly (signal 9)",
    category: "application",
    isSymptom: true,
    isLikelyCause: false,
  },
  {
    id: "re5",
    time: "13:30:18",
    severity: "warning",
    service: "kernel",
    message: "blk_update_request: I/O error, dev sda, sector 8847360",
    category: "disk",
    isSymptom: false,
    isLikelyCause: false,
  },
  {
    id: "re6",
    time: "13:50:11",
    severity: "warning",
    service: "kernel",
    message: "eth0: Link is Down",
    category: "network",
    isSymptom: false,
    isLikelyCause: false,
  },
  {
    id: "re7",
    time: "14:00:05",
    severity: "warning",
    service: "postgresql",
    message: "duration: 4821.332 ms  statement: SELECT * FROM orders ...",
    category: "database",
    isSymptom: false,
    isLikelyCause: false,
  },
  {
    id: "re8",
    time: "12:05:14",
    severity: "info",
    service: "nginx",
    message: "nginx worker process started",
    category: "service",
    isSymptom: false,
    isLikelyCause: false,
  },
] as const;

export const REPORT_ROOT_CAUSE_OPTIONS: readonly ReportRootCauseOption[] = [
  {
    id: "rc-oom",
    label:
      "Memory pressure culminating in OOM kill of api-worker (primary issue in the 13:15–13:23 window)",
    correct: true,
  },
  {
    id: "rc-disk",
    label:
      "Disk I/O error at 13:30 is the sole root cause of the entire incident",
    correct: false,
  },
  {
    id: "rc-nginx-info",
    label: "nginx worker start at 12:05 proves a configuration root cause",
    correct: false,
  },
  {
    id: "rc-db-only",
    label: "A slow query at 14:00 caused the earlier OOM events",
    correct: false,
  },
] as const;

export const REPORT_NEXT_ACTION_OPTIONS: readonly ReportNextActionOption[] = [
  {
    id: "na-mem",
    label:
      "Inspect memory consumers (process RSS, cgroup limits) and confirm whether api-worker growth recurs before the next OOM",
    correct: true,
  },
  {
    id: "na-reboot",
    label: "Reboot immediately without preserving log evidence",
    correct: false,
  },
  {
    id: "na-ignore",
    label: "Ignore OOM lines because app latency eventually recovered",
    correct: false,
  },
  {
    id: "na-dns",
    label: "Tune DNS TTL exclusively — no memory investigation needed",
    correct: false,
  },
] as const;

export type IncidentReportDraft = {
  summary: string;
  affectedService: string;
  timeRange: string;
  evidenceIds: readonly string[];
  symptomIds: readonly string[];
  rootCauseId: string | null;
  reasoning: string;
  nextActionId: string | null;
};

export function buildSimulatedIncidentReport(
  draft: IncidentReportDraft,
): readonly string[] {
  const evidence = REPORT_EVIDENCE_CATALOG.filter((e) =>
    draft.evidenceIds.includes(e.id),
  ).sort((a, b) => a.time.localeCompare(b.time));
  const symptoms = REPORT_EVIDENCE_CATALOG.filter((e) =>
    draft.symptomIds.includes(e.id),
  );
  const root = REPORT_ROOT_CAUSE_OPTIONS.find(
    (o) => o.id === draft.rootCauseId,
  );
  const next = REPORT_NEXT_ACTION_OPTIONS.find(
    (o) => o.id === draft.nextActionId,
  );

  const lines = [
    "=== Simulated Performance Incident Report ===",
    `Host: ${SIMULATED_LOGPERF_HOST}`,
    `Generated: ${SIMULATED_LOGPERF_NOW.isoDate} ${SIMULATED_LOGPERF_NOW.dateLabel} (session only)`,
    "",
    "Incident summary:",
    draft.summary.trim() || "(not provided)",
    "",
    `Affected service: ${draft.affectedService.trim() || "(not provided)"}`,
    `Time range: ${draft.timeRange.trim() || "(not provided)"}`,
    "",
    "Selected evidence (chronological):",
  ];

  if (evidence.length === 0) {
    lines.push("  (none selected)");
  } else {
    for (const item of evidence) {
      lines.push(
        `  [${item.time}] ${item.severity.toUpperCase()} ${item.service}: ${item.message}`,
      );
    }
  }

  lines.push("", "Timeline:");
  if (evidence.length === 0) {
    lines.push("  (add evidence to build a timeline)");
  } else {
    for (const item of evidence) {
      lines.push(`  ${item.time} — ${item.service} (${item.category})`);
    }
  }

  lines.push("", "Performance symptoms:");
  if (symptoms.length === 0) {
    lines.push("  (none marked)");
  } else {
    for (const item of symptoms) {
      lines.push(`  - ${item.time} ${item.service}: ${item.message}`);
    }
  }

  lines.push("", "Suspected cause:");
  lines.push(`  ${root?.label ?? "(not selected)"}`);
  lines.push("", "Reasoning:");
  lines.push(`  ${draft.reasoning.trim() || "(not provided)"}`);
  lines.push("", "Recommended next action:");
  lines.push(`  ${next?.label ?? "(not selected)"}`);
  lines.push(
    "",
    "Note: This report exists only in the current lesson session. No data was written to disk.",
  );

  return lines;
}

// ---------------------------------------------------------------------------
// State / prompt
// ---------------------------------------------------------------------------

export function createInitialLogPerfState(
  scenarioId: LogPerfScenarioId = "healthy",
): SimulatedLogPerfState {
  return {
    scenarioId,
    hostname: SIMULATED_LOGPERF_HOST,
    clockTime: "14:30:00",
  };
}

export function cloneLogPerfState(
  state: SimulatedLogPerfState,
): SimulatedLogPerfState {
  return {
    scenarioId: state.scenarioId,
    hostname: state.hostname,
    clockTime: state.clockTime,
  };
}

export function formatLogPerfPrompt(): string {
  return `${SIMULATED_LOGPERF_USER}@${SIMULATED_LOGPERF_HOST}:~$`;
}

export const DEFAULT_LOGPERF_SUGGESTIONS = [
  "journalctl",
  "journalctl -p warning",
  "journalctl -u nginx",
  "journalctl -k",
  'journalctl --since "1 hour ago"',
  "journalctl -b",
  "journalctl -f",
  "dmesg",
  "tail -n 20 /var/log/syslog",
  "grep -i oom /var/log/kern.log",
  "systemctl status nginx",
  "help",
] as const;

// ---------------------------------------------------------------------------
// File contents for traditional log tools
// ---------------------------------------------------------------------------

const FILE_PATHS = [
  "/var/log/syslog",
  "/var/log/messages",
  "/var/log/auth.log",
  "/var/log/secure",
  "/var/log/kern.log",
  "/var/log/dmesg",
  "/var/log/nginx/error.log",
  "/var/log/postgresql/postgresql.log",
  "/var/log/app/api.log",
] as const;

type SimulatedLogFile = (typeof FILE_PATHS)[number];

function isSimulatedLogFile(path: string): path is SimulatedLogFile {
  return (FILE_PATHS as readonly string[]).includes(path);
}

function formatSyslogLine(e: LogEntry): string {
  return `${SIMULATED_LOGPERF_NOW.dateLabel} ${e.time} ${SIMULATED_LOGPERF_HOST} ${e.service}[${e.process === e.service ? "1" : "4210"}]: ${e.message}`;
}

function formatDmesgLine(e: LogEntry): string {
  const stamp = ((e.minutes - 12 * 60) * 60).toFixed(6);
  return `[${stamp}] ${e.message}`;
}

function linesForFile(
  path: SimulatedLogFile,
  scenarioId: LogPerfScenarioId,
): string[] {
  const entries = getLogEntriesForScenario(scenarioId);

  if (path === "/var/log/dmesg") {
    return entries
      .filter((e) => e.source === "kernel" || e.filePath === "/var/log/dmesg")
      .map(formatDmesgLine);
  }

  if (path === "/var/log/kern.log") {
    return entries
      .filter((e) => e.source === "kernel" || e.category === "oom")
      .map(formatSyslogLine);
  }

  if (path === "/var/log/auth.log" || path === "/var/log/secure") {
    return entries.filter((e) => e.source === "auth").map(formatSyslogLine);
  }

  if (path === "/var/log/nginx/error.log") {
    return entries
      .filter((e) => e.filePath === "/var/log/nginx/error.log")
      .map(formatSyslogLine);
  }

  if (path === "/var/log/postgresql/postgresql.log") {
    return entries
      .filter((e) => e.filePath === "/var/log/postgresql/postgresql.log")
      .map(formatSyslogLine);
  }

  if (path === "/var/log/app/api.log") {
    return entries
      .filter((e) => e.filePath === "/var/log/app/api.log")
      .map(formatSyslogLine);
  }

  // syslog / messages — journal-like mix excluding pure dmesg-only
  return entries
    .filter(
      (e) =>
        e.filePath === "/var/log/syslog" ||
        e.source === "journal" ||
        e.source === "syslog",
    )
    .map(formatSyslogLine);
}

function resolveFileArg(raw: string): string {
  if (raw.startsWith("/")) {
    return raw;
  }
  if (raw.startsWith("./")) {
    return `/home/${SIMULATED_LOGPERF_USER}/${raw.slice(2)}`;
  }
  return `/home/${SIMULATED_LOGPERF_USER}/${raw}`;
}

// ---------------------------------------------------------------------------
// journalctl
// ---------------------------------------------------------------------------

type JournalFilters = {
  limit: number | null;
  follow: boolean;
  unit: string | null;
  priority: LogPerfSeverity | null;
  sinceMinutes: number | null;
  bootOnly: boolean;
  kernelOnly: boolean;
};

function emptyFilters(): JournalFilters {
  return {
    limit: null,
    follow: false,
    unit: null,
    priority: null,
    sinceMinutes: null,
    bootOnly: false,
    kernelOnly: false,
  };
}

function tokenize(input: string): string[] | { error: string } {
  const tokens: string[] = [];
  let i = 0;
  const s = input.trim();

  while (i < s.length) {
    while (i < s.length && /\s/.test(s[i]!)) {
      i += 1;
    }
    if (i >= s.length) {
      break;
    }

    const ch = s[i]!;
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i += 1;
      let value = "";
      while (i < s.length && s[i] !== quote) {
        value += s[i];
        i += 1;
      }
      if (i >= s.length) {
        return { error: "Unclosed quote in command." };
      }
      i += 1;
      tokens.push(value);
      continue;
    }

    let value = "";
    while (i < s.length && !/\s/.test(s[i]!)) {
      value += s[i];
      i += 1;
    }
    tokens.push(value);
  }

  return tokens;
}

function normalizeUnit(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  return trimmed.endsWith(".service")
    ? trimmed.slice(0, -".service".length)
    : trimmed;
}

function parseJournalctlArgs(
  tokens: string[],
): JournalFilters | { error: string } {
  const filters = emptyFilters();
  let i = 1;

  while (i < tokens.length) {
    const arg = tokens[i]!;

    if (arg === "-n" || arg === "--lines") {
      const value = tokens[i + 1];
      if (!value || !/^\d+$/.test(value)) {
        return { error: "Usage: journalctl -n NUMBER" };
      }
      filters.limit = Number.parseInt(value, 10);
      i += 2;
      continue;
    }

    if (/^-n\d+$/.test(arg)) {
      filters.limit = Number.parseInt(arg.slice(2), 10);
      i += 1;
      continue;
    }

    if (arg === "-f" || arg === "--follow") {
      filters.follow = true;
      i += 1;
      continue;
    }

    if (arg === "-k" || arg === "--dmesg") {
      filters.kernelOnly = true;
      i += 1;
      continue;
    }

    if (arg === "-u" || arg === "--unit") {
      const value = tokens[i + 1];
      if (!value) {
        return { error: "Usage: journalctl -u SERVICE" };
      }
      filters.unit = normalizeUnit(value);
      i += 2;
      continue;
    }

    if (arg.startsWith("--unit=")) {
      filters.unit = normalizeUnit(arg.slice("--unit=".length));
      i += 1;
      continue;
    }

    if (arg === "-p" || arg === "--priority") {
      const value = tokens[i + 1];
      if (!value) {
        return { error: "Usage: journalctl -p PRIORITY" };
      }
      const priority = PRIORITY_ALIASES[value.toLowerCase()];
      if (!priority) {
        return {
          error: `Unknown priority: ${value}. Try err, warning, info, or debug.`,
        };
      }
      filters.priority = priority;
      i += 2;
      continue;
    }

    if (arg.startsWith("--priority=")) {
      const value = arg.slice("--priority=".length).toLowerCase();
      const priority = PRIORITY_ALIASES[value];
      if (!priority) {
        return {
          error: `Unknown priority: ${value}. Try err, warning, info, or debug.`,
        };
      }
      filters.priority = priority;
      i += 1;
      continue;
    }

    if (arg === "-b" || arg === "--boot") {
      filters.bootOnly = true;
      i += 1;
      continue;
    }

    if (arg === "--since") {
      const value = tokens[i + 1];
      if (value === undefined) {
        return {
          error:
            'Usage: journalctl --since "today" | "1 hour ago" | "30 minutes ago" | "2 hours ago"',
        };
      }
      const since = SINCE_PRESETS[value.toLowerCase()];
      if (since === undefined) {
        return {
          error: `Unsupported --since value: ${value}. Try "today", "1 hour ago", "30 minutes ago", or "2 hours ago".`,
        };
      }
      filters.sinceMinutes = since;
      i += 2;
      continue;
    }

    if (arg.startsWith("--since=")) {
      const value = arg.slice("--since=".length).replace(/^["']|["']$/g, "");
      const since = SINCE_PRESETS[value.toLowerCase()];
      if (since === undefined) {
        return {
          error: `Unsupported --since value: ${value}. Try "today", "1 hour ago", "30 minutes ago", or "2 hours ago".`,
        };
      }
      filters.sinceMinutes = since;
      i += 1;
      continue;
    }

    return {
      error: `Unsupported journalctl option: ${arg}\nTry "help" to see available commands.`,
    };
  }

  return filters;
}

function formatJournalEntry(e: LogEntry): string {
  const pid =
    e.service === "kernel"
      ? "kernel"
      : `${e.service}[${e.process === e.service ? "1" : "4210"}]`;
  return `${SIMULATED_LOGPERF_NOW.dateLabel} ${e.time} ${SIMULATED_LOGPERF_HOST} ${pid}: ${e.message}`;
}

function applyJournalFilters(
  scenarioId: LogPerfScenarioId,
  filters: JournalFilters,
): LogEntry[] {
  let entries = [...getLogEntriesForScenario(scenarioId)];

  if (filters.kernelOnly) {
    entries = entries.filter((e) => e.source === "kernel");
  }
  if (filters.unit) {
    entries = entries.filter((e) => e.service === filters.unit);
  }
  if (filters.priority) {
    entries = entries.filter(
      (e) => SEVERITY_RANK[e.severity] <= SEVERITY_RANK[filters.priority!],
    );
  }
  if (filters.sinceMinutes !== null) {
    entries = entries.filter((e) => e.minutes >= filters.sinceMinutes!);
  }
  // bootOnly keeps current-boot entries — all explorer entries are current boot
  if (filters.limit !== null) {
    entries = entries.slice(-filters.limit);
  }

  return entries;
}

function handleJournalctl(
  tokens: string[],
  state: SimulatedLogPerfState,
): SimulateLogPerfResult {
  const next = cloneLogPerfState(state);
  const parsed = parseJournalctlArgs(tokens);

  if ("error" in parsed) {
    return {
      result: { kind: "output", lines: [parsed.error] },
      state: next,
    };
  }

  if (parsed.follow) {
    const recent = applyJournalFilters(next.scenarioId, {
      ...parsed,
      follow: false,
      limit: 3,
    });
    const lines = [
      "Following journal...",
      "Waiting for new entries...",
      "",
      "-- Simulated follow mode (frontend only; no live stream) --",
    ];
    if (recent.length > 0) {
      lines.push("", "New simulated event:");
      lines.push(formatJournalEntry(recent[recent.length - 1]!));
    }
    return { result: { kind: "output", lines }, state: next };
  }

  const entries = applyJournalFilters(next.scenarioId, parsed);
  if (entries.length === 0) {
    return {
      result: { kind: "output", lines: ["-- No entries --"] },
      state: next,
    };
  }

  return {
    result: { kind: "output", lines: entries.map(formatJournalEntry) },
    state: next,
  };
}

// ---------------------------------------------------------------------------
// Other commands
// ---------------------------------------------------------------------------

function handleDmesg(
  tokens: string[],
  state: SimulatedLogPerfState,
): SimulateLogPerfResult {
  const next = cloneLogPerfState(state);
  if (tokens.length > 1) {
    return {
      result: {
        kind: "output",
        lines: ["dmesg: extra options are limited in this lab.", "Try: dmesg"],
      },
      state: next,
    };
  }
  const lines = linesForFile("/var/log/dmesg", next.scenarioId);
  return {
    result: {
      kind: "output",
      lines:
        lines.length > 0
          ? lines
          : ["-- No kernel messages in this scenario --"],
    },
    state: next,
  };
}

function handleCat(
  tokens: string[],
  state: SimulatedLogPerfState,
): SimulateLogPerfResult {
  const next = cloneLogPerfState(state);
  if (tokens.length < 2) {
    return {
      result: { kind: "output", lines: ["Usage: cat FILE"] },
      state: next,
    };
  }
  const path = resolveFileArg(tokens[1]!);
  if (!isSimulatedLogFile(path)) {
    return {
      result: {
        kind: "output",
        lines: [
          `cat: ${tokens[1]}: No such file or directory`,
          "Simulated paths: /var/log/syslog, /var/log/messages, /var/log/auth.log,",
          "/var/log/secure, /var/log/kern.log, /var/log/dmesg,",
          "/var/log/nginx/error.log, /var/log/postgresql/postgresql.log, /var/log/app/api.log",
        ],
      },
      state: next,
    };
  }
  const lines = linesForFile(path, next.scenarioId);
  return {
    result: {
      kind: "output",
      lines: lines.length > 0 ? lines : ["-- empty file --"],
    },
    state: next,
  };
}

function handleLess(
  tokens: string[],
  state: SimulatedLogPerfState,
): SimulateLogPerfResult {
  const next = cloneLogPerfState(state);
  if (tokens.length < 2) {
    return {
      result: { kind: "output", lines: ["Usage: less FILE"] },
      state: next,
    };
  }
  const path = resolveFileArg(tokens[1]!);
  if (!isSimulatedLogFile(path)) {
    return {
      result: {
        kind: "output",
        lines: [`less: ${tokens[1]}: No such file or directory`],
      },
      state: next,
    };
  }
  const lines = linesForFile(path, next.scenarioId);
  return {
    result: {
      kind: "output",
      lines: [
        `-- Simulated less (non-interactive) : ${path} --`,
        ...(lines.length > 0 ? lines : ["-- empty file --"]),
        "-- End of simulated buffer (press q would exit on a real system) --",
      ],
    },
    state: next,
  };
}

function parseLineCount(tokens: string[], flag: "-n" | "-c"): number | null {
  for (let i = 1; i < tokens.length; i += 1) {
    const arg = tokens[i]!;
    if (arg === flag || arg === `--${flag === "-n" ? "lines" : "bytes"}`) {
      const value = tokens[i + 1];
      if (value && /^\d+$/.test(value)) {
        return Number.parseInt(value, 10);
      }
    }
    if (arg.startsWith(flag) && arg.length > 2 && /^\d+$/.test(arg.slice(2))) {
      return Number.parseInt(arg.slice(2), 10);
    }
  }
  return null;
}

function fileArgFromTokens(tokens: string[]): string | null {
  for (let i = 1; i < tokens.length; i += 1) {
    const arg = tokens[i]!;
    if (arg.startsWith("-")) {
      if (
        (arg === "-n" || arg === "--lines" || arg === "-c") &&
        tokens[i + 1] &&
        /^\d+$/.test(tokens[i + 1]!)
      ) {
        i += 1;
      }
      continue;
    }
    return arg;
  }
  return null;
}

function handleHeadTail(
  command: "head" | "tail",
  tokens: string[],
  state: SimulatedLogPerfState,
): SimulateLogPerfResult {
  const next = cloneLogPerfState(state);
  const fileArg = fileArgFromTokens(tokens);
  if (!fileArg) {
    return {
      result: {
        kind: "output",
        lines: [`Usage: ${command} [-n N] FILE`],
      },
      state: next,
    };
  }
  const path = resolveFileArg(fileArg);
  if (!isSimulatedLogFile(path)) {
    return {
      result: {
        kind: "output",
        lines: [
          `${command}: cannot open '${fileArg}' for reading: No such file or directory`,
        ],
      },
      state: next,
    };
  }
  const n = parseLineCount(tokens, "-n") ?? 10;
  const lines = linesForFile(path, next.scenarioId);
  const slice =
    command === "head"
      ? lines.slice(0, n)
      : lines.slice(Math.max(0, lines.length - n));
  return {
    result: {
      kind: "output",
      lines: slice.length > 0 ? slice : ["-- empty file --"],
    },
    state: next,
  };
}

function handleGrep(
  tokens: string[],
  state: SimulatedLogPerfState,
): SimulateLogPerfResult {
  const next = cloneLogPerfState(state);
  let ignoreCase = false;
  const rest: string[] = [];

  for (let i = 1; i < tokens.length; i += 1) {
    const arg = tokens[i]!;
    if (arg === "-i") {
      ignoreCase = true;
      continue;
    }
    if (arg.startsWith("-") && arg !== "-") {
      return {
        result: {
          kind: "output",
          lines: [
            `grep: unsupported option ${arg} in this lab.`,
            "Supported: grep [-i] PATTERN FILE",
          ],
        },
        state: next,
      };
    }
    rest.push(arg);
  }

  const pattern = rest[0];
  const fileArg = rest[1];
  if (!pattern || !fileArg) {
    return {
      result: {
        kind: "output",
        lines: ["Usage: grep [-i] PATTERN FILE"],
      },
      state: next,
    };
  }

  const path = resolveFileArg(fileArg);
  if (!isSimulatedLogFile(path)) {
    return {
      result: {
        kind: "output",
        lines: [`grep: ${fileArg}: No such file or directory`],
      },
      state: next,
    };
  }

  const lines = linesForFile(path, next.scenarioId).filter((line) =>
    ignoreCase
      ? line.toLowerCase().includes(pattern.toLowerCase())
      : line.includes(pattern),
  );

  return {
    result: {
      kind: "output",
      lines: lines.length > 0 ? lines : [],
    },
    state: next,
  };
}

function handleWc(
  tokens: string[],
  state: SimulatedLogPerfState,
): SimulateLogPerfResult {
  const next = cloneLogPerfState(state);
  const fileArg = tokens.find((t, idx) => idx > 0 && !t.startsWith("-"));
  if (!fileArg) {
    return {
      result: { kind: "output", lines: ["Usage: wc [-l] FILE"] },
      state: next,
    };
  }
  const path = resolveFileArg(fileArg);
  if (!isSimulatedLogFile(path)) {
    return {
      result: {
        kind: "output",
        lines: [`wc: ${fileArg}: No such file or directory`],
      },
      state: next,
    };
  }
  const lines = linesForFile(path, next.scenarioId);
  const words = lines.join(" ").split(/\s+/).filter(Boolean).length;
  const bytes = lines.join("\n").length;
  const lineOnly = tokens.includes("-l");
  if (lineOnly) {
    return {
      result: {
        kind: "output",
        lines: [`${lines.length} ${fileArg}`],
      },
      state: next,
    };
  }
  return {
    result: {
      kind: "output",
      lines: [`${lines.length} ${words} ${bytes} ${fileArg}`],
    },
    state: next,
  };
}

function handleSort(
  tokens: string[],
  state: SimulatedLogPerfState,
): SimulateLogPerfResult {
  const next = cloneLogPerfState(state);
  const fileArg = tokens.find((t, idx) => idx > 0 && !t.startsWith("-"));
  if (!fileArg) {
    return {
      result: { kind: "output", lines: ["Usage: sort FILE"] },
      state: next,
    };
  }
  const path = resolveFileArg(fileArg);
  if (!isSimulatedLogFile(path)) {
    return {
      result: {
        kind: "output",
        lines: [`sort: ${fileArg}: No such file or directory`],
      },
      state: next,
    };
  }
  const lines = [...linesForFile(path, next.scenarioId)].sort((a, b) =>
    a.localeCompare(b),
  );
  return { result: { kind: "output", lines }, state: next };
}

function handleUniq(
  tokens: string[],
  state: SimulatedLogPerfState,
): SimulateLogPerfResult {
  const next = cloneLogPerfState(state);
  const fileArg = tokens.find((t, idx) => idx > 0 && !t.startsWith("-"));
  if (!fileArg) {
    return {
      result: {
        kind: "output",
        lines: [
          "Usage: uniq FILE",
          "Tip: In a real shell, uniq usually follows sort. Here it collapses adjacent duplicate lines in the file.",
        ],
      },
      state: next,
    };
  }
  const path = resolveFileArg(fileArg);
  if (!isSimulatedLogFile(path)) {
    return {
      result: {
        kind: "output",
        lines: [`uniq: ${fileArg}: No such file or directory`],
      },
      state: next,
    };
  }
  const input = linesForFile(path, next.scenarioId);
  const out: string[] = [];
  for (const line of input) {
    if (out.length === 0 || out[out.length - 1] !== line) {
      out.push(line);
    }
  }
  return { result: { kind: "output", lines: out }, state: next };
}

function formatServiceStatus(
  name: string,
  description: string,
  active: boolean,
  failed: boolean,
  pid: number | null,
  extraLines: readonly string[],
): string[] {
  const bullet = failed ? "○" : active ? "●" : "○";
  const activeLine = failed
    ? "     Active: failed (Result: exit-code)"
    : active
      ? "     Active: active (running)"
      : "     Active: inactive (dead)";

  return [
    `${bullet} ${name}.service - ${description}`,
    `     Loaded: loaded (enabled; vendor preset: enabled)`,
    activeLine,
    `   Main PID: ${pid ?? "-"}`,
    "",
    ...extraLines,
  ];
}

function handleSystemctl(
  tokens: string[],
  state: SimulatedLogPerfState,
): SimulateLogPerfResult {
  const next = cloneLogPerfState(state);
  if (tokens.length < 2 || tokens[1]!.toLowerCase() !== "status") {
    return {
      result: {
        kind: "output",
        lines: [
          'Only "systemctl status SERVICE" is available in this lesson terminal.',
          "Example: systemctl status nginx",
        ],
      },
      state: next,
    };
  }

  const raw = tokens[2];
  if (!raw) {
    return {
      result: { kind: "output", lines: ["Usage: systemctl status SERVICE"] },
      state: next,
    };
  }

  const service = normalizeUnit(raw);
  const scenario = next.scenarioId;

  if (service === "nginx") {
    const looping = scenario === "service-restart-loop" || scenario === "mixed";
    return {
      result: {
        kind: "output",
        lines: formatServiceStatus(
          "nginx",
          "A high performance web server",
          !looping,
          looping,
          looping ? null : 901,
          looping
            ? [
                `${SIMULATED_LOGPERF_NOW.dateLabel} 13:40:02 ${SIMULATED_LOGPERF_HOST} nginx[1401]: emerg: invalid directive`,
                `${SIMULATED_LOGPERF_NOW.dateLabel} 13:43:03 ${SIMULATED_LOGPERF_HOST} systemd[1]: nginx.service: Scheduled restart job, restart counter is at 4.`,
              ]
            : [
                `${SIMULATED_LOGPERF_NOW.dateLabel} 12:05:14 ${SIMULATED_LOGPERF_HOST} systemd[1]: Started nginx.service.`,
              ],
        ),
      },
      state: next,
    };
  }

  if (service === "api-worker" || service === "api") {
    const oom = scenario === "memory-exhaustion" || scenario === "mixed";
    return {
      result: {
        kind: "output",
        lines: formatServiceStatus(
          "api-worker",
          "Fictional API worker",
          !oom,
          oom,
          oom ? null : 4210,
          oom
            ? [
                `${SIMULATED_LOGPERF_NOW.dateLabel} 13:22:45 ${SIMULATED_LOGPERF_HOST} kernel: Out of memory: Killed process 4210 (api-worker)`,
                `${SIMULATED_LOGPERF_NOW.dateLabel} 13:23:01 ${SIMULATED_LOGPERF_HOST} systemd[1]: api-worker.service: Main process exited.`,
              ]
            : [
                `${SIMULATED_LOGPERF_NOW.dateLabel} 12:10:22 ${SIMULATED_LOGPERF_HOST} systemd[1]: Started api-worker.service.`,
              ],
        ),
      },
      state: next,
    };
  }

  if (service === "postgresql" || service === "postgres") {
    return {
      result: {
        kind: "output",
        lines: formatServiceStatus(
          "postgresql",
          "PostgreSQL RDBMS",
          true,
          false,
          1402,
          [
            `${SIMULATED_LOGPERF_NOW.dateLabel} 12:20:03 ${SIMULATED_LOGPERF_HOST} postgresql[1402]: database system is ready to accept connections`,
          ],
        ),
      },
      state: next,
    };
  }

  if (service === "ssh" || service === "sshd") {
    return {
      result: {
        kind: "output",
        lines: formatServiceStatus(
          "ssh",
          "OpenSSH server daemon",
          true,
          false,
          812,
          [
            `${SIMULATED_LOGPERF_NOW.dateLabel} 13:00:11 ${SIMULATED_LOGPERF_HOST} sshd[812]: Accepted publickey for bunsal`,
          ],
        ),
      },
      state: next,
    };
  }

  return {
    result: {
      kind: "output",
      lines: [`Unit ${service}.service could not be found.`],
    },
    state: next,
  };
}

const HELP_OUTPUT = [
  "Available commands (simulated — never touches the host):",
  "",
  "  help                              Show this help message",
  "  journalctl                        Show journal entries for the active scenario",
  "  journalctl -n N                   Last N entries",
  "  journalctl -p PRIORITY            Filter by priority (e.g. warning)",
  "  journalctl -u SERVICE             Filter by unit (nginx, api-worker, …)",
  "  journalctl -b                     Current boot logs",
  "  journalctl -k                     Kernel messages",
  "  journalctl -f                     Follow mode (simulated)",
  '  journalctl --since "VALUE"        today | 1 hour ago | 30 minutes ago | 2 hours ago',
  "  dmesg                             Kernel ring buffer (simulated)",
  "  cat FILE                          Read a simulated log file",
  "  less FILE                         Page a simulated log file (non-interactive)",
  "  head [-n N] FILE                  First N lines",
  "  tail [-n N] FILE                  Last N lines",
  "  grep [-i] PATTERN FILE            Search a simulated log file",
  "  wc [-l] FILE                      Count lines/words/bytes",
  "  sort FILE                         Sort lines",
  "  uniq FILE                         Collapse adjacent duplicates",
  "  systemctl status SERVICE          Inspect a simulated service",
  "  clear                             Clear the terminal screen",
  "",
  "Simulated log paths:",
  "  /var/log/syslog  /var/log/messages  /var/log/auth.log  /var/log/secure",
  "  /var/log/kern.log  /var/log/dmesg",
  "  /var/log/nginx/error.log  /var/log/postgresql/postgresql.log  /var/log/app/api.log",
] as const;

const UNSUPPORTED_MESSAGE = [
  "Command not available in this learning terminal.",
  'Try "help" to see available commands.',
] as const;

/**
 * Simulate a logs/performance-diagnosis command against in-memory data.
 * Never executes a real shell or reads host logs.
 */
export function simulateLogPerfCommand(
  rawInput: string,
  state: SimulatedLogPerfState,
): SimulateLogPerfResult {
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return { result: { kind: "empty" }, state: cloneLogPerfState(state) };
  }

  // Simple pipe support: cmd | grep PATTERN  and  cmd | wc -l  and  cmd | sort | uniq
  if (trimmed.includes("|")) {
    return handlePipeline(trimmed, state);
  }

  const tokensResult = tokenize(trimmed);
  if ("error" in tokensResult) {
    return {
      result: { kind: "output", lines: [tokensResult.error] },
      state: cloneLogPerfState(state),
    };
  }

  const tokens = tokensResult;
  const command = tokens[0]?.toLowerCase() ?? "";

  switch (command) {
    case "help":
      return {
        result: { kind: "output", lines: HELP_OUTPUT },
        state: cloneLogPerfState(state),
      };
    case "clear":
      return {
        result: { kind: "clear" },
        state: cloneLogPerfState(state),
      };
    case "journalctl":
      return handleJournalctl(tokens, state);
    case "dmesg":
      return handleDmesg(tokens, state);
    case "cat":
      return handleCat(tokens, state);
    case "less":
      return handleLess(tokens, state);
    case "head":
      return handleHeadTail("head", tokens, state);
    case "tail":
      return handleHeadTail("tail", tokens, state);
    case "grep":
      return handleGrep(tokens, state);
    case "wc":
      return handleWc(tokens, state);
    case "sort":
      return handleSort(tokens, state);
    case "uniq":
      return handleUniq(tokens, state);
    case "systemctl":
      return handleSystemctl(tokens, state);
    default:
      return {
        result: { kind: "output", lines: UNSUPPORTED_MESSAGE },
        state: cloneLogPerfState(state),
      };
  }
}

function handlePipeline(
  raw: string,
  state: SimulatedLogPerfState,
): SimulateLogPerfResult {
  const next = cloneLogPerfState(state);
  const parts = raw.split("|").map((p) => p.trim());
  if (parts.length < 2 || parts.some((p) => !p)) {
    return {
      result: {
        kind: "output",
        lines: ["Invalid pipeline. Example: journalctl -p err | grep nginx"],
      },
      state: next,
    };
  }

  const first = simulateLogPerfCommand(parts[0]!, next);
  if (first.result.kind !== "output") {
    return first;
  }

  let lines = [...first.result.lines];

  for (let i = 1; i < parts.length; i += 1) {
    const stageTokens = tokenize(parts[i]!);
    if ("error" in stageTokens) {
      return {
        result: { kind: "output", lines: [stageTokens.error] },
        state: next,
      };
    }
    const cmd = stageTokens[0]?.toLowerCase() ?? "";

    if (cmd === "grep") {
      let ignoreCase = false;
      const rest: string[] = [];
      for (let t = 1; t < stageTokens.length; t += 1) {
        if (stageTokens[t] === "-i") {
          ignoreCase = true;
        } else if (!stageTokens[t]!.startsWith("-")) {
          rest.push(stageTokens[t]!);
        }
      }
      const pattern = rest[0];
      if (!pattern) {
        return {
          result: { kind: "output", lines: ["Usage: … | grep [-i] PATTERN"] },
          state: next,
        };
      }
      lines = lines.filter((line) =>
        ignoreCase
          ? line.toLowerCase().includes(pattern.toLowerCase())
          : line.includes(pattern),
      );
      continue;
    }

    if (cmd === "wc") {
      if (stageTokens.includes("-l") || stageTokens.length === 1) {
        lines = [`${lines.length}`];
      } else {
        const words = lines.join(" ").split(/\s+/).filter(Boolean).length;
        const bytes = lines.join("\n").length;
        lines = [`${lines.length} ${words} ${bytes}`];
      }
      continue;
    }

    if (cmd === "sort") {
      lines = [...lines].sort((a, b) => a.localeCompare(b));
      continue;
    }

    if (cmd === "uniq") {
      const out: string[] = [];
      for (const line of lines) {
        if (out.length === 0 || out[out.length - 1] !== line) {
          out.push(line);
        }
      }
      lines = out;
      continue;
    }

    if (cmd === "head") {
      const n = parseLineCount(stageTokens, "-n") ?? 10;
      lines = lines.slice(0, n);
      continue;
    }

    if (cmd === "tail") {
      const n = parseLineCount(stageTokens, "-n") ?? 10;
      lines = lines.slice(Math.max(0, lines.length - n));
      continue;
    }

    return {
      result: {
        kind: "output",
        lines: [
          `Unsupported pipeline stage: ${cmd}`,
          "Supported after | : grep, wc, sort, uniq, head, tail",
        ],
      },
      state: next,
    };
  }

  return { result: { kind: "output", lines }, state: next };
}

/** Switch scenario while preserving host identity. */
export function setLogPerfScenario(
  state: SimulatedLogPerfState,
  scenarioId: LogPerfScenarioId,
): SimulatedLogPerfState {
  return {
    ...cloneLogPerfState(state),
    scenarioId,
  };
}
