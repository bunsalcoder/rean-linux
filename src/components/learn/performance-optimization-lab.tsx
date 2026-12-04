"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  applyOptimization,
  compareMetrics,
  createInitialOptState,
  OPTIMIZATION_ACTIONS,
  OPT_SCENARIOS,
  type OptimizationActionId,
  type OptScenarioId,
} from "@/lib/simulate-performance-optimization";
import { cn } from "@/lib/utils";

function MetricLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-mono tabular-nums">{value}</dd>
    </div>
  );
}

function snapshot(state: ReturnType<typeof createInitialOptState>) {
  const pool =
    state.application.dbPoolSize === 0
      ? 0
      : Math.round(
          (state.application.dbPoolUsed / state.application.dbPoolSize) * 100,
        );
  return {
    cpu: `${state.cpu.utilPercent}%`,
    load: state.cpu.loadAvg[0].toFixed(2),
    avail: `${state.memory.availMiB} MiB`,
    swap: `${state.memory.swapUsedMiB} MiB`,
    diskLat: `${state.storage.latencyMs} ms`,
    diskUtil: `${state.storage.utilPercent}%`,
    netLat: `${state.network.latencyMs} ms`,
    rps: String(state.application.rps),
    p95: `${state.application.p95Ms} ms`,
    errors: `${state.application.errorRatePercent}%`,
    workers: `${state.application.activeWorkers}/${state.application.maxWorkers}`,
    pool: `${pool}%`,
  };
}

const PROBLEM_SCENARIOS: OptScenarioId[] = [
  "cpu-saturation",
  "memory-pressure",
  "excessive-swap",
  "disk-io-bottleneck",
  "network-congestion",
  "unnecessary-services",
  "worker-saturation",
  "db-connection-pressure",
  "mixed-bottleneck",
];

export function PerformanceOptimizationLab() {
  const [scenarioId, setScenarioId] = useState<OptScenarioId>("cpu-saturation");
  const [baseline, setBaseline] = useState(() =>
    createInitialOptState("cpu-saturation"),
  );
  const [state, setState] = useState(() =>
    createInitialOptState("cpu-saturation"),
  );
  const [selected, setSelected] =
    useState<OptimizationActionId>("renice-batch-job");
  const [message, setMessage] = useState<string | null>(null);
  const [lastSafe, setLastSafe] = useState<boolean | null>(null);
  const [keptBenefit, setKeptBenefit] = useState<boolean | null>(null);
  const [decision, setDecision] = useState<"keep" | "revert" | null>(null);

  const action = OPTIMIZATION_ACTIONS.find((a) => a.id === selected)!;
  const before = snapshot(baseline);
  const after = snapshot(state);
  const comparisons = useMemo(
    () => compareMetrics(baseline, state),
    [baseline, state],
  );

  function selectScenario(id: OptScenarioId) {
    setScenarioId(id);
    const fresh = createInitialOptState(id);
    setBaseline(fresh);
    setState(fresh);
    setMessage(null);
    setLastSafe(null);
    setKeptBenefit(null);
    setDecision(null);
  }

  function apply() {
    const result = applyOptimization(state, selected);
    setState(result.state);
    setMessage(result.message);
    setLastSafe(result.safe);
    setKeptBenefit(result.keptBenefit);
    setDecision(null);
  }

  function revertToBaseline() {
    setState(createInitialOptState(scenarioId));
    setMessage("Reverted to the scenario baseline (session-only).");
    setLastSafe(true);
    setKeptBenefit(null);
    setDecision("revert");
  }

  function reset() {
    selectScenario(scenarioId);
  }

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          Before-and-after optimization lab
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Pick a fictional problem, inspect the baseline, apply one simulated
          action, compare metrics, review side effects, then keep or revert. Not
          every change is rewarded.
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">1. Select a performance problem</p>
        <div className="flex flex-wrap gap-2">
          {PROBLEM_SCENARIOS.map((id) => {
            const meta = OPT_SCENARIOS.find((s) => s.id === id)!;
            return (
              <Button
                key={id}
                type="button"
                size="sm"
                variant={id === scenarioId ? "default" : "outline"}
                onClick={() => selectScenario(id)}
              >
                {meta.label}
              </Button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="border-border rounded-lg border p-3">
          <p className="text-xs font-semibold tracking-wide uppercase">
            Baseline
          </p>
          <dl className="mt-2 space-y-1">
            <MetricLine label="CPU" value={before.cpu} />
            <MetricLine label="Load 1m" value={before.load} />
            <MetricLine label="Mem avail" value={before.avail} />
            <MetricLine label="Swap" value={before.swap} />
            <MetricLine label="Disk latency" value={before.diskLat} />
            <MetricLine label="Disk util" value={before.diskUtil} />
            <MetricLine label="Net latency" value={before.netLat} />
            <MetricLine label="RPS" value={before.rps} />
            <MetricLine label="p95" value={before.p95} />
            <MetricLine label="Errors" value={before.errors} />
            <MetricLine label="Workers" value={before.workers} />
            <MetricLine label="DB pool" value={before.pool} />
          </dl>
        </div>
        <div className="border-border rounded-lg border p-3">
          <p className="text-xs font-semibold tracking-wide uppercase">
            After simulated change
          </p>
          <dl className="mt-2 space-y-1">
            <MetricLine label="CPU" value={after.cpu} />
            <MetricLine label="Load 1m" value={after.load} />
            <MetricLine label="Mem avail" value={after.avail} />
            <MetricLine label="Swap" value={after.swap} />
            <MetricLine label="Disk latency" value={after.diskLat} />
            <MetricLine label="Disk util" value={after.diskUtil} />
            <MetricLine label="Net latency" value={after.netLat} />
            <MetricLine label="RPS" value={after.rps} />
            <MetricLine label="p95" value={after.p95} />
            <MetricLine label="Errors" value={after.errors} />
            <MetricLine label="Workers" value={after.workers} />
            <MetricLine label="DB pool" value={after.pool} />
          </dl>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">2. Review possible actions</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {OPTIMIZATION_ACTIONS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setSelected(a.id)}
              className={cn(
                "rounded-lg border p-3 text-left transition-colors",
                selected === a.id
                  ? "border-primary bg-primary/5"
                  : "border-border hover:bg-muted/50",
              )}
            >
              <p className="text-sm font-medium">{a.label}</p>
              <p className="text-muted-foreground text-xs">{a.category}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="border-border space-y-3 rounded-lg border p-3">
        <p className="text-sm font-medium">{action.label}</p>
        <p className="text-muted-foreground text-sm">{action.description}</p>
        <p className="text-sm">
          <span className="font-medium">Expected benefit:</span>{" "}
          {action.benefits}
        </p>
        <p className="text-muted-foreground text-sm">
          <span className="text-foreground font-medium">Trade-offs:</span>{" "}
          {action.tradeoffs}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" onClick={apply}>
            Apply simulated change
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={revertToBaseline}
          >
            Revert change
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={reset}>
            Reset lab
          </Button>
        </div>
      </div>

      {message ? (
        <Callout
          title={
            lastSafe === false
              ? "Applied with warning / refused"
              : keptBenefit === false
                ? "Applied — limited benefit"
                : "Applied (simulated)"
          }
        >
          {message}
        </Callout>
      ) : null}

      {state.sideEffects.length > 0 ? (
        <div className="border-border rounded-lg border p-3 text-sm">
          <p className="font-medium">Side effects</p>
          <ul className="text-muted-foreground mt-2 list-disc space-y-1 pl-5">
            {state.sideEffects.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="space-y-2">
        <p className="text-sm font-medium">3. Metric deltas</p>
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="p-2 font-medium">Metric</th>
                <th className="p-2 font-medium">Baseline</th>
                <th className="p-2 font-medium">Current</th>
                <th className="p-2 font-medium">Δ</th>
                <th className="p-2 font-medium">Result</th>
              </tr>
            </thead>
            <tbody>
              {comparisons.map((row) => (
                <tr key={row.key} className="border-t">
                  <td className="p-2">{row.label}</td>
                  <td className="p-2 font-mono tabular-nums">
                    {row.baseline}
                    {row.unit}
                  </td>
                  <td className="p-2 font-mono tabular-nums">
                    {row.current}
                    {row.unit}
                  </td>
                  <td className="p-2 font-mono tabular-nums">
                    {row.absoluteChange > 0 ? "+" : ""}
                    {row.absoluteChange}
                    {row.unit}
                    {row.percentChange !== null
                      ? ` (${row.percentChange > 0 ? "+" : ""}${row.percentChange}%)`
                      : ""}
                  </td>
                  <td
                    className={cn(
                      "p-2 capitalize",
                      row.direction === "improved" && "text-primary",
                      row.direction === "regressed" && "text-destructive",
                    )}
                  >
                    {row.direction}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">4. Keep or revert?</p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={decision === "keep" ? "default" : "outline"}
            onClick={() => setDecision("keep")}
          >
            Keep this change
          </Button>
          <Button
            type="button"
            size="sm"
            variant={decision === "revert" ? "default" : "outline"}
            onClick={revertToBaseline}
          >
            Revert to baseline
          </Button>
        </div>
        {decision === "keep" ? (
          <Callout title="Decision recorded">
            Keeping a change is only justified when the dominant bottleneck
            improved and side effects are acceptable. Document remaining limits.
          </Callout>
        ) : null}
      </div>
    </div>
  );
}
