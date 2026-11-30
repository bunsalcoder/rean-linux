"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  createInitialLoadState,
  getLoadCondition,
  LOAD_CONDITIONS,
  loadMetricStatus,
  type LoadConditionId,
  type MetricStatus,
  type SimulatedLoadState,
} from "@/lib/simulate-system-load-and-bottlenecks";
import { cn } from "@/lib/utils";

const DASHBOARD_SUGGESTIONS = [
  { command: "uptime", label: "uptime" },
  { command: "top", label: "top" },
  { command: "vmstat 1 5", label: "vmstat 1 5" },
  { command: "mpstat -P ALL", label: "mpstat -P ALL" },
  { command: "iostat -x", label: "iostat -x" },
  { command: "free -h", label: "free -h" },
  { command: "ps aux --sort=-%cpu", label: "ps --sort=-%cpu" },
  { command: "ss -s", label: "ss -s" },
  { command: "help", label: "help" },
] as const;

function statusLabel(status: MetricStatus): string {
  if (status === "critical") return "Critical";
  if (status === "warning") return "Warning";
  return "Normal";
}

function MetricCard({
  title,
  value,
  detail,
  status,
}: {
  title: string;
  value: string;
  detail: string;
  status: MetricStatus;
}) {
  return (
    <div className="border-border bg-background space-y-2 rounded-lg border p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="text-foreground text-sm font-medium">{title}</p>
        <span
          className={cn(
            "rounded px-1.5 py-0.5 text-[0.7rem] font-medium tracking-wide uppercase",
            status === "critical" && "bg-destructive/15 text-destructive",
            status === "warning" &&
              "bg-amber-500/15 text-amber-700 dark:text-amber-400",
            status === "normal" && "bg-primary/10 text-primary",
          )}
        >
          {statusLabel(status)}
        </span>
      </div>
      <p className="text-foreground font-mono text-lg tabular-nums">{value}</p>
      <p className="text-muted-foreground text-xs">{detail}</p>
    </div>
  );
}

function InterpretationPanel({ state }: { state: SimulatedLoadState }) {
  return (
    <div className="border-border bg-muted/40 space-y-2 rounded-lg border p-4">
      <p className="text-foreground text-sm font-semibold">Interpretation</p>
      <p className="text-muted-foreground text-sm leading-relaxed">
        {state.interpretation}
      </p>
      {state.dependencyLatencyMs > 100 && (
        <p className="text-sm text-amber-600 dark:text-amber-400">
          Dependency latency:{" "}
          <span className="font-mono font-semibold">
            {state.dependencyLatencyMs} ms
          </span>{" "}
          — investigate upstream service, not host.
        </p>
      )}
    </div>
  );
}

function ProcessTable({ state }: { state: SimulatedLoadState }) {
  const sorted = [...state.processes].sort(
    (a, b) => b.cpuPercent - a.cpuPercent,
  );
  return (
    <div className="border-border bg-background overflow-hidden rounded-lg border">
      <div className="border-border border-b px-3 py-2">
        <p className="text-foreground text-sm font-medium">Top Processes</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full font-mono text-xs">
          <thead>
            <tr className="border-border text-muted-foreground border-b">
              <th className="px-3 py-1.5 text-left">PID</th>
              <th className="px-3 py-1.5 text-left">USER</th>
              <th className="px-3 py-1.5 text-left">STAT</th>
              <th className="px-3 py-1.5 text-right">%CPU</th>
              <th className="px-3 py-1.5 text-right">%MEM</th>
              <th className="px-3 py-1.5 text-right">RSS</th>
              <th className="px-3 py-1.5 text-left">COMMAND</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((p) => (
              <tr
                key={p.pid}
                className={cn(
                  "border-border/50 border-b last:border-0",
                  p.state === "D" && "bg-amber-500/5",
                  p.cpuPercent > 50 && "bg-destructive/5",
                )}
              >
                <td className="px-3 py-1.5 tabular-nums">{p.pid}</td>
                <td className="px-3 py-1.5">{p.user}</td>
                <td
                  className={cn(
                    "px-3 py-1.5 font-semibold",
                    p.state === "D" && "text-amber-600 dark:text-amber-400",
                    p.state === "R" && "text-primary",
                    p.state === "Z" && "text-destructive",
                  )}
                >
                  {p.state}
                </td>
                <td
                  className={cn(
                    "px-3 py-1.5 text-right tabular-nums",
                    p.cpuPercent > 50 && "text-destructive font-semibold",
                  )}
                >
                  {p.cpuPercent.toFixed(1)}
                </td>
                <td className="px-3 py-1.5 text-right tabular-nums">
                  {p.memPercent.toFixed(1)}
                </td>
                <td className="px-3 py-1.5 text-right tabular-nums">
                  {p.rssMiB}&nbsp;MiB
                </td>
                <td className="max-w-[12rem] truncate px-3 py-1.5">
                  {p.command}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-3 py-2">
        <p className="text-muted-foreground text-[0.7rem]">
          Simulated process table — not live host data. R=running, S=sleep,
          D=uninterruptible, Z=zombie.
        </p>
      </div>
    </div>
  );
}

export function SystemLoadAndBottlenecksDashboard() {
  const [conditionId, setConditionId] = useState<LoadConditionId>("healthy");
  const [terminalKey, setTerminalKey] = useState(0);
  const [state, setState] = useState<SimulatedLoadState>(() =>
    createInitialLoadState("healthy"),
  );

  const condition = getLoadCondition(conditionId);

  function handleConditionChange(id: LoadConditionId) {
    setConditionId(id);
    setState(createInitialLoadState(id));
    setTerminalKey((k) => k + 1);
  }

  return (
    <div className="space-y-6">
      {/* Scenario selector */}
      <div className="space-y-3">
        <p className="text-foreground text-sm font-medium">Load Condition</p>
        <div className="flex flex-wrap gap-2">
          {LOAD_CONDITIONS.map((c) => (
            <Button
              key={c.id}
              variant={conditionId === c.id ? "default" : "outline"}
              size="sm"
              onClick={() => handleConditionChange(c.id)}
            >
              {c.label}
            </Button>
          ))}
        </div>
        <p className="text-muted-foreground text-sm">
          <span className="font-medium">{condition.symptom}</span>
        </p>
      </div>

      {/* Metric cards row 1 — load / CPU */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <MetricCard
          title="Load 1 / 5 / 15"
          value={`${state.loadAvg[0].toFixed(2)} / ${state.loadAvg[1].toFixed(2)} / ${state.loadAvg[2].toFixed(2)}`}
          detail={`${state.logicalCpus} logical CPUs · r=${state.runnableTasks} b=${state.blockedTasks}`}
          status={loadMetricStatus("load", state)}
        />
        <MetricCard
          title="CPU Utilization"
          value={`${state.cpu.utilPercent}%`}
          detail={`us ${state.cpu.us}% · sy ${state.cpu.sy}% · id ${state.cpu.id}%`}
          status={loadMetricStatus("cpu", state)}
        />
        <MetricCard
          title="I/O Wait"
          value={`${state.cpu.wa}%`}
          detail="CPU time waiting for I/O to complete"
          status={loadMetricStatus("iowait", state)}
        />
        <MetricCard
          title="App Response"
          value={`${state.appResponseMs} ms`}
          detail="Simulated end-to-end application latency"
          status={loadMetricStatus("app-response", state)}
        />
      </div>

      {/* Metric cards row 2 — memory / disk / network */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <MetricCard
          title="Memory Available"
          value={`${state.memory.availMiB} MiB`}
          detail={`Used ${state.memory.usedMiB} MiB of ${state.memory.totalMiB} MiB`}
          status={loadMetricStatus("memory", state)}
        />
        <MetricCard
          title="Swap Used"
          value={`${state.memory.swapUsedMiB} MiB`}
          detail={`si ${state.memory.swapInKBs} kB/s · so ${state.memory.swapOutKBs} kB/s`}
          status={loadMetricStatus("swap", state)}
        />
        <MetricCard
          title="Disk Util / Await"
          value={`${state.disk.utilPercent}% / ${state.disk.awaitMs} ms`}
          detail={`Queue depth ${state.disk.queueDepth.toFixed(1)} · ${state.disk.device}`}
          status={loadMetricStatus("disk", state)}
        />
        <MetricCard
          title="Net Latency"
          value={`${state.network.latencyMs} ms`}
          detail={`RX ${state.network.rxMbps} Mbps · TX ${state.network.txMbps} Mbps · ${state.network.packetLossPercent}% loss`}
          status={loadMetricStatus("network", state)}
        />
      </div>

      {/* Interpretation */}
      <InterpretationPanel state={state} />

      {/* Process table */}
      <ProcessTable state={state} />

      {/* Terminal */}
      <TerminalSimulator
        key={terminalKey}
        systemLoadAndBottlenecks={conditionId}
        suggestions={DASHBOARD_SUGGESTIONS}
        suggestionsLabel="Explore this condition"
      />

      {/* Safety callout */}
      <Callout title="Simulated data only">
        All metrics, process lists, and command outputs above are fictional
        in-memory data. This dashboard never reads host CPU, memory, disk, or
        network — and never executes real commands.
      </Callout>
    </div>
  );
}
