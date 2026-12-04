/**
 * Frontend-only application performance simulation for Stage 05 Lesson 10.
 * Never executes real shell commands, never inspects host processes, sockets,
 * databases, caches, or network services. All data is fictional and in-memory.
 */

import type { SimulateResult } from "@/lib/simulate-terminal-command";

export const SIMULATED_APP_USER = "bunsal";
export const SIMULATED_APP_HOST = "applab";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type AppScenarioId =
  | "healthy"
  | "cpu-saturation"
  | "memory-pressure"
  | "thread-exhaustion"
  | "slow-database"
  | "connection-pool-exhaustion"
  | "low-cache-hit"
  | "external-api-slowdown"
  | "network-delay"
  | "high-request-volume"
  | "retry-storm"
  | "mixed-incident";

export type LifecycleStageId =
  | "client"
  | "network"
  | "app-server"
  | "worker"
  | "cache"
  | "database"
  | "external"
  | "response";

export type LifecycleStageStatus = "ok" | "delayed" | "failed";

export type RequestOutcome = "success" | "delayed" | "failed";

export type AppRequestMetrics = {
  rps: number;
  avgMs: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  errorRatePercent: number;
  timeoutRatePercent: number;
  concurrentRequests: number;
};

export type AppResourceMetrics = {
  cpuPercent: number;
  memoryMiB: number;
  memoryLimitMiB: number;
  threadCount: number;
  activeWorkers: number;
  maxWorkers: number;
  queuedRequests: number;
  openFileDescriptors: number;
  fdLimit: number;
};

export type AppDatabaseMetrics = {
  queryResponseMs: number;
  slowQueryCount: number;
  activeConnections: number;
  poolSize: number;
  poolUtilizationPercent: number;
  lockWaits: number;
};

export type AppCacheMetrics = {
  hitRatioPercent: number;
  missesPerSec: number;
  latencyMs: number;
  evictionsPerMin: number;
};

export type AppDependencyMetrics = {
  responseMs: number;
  failedRequests: number;
  timeoutCount: number;
  retryCount: number;
  name: string;
};

export type AppSystemMetrics = {
  loadAvg: readonly [number, number, number];
  memTotalMiB: number;
  memUsedMiB: number;
  memAvailMiB: number;
  swapUsedMiB: number;
  diskUsedPercent: number;
  establishedSockets: number;
  timeWaitSockets: number;
};

export type AppLifecycleStage = {
  id: LifecycleStageId;
  label: string;
  durationMs: number;
  status: LifecycleStageStatus;
  summary: string;
  detail: string;
};

export type AppLogEntry = {
  time: string;
  level: "info" | "warn" | "error";
  source: string;
  message: string;
};

export type AppProcessRow = {
  pid: number;
  user: string;
  cpuPercent: number;
  memPercent: number;
  rssMiB: number;
  state: string;
  command: string;
};

export type AppConfig = {
  workerCount: number;
  threadPoolSize: number;
  dbPoolSize: number;
  requestTimeoutMs: number;
  cacheTtlSeconds: number;
  retryLimit: number;
  maxConcurrentRequests: number;
};

export type SimulatedAppState = {
  scenarioId: AppScenarioId;
  appName: string;
  clockTime: string;
  interpretation: string;
  bottleneck: string;
  request: AppRequestMetrics;
  resources: AppResourceMetrics;
  database: AppDatabaseMetrics;
  cache: AppCacheMetrics;
  dependency: AppDependencyMetrics;
  system: AppSystemMetrics;
  lifecycle: readonly AppLifecycleStage[];
  requestOutcome: RequestOutcome;
  totalRequestMs: number;
  logs: readonly AppLogEntry[];
  processes: readonly AppProcessRow[];
  config: AppConfig;
};

export type AppScenarioMeta = {
  id: AppScenarioId;
  label: string;
  symptom: string;
  rootCause: string;
};

export type SimulateAppResult = {
  result: SimulateResult;
  state: SimulatedAppState;
};

export type ConfigSettingId =
  | "workerCount"
  | "threadPoolSize"
  | "dbPoolSize"
  | "requestTimeoutMs"
  | "cacheTtlSeconds"
  | "retryLimit"
  | "maxConcurrentRequests";

export type ConfigSettingMeta = {
  id: ConfigSettingId;
  label: string;
  description: string;
  tradeoff: string;
  min: number;
  max: number;
  step: number;
  unit: string;
};

// ---------------------------------------------------------------------------
// Scenario metadata
// ---------------------------------------------------------------------------

export const APP_SCENARIOS: readonly AppScenarioMeta[] = [
  {
    id: "healthy",
    label: "Healthy Application",
    symptom: "Stable latency, healthy cache hits, calm CPU and DB pool.",
    rootCause:
      "Balanced request load with warm cache and responsive dependencies.",
  },
  {
    id: "cpu-saturation",
    label: "CPU Saturation",
    symptom: "High process CPU and rising p95/p99 while DB looks fine.",
    rootCause: "Application workers burn CPU on request handling (CPU-bound).",
  },
  {
    id: "memory-pressure",
    label: "Memory Pressure",
    symptom: "RSS grows, available memory shrinks, latency becomes unstable.",
    rootCause:
      "Process memory pressure (investigate further before calling a leak).",
  },
  {
    id: "thread-exhaustion",
    label: "Thread / Worker Exhaustion",
    symptom: "Queued requests climb while workers stay maxed out.",
    rootCause: "Worker/thread pool saturated; new work waits in queue.",
  },
  {
    id: "slow-database",
    label: "Slow Database Queries",
    symptom: "App CPU calm, but query latency and p99 climb together.",
    rootCause: "Slow SQL / missing indexes inflate database stage time.",
  },
  {
    id: "connection-pool-exhaustion",
    label: "DB Connection Pool Exhaustion",
    symptom: "Pool at 100%, queued requests, growing wait for DB connections.",
    rootCause: "Connection pool fully utilized; requests wait for a free slot.",
  },
  {
    id: "low-cache-hit",
    label: "Low Cache Hit Ratio",
    symptom: "Cache misses rise and database query volume follows.",
    rootCause: "Cold or poorly sized cache forces more origin/DB work.",
  },
  {
    id: "external-api-slowdown",
    label: "External API Slowdown",
    symptom: "Host resources healthy; dependency latency and timeouts rise.",
    rootCause: "Downstream payment API responds slowly / times out.",
  },
  {
    id: "network-delay",
    label: "Network-Related Delay",
    symptom: "Network stage dominates request time; local CPU stays calm.",
    rootCause: "Elevated path latency between client/app or app/dependency.",
  },
  {
    id: "high-request-volume",
    label: "High Request Volume",
    symptom: "RPS spike stresses concurrency, queue depth, and mild CPU rise.",
    rootCause: "Traffic surge approaches concurrency and worker limits.",
  },
  {
    id: "retry-storm",
    label: "Retry Storm",
    symptom:
      "Retries amplify traffic, errors, and CPU after a dependency blip.",
    rootCause:
      "Aggressive retries multiply load against a struggling dependency.",
  },
  {
    id: "mixed-incident",
    label: "Mixed Application Incident",
    symptom:
      "Elevated p99, pool pressure, cache misses, and dependency retries.",
    rootCause:
      "Compounded cache inefficiency + DB pool pressure + dependency retries.",
  },
] as const;

export function isAppScenarioId(value: string): value is AppScenarioId {
  return APP_SCENARIOS.some((s) => s.id === value);
}

export function getAppScenarioMeta(id: AppScenarioId): AppScenarioMeta {
  return APP_SCENARIOS.find((s) => s.id === id) ?? APP_SCENARIOS[0]!;
}

// ---------------------------------------------------------------------------
// Lifecycle helpers
// ---------------------------------------------------------------------------

const STAGE_LABELS: Record<LifecycleStageId, string> = {
  client: "Client",
  network: "Network",
  "app-server": "Application server",
  worker: "Application worker",
  cache: "Cache",
  database: "Database",
  external: "External dependency",
  response: "Response",
};

const STAGE_DEFAULT_DETAIL: Record<LifecycleStageId, string> = {
  client: "Client prepares the request and waits for the full response.",
  network: "Packets travel between client and application (and related hops).",
  "app-server": "Reverse proxy / app process accepts and routes the request.",
  worker: "A worker thread/process executes application business logic.",
  cache: "Lookup in the application or data cache layer.",
  database: "Query execution against the primary database.",
  external: "Call to an external API or adjacent service.",
  response: "Serialize and return the response to the client.",
};

function sumStages(stages: readonly AppLifecycleStage[]): number {
  return stages.reduce((acc, s) => acc + s.durationMs, 0);
}

function buildLifecycle(
  durations: Record<LifecycleStageId, number>,
  statuses: Partial<Record<LifecycleStageId, LifecycleStageStatus>>,
  summaries: Partial<Record<LifecycleStageId, string>>,
): AppLifecycleStage[] {
  const order: LifecycleStageId[] = [
    "client",
    "network",
    "app-server",
    "worker",
    "cache",
    "database",
    "external",
    "response",
  ];
  return order.map((id) => ({
    id,
    label: STAGE_LABELS[id],
    durationMs: durations[id],
    status: statuses[id] ?? "ok",
    summary: summaries[id] ?? "Within expected range for this scenario.",
    detail: STAGE_DEFAULT_DETAIL[id],
  }));
}

export function getSlowestLifecycleStage(
  stages: readonly AppLifecycleStage[],
): AppLifecycleStage {
  return stages.reduce((best, s) =>
    s.durationMs > best.durationMs ? s : best,
  );
}

export function formatAppMs(ms: number): string {
  if (ms >= 1000) {
    return `${(ms / 1000).toFixed(2)} s`;
  }
  return `${Math.round(ms)} ms`;
}

export function formatAppPrompt(): string {
  return `${SIMULATED_APP_USER}@${SIMULATED_APP_HOST}:~$`;
}

// ---------------------------------------------------------------------------
// Default config
// ---------------------------------------------------------------------------

export const DEFAULT_APP_CONFIG: AppConfig = {
  workerCount: 8,
  threadPoolSize: 32,
  dbPoolSize: 20,
  requestTimeoutMs: 5000,
  cacheTtlSeconds: 300,
  retryLimit: 3,
  maxConcurrentRequests: 200,
};

export const APP_CONFIG_SETTINGS: readonly ConfigSettingMeta[] = [
  {
    id: "workerCount",
    label: "Worker count",
    description: "Number of application worker processes handling requests.",
    tradeoff:
      "More workers can raise throughput until CPU or shared dependencies saturate — then latency and pool waits worsen.",
    min: 1,
    max: 32,
    step: 1,
    unit: "workers",
  },
  {
    id: "threadPoolSize",
    label: "Thread pool size",
    description: "Threads available inside each worker for concurrent work.",
    tradeoff:
      "Larger pools hide some I/O waits but increase context switching and can amplify DB contention.",
    min: 4,
    max: 128,
    step: 4,
    unit: "threads",
  },
  {
    id: "dbPoolSize",
    label: "Database connection pool",
    description: "Max concurrent connections the app may hold to the database.",
    tradeoff:
      "Too small → queueing. Too large → database overload. Match pool size to DB capacity, not wishful concurrency.",
    min: 5,
    max: 100,
    step: 5,
    unit: "connections",
  },
  {
    id: "requestTimeoutMs",
    label: "Request timeout",
    description: "How long a request may wait before the app aborts it.",
    tradeoff:
      "Longer timeouts reduce client failures but hold workers/connections longer during incidents.",
    min: 500,
    max: 30000,
    step: 500,
    unit: "ms",
  },
  {
    id: "cacheTtlSeconds",
    label: "Cache TTL",
    description: "How long cached entries remain valid before refresh.",
    tradeoff:
      "Longer TTL improves hit ratio but risks stale data; shorter TTL increases origin/DB load.",
    min: 30,
    max: 3600,
    step: 30,
    unit: "s",
  },
  {
    id: "retryLimit",
    label: "Retry limit",
    description: "How many times failing dependency calls are retried.",
    tradeoff:
      "Retries help transient blips but can create retry storms that worsen outages.",
    min: 0,
    max: 10,
    step: 1,
    unit: "retries",
  },
  {
    id: "maxConcurrentRequests",
    label: "Max concurrent requests",
    description: "Admission control limit for in-flight requests.",
    tradeoff:
      "Higher limits absorb bursts until resources collapse; lower limits shed load earlier with clearer failures.",
    min: 50,
    max: 1000,
    step: 50,
    unit: "requests",
  },
] as const;

// ---------------------------------------------------------------------------
// Scenario builders
// ---------------------------------------------------------------------------

function baseProcesses(overrides?: {
  appCpu?: number;
  appMem?: number;
  appRss?: number;
}): AppProcessRow[] {
  const appCpu = overrides?.appCpu ?? 12;
  const appMem = overrides?.appMem ?? 18;
  const appRss = overrides?.appRss ?? 900;
  return [
    {
      pid: 1420,
      user: "app",
      cpuPercent: appCpu,
      memPercent: appMem,
      rssMiB: appRss,
      state: "S",
      command: "node /opt/rean/api/server.js",
    },
    {
      pid: 1421,
      user: "app",
      cpuPercent: Math.max(1, Math.round(appCpu * 0.85)),
      memPercent: Math.max(4, Math.round(appMem * 0.7)),
      rssMiB: Math.round(appRss * 0.72),
      state: "R",
      command: "node /opt/rean/api/worker.js",
    },
    {
      pid: 980,
      user: "postgres",
      cpuPercent: 4,
      memPercent: 22,
      rssMiB: 1100,
      state: "S",
      command: "postgres: rean api 10.0.0.12",
    },
    {
      pid: 640,
      user: "redis",
      cpuPercent: 1,
      memPercent: 3,
      rssMiB: 120,
      state: "S",
      command: "redis-server *:6379",
    },
    {
      pid: 1,
      user: "root",
      cpuPercent: 0.1,
      memPercent: 0.2,
      rssMiB: 12,
      state: "S",
      command: "/sbin/init",
    },
  ];
}

type ScenarioBlueprint = {
  interpretation: string;
  bottleneck: string;
  request: AppRequestMetrics;
  resources: AppResourceMetrics;
  database: AppDatabaseMetrics;
  cache: AppCacheMetrics;
  dependency: AppDependencyMetrics;
  system: AppSystemMetrics;
  lifecycleDurations: Record<LifecycleStageId, number>;
  lifecycleStatuses: Partial<Record<LifecycleStageId, LifecycleStageStatus>>;
  lifecycleSummaries: Partial<Record<LifecycleStageId, string>>;
  requestOutcome: RequestOutcome;
  logs: readonly AppLogEntry[];
  processes: readonly AppProcessRow[];
};

const SCENARIO_BLUEPRINTS: Record<AppScenarioId, ScenarioBlueprint> = {
  healthy: {
    interpretation:
      "Request latency is stable across percentiles. Cache hit ratio is high, the DB pool has spare capacity, and host CPU/memory are calm. No single lifecycle stage dominates.",
    bottleneck: "None — healthy baseline",
    request: {
      rps: 120,
      avgMs: 85,
      p50Ms: 70,
      p95Ms: 140,
      p99Ms: 210,
      errorRatePercent: 0.2,
      timeoutRatePercent: 0.05,
      concurrentRequests: 45,
    },
    resources: {
      cpuPercent: 28,
      memoryMiB: 920,
      memoryLimitMiB: 2048,
      threadCount: 48,
      activeWorkers: 5,
      maxWorkers: 8,
      queuedRequests: 0,
      openFileDescriptors: 420,
      fdLimit: 65535,
    },
    database: {
      queryResponseMs: 12,
      slowQueryCount: 0,
      activeConnections: 6,
      poolSize: 20,
      poolUtilizationPercent: 30,
      lockWaits: 0,
    },
    cache: {
      hitRatioPercent: 94,
      missesPerSec: 7,
      latencyMs: 1,
      evictionsPerMin: 2,
    },
    dependency: {
      name: "payments.example.com",
      responseMs: 45,
      failedRequests: 0,
      timeoutCount: 0,
      retryCount: 1,
    },
    system: {
      loadAvg: [0.85, 0.9, 0.95],
      memTotalMiB: 8192,
      memUsedMiB: 3100,
      memAvailMiB: 4800,
      swapUsedMiB: 0,
      diskUsedPercent: 42,
      establishedSockets: 180,
      timeWaitSockets: 40,
    },
    lifecycleDurations: {
      client: 2,
      network: 8,
      "app-server": 4,
      worker: 18,
      cache: 2,
      database: 12,
      external: 20,
      response: 4,
    },
    lifecycleStatuses: {},
    lifecycleSummaries: {
      cache: "Warm cache hit path for most reads.",
      database: "Indexed queries complete quickly.",
    },
    requestOutcome: "success",
    logs: [
      {
        time: "10:14:01",
        level: "info",
        source: "api",
        message:
          "request completed method=GET path=/api/orders status=200 duration_ms=72",
      },
      {
        time: "10:14:02",
        level: "info",
        source: "cache",
        message: "cache hit key=order:summary:4421",
      },
      {
        time: "10:14:03",
        level: "info",
        source: "db",
        message: "query ok duration_ms=11 rows=4",
      },
    ],
    processes: baseProcesses({ appCpu: 12, appMem: 18, appRss: 900 }),
  },
  "cpu-saturation": {
    interpretation:
      "Application CPU is near saturation while database and cache stay relatively healthy. Percentiles stretch because workers spend time computing, not waiting on I/O.",
    bottleneck: "Application CPU",
    request: {
      rps: 110,
      avgMs: 320,
      p50Ms: 210,
      p95Ms: 780,
      p99Ms: 1400,
      errorRatePercent: 1.5,
      timeoutRatePercent: 0.8,
      concurrentRequests: 95,
    },
    resources: {
      cpuPercent: 94,
      memoryMiB: 1100,
      memoryLimitMiB: 2048,
      threadCount: 64,
      activeWorkers: 8,
      maxWorkers: 8,
      queuedRequests: 18,
      openFileDescriptors: 510,
      fdLimit: 65535,
    },
    database: {
      queryResponseMs: 14,
      slowQueryCount: 1,
      activeConnections: 8,
      poolSize: 20,
      poolUtilizationPercent: 40,
      lockWaits: 0,
    },
    cache: {
      hitRatioPercent: 90,
      missesPerSec: 11,
      latencyMs: 1,
      evictionsPerMin: 3,
    },
    dependency: {
      name: "payments.example.com",
      responseMs: 48,
      failedRequests: 0,
      timeoutCount: 0,
      retryCount: 2,
    },
    system: {
      loadAvg: [3.9, 3.4, 2.8],
      memTotalMiB: 8192,
      memUsedMiB: 3600,
      memAvailMiB: 4200,
      swapUsedMiB: 0,
      diskUsedPercent: 42,
      establishedSockets: 210,
      timeWaitSockets: 55,
    },
    lifecycleDurations: {
      client: 2,
      network: 8,
      "app-server": 6,
      worker: 260,
      cache: 2,
      database: 14,
      external: 22,
      response: 6,
    },
    lifecycleStatuses: { worker: "delayed" },
    lifecycleSummaries: {
      worker: "Worker CPU time dominates the request.",
    },
    requestOutcome: "delayed",
    logs: [
      {
        time: "10:21:10",
        level: "warn",
        source: "api",
        message: "slow request path=/api/report duration_ms=760 cpu_ms=640",
      },
      {
        time: "10:21:11",
        level: "warn",
        source: "worker",
        message: "worker pool busy active=8/8 queue=18",
      },
      {
        time: "10:21:12",
        level: "info",
        source: "db",
        message: "query ok duration_ms=13 rows=2",
      },
    ],
    processes: baseProcesses({ appCpu: 88, appMem: 20, appRss: 1050 }),
  },
  "memory-pressure": {
    interpretation:
      "Application RSS is high and host available memory is low. Latency jitter appears before a single sample can prove a leak — treat this as memory pressure and keep measuring over time.",
    bottleneck: "Application / host memory pressure",
    request: {
      rps: 95,
      avgMs: 260,
      p50Ms: 150,
      p95Ms: 620,
      p99Ms: 1600,
      errorRatePercent: 2.2,
      timeoutRatePercent: 1.4,
      concurrentRequests: 70,
    },
    resources: {
      cpuPercent: 45,
      memoryMiB: 1950,
      memoryLimitMiB: 2048,
      threadCount: 52,
      activeWorkers: 7,
      maxWorkers: 8,
      queuedRequests: 9,
      openFileDescriptors: 600,
      fdLimit: 65535,
    },
    database: {
      queryResponseMs: 18,
      slowQueryCount: 2,
      activeConnections: 9,
      poolSize: 20,
      poolUtilizationPercent: 45,
      lockWaits: 1,
    },
    cache: {
      hitRatioPercent: 88,
      missesPerSec: 14,
      latencyMs: 2,
      evictionsPerMin: 12,
    },
    dependency: {
      name: "payments.example.com",
      responseMs: 50,
      failedRequests: 1,
      timeoutCount: 0,
      retryCount: 3,
    },
    system: {
      loadAvg: [1.8, 1.6, 1.4],
      memTotalMiB: 8192,
      memUsedMiB: 7600,
      memAvailMiB: 280,
      swapUsedMiB: 420,
      diskUsedPercent: 44,
      establishedSockets: 195,
      timeWaitSockets: 48,
    },
    lifecycleDurations: {
      client: 2,
      network: 9,
      "app-server": 8,
      worker: 140,
      cache: 3,
      database: 18,
      external: 25,
      response: 55,
    },
    lifecycleStatuses: { worker: "delayed", response: "delayed" },
    lifecycleSummaries: {
      worker: "GC / allocator pressure adds uneven pauses.",
      response: "Serialization stalls when memory reclaim runs.",
    },
    requestOutcome: "delayed",
    logs: [
      {
        time: "10:28:01",
        level: "warn",
        source: "api",
        message:
          "memory pressure rss_mib=1950 limit_mib=2048 avail_host_mib=280",
      },
      {
        time: "10:28:04",
        level: "warn",
        source: "runtime",
        message: "gc pause duration_ms=48 heap_used_pct=91",
      },
      {
        time: "10:28:08",
        level: "info",
        source: "api",
        message: "request completed status=200 duration_ms=610 (unstable)",
      },
    ],
    processes: baseProcesses({ appCpu: 35, appMem: 42, appRss: 1950 }),
  },
  "thread-exhaustion": {
    interpretation:
      "All workers are busy and the request queue is growing. Latency rises from queueing even when individual DB queries are still moderate.",
    bottleneck: "Worker / thread pool saturation",
    request: {
      rps: 150,
      avgMs: 480,
      p50Ms: 300,
      p95Ms: 1100,
      p99Ms: 2200,
      errorRatePercent: 3.5,
      timeoutRatePercent: 2.1,
      concurrentRequests: 200,
    },
    resources: {
      cpuPercent: 72,
      memoryMiB: 1300,
      memoryLimitMiB: 2048,
      threadCount: 96,
      activeWorkers: 8,
      maxWorkers: 8,
      queuedRequests: 140,
      openFileDescriptors: 980,
      fdLimit: 65535,
    },
    database: {
      queryResponseMs: 22,
      slowQueryCount: 3,
      activeConnections: 14,
      poolSize: 20,
      poolUtilizationPercent: 70,
      lockWaits: 2,
    },
    cache: {
      hitRatioPercent: 86,
      missesPerSec: 18,
      latencyMs: 2,
      evictionsPerMin: 5,
    },
    dependency: {
      name: "payments.example.com",
      responseMs: 55,
      failedRequests: 2,
      timeoutCount: 1,
      retryCount: 8,
    },
    system: {
      loadAvg: [2.6, 2.2, 1.9],
      memTotalMiB: 8192,
      memUsedMiB: 4200,
      memAvailMiB: 3400,
      swapUsedMiB: 0,
      diskUsedPercent: 42,
      establishedSockets: 420,
      timeWaitSockets: 90,
    },
    lifecycleDurations: {
      client: 2,
      network: 8,
      "app-server": 120,
      worker: 280,
      cache: 2,
      database: 22,
      external: 30,
      response: 6,
    },
    lifecycleStatuses: { "app-server": "delayed", worker: "delayed" },
    lifecycleSummaries: {
      "app-server": "Admission waits while workers are saturated.",
      worker: "No free worker; request waits in the pool queue.",
    },
    requestOutcome: "delayed",
    logs: [
      {
        time: "10:33:02",
        level: "warn",
        source: "worker",
        message: "thread pool exhausted active=8/8 queued=140",
      },
      {
        time: "10:33:03",
        level: "warn",
        source: "api",
        message: "request queued wait_ms=260 path=/api/checkout",
      },
      {
        time: "10:33:05",
        level: "error",
        source: "api",
        message: "timeout waiting for worker after 2000ms",
      },
    ],
    processes: baseProcesses({ appCpu: 68, appMem: 24, appRss: 1280 }),
  },
  "slow-database": {
    interpretation:
      "Host CPU is moderate but database query latency and slow-query counts are elevated. The application waits on the DB stage rather than burning local CPU.",
    bottleneck: "Slow database queries",
    request: {
      rps: 100,
      avgMs: 520,
      p50Ms: 180,
      p95Ms: 1400,
      p99Ms: 2800,
      errorRatePercent: 2.0,
      timeoutRatePercent: 1.2,
      concurrentRequests: 80,
    },
    resources: {
      cpuPercent: 35,
      memoryMiB: 1000,
      memoryLimitMiB: 2048,
      threadCount: 50,
      activeWorkers: 7,
      maxWorkers: 8,
      queuedRequests: 12,
      openFileDescriptors: 480,
      fdLimit: 65535,
    },
    database: {
      queryResponseMs: 420,
      slowQueryCount: 38,
      activeConnections: 16,
      poolSize: 20,
      poolUtilizationPercent: 80,
      lockWaits: 9,
    },
    cache: {
      hitRatioPercent: 82,
      missesPerSec: 20,
      latencyMs: 1,
      evictionsPerMin: 4,
    },
    dependency: {
      name: "payments.example.com",
      responseMs: 46,
      failedRequests: 0,
      timeoutCount: 0,
      retryCount: 1,
    },
    system: {
      loadAvg: [1.4, 1.3, 1.2],
      memTotalMiB: 8192,
      memUsedMiB: 4500,
      memAvailMiB: 3000,
      swapUsedMiB: 0,
      diskUsedPercent: 48,
      establishedSockets: 220,
      timeWaitSockets: 50,
    },
    lifecycleDurations: {
      client: 2,
      network: 8,
      "app-server": 5,
      worker: 25,
      cache: 3,
      database: 420,
      external: 18,
      response: 5,
    },
    lifecycleStatuses: { database: "delayed" },
    lifecycleSummaries: {
      database: "Slow SELECT without covering index dominates duration.",
      worker: "Mostly idle waiting on DB I/O.",
    },
    requestOutcome: "delayed",
    logs: [
      {
        time: "10:40:01",
        level: "warn",
        source: "db",
        message:
          "slow query duration_ms=418 sql=SELECT * FROM orders WHERE ...",
      },
      {
        time: "10:40:02",
        level: "warn",
        source: "db",
        message: "lock wait detected relation=orders wait_ms=95",
      },
      {
        time: "10:40:04",
        level: "info",
        source: "api",
        message: "request completed status=200 duration_ms=1380 db_ms=420",
      },
    ],
    processes: [
      ...baseProcesses({ appCpu: 18, appMem: 19, appRss: 980 }),
      {
        pid: 981,
        user: "postgres",
        cpuPercent: 55,
        memPercent: 24,
        rssMiB: 1400,
        state: "R",
        command: "postgres: rean api 10.0.0.12 (SELECT)",
      },
    ],
  },
  "connection-pool-exhaustion": {
    interpretation:
      "The database pool is fully utilized. New requests queue for a connection even when individual queries could be fast once a slot frees.",
    bottleneck: "Database connection pool exhaustion",
    request: {
      rps: 130,
      avgMs: 900,
      p50Ms: 450,
      p95Ms: 2200,
      p99Ms: 4000,
      errorRatePercent: 4.8,
      timeoutRatePercent: 3.5,
      concurrentRequests: 160,
    },
    resources: {
      cpuPercent: 40,
      memoryMiB: 1150,
      memoryLimitMiB: 2048,
      threadCount: 70,
      activeWorkers: 8,
      maxWorkers: 8,
      queuedRequests: 95,
      openFileDescriptors: 720,
      fdLimit: 65535,
    },
    database: {
      queryResponseMs: 35,
      slowQueryCount: 6,
      activeConnections: 20,
      poolSize: 20,
      poolUtilizationPercent: 100,
      lockWaits: 4,
    },
    cache: {
      hitRatioPercent: 84,
      missesPerSec: 22,
      latencyMs: 1,
      evictionsPerMin: 5,
    },
    dependency: {
      name: "payments.example.com",
      responseMs: 47,
      failedRequests: 1,
      timeoutCount: 0,
      retryCount: 4,
    },
    system: {
      loadAvg: [1.7, 1.5, 1.4],
      memTotalMiB: 8192,
      memUsedMiB: 4000,
      memAvailMiB: 3600,
      swapUsedMiB: 0,
      diskUsedPercent: 43,
      establishedSockets: 360,
      timeWaitSockets: 70,
    },
    lifecycleDurations: {
      client: 2,
      network: 8,
      "app-server": 15,
      worker: 40,
      cache: 2,
      database: 780,
      external: 20,
      response: 5,
    },
    lifecycleStatuses: { database: "delayed", worker: "delayed" },
    lifecycleSummaries: {
      database: "Most of the time is waiting for a free pool connection.",
      worker: "Worker blocked on pool checkout.",
    },
    requestOutcome: "delayed",
    logs: [
      {
        time: "10:46:01",
        level: "error",
        source: "db-pool",
        message: "connection pool exhausted active=20/20 waiters=95",
      },
      {
        time: "10:46:02",
        level: "warn",
        source: "api",
        message: "waiting for db connection wait_ms=740 path=/api/cart",
      },
      {
        time: "10:46:05",
        level: "error",
        source: "api",
        message: "request timeout while waiting for pool checkout",
      },
    ],
    processes: baseProcesses({ appCpu: 28, appMem: 21, appRss: 1120 }),
  },
  "low-cache-hit": {
    interpretation:
      "Cache hit ratio dropped. Misses drive more database traffic, elevating query load and end-to-end latency even though the app binary itself is not CPU-bound.",
    bottleneck: "Cache inefficiency (low hit ratio)",
    request: {
      rps: 125,
      avgMs: 240,
      p50Ms: 120,
      p95Ms: 560,
      p99Ms: 980,
      errorRatePercent: 0.9,
      timeoutRatePercent: 0.4,
      concurrentRequests: 75,
    },
    resources: {
      cpuPercent: 48,
      memoryMiB: 1050,
      memoryLimitMiB: 2048,
      threadCount: 55,
      activeWorkers: 7,
      maxWorkers: 8,
      queuedRequests: 8,
      openFileDescriptors: 500,
      fdLimit: 65535,
    },
    database: {
      queryResponseMs: 55,
      slowQueryCount: 12,
      activeConnections: 15,
      poolSize: 20,
      poolUtilizationPercent: 75,
      lockWaits: 3,
    },
    cache: {
      hitRatioPercent: 41,
      missesPerSec: 74,
      latencyMs: 2,
      evictionsPerMin: 85,
    },
    dependency: {
      name: "payments.example.com",
      responseMs: 44,
      failedRequests: 0,
      timeoutCount: 0,
      retryCount: 1,
    },
    system: {
      loadAvg: [1.6, 1.5, 1.3],
      memTotalMiB: 8192,
      memUsedMiB: 3800,
      memAvailMiB: 3900,
      swapUsedMiB: 0,
      diskUsedPercent: 42,
      establishedSockets: 240,
      timeWaitSockets: 52,
    },
    lifecycleDurations: {
      client: 2,
      network: 8,
      "app-server": 5,
      worker: 30,
      cache: 4,
      database: 160,
      external: 18,
      response: 5,
    },
    lifecycleStatuses: { cache: "delayed", database: "delayed" },
    lifecycleSummaries: {
      cache: "Frequent misses; stampede risk after invalidation.",
      database: "Origin load rises to cover cache misses.",
    },
    requestOutcome: "delayed",
    logs: [
      {
        time: "10:52:01",
        level: "warn",
        source: "cache",
        message: "hit_ratio=41% misses_per_sec=74 evictions_per_min=85",
      },
      {
        time: "10:52:02",
        level: "info",
        source: "db",
        message: "query volume elevated origin_reads=74/s",
      },
      {
        time: "10:52:03",
        level: "warn",
        source: "cache",
        message: "possible stampede key=catalog:home",
      },
    ],
    processes: baseProcesses({ appCpu: 40, appMem: 20, appRss: 1020 }),
  },
  "external-api-slowdown": {
    interpretation:
      "Local CPU, memory, cache, and DB look acceptable. The external dependency stage accounts for most of the latency and timeouts — the app is waiting on someone else.",
    bottleneck: "External dependency latency",
    request: {
      rps: 105,
      avgMs: 1100,
      p50Ms: 400,
      p95Ms: 2800,
      p99Ms: 4500,
      errorRatePercent: 6.5,
      timeoutRatePercent: 5.0,
      concurrentRequests: 110,
    },
    resources: {
      cpuPercent: 32,
      memoryMiB: 980,
      memoryLimitMiB: 2048,
      threadCount: 58,
      activeWorkers: 8,
      maxWorkers: 8,
      queuedRequests: 25,
      openFileDescriptors: 560,
      fdLimit: 65535,
    },
    database: {
      queryResponseMs: 15,
      slowQueryCount: 1,
      activeConnections: 7,
      poolSize: 20,
      poolUtilizationPercent: 35,
      lockWaits: 0,
    },
    cache: {
      hitRatioPercent: 91,
      missesPerSec: 9,
      latencyMs: 1,
      evictionsPerMin: 2,
    },
    dependency: {
      name: "payments.example.com",
      responseMs: 2200,
      failedRequests: 42,
      timeoutCount: 35,
      retryCount: 90,
    },
    system: {
      loadAvg: [1.2, 1.1, 1.0],
      memTotalMiB: 8192,
      memUsedMiB: 3200,
      memAvailMiB: 4600,
      swapUsedMiB: 0,
      diskUsedPercent: 42,
      establishedSockets: 280,
      timeWaitSockets: 60,
    },
    lifecycleDurations: {
      client: 2,
      network: 10,
      "app-server": 5,
      worker: 20,
      cache: 2,
      database: 14,
      external: 2200,
      response: 5,
    },
    lifecycleStatuses: { external: "delayed" },
    lifecycleSummaries: {
      external: "payments.example.com p95 multi-second responses.",
    },
    requestOutcome: "delayed",
    logs: [
      {
        time: "10:58:01",
        level: "error",
        source: "dependency",
        message: "payments.example.com timeout after 2000ms",
      },
      {
        time: "10:58:02",
        level: "warn",
        source: "dependency",
        message: "dependency latency_ms=2200 failures=42 timeouts=35",
      },
      {
        time: "10:58:03",
        level: "info",
        source: "api",
        message: "local resources healthy; waiting on upstream",
      },
    ],
    processes: baseProcesses({ appCpu: 22, appMem: 19, appRss: 960 }),
  },
  "network-delay": {
    interpretation:
      "The network stage dominates request time. Application CPU and database remain calm — correlate with path latency rather than local resource exhaustion.",
    bottleneck: "Network path latency",
    request: {
      rps: 90,
      avgMs: 380,
      p50Ms: 320,
      p95Ms: 520,
      p99Ms: 700,
      errorRatePercent: 0.8,
      timeoutRatePercent: 0.3,
      concurrentRequests: 55,
    },
    resources: {
      cpuPercent: 22,
      memoryMiB: 900,
      memoryLimitMiB: 2048,
      threadCount: 44,
      activeWorkers: 4,
      maxWorkers: 8,
      queuedRequests: 2,
      openFileDescriptors: 400,
      fdLimit: 65535,
    },
    database: {
      queryResponseMs: 13,
      slowQueryCount: 0,
      activeConnections: 5,
      poolSize: 20,
      poolUtilizationPercent: 25,
      lockWaits: 0,
    },
    cache: {
      hitRatioPercent: 93,
      missesPerSec: 6,
      latencyMs: 1,
      evictionsPerMin: 1,
    },
    dependency: {
      name: "payments.example.com",
      responseMs: 80,
      failedRequests: 0,
      timeoutCount: 0,
      retryCount: 1,
    },
    system: {
      loadAvg: [0.7, 0.8, 0.85],
      memTotalMiB: 8192,
      memUsedMiB: 3000,
      memAvailMiB: 4900,
      swapUsedMiB: 0,
      diskUsedPercent: 42,
      establishedSockets: 160,
      timeWaitSockets: 35,
    },
    lifecycleDurations: {
      client: 2,
      network: 280,
      "app-server": 5,
      worker: 20,
      cache: 2,
      database: 12,
      external: 40,
      response: 5,
    },
    lifecycleStatuses: { network: "delayed" },
    lifecycleSummaries: {
      network: "Elevated RTT on the client↔app path.",
    },
    requestOutcome: "delayed",
    logs: [
      {
        time: "11:04:01",
        level: "warn",
        source: "net",
        message: "elevated client rtt_ms=140 (baseline ~8)",
      },
      {
        time: "11:04:02",
        level: "info",
        source: "api",
        message: "local cpu/mem healthy; network stage dominates",
      },
      {
        time: "11:04:03",
        level: "info",
        source: "db",
        message: "query ok duration_ms=12",
      },
    ],
    processes: baseProcesses({ appCpu: 10, appMem: 17, appRss: 880 }),
  },
  "high-request-volume": {
    interpretation:
      "A traffic surge raises RPS, concurrency, and queue depth. Mild CPU rise and pool utilization follow the volume — capacity pressure rather than a single bad query.",
    bottleneck: "High request volume / capacity pressure",
    request: {
      rps: 420,
      avgMs: 210,
      p50Ms: 140,
      p95Ms: 480,
      p99Ms: 900,
      errorRatePercent: 1.8,
      timeoutRatePercent: 0.9,
      concurrentRequests: 190,
    },
    resources: {
      cpuPercent: 78,
      memoryMiB: 1400,
      memoryLimitMiB: 2048,
      threadCount: 80,
      activeWorkers: 8,
      maxWorkers: 8,
      queuedRequests: 55,
      openFileDescriptors: 1400,
      fdLimit: 65535,
    },
    database: {
      queryResponseMs: 28,
      slowQueryCount: 8,
      activeConnections: 18,
      poolSize: 20,
      poolUtilizationPercent: 90,
      lockWaits: 3,
    },
    cache: {
      hitRatioPercent: 89,
      missesPerSec: 40,
      latencyMs: 2,
      evictionsPerMin: 15,
    },
    dependency: {
      name: "payments.example.com",
      responseMs: 70,
      failedRequests: 5,
      timeoutCount: 2,
      retryCount: 12,
    },
    system: {
      loadAvg: [3.2, 2.7, 2.1],
      memTotalMiB: 8192,
      memUsedMiB: 4800,
      memAvailMiB: 2800,
      swapUsedMiB: 0,
      diskUsedPercent: 43,
      establishedSockets: 900,
      timeWaitSockets: 220,
    },
    lifecycleDurations: {
      client: 2,
      network: 12,
      "app-server": 35,
      worker: 90,
      cache: 3,
      database: 40,
      external: 35,
      response: 8,
    },
    lifecycleStatuses: {
      "app-server": "delayed",
      worker: "delayed",
    },
    lifecycleSummaries: {
      "app-server": "Admission and accept queues grow under surge.",
      worker: "Workers stay busy absorbing peak RPS.",
    },
    requestOutcome: "delayed",
    logs: [
      {
        time: "11:10:01",
        level: "warn",
        source: "api",
        message: "traffic surge rps=420 concurrent=190 queue=55",
      },
      {
        time: "11:10:02",
        level: "warn",
        source: "api",
        message: "approaching max_concurrent_requests=200",
      },
      {
        time: "11:10:03",
        level: "info",
        source: "db-pool",
        message: "pool utilization=90%",
      },
    ],
    processes: baseProcesses({ appCpu: 72, appMem: 26, appRss: 1380 }),
  },
  "retry-storm": {
    interpretation:
      "A dependency blip triggered aggressive retries. Retry count and synthetic RPS climb, consuming workers and making the original outage worse — classic retry storm.",
    bottleneck: "Retry storm amplifying dependency failure",
    request: {
      rps: 380,
      avgMs: 1500,
      p50Ms: 800,
      p95Ms: 3500,
      p99Ms: 5000,
      errorRatePercent: 18,
      timeoutRatePercent: 14,
      concurrentRequests: 200,
    },
    resources: {
      cpuPercent: 86,
      memoryMiB: 1500,
      memoryLimitMiB: 2048,
      threadCount: 110,
      activeWorkers: 8,
      maxWorkers: 8,
      queuedRequests: 160,
      openFileDescriptors: 1800,
      fdLimit: 65535,
    },
    database: {
      queryResponseMs: 30,
      slowQueryCount: 5,
      activeConnections: 12,
      poolSize: 20,
      poolUtilizationPercent: 60,
      lockWaits: 1,
    },
    cache: {
      hitRatioPercent: 80,
      missesPerSec: 30,
      latencyMs: 2,
      evictionsPerMin: 10,
    },
    dependency: {
      name: "payments.example.com",
      responseMs: 1800,
      failedRequests: 210,
      timeoutCount: 180,
      retryCount: 920,
    },
    system: {
      loadAvg: [4.1, 3.5, 2.6],
      memTotalMiB: 8192,
      memUsedMiB: 5000,
      memAvailMiB: 2500,
      swapUsedMiB: 0,
      diskUsedPercent: 43,
      establishedSockets: 1100,
      timeWaitSockets: 300,
    },
    lifecycleDurations: {
      client: 2,
      network: 15,
      "app-server": 40,
      worker: 120,
      cache: 3,
      database: 25,
      external: 2800,
      response: 8,
    },
    lifecycleStatuses: {
      external: "failed",
      worker: "delayed",
      "app-server": "delayed",
    },
    lifecycleSummaries: {
      external: "Repeated retries against a failing dependency.",
      worker: "Workers tied up in retry loops.",
    },
    requestOutcome: "failed",
    logs: [
      {
        time: "11:16:01",
        level: "error",
        source: "dependency",
        message: "retry storm retries=920 timeouts=180 dependency=payments",
      },
      {
        time: "11:16:02",
        level: "warn",
        source: "api",
        message: "circuit breaker still open=false — retries continue",
      },
      {
        time: "11:16:03",
        level: "error",
        source: "api",
        message:
          "client errors rising error_rate=18% under self-inflicted load",
      },
    ],
    processes: baseProcesses({ appCpu: 82, appMem: 28, appRss: 1480 }),
  },
  "mixed-incident": {
    interpretation:
      "Multiple signals fire together: cache hit ratio is low, the DB pool is under pressure, and dependency retries are elevated. Prioritize the stage that contributes most to p99, then reduce amplifiers like retries.",
    bottleneck: "Mixed — cache misses + DB pool pressure + dependency retries",
    request: {
      rps: 210,
      avgMs: 980,
      p50Ms: 420,
      p95Ms: 2400,
      p99Ms: 4200,
      errorRatePercent: 8.5,
      timeoutRatePercent: 6.0,
      concurrentRequests: 175,
    },
    resources: {
      cpuPercent: 70,
      memoryMiB: 1600,
      memoryLimitMiB: 2048,
      threadCount: 88,
      activeWorkers: 8,
      maxWorkers: 8,
      queuedRequests: 70,
      openFileDescriptors: 1200,
      fdLimit: 65535,
    },
    database: {
      queryResponseMs: 180,
      slowQueryCount: 24,
      activeConnections: 19,
      poolSize: 20,
      poolUtilizationPercent: 95,
      lockWaits: 11,
    },
    cache: {
      hitRatioPercent: 52,
      missesPerSec: 55,
      latencyMs: 3,
      evictionsPerMin: 60,
    },
    dependency: {
      name: "payments.example.com",
      responseMs: 900,
      failedRequests: 48,
      timeoutCount: 30,
      retryCount: 260,
    },
    system: {
      loadAvg: [2.9, 2.5, 2.0],
      memTotalMiB: 8192,
      memUsedMiB: 5600,
      memAvailMiB: 2000,
      swapUsedMiB: 80,
      diskUsedPercent: 46,
      establishedSockets: 700,
      timeWaitSockets: 180,
    },
    lifecycleDurations: {
      client: 2,
      network: 12,
      "app-server": 30,
      worker: 80,
      cache: 8,
      database: 520,
      external: 900,
      response: 10,
    },
    lifecycleStatuses: {
      cache: "delayed",
      database: "delayed",
      external: "delayed",
      worker: "delayed",
    },
    lifecycleSummaries: {
      cache: "Hit ratio ~52% increases origin pressure.",
      database: "Pool nearly full with elevated query time.",
      external: "Dependency latency and retries compound p99.",
    },
    requestOutcome: "delayed",
    logs: [
      {
        time: "11:22:01",
        level: "warn",
        source: "cache",
        message: "hit_ratio=52% misses_per_sec=55",
      },
      {
        time: "11:22:02",
        level: "error",
        source: "db-pool",
        message: "pool utilization=95% waiters rising",
      },
      {
        time: "11:22:03",
        level: "warn",
        source: "dependency",
        message: "payments latency_ms=900 retries=260",
      },
      {
        time: "11:22:04",
        level: "warn",
        source: "api",
        message: "p99=4200ms — correlate cache, pool, and dependency stages",
      },
    ],
    processes: baseProcesses({ appCpu: 62, appMem: 30, appRss: 1580 }),
  },
};

function applyConfigToBlueprint(
  blueprint: ScenarioBlueprint,
  config: AppConfig,
): ScenarioBlueprint {
  const workerRatio = config.workerCount / DEFAULT_APP_CONFIG.workerCount;
  const poolRatio = config.dbPoolSize / DEFAULT_APP_CONFIG.dbPoolSize;
  const retryRatio =
    config.retryLimit / Math.max(1, DEFAULT_APP_CONFIG.retryLimit);
  const cacheTtlRatio =
    config.cacheTtlSeconds / DEFAULT_APP_CONFIG.cacheTtlSeconds;
  const concurrencyRatio =
    config.maxConcurrentRequests / DEFAULT_APP_CONFIG.maxConcurrentRequests;

  const maxWorkers = config.workerCount;
  const activeWorkers = Math.min(
    maxWorkers,
    Math.max(1, Math.round(blueprint.resources.activeWorkers * workerRatio)),
  );

  let queuedRequests = blueprint.resources.queuedRequests;
  if (workerRatio > 1.2) {
    queuedRequests = Math.max(0, Math.round(queuedRequests / workerRatio));
  }
  if (workerRatio < 0.8) {
    queuedRequests = Math.round(queuedRequests / Math.max(0.4, workerRatio));
  }

  const poolSize = config.dbPoolSize;
  let activeConnections = Math.min(
    poolSize,
    Math.round(blueprint.database.activeConnections * Math.min(1.4, poolRatio)),
  );
  if (poolRatio < 1 && blueprint.database.poolUtilizationPercent >= 80) {
    activeConnections = poolSize;
  }
  const poolUtilizationPercent = Math.min(
    100,
    Math.round((activeConnections / poolSize) * 100),
  );

  let hitRatioPercent = blueprint.cache.hitRatioPercent;
  let missesPerSec = blueprint.cache.missesPerSec;
  if (cacheTtlRatio > 1.2) {
    hitRatioPercent = Math.min(98, Math.round(hitRatioPercent + 8));
    missesPerSec = Math.max(1, Math.round(missesPerSec / 1.4));
  } else if (cacheTtlRatio < 0.7) {
    hitRatioPercent = Math.max(20, Math.round(hitRatioPercent - 12));
    missesPerSec = Math.round(missesPerSec * 1.5);
  }

  let retryCount = Math.round(blueprint.dependency.retryCount * retryRatio);
  let rps = blueprint.request.rps;
  let errorRatePercent = blueprint.request.errorRatePercent;
  let timeoutRatePercent = blueprint.request.timeoutRatePercent;
  let dependencyMs = blueprint.dependency.responseMs;
  let cpuPercent = blueprint.resources.cpuPercent;

  if (retryRatio > 1.3 && blueprint.dependency.timeoutCount > 0) {
    rps = Math.round(rps * (1 + (retryRatio - 1) * 0.35));
    errorRatePercent = Math.min(40, errorRatePercent * 1.25);
    cpuPercent = Math.min(99, Math.round(cpuPercent * 1.15));
    retryCount = Math.round(retryCount * 1.2);
  } else if (retryRatio < 0.7 && blueprint.dependency.timeoutCount > 0) {
    rps = Math.max(40, Math.round(rps * 0.75));
    errorRatePercent = Math.max(0.2, errorRatePercent * 0.7);
    timeoutRatePercent = Math.max(0.1, timeoutRatePercent * 0.65);
    cpuPercent = Math.max(15, Math.round(cpuPercent * 0.85));
  }

  let p95Ms = blueprint.request.p95Ms;
  let p99Ms = blueprint.request.p99Ms;
  let avgMs = blueprint.request.avgMs;

  // Raising concurrency/workers against a DB or dependency bottleneck worsens tail latency.
  const dependencyBound =
    blueprint.database.poolUtilizationPercent >= 90 ||
    blueprint.database.queryResponseMs >= 200 ||
    blueprint.dependency.responseMs >= 500;
  if (dependencyBound && (workerRatio > 1.25 || concurrencyRatio > 1.25)) {
    p95Ms = Math.round(p95Ms * 1.25);
    p99Ms = Math.round(p99Ms * 1.35);
    avgMs = Math.round(avgMs * 1.15);
    queuedRequests = Math.round(queuedRequests * 1.2);
  } else if (!dependencyBound && workerRatio > 1.1 && queuedRequests > 0) {
    p95Ms = Math.round(p95Ms * 0.9);
    p99Ms = Math.round(p99Ms * 0.88);
    avgMs = Math.round(avgMs * 0.92);
  }

  if (poolRatio > 1.2 && blueprint.database.poolUtilizationPercent >= 95) {
    p95Ms = Math.round(p95Ms * 0.85);
    p99Ms = Math.round(p99Ms * 0.82);
    queuedRequests = Math.max(0, Math.round(queuedRequests * 0.7));
  } else if (poolRatio > 1.5 && blueprint.database.queryResponseMs >= 150) {
    // Oversized pool against slow queries can increase DB contention.
    p95Ms = Math.round(p95Ms * 1.1);
    p99Ms = Math.round(p99Ms * 1.15);
    dependencyMs = Math.round(dependencyMs * 1.05);
  }

  const concurrentRequests = Math.min(
    config.maxConcurrentRequests,
    Math.round(blueprint.request.concurrentRequests * concurrencyRatio),
  );

  const lifecycleDurations = { ...blueprint.lifecycleDurations };
  if (dependencyBound && workerRatio > 1.25) {
    lifecycleDurations.database = Math.round(lifecycleDurations.database * 1.2);
    lifecycleDurations.external = Math.round(
      lifecycleDurations.external * 1.15,
    );
  }
  if (retryRatio < 0.7 && lifecycleDurations.external > 100) {
    lifecycleDurations.external = Math.round(lifecycleDurations.external * 0.7);
  }
  if (cacheTtlRatio > 1.2 && lifecycleDurations.database > 20) {
    lifecycleDurations.database = Math.round(
      lifecycleDurations.database * 0.75,
    );
  }

  return {
    ...blueprint,
    request: {
      ...blueprint.request,
      rps,
      avgMs,
      p95Ms,
      p99Ms,
      errorRatePercent: Number(errorRatePercent.toFixed(2)),
      timeoutRatePercent: Number(timeoutRatePercent.toFixed(2)),
      concurrentRequests,
    },
    resources: {
      ...blueprint.resources,
      cpuPercent,
      activeWorkers,
      maxWorkers,
      queuedRequests,
      threadCount: config.threadPoolSize + Math.round(config.workerCount * 2),
    },
    database: {
      ...blueprint.database,
      poolSize,
      activeConnections,
      poolUtilizationPercent,
      queryResponseMs: Math.round(
        blueprint.database.queryResponseMs *
          (poolRatio > 1.5 && dependencyBound ? 1.1 : 1),
      ),
    },
    cache: {
      ...blueprint.cache,
      hitRatioPercent,
      missesPerSec,
    },
    dependency: {
      ...blueprint.dependency,
      responseMs: dependencyMs,
      retryCount,
      timeoutCount:
        retryRatio < 0.7
          ? Math.max(0, Math.round(blueprint.dependency.timeoutCount * 0.7))
          : blueprint.dependency.timeoutCount,
    },
    lifecycleDurations,
  };
}

function materializeState(
  scenarioId: AppScenarioId,
  config: AppConfig = DEFAULT_APP_CONFIG,
): SimulatedAppState {
  const raw = SCENARIO_BLUEPRINTS[scenarioId];
  const blueprint =
    config === DEFAULT_APP_CONFIG ? raw : applyConfigToBlueprint(raw, config);

  const lifecycle = buildLifecycle(
    blueprint.lifecycleDurations,
    blueprint.lifecycleStatuses,
    blueprint.lifecycleSummaries,
  );
  const totalRequestMs = sumStages(lifecycle);

  return {
    scenarioId,
    appName: "rean-api",
    clockTime: "11:22:10",
    interpretation: blueprint.interpretation,
    bottleneck: blueprint.bottleneck,
    request: blueprint.request,
    resources: blueprint.resources,
    database: blueprint.database,
    cache: blueprint.cache,
    dependency: blueprint.dependency,
    system: blueprint.system,
    lifecycle,
    requestOutcome: blueprint.requestOutcome,
    totalRequestMs,
    logs: blueprint.logs,
    processes: blueprint.processes,
    config: { ...config },
  };
}

export function createInitialAppState(
  scenarioId: AppScenarioId = "healthy",
  config: AppConfig = DEFAULT_APP_CONFIG,
): SimulatedAppState {
  return materializeState(scenarioId, { ...config });
}

export function withAppConfig(
  state: SimulatedAppState,
  config: AppConfig,
): SimulatedAppState {
  return materializeState(state.scenarioId, config);
}

export type ApplyConfigResult = {
  state: SimulatedAppState;
  message: string;
  safe: boolean;
};

function clampSetting(id: ConfigSettingId, value: number): number {
  const meta = APP_CONFIG_SETTINGS.find((s) => s.id === id)!;
  const clamped = Math.min(meta.max, Math.max(meta.min, value));
  const steps = Math.round((clamped - meta.min) / meta.step);
  return meta.min + steps * meta.step;
}

export function updateAppConfigSetting(
  state: SimulatedAppState,
  id: ConfigSettingId,
  value: number,
): ApplyConfigResult {
  const meta = APP_CONFIG_SETTINGS.find((s) => s.id === id)!;
  const nextValue = clampSetting(id, value);
  const nextConfig = { ...state.config, [id]: nextValue };
  const next = withAppConfig(state, nextConfig);

  const dependencyBound =
    state.database.poolUtilizationPercent >= 90 ||
    state.database.queryResponseMs >= 200 ||
    state.dependency.responseMs >= 500 ||
    state.scenarioId === "slow-database" ||
    state.scenarioId === "connection-pool-exhaustion" ||
    state.scenarioId === "external-api-slowdown" ||
    state.scenarioId === "retry-storm" ||
    state.scenarioId === "mixed-incident";

  let safe = true;
  let message = `Updated ${meta.label} to ${nextValue} ${meta.unit} (session-only simulation).`;

  if (
    (id === "workerCount" || id === "maxConcurrentRequests") &&
    nextValue > state.config[id] &&
    dependencyBound
  ) {
    safe = false;
    message +=
      " Warning: increasing concurrency against a database or dependency bottleneck can raise queueing and tail latency — metrics reflect that risk.";
  } else if (id === "retryLimit" && nextValue > state.config.retryLimit) {
    if (
      state.dependency.timeoutCount > 0 ||
      state.scenarioId === "retry-storm"
    ) {
      safe = false;
      message +=
        " Warning: raising retries during dependency failures can amplify a retry storm.";
    }
  } else if (id === "dbPoolSize" && nextValue > state.config.dbPoolSize * 1.5) {
    if (state.database.queryResponseMs >= 150) {
      safe = false;
      message +=
        " Warning: a much larger pool does not fix slow queries and may increase database contention.";
    }
  } else if (
    id === "cacheTtlSeconds" &&
    nextValue > state.config.cacheTtlSeconds
  ) {
    message +=
      " Higher TTL may improve hit ratio but increases stale-data risk — validate correctness needs.";
  } else if (
    id === "retryLimit" &&
    nextValue < state.config.retryLimit &&
    (state.scenarioId === "retry-storm" || state.dependency.retryCount > 50)
  ) {
    message +=
      " Lower retries reduce amplification; combine with backoff/circuit breaking in real systems.";
  }

  return { state: next, message, safe };
}

export function resetAppConfig(state: SimulatedAppState): SimulatedAppState {
  return materializeState(state.scenarioId, { ...DEFAULT_APP_CONFIG });
}

// ---------------------------------------------------------------------------
// Tone helpers for dashboards
// ---------------------------------------------------------------------------

export type MetricTone = "normal" | "warning" | "critical";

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

// ---------------------------------------------------------------------------
// Terminal command simulation
// ---------------------------------------------------------------------------

export const DEFAULT_APP_SUGGESTIONS = [
  "ps aux --sort=-%cpu",
  "top",
  "free -h",
  "vmstat",
  "iostat",
  "ss -s",
  "ss -tan",
  "journalctl",
  "systemctl status rean-api",
  "df -h",
  "help",
] as const;

function tokenize(input: string): string[] {
  return input.trim().split(/\s+/).filter(Boolean);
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

function fmtPct(v: number): string {
  return v.toFixed(1);
}

const HELP_LINES = [
  "Application performance learning terminal (simulated)",
  "Supported commands:",
  "  ps / ps aux / ps aux --sort=-%cpu|--sort=-%mem",
  "  top",
  "  free -h",
  "  vmstat",
  "  iostat / iostat -x",
  "  ss -s / ss -tan",
  "  journalctl / journalctl -p warning",
  "  systemctl status [rean-api|postgresql|redis]",
  "  df -h",
  "  clear / help",
  "",
  "All output is fictional training data. No host inspection occurs.",
];

function formatPs(
  state: SimulatedAppState,
  sortBy: "cpu" | "mem" | "none",
): string[] {
  const rows = [...state.processes];
  if (sortBy === "cpu") {
    rows.sort((a, b) => b.cpuPercent - a.cpuPercent);
  } else if (sortBy === "mem") {
    rows.sort((a, b) => b.memPercent - a.memPercent);
  }
  const lines = [
    `${pad("USER", 8)} ${pad("PID", 6)} ${pad("%CPU", 5)} ${pad("%MEM", 5)} ${pad("RSS", 7)} ${pad("STAT", 4)} COMMAND`,
  ];
  for (const p of rows) {
    lines.push(
      `${pad(p.user, 8)} ${pad(p.pid, 6)} ${pad(fmtPct(p.cpuPercent), 5)} ${pad(fmtPct(p.memPercent), 5)} ${pad(p.rssMiB * 1024, 7)} ${pad(p.state, 4)} ${p.command}`,
    );
  }
  lines.push("", "(simulated ps — fictional process table only)");
  return lines;
}

function formatTop(state: SimulatedAppState): string[] {
  const { system, resources, processes } = state;
  const loads = system.loadAvg.map((v) => v.toFixed(2)).join(", ");
  const idle = Math.max(0, 100 - resources.cpuPercent);
  const lines = [
    `top - ${state.clockTime} up 14 days,  2 users,  load average: ${loads}`,
    `Tasks: ${processes.length + 120} total,   2 running,   0 blocked`,
    `%Cpu(s): ${padStart(fmtPct(resources.cpuPercent * 0.7), 5)} us, ${padStart(fmtPct(resources.cpuPercent * 0.25), 5)} sy,  0.0 ni, ${padStart(fmtPct(idle), 5)} id,  0.4 wa`,
    `MiB Mem : ${padStart(system.memTotalMiB, 7)} total, ${padStart(system.memAvailMiB, 7)} free, ${padStart(system.memUsedMiB, 7)} used`,
    `MiB Swap: ${padStart(2048, 7)} total, ${padStart(2048 - system.swapUsedMiB, 7)} free, ${padStart(system.swapUsedMiB, 7)} used`,
    "",
    `${pad("PID", 6)} ${pad("USER", 8)} ${pad("S", 2)} ${pad("%CPU", 5)} ${pad("%MEM", 5)} COMMAND`,
  ];
  const sorted = [...processes].sort((a, b) => b.cpuPercent - a.cpuPercent);
  for (const p of sorted) {
    lines.push(
      `${pad(p.pid, 6)} ${pad(p.user, 8)} ${pad(p.state, 2)} ${pad(fmtPct(p.cpuPercent), 5)} ${pad(fmtPct(p.memPercent), 5)} ${p.command}`,
    );
  }
  lines.push("", "(simulated top — not live host data)");
  return lines;
}

function formatFree(state: SimulatedAppState): string[] {
  const { system } = state;
  const buff = 600;
  return [
    `              total        used        free      shared  buff/cache   available`,
    `Mem:          ${padStart(system.memTotalMiB, 7)}     ${padStart(system.memUsedMiB, 7)}     ${padStart(Math.max(0, system.memTotalMiB - system.memUsedMiB - buff), 7)}        40     ${padStart(buff, 7)}     ${padStart(system.memAvailMiB, 7)}`,
    `Swap:          ${padStart(2048, 7)}     ${padStart(system.swapUsedMiB, 7)}     ${padStart(2048 - system.swapUsedMiB, 7)}`,
    "",
    "(simulated free -h — not live host memory)",
  ];
}

function formatVmstat(state: SimulatedAppState): string[] {
  const cpu = state.resources.cpuPercent;
  return [
    "procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----",
    " r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st",
    ` ${padStart(Math.max(1, Math.round(state.system.loadAvg[0])), 2)}  0  ${padStart(state.system.swapUsedMiB * 1024, 5)} ${padStart(state.system.memAvailMiB * 1024, 6)}   412  1800    0    0    12    40  110  900 ${padStart(Math.round(cpu * 0.7), 2)} ${padStart(Math.round(cpu * 0.25), 2)} ${padStart(Math.max(0, 100 - cpu), 2)}  1  0`,
    "",
    "(simulated vmstat — educational overview only)",
  ];
}

function formatIostat(state: SimulatedAppState): string[] {
  const busy =
    state.scenarioId === "slow-database" ||
    state.scenarioId === "mixed-incident"
      ? 62
      : 8;
  return [
    "Linux 6.8.0-applab (applab) 	12/04/2026 	_x86_64_	(4 CPU)",
    "",
    "Device            r/s     rkB/s   rrqm/s  %rrqm r_await rareq-sz     w/s     wkB/s  %util",
    `vda             12.00    180.00     0.00   0.00    1.20    15.00   20.00    240.00  ${busy.toFixed(2)}`,
    "",
    "(simulated iostat — educational data only)",
  ];
}

function formatSsSummary(state: SimulatedAppState): string[] {
  return [
    "Total: 850",
    `TCP:   ${state.system.establishedSockets + state.system.timeWaitSockets + 40} (estab ${state.system.establishedSockets}, closed 40, orphaned 0, timewait ${state.system.timeWaitSockets})`,
    "",
    "Transport Total     IP        IPv6",
    `RAW	  1         1         0`,
    `UDP	  8         6         2`,
    `TCP	  ${state.system.establishedSockets + state.system.timeWaitSockets + 40}       ${state.system.establishedSockets + state.system.timeWaitSockets + 30}       10`,
    `INET	  ${state.system.establishedSockets + state.system.timeWaitSockets + 49}       ${state.system.establishedSockets + state.system.timeWaitSockets + 37}       12`,
    "",
    "(simulated ss -s — fictional socket summary)",
  ];
}

function formatSsTan(state: SimulatedAppState): string[] {
  const lines = [
    `${pad("State", 12)} ${pad("Recv-Q", 6)} ${pad("Send-Q", 6)} Local Address:Port               Peer Address:Port`,
    `${pad("LISTEN", 12)} ${pad(0, 6)} ${pad(0, 6)} 0.0.0.0:8080                     0.0.0.0:*`,
    `${pad("LISTEN", 12)} ${pad(0, 6)} ${pad(0, 6)} 127.0.0.1:5432                   0.0.0.0:*`,
    `${pad("LISTEN", 12)} ${pad(0, 6)} ${pad(0, 6)} 127.0.0.1:6379                   0.0.0.0:*`,
  ];
  const established = Math.min(
    8,
    Math.max(3, Math.round(state.system.establishedSockets / 40)),
  );
  for (let i = 0; i < established; i++) {
    lines.push(
      `${pad("ESTAB", 12)} ${pad(state.resources.queuedRequests > 50 && i < 2 ? 24 : 0, 6)} ${pad(0, 6)} 10.0.0.8:8080                    10.0.1.${20 + i}:4${100 + i}`,
    );
  }
  if (state.database.activeConnections > 0) {
    lines.push(
      `${pad("ESTAB", 12)} ${pad(0, 6)} ${pad(0, 6)} 10.0.0.8:45122                   10.0.0.12:5432`,
    );
  }
  if (state.dependency.responseMs > 100) {
    lines.push(
      `${pad("ESTAB", 12)} ${pad(0, 6)} ${pad(state.dependency.responseMs > 1000 ? 12 : 0, 6)} 10.0.0.8:45201                   203.0.113.40:443`,
    );
  }
  lines.push("", "(simulated ss -tan — fictional TCP table)");
  return lines;
}

function formatJournal(
  state: SimulatedAppState,
  warningOnly: boolean,
): string[] {
  const entries = warningOnly
    ? state.logs.filter((l) => l.level !== "info")
    : state.logs;
  if (entries.length === 0) {
    return ["-- No entries --", "(simulated journalctl)"];
  }
  const lines = entries.map((e) => {
    const pri =
      e.level === "error" ? "err" : e.level === "warn" ? "warning" : "info";
    return `${e.time} ${SIMULATED_APP_HOST} ${e.source}[${pri}]: ${e.message}`;
  });
  lines.push("", "(simulated journalctl — fictional application/system lines)");
  return lines;
}

function formatSystemctlStatus(
  state: SimulatedAppState,
  unit: string,
): string[] {
  const normalized = unit.replace(/\.service$/, "").toLowerCase();
  if (normalized === "rean-api" || normalized === "api") {
    const active =
      state.requestOutcome === "failed" ? "degraded" : "active (running)";
    return [
      `● rean-api.service - Rean API application`,
      `     Loaded: loaded (/etc/systemd/system/rean-api.service; enabled; preset: enabled)`,
      `     Active: ${active} since Thu 2026-12-03 08:00:00 UTC; 1 day ago`,
      `   Main PID: 1420 (node)`,
      `      Tasks: ${state.resources.threadCount}`,
      `     Memory: ${state.resources.memoryMiB}M (limit: ${state.resources.memoryLimitMiB}M)`,
      `        CPU: ${state.resources.cpuPercent.toFixed(1)}% (simulated)`,
      `     CGroup: /system.slice/rean-api.service`,
      `             └─1420 node /opt/rean/api/server.js`,
      "",
      `Dec 04 ${state.logs[0]?.time ?? "11:00:00"} applab rean-api[1420]: ${state.logs[0]?.message ?? "listening on :8080"}`,
      `Dec 04 ${state.logs[1]?.time ?? "11:00:01"} applab rean-api[1420]: workers=${state.resources.activeWorkers}/${state.resources.maxWorkers} queue=${state.resources.queuedRequests}`,
      "",
      "(simulated systemctl status — not host systemd)",
    ];
  }
  if (normalized === "postgresql" || normalized === "postgres") {
    return [
      `● postgresql.service - PostgreSQL database server`,
      `     Loaded: loaded (/lib/systemd/system/postgresql.service; enabled)`,
      `     Active: active (running)`,
      `   Main PID: 980 (postgres)`,
      "",
      `Dec 04 ${state.clockTime} applab postgres[980]: pool-related app connections=${state.database.activeConnections}/${state.database.poolSize}`,
      `Dec 04 ${state.clockTime} applab postgres[980]: slow_queries=${state.database.slowQueryCount} lock_waits=${state.database.lockWaits}`,
      "",
      "(simulated systemctl status — not host systemd)",
    ];
  }
  if (normalized === "redis") {
    return [
      `● redis.service - Advanced key-value store`,
      `     Loaded: loaded (/lib/systemd/system/redis.service; enabled)`,
      `     Active: active (running)`,
      "",
      `Dec 04 ${state.clockTime} applab redis[640]: hit_ratio=${state.cache.hitRatioPercent}% misses/s=${state.cache.missesPerSec}`,
      "",
      "(simulated systemctl status — not host systemd)",
    ];
  }
  return [
    `Unit ${unit}.service could not be found in this learning terminal.`,
    "Try: rean-api, postgresql, or redis.",
  ];
}

function formatDf(): string[] {
  return [
    "Filesystem      Size  Used Avail Use% Mounted on",
    "/dev/vda1        40G   17G   21G  45% /",
    "tmpfs           2.0G     0  2.0G   0% /dev/shm",
    "",
    "(simulated df -h — fictional filesystems)",
  ];
}

export function simulateAppCommand(
  input: string,
  state: SimulatedAppState,
): SimulateAppResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { result: { kind: "empty" }, state };
  }

  const tokens = tokenize(trimmed);
  const cmd = tokens[0]?.toLowerCase() ?? "";

  if (cmd === "clear") {
    return { result: { kind: "clear" }, state };
  }

  if (cmd === "help" || cmd === "?") {
    return { result: { kind: "output", lines: HELP_LINES }, state };
  }

  if (cmd === "ps") {
    const joined = tokens.join(" ");
    if (joined.includes("--sort=-%cpu") || joined.includes("--sort=-pcpu")) {
      return {
        result: { kind: "output", lines: formatPs(state, "cpu") },
        state,
      };
    }
    if (joined.includes("--sort=-%mem") || joined.includes("--sort=-pmem")) {
      return {
        result: { kind: "output", lines: formatPs(state, "mem") },
        state,
      };
    }
    if (
      tokens.length === 1 ||
      tokens.includes("aux") ||
      tokens.includes("-ef")
    ) {
      return {
        result: { kind: "output", lines: formatPs(state, "none") },
        state,
      };
    }
    return {
      result: {
        kind: "output",
        lines: [
          "Supported: ps, ps aux, ps aux --sort=-%cpu, ps aux --sort=-%mem",
        ],
      },
      state,
    };
  }

  if (cmd === "top") {
    return { result: { kind: "output", lines: formatTop(state) }, state };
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

  if (cmd === "ss") {
    if (tokens.includes("-s")) {
      return {
        result: { kind: "output", lines: formatSsSummary(state) },
        state,
      };
    }
    if (
      tokens.includes("-tan") ||
      (tokens.includes("-ta") && tokens.includes("-n"))
    ) {
      return {
        result: { kind: "output", lines: formatSsTan(state) },
        state,
      };
    }
    if (tokens.includes("-tan")) {
      return {
        result: { kind: "output", lines: formatSsTan(state) },
        state,
      };
    }
    return {
      result: {
        kind: "output",
        lines: ["Supported in this lab: ss -s , ss -tan"],
      },
      state,
    };
  }

  if (cmd === "journalctl") {
    const pIndex = tokens.indexOf("-p");
    const priority =
      pIndex >= 0 ? tokens[pIndex + 1]?.toLowerCase() : undefined;
    const warningOnly =
      priority === "warning" ||
      priority === "warn" ||
      priority === "err" ||
      priority === "error";
    return {
      result: { kind: "output", lines: formatJournal(state, warningOnly) },
      state,
    };
  }

  if (cmd === "systemctl") {
    if (tokens[1]?.toLowerCase() === "status") {
      const unit = tokens[2] ?? "rean-api";
      return {
        result: {
          kind: "output",
          lines: formatSystemctlStatus(state, unit),
        },
        state,
      };
    }
    return {
      result: {
        kind: "output",
        lines: [
          "In this lab, use: systemctl status rean-api|postgresql|redis",
          "Start/stop/restart are not available — session-only simulation.",
        ],
      },
      state,
    };
  }

  if (cmd === "df") {
    return { result: { kind: "output", lines: formatDf() }, state };
  }

  return {
    result: {
      kind: "output",
      lines: [
        "Command not available in this learning terminal.",
        'Try "help" to see available application-performance commands.',
      ],
    },
    state,
  };
}
