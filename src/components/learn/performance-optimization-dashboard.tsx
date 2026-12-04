"use client";

import { useState, type ReactNode } from "react";

import { Callout } from "@/components/learn/callout";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  createInitialOptState,
  getOptScenarioMeta,
  OPT_SCENARIOS,
  toneForAvail,
  toneForLatency,
  toneForPercent,
  type MetricTone,
  type OptScenarioId,
} from "@/lib/simulate-performance-optimization";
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

export function PerformanceOptimizationDashboard() {
  const [scenarioId, setScenarioId] = useState<OptScenarioId>("healthy");
  const state = createInitialOptState(scenarioId);
  const meta = getOptScenarioMeta(scenarioId);
  const poolUtil =
    state.application.dbPoolSize === 0
      ? 0
      : Math.round(
          (state.application.dbPoolUsed / state.application.dbPoolSize) * 100,
        );

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="text-foreground text-sm font-medium">
          Optimization scenario
        </p>
        <div className="flex flex-wrap gap-2">
          {OPT_SCENARIOS.map((s) => (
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
        <SectionTitle>CPU</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricCard
            title="Utilization"
            value={`${state.cpu.utilPercent}%`}
            detail={`user ${state.cpu.userPercent}% / sys ${state.cpu.systemPercent}%`}
            tone={toneForPercent(state.cpu.utilPercent, 70, 90)}
          />
          <MetricCard
            title="Load average"
            value={state.cpu.loadAvg.map((n) => n.toFixed(2)).join(" / ")}
            detail={`${state.logicalCpus} CPUs`}
            tone={toneForPercent(
              state.cpu.loadAvg[0],
              state.logicalCpus,
              state.logicalCpus * 1.5,
            )}
          />
          <MetricCard
            title="I/O wait"
            value={`${state.cpu.iowaitPercent}%`}
            detail="CPU waiting on storage"
            tone={toneForPercent(state.cpu.iowaitPercent, 15, 30)}
          />
          <MetricCard
            title="Runnable"
            value={String(state.cpu.runnableProcesses)}
            detail={`${state.cpu.contextSwitchesPerSec} ctxt/s`}
            tone={toneForPercent(state.cpu.runnableProcesses, 5, 8)}
          />
        </div>
      </div>

      <div className="space-y-3">
        <SectionTitle>Memory</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricCard
            title="Used"
            value={`${state.memory.usedMiB} MiB`}
            detail={`of ${state.memory.totalMiB} MiB`}
            tone={toneForPercent(
              (state.memory.usedMiB / state.memory.totalMiB) * 100,
              75,
              90,
            )}
          />
          <MetricCard
            title="Available"
            value={`${state.memory.availMiB} MiB`}
            detail="Reclaimable + free"
            tone={toneForAvail(state.memory.availMiB, 1024, 512)}
          />
          <MetricCard
            title="Cache / buffers"
            value={`${state.memory.cachedMiB + state.memory.buffersMiB} MiB`}
            detail={`cache ${state.memory.cachedMiB} / buf ${state.memory.buffersMiB}`}
          />
          <MetricCard
            title="Swap used"
            value={`${state.memory.swapUsedMiB} MiB`}
            detail={`swappiness ${state.memory.swappiness}`}
            tone={toneForPercent(
              (state.memory.swapUsedMiB /
                Math.max(1, state.memory.swapTotalMiB)) *
                100,
              25,
              60,
            )}
          />
        </div>
      </div>

      <div className="space-y-3">
        <SectionTitle>Storage</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <MetricCard
            title="Throughput"
            value={`${state.storage.readMBps}/${state.storage.writeMBps}`}
            detail="Read/write MiB/s"
          />
          <MetricCard
            title="IOPS"
            value={String(state.storage.iops)}
            detail={state.storage.device}
            tone={toneForPercent(state.storage.utilPercent, 70, 90)}
          />
          <MetricCard
            title="Latency"
            value={`${state.storage.latencyMs} ms`}
            detail="Device await"
            tone={toneForLatency(state.storage.latencyMs, 10, 25)}
          />
          <MetricCard
            title="Queue length"
            value={String(state.storage.queueLength)}
            detail="Average queue"
            tone={toneForPercent(state.storage.queueLength, 5, 15)}
          />
          <MetricCard
            title="Disk util"
            value={`${state.storage.utilPercent}%`}
            detail={`FS used ${state.storage.usedPercent}%`}
            tone={toneForPercent(state.storage.utilPercent, 70, 90)}
          />
        </div>
      </div>

      <div className="space-y-3">
        <SectionTitle>Network</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricCard
            title="Throughput"
            value={`${state.network.rxMbps}/${state.network.txMbps}`}
            detail="RX/TX Mbps"
          />
          <MetricCard
            title="Latency"
            value={`${state.network.latencyMs} ms`}
            detail="Path RTT estimate"
            tone={toneForLatency(state.network.latencyMs, 40, 80)}
          />
          <MetricCard
            title="Packet loss"
            value={`${state.network.packetLossPercent}%`}
            detail="Drop estimate"
            tone={toneForPercent(state.network.packetLossPercent, 0.5, 2)}
          />
          <MetricCard
            title="Retransmits"
            value={`${state.network.retransmitsPerSec}/s`}
            detail={`estab ${state.network.established}`}
            tone={toneForPercent(state.network.retransmitsPerSec, 5, 20)}
          />
        </div>
      </div>

      <div className="space-y-3">
        <SectionTitle>Application</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <MetricCard
            title="RPS"
            value={String(state.application.rps)}
            detail="Requests / sec"
          />
          <MetricCard
            title="p95"
            value={`${state.application.p95Ms} ms`}
            detail={`p50 ${state.application.p50Ms} ms`}
            tone={toneForLatency(state.application.p95Ms, 400, 1000)}
          />
          <MetricCard
            title="Error rate"
            value={`${state.application.errorRatePercent}%`}
            detail="Failed requests"
            tone={toneForPercent(state.application.errorRatePercent, 2, 5)}
          />
          <MetricCard
            title="Workers"
            value={`${state.application.activeWorkers}/${state.application.maxWorkers}`}
            detail={`queue ${state.application.queuedRequests}`}
            tone={toneForPercent(
              (state.application.activeWorkers / state.application.maxWorkers) *
                100,
              85,
              100,
            )}
          />
          <MetricCard
            title="DB pool"
            value={`${poolUtil}%`}
            detail={`${state.application.dbPoolUsed}/${state.application.dbPoolSize}`}
            tone={toneForPercent(poolUtil, 80, 95)}
          />
        </div>
      </div>

      <div className="border-border bg-muted/40 space-y-2 rounded-lg border p-4">
        <p className="text-sm font-semibold">Interpretation</p>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {state.interpretation}
        </p>
        <p className="text-sm">
          <span className="font-medium">Bottleneck:</span> {state.bottleneck}
        </p>
      </div>

      <div className="space-y-2">
        <SectionTitle>Correlated terminal (scenario-linked)</SectionTitle>
        <TerminalSimulator
          key={scenarioId}
          title={`${meta.label} — optlab`}
          performanceOptimization={scenarioId}
          suggestions={[
            { command: "uptime", label: "uptime" },
            { command: "top", label: "top" },
            { command: "free -h", label: "free -h" },
            { command: "iostat", label: "iostat" },
            { command: "ss -s", label: "ss -s" },
            { command: "help", label: "help" },
          ]}
          suggestionsLabel="Try a command"
        />
      </div>

      <Callout title="Measurement first">
        Switch scenarios and compare which resource is saturated before choosing
        an optimization. Healthy baseline metrics are the reference for
        before-and-after checks in the lab below.
      </Callout>
    </div>
  );
}
