"use client";

import { useState, type ReactNode } from "react";

import { ApplicationPerformanceLifecycle } from "@/components/learn/application-performance-lifecycle";
import { Callout } from "@/components/learn/callout";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  APP_SCENARIOS,
  createInitialAppState,
  formatAppMs,
  getAppScenarioMeta,
  toneForLatency,
  toneForPercent,
  type AppScenarioId,
  type MetricTone,
} from "@/lib/simulate-application-performance";
import { cn } from "@/lib/utils";

function MetricCard({
  title,
  value,
  detail,
  tone = "normal",
}: {
  title: string;
  value: string;
  detail: string;
  tone?: MetricTone;
}) {
  return (
    <div className="border-border bg-background space-y-2 rounded-lg border p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="text-foreground text-sm font-medium">{title}</p>
        <span
          className={cn(
            "rounded px-1.5 py-0.5 text-[0.7rem] font-medium tracking-wide uppercase",
            tone === "critical" && "bg-destructive/15 text-destructive",
            tone === "warning" &&
              "bg-amber-500/15 text-amber-700 dark:text-amber-400",
            tone === "normal" && "bg-primary/10 text-primary",
          )}
        >
          {tone === "critical" ? "Issue" : tone === "warning" ? "Watch" : "OK"}
        </span>
      </div>
      <p className="text-foreground font-mono text-lg tabular-nums">{value}</p>
      <p className="text-muted-foreground text-xs">{detail}</p>
    </div>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <p className="text-foreground text-sm font-semibold tracking-tight">
      {children}
    </p>
  );
}

export function ApplicationPerformanceDashboard() {
  const [scenarioId, setScenarioId] = useState<AppScenarioId>("healthy");
  const state = createInitialAppState(scenarioId);
  const meta = getAppScenarioMeta(scenarioId);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="text-foreground text-sm font-medium">
          Application scenario
        </p>
        <div className="flex flex-wrap gap-2">
          {APP_SCENARIOS.map((s) => (
            <Button
              key={s.id}
              type="button"
              size="sm"
              variant={s.id === scenarioId ? "default" : "outline"}
              onClick={() => setScenarioId(s.id)}
            >
              {s.label}
            </Button>
          ))}
        </div>
        <div className="border-border grid gap-3 rounded-lg border p-3 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold tracking-wide uppercase">
              Symptom
            </p>
            <p className="mt-1 text-sm">{meta.symptom}</p>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide uppercase">
              Teaching root cause
            </p>
            <p className="mt-1 text-sm">{meta.rootCause}</p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <SectionTitle>Request metrics</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <MetricCard
            title="Requests / sec"
            value={String(state.request.rps)}
            detail="Simulated throughput"
            tone={toneForPercent(state.request.rps, 300, 400)}
          />
          <MetricCard
            title="Avg response"
            value={formatAppMs(state.request.avgMs)}
            detail="Mean latency"
            tone={toneForLatency(state.request.avgMs, 200, 500)}
          />
          <MetricCard
            title="p50"
            value={formatAppMs(state.request.p50Ms)}
            detail="Median response"
            tone={toneForLatency(state.request.p50Ms, 200, 500)}
          />
          <MetricCard
            title="p95"
            value={formatAppMs(state.request.p95Ms)}
            detail="Tail (95th)"
            tone={toneForLatency(state.request.p95Ms, 400, 1000)}
          />
          <MetricCard
            title="p99"
            value={formatAppMs(state.request.p99Ms)}
            detail="Tail (99th)"
            tone={toneForLatency(state.request.p99Ms, 800, 2000)}
          />
          <MetricCard
            title="Error rate"
            value={`${state.request.errorRatePercent}%`}
            detail="Failed requests"
            tone={toneForPercent(state.request.errorRatePercent, 2, 8)}
          />
          <MetricCard
            title="Timeout rate"
            value={`${state.request.timeoutRatePercent}%`}
            detail="Timed-out requests"
            tone={toneForPercent(state.request.timeoutRatePercent, 1, 5)}
          />
          <MetricCard
            title="Concurrent"
            value={String(state.request.concurrentRequests)}
            detail={`Cap ${state.config.maxConcurrentRequests}`}
            tone={toneForPercent(
              (state.request.concurrentRequests /
                state.config.maxConcurrentRequests) *
                100,
              70,
              90,
            )}
          />
        </div>
      </div>

      <div className="space-y-3">
        <SectionTitle>Application resources</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3">
          <MetricCard
            title="CPU"
            value={`${state.resources.cpuPercent}%`}
            detail="App process utilization"
            tone={toneForPercent(state.resources.cpuPercent, 70, 90)}
          />
          <MetricCard
            title="Memory"
            value={`${state.resources.memoryMiB} / ${state.resources.memoryLimitMiB} MiB`}
            detail="RSS vs limit"
            tone={toneForPercent(
              (state.resources.memoryMiB / state.resources.memoryLimitMiB) *
                100,
              75,
              90,
            )}
          />
          <MetricCard
            title="Threads"
            value={String(state.resources.threadCount)}
            detail="Process threads"
          />
          <MetricCard
            title="Active workers"
            value={`${state.resources.activeWorkers} / ${state.resources.maxWorkers}`}
            detail="Worker pool"
            tone={
              state.resources.activeWorkers >= state.resources.maxWorkers
                ? "warning"
                : "normal"
            }
          />
          <MetricCard
            title="Queued requests"
            value={String(state.resources.queuedRequests)}
            detail="Waiting for a worker"
            tone={toneForPercent(state.resources.queuedRequests, 20, 80)}
          />
          <MetricCard
            title="Open FDs"
            value={`${state.resources.openFileDescriptors}`}
            detail={`Limit ${state.resources.fdLimit}`}
            tone={toneForPercent(
              (state.resources.openFileDescriptors / state.resources.fdLimit) *
                100,
              50,
              80,
            )}
          />
        </div>
      </div>

      <div className="space-y-3">
        <SectionTitle>Database</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <MetricCard
            title="Query time"
            value={formatAppMs(state.database.queryResponseMs)}
            detail="Typical query latency"
            tone={toneForLatency(state.database.queryResponseMs, 50, 200)}
          />
          <MetricCard
            title="Slow queries"
            value={String(state.database.slowQueryCount)}
            detail="Recent window count"
            tone={toneForPercent(state.database.slowQueryCount, 5, 20)}
          />
          <MetricCard
            title="Active connections"
            value={`${state.database.activeConnections} / ${state.database.poolSize}`}
            detail="Pool occupancy"
            tone={toneForPercent(state.database.poolUtilizationPercent, 70, 90)}
          />
          <MetricCard
            title="Pool utilization"
            value={`${state.database.poolUtilizationPercent}%`}
            detail="Connections in use"
            tone={toneForPercent(state.database.poolUtilizationPercent, 70, 90)}
          />
          <MetricCard
            title="Lock waits"
            value={String(state.database.lockWaits)}
            detail="Contention indicators"
            tone={toneForPercent(state.database.lockWaits, 3, 8)}
          />
        </div>
      </div>

      <div className="space-y-3">
        <SectionTitle>Cache</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricCard
            title="Hit ratio"
            value={`${state.cache.hitRatioPercent}%`}
            detail="Cache effectiveness"
            tone={
              state.cache.hitRatioPercent < 50
                ? "critical"
                : state.cache.hitRatioPercent < 80
                  ? "warning"
                  : "normal"
            }
          />
          <MetricCard
            title="Misses / sec"
            value={String(state.cache.missesPerSec)}
            detail="Origin/DB pressure"
            tone={toneForPercent(state.cache.missesPerSec, 30, 60)}
          />
          <MetricCard
            title="Cache latency"
            value={formatAppMs(state.cache.latencyMs)}
            detail="Lookup time"
          />
          <MetricCard
            title="Evictions / min"
            value={String(state.cache.evictionsPerMin)}
            detail="Capacity pressure"
            tone={toneForPercent(state.cache.evictionsPerMin, 20, 50)}
          />
        </div>
      </div>

      <div className="space-y-3">
        <SectionTitle>Dependencies</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricCard
            title="Dependency RTT"
            value={formatAppMs(state.dependency.responseMs)}
            detail={state.dependency.name}
            tone={toneForLatency(state.dependency.responseMs, 200, 1000)}
          />
          <MetricCard
            title="Failed requests"
            value={String(state.dependency.failedRequests)}
            detail="Upstream failures"
            tone={toneForPercent(state.dependency.failedRequests, 10, 40)}
          />
          <MetricCard
            title="Timeouts"
            value={String(state.dependency.timeoutCount)}
            detail="Upstream timeouts"
            tone={toneForPercent(state.dependency.timeoutCount, 5, 20)}
          />
          <MetricCard
            title="Retries"
            value={String(state.dependency.retryCount)}
            detail="Retry attempts"
            tone={toneForPercent(state.dependency.retryCount, 50, 200)}
          />
        </div>
      </div>

      <div className="border-border bg-muted/40 rounded-lg border p-4">
        <p className="text-foreground text-sm font-semibold">Interpretation</p>
        <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
          {state.interpretation}
        </p>
        <p className="text-muted-foreground mt-2 text-xs">
          Likely bottleneck: {state.bottleneck}
        </p>
      </div>

      <ApplicationPerformanceLifecycle embeddedState={state} />

      <TerminalSimulator
        key={scenarioId}
        title={`${meta.label} — applab`}
        applicationPerformance={scenarioId}
        suggestionsLabel="Try a command"
      />

      <Callout title="Safety">
        All metrics, logs, sockets, and process rows are fictional in-memory
        data. This simulator never inspects host processes, databases, caches,
        or network services, and never changes real application configuration.
      </Callout>
    </div>
  );
}
