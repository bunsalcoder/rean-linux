"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  createInitialProcessPerformanceState,
  getProcessCondition,
  PROCESS_CONDITIONS,
  processMetricStatus,
  type MetricStatus,
  type ProcessConditionId,
  type ProcessStateCode,
  type SimulatedProcess,
  type SimulatedProcessPerformanceState,
} from "@/lib/simulate-process-performance";
import { cn } from "@/lib/utils";

const DASHBOARD_SUGGESTIONS = [
  { command: "ps aux --sort=-%cpu", label: "ps aux CPU" },
  { command: "ps -ef", label: "ps -ef" },
  { command: "top", label: "top" },
  { command: "htop", label: "htop" },
  { command: "pstree", label: "pstree" },
  { command: "pgrep node", label: "pgrep node" },
  { command: "renice 10 -p 3100", label: "renice" },
  { command: "help", label: "help" },
] as const;

type SortKey = "cpu" | "mem" | "pid";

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

function ResourceBars({
  title,
  processes,
  field,
}: {
  title: string;
  processes: readonly SimulatedProcess[];
  field: "cpu" | "mem";
}) {
  const top = [...processes]
    .sort((a, b) => b[field] - a[field])
    .slice(0, 6)
    .filter((process) => process[field] > 0);
  const max = Math.max(1, ...top.map((process) => process[field]));
  return (
    <div className="border-border bg-background space-y-3 rounded-lg border p-3">
      <p className="text-foreground text-sm font-medium">{title}</p>
      <ul className="space-y-2">
        {top.map((process) => (
          <li key={`${field}-${process.pid}`} className="space-y-1">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="text-foreground font-mono">
                {process.command} ({process.pid})
              </span>
              <span className="text-muted-foreground font-mono tabular-nums">
                {process[field].toFixed(1)}%
              </span>
            </div>
            <div className="bg-muted h-1.5 overflow-hidden rounded-full">
              <div
                className="bg-primary/80 h-full rounded-full"
                style={{ width: `${(process[field] / max) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground text-[0.7rem]">
        Simulated — not live host metrics.
      </p>
    </div>
  );
}

export function ProcessPerformanceDashboard() {
  const [conditionId, setConditionId] = useState<ProcessConditionId>("healthy");
  const [terminalKey, setTerminalKey] = useState(0);
  const [state, setState] = useState<SimulatedProcessPerformanceState>(() =>
    createInitialProcessPerformanceState("healthy"),
  );
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("cpu");
  const [stateFilter, setStateFilter] = useState<ProcessStateCode | "all">(
    "all",
  );
  const [selectedPid, setSelectedPid] = useState<number | null>(2210);

  const condition = getProcessCondition(conditionId);
  const selected =
    state.processes.find((process) => process.pid === selectedPid) ??
    state.processes[0] ??
    null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = state.processes.filter((process) => {
      if (stateFilter !== "all" && process.state !== stateFilter) {
        return false;
      }
      if (!q) return true;
      return (
        process.command.toLowerCase().includes(q) ||
        String(process.pid).includes(q) ||
        String(process.ppid).includes(q)
      );
    });
    list = [...list].sort((a, b) => {
      if (sortKey === "mem") return b.mem - a.mem;
      if (sortKey === "pid") return a.pid - b.pid;
      return b.cpu - a.cpu;
    });
    return list;
  }, [state.processes, query, sortKey, stateFilter]);

  const children = selected
    ? state.processes.filter((process) => process.ppid === selected.pid)
    : [];
  const parent = selected
    ? state.processes.find((process) => process.pid === selected.ppid)
    : null;

  function selectCondition(id: ProcessConditionId) {
    const next = createInitialProcessPerformanceState(id);
    setConditionId(id);
    setState(next);
    setTerminalKey((value) => value + 1);
    setSelectedPid(
      next.processes.find(
        (p) => p.cpu === Math.max(...next.processes.map((x) => x.cpu)),
      )?.pid ??
        next.processes[0]?.pid ??
        null,
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Process monitoring dashboard
        </h3>
        <p className="text-muted-foreground text-sm">
          Explore eight fictional system conditions. Search, sort, and filter
          the process table, inspect parent/child links, and keep the embedded
          terminal on the same snapshot. Everything is simulated.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {PROCESS_CONDITIONS.map((item) => (
          <Button
            key={item.id}
            type="button"
            size="sm"
            variant={conditionId === item.id ? "default" : "outline"}
            onClick={() => selectCondition(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <div className="border-border bg-muted/30 space-y-2 rounded-lg border p-4 text-sm">
        <p className="text-foreground font-medium">{condition.label}</p>
        <p className="text-muted-foreground">{condition.symptom}</p>
        <p className="text-muted-foreground text-xs">
          Why it matters: {condition.rootCause}
        </p>
        <p className="text-muted-foreground">{state.interpretation}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Processes"
          value={String(state.processes.length)}
          detail={`R ${state.runnableCount} · S ${state.sleepingCount} · D ${state.uninterruptibleCount} · Z ${state.zombieCount}`}
          status={processMetricStatus("zombies", state)}
        />
        <MetricCard
          title="Threads"
          value={String(state.totalThreads)}
          detail="Sum of simulated thread counts"
          status={processMetricStatus("threads", state)}
        />
        <MetricCard
          title="CPU busy"
          value={`${state.cpuUserPercent + state.cpuSystemPercent}%`}
          detail={`us ${state.cpuUserPercent}% · sy ${state.cpuSystemPercent}% · wa ${state.cpuIowaitPercent}%`}
          status={processMetricStatus("cpu", state)}
        />
        <MetricCard
          title="App response"
          value={`${state.appResponseMs} ms`}
          detail={`Avail mem ${state.memoryAvailableMiB} MiB · load ${state.loadAvg[0].toFixed(2)}`}
          status={processMetricStatus("app-response", state)}
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <ResourceBars
          title="CPU consumption by process"
          processes={state.processes}
          field="cpu"
        />
        <ResourceBars
          title="Memory consumption by process"
          processes={state.processes}
          field="mem"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <label className="flex min-w-[12rem] flex-1 flex-col gap-1 text-sm">
          <span className="text-muted-foreground text-xs">
            Search name or PID
          </span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="border-border bg-background focus-visible:ring-ring rounded-md border px-3 py-2 font-mono text-sm outline-none focus-visible:ring-2"
            placeholder="node, 2210, …"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground text-xs">Sort</span>
          <select
            value={sortKey}
            onChange={(event) => setSortKey(event.target.value as SortKey)}
            className="border-border bg-background focus-visible:ring-ring rounded-md border px-3 py-2 text-sm outline-none focus-visible:ring-2"
          >
            <option value="cpu">CPU</option>
            <option value="mem">Memory</option>
            <option value="pid">PID</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted-foreground text-xs">State filter</span>
          <select
            value={stateFilter}
            onChange={(event) =>
              setStateFilter(event.target.value as ProcessStateCode | "all")
            }
            className="border-border bg-background focus-visible:ring-ring rounded-md border px-3 py-2 text-sm outline-none focus-visible:ring-2"
          >
            <option value="all">All</option>
            <option value="R">R</option>
            <option value="S">S</option>
            <option value="D">D</option>
            <option value="T">T</option>
            <option value="Z">Z</option>
            <option value="I">I</option>
          </select>
        </label>
      </div>

      <div className="border-border overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[48rem] text-left text-sm">
          <thead className="bg-muted/40 text-muted-foreground text-xs tracking-wide uppercase">
            <tr>
              <th className="px-3 py-2 font-medium">PID</th>
              <th className="px-3 py-2 font-medium">PPID</th>
              <th className="px-3 py-2 font-medium">Command</th>
              <th className="px-3 py-2 font-medium">STAT</th>
              <th className="px-3 py-2 font-medium">%CPU</th>
              <th className="px-3 py-2 font-medium">%MEM</th>
              <th className="px-3 py-2 font-medium">Nice</th>
              <th className="px-3 py-2 font-medium">Thr</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((process) => (
              <tr
                key={process.pid}
                role="button"
                tabIndex={0}
                aria-pressed={selectedPid === process.pid}
                aria-label={`Select process ${process.command} PID ${process.pid}`}
                className={cn(
                  "border-border hover:bg-muted/30 focus-visible:ring-ring cursor-pointer border-t focus-visible:ring-2 focus-visible:outline-none",
                  selectedPid === process.pid && "bg-primary/5",
                )}
                onClick={() => setSelectedPid(process.pid)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedPid(process.pid);
                  }
                }}
              >
                <td className="px-3 py-2 font-mono text-xs">{process.pid}</td>
                <td className="px-3 py-2 font-mono text-xs">{process.ppid}</td>
                <td className="px-3 py-2 font-mono text-xs">
                  {process.command}
                </td>
                <td className="px-3 py-2 font-mono text-xs">{process.state}</td>
                <td className="px-3 py-2 font-mono text-xs tabular-nums">
                  {process.cpu.toFixed(1)}
                </td>
                <td className="px-3 py-2 font-mono text-xs tabular-nums">
                  {process.mem.toFixed(1)}
                </td>
                <td className="px-3 py-2 font-mono text-xs">{process.nice}</td>
                <td className="px-3 py-2 font-mono text-xs">
                  {process.threads}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected ? (
        <div className="border-border bg-background space-y-2 rounded-lg border p-4 text-sm">
          <p className="text-foreground font-medium">
            Process detail — {selected.command} (PID {selected.pid})
          </p>
          <ul className="text-muted-foreground grid gap-1 font-mono text-xs sm:grid-cols-2">
            <li>
              PPID {selected.ppid}
              {parent ? ` → ${parent.command}` : ""}
            </li>
            <li>
              State {selected.state} · role {selected.role}
            </li>
            <li>
              RSS {selected.rssMiB} MiB · VSZ {selected.vszMiB} MiB
            </li>
            <li>
              Nice {selected.nice} · priority {selected.priority}
            </li>
            <li>
              Threads {selected.threads} · elapsed {selected.elapsed}
            </li>
            <li>Context switches (sim) {selected.contextSwitches}</li>
          </ul>
          {children.length > 0 ? (
            <p className="text-muted-foreground text-xs">
              Children:{" "}
              {children
                .map((child) => `${child.command}(${child.pid})`)
                .join(", ")}
            </p>
          ) : (
            <p className="text-muted-foreground text-xs">No child processes.</p>
          )}
        </div>
      ) : null}

      <TerminalSimulator
        key={`${conditionId}-${terminalKey}`}
        processPerformance={conditionId}
        suggestions={DASHBOARD_SUGGESTIONS}
        suggestionsLabel="Process commands"
        onProcessPerformanceChange={setState}
      />

      <Callout title="Simulation safety">
        This dashboard never reads your host process table, never runs real{" "}
        <span className="font-mono">ps</span>/
        <span className="font-mono">top</span>, and never changes real
        priorities. All values are fictional.
      </Callout>
    </div>
  );
}
