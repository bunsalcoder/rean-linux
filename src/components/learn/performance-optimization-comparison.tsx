"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  applyOptimization,
  compareMetrics,
  createInitialOptState,
  OPTIMIZATION_ACTIONS,
  type OptimizationActionId,
} from "@/lib/simulate-performance-optimization";
import { cn } from "@/lib/utils";

const DEMO_ACTIONS: OptimizationActionId[] = [
  "raise-workers",
  "raise-db-pool",
  "reduce-retries",
  "improve-cache-ttl",
  "clear-page-cache",
  "add-cpu-capacity",
];

export function PerformanceOptimizationComparison() {
  const baseline = useMemo(() => createInitialOptState("mixed-bottleneck"), []);
  const [actionId, setActionId] =
    useState<OptimizationActionId>("raise-workers");
  const result = useMemo(
    () =>
      applyOptimization(createInitialOptState("mixed-bottleneck"), actionId),
    [actionId],
  );
  const rows = compareMetrics(baseline, result.state);
  const action = OPTIMIZATION_ACTIONS.find((a) => a.id === actionId)!;

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          Before-and-after comparison
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Start from the mixed bottleneck baseline. Apply one deterministic
          action and compare multiple resources at once — improvements in one
          area can regress another.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {DEMO_ACTIONS.map((id) => {
          const meta = OPTIMIZATION_ACTIONS.find((a) => a.id === id)!;
          return (
            <Button
              key={id}
              type="button"
              size="sm"
              variant={id === actionId ? "default" : "outline"}
              onClick={() => setActionId(id)}
            >
              {meta.label}
            </Button>
          );
        })}
      </div>

      <div className="border-border rounded-lg border p-3 text-sm">
        <p className="font-medium">{action.label}</p>
        <p className="text-muted-foreground mt-1">{action.tradeoffs}</p>
        <p className="mt-2">{result.message}</p>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="p-2 font-medium">Category</th>
              <th className="p-2 font-medium">Metric</th>
              <th className="p-2 font-medium">Baseline</th>
              <th className="p-2 font-medium">Optimized</th>
              <th className="p-2 font-medium">Absolute Δ</th>
              <th className="p-2 font-medium">% Δ</th>
              <th className="p-2 font-medium">Result</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-t">
                <td className="text-muted-foreground p-2">{row.category}</td>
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
                </td>
                <td className="p-2 font-mono tabular-nums">
                  {row.percentChange === null
                    ? "—"
                    : `${row.percentChange > 0 ? "+" : ""}${row.percentChange}%`}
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

      {result.state.sideEffects.length > 0 ? (
        <div className="border-border rounded-lg border p-3 text-sm">
          <p className="font-medium">Related side effects</p>
          <ul className="text-muted-foreground mt-2 list-disc space-y-1 pl-5">
            {result.state.sideEffects.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <Callout title="Bottlenecks move">
        Example: raising workers on a mixed incident may change request queuing
        while increasing database connection pressure. Optimize the dominant
        constraint, then re-measure everything you care about.
      </Callout>
    </div>
  );
}
