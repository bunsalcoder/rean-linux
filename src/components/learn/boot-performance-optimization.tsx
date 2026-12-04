"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  applyBootOptimization,
  createInitialBootState,
  formatBootSeconds,
  OPTIMIZATION_ACTIONS,
  type OptimizationActionId,
  type SimulatedBootState,
} from "@/lib/simulate-boot-performance";
import { cn } from "@/lib/utils";

export function BootPerformanceOptimization() {
  const [baseline] = useState<SimulatedBootState>(() =>
    createInitialBootState("multiple-problems"),
  );
  const [state, setState] = useState<SimulatedBootState>(() =>
    createInitialBootState("multiple-problems"),
  );
  const [message, setMessage] = useState<string | null>(null);
  const [lastSafe, setLastSafe] = useState<boolean | null>(null);

  function apply(actionId: OptimizationActionId) {
    const result = applyBootOptimization(state, actionId);
    setState(result.state);
    setMessage(result.message);
    setLastSafe(result.safe);
  }

  function reset() {
    setState(createInitialBootState("multiple-problems"));
    setMessage(null);
    setLastSafe(null);
  }

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          Boot optimization lab
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Start from the multiple-problems snapshot. Recommend session-only
          changes, then compare original vs updated timings. The lab refuses
          unsafe disables and rewards fixing real blockers when present.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="border-border rounded-lg border p-3">
          <p className="text-xs font-semibold tracking-wide uppercase">
            Original boot
          </p>
          <dl className="mt-2 space-y-1 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Total</dt>
              <dd className="font-mono tabular-nums">
                {formatBootSeconds(baseline.timings.totalMs)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Userspace</dt>
              <dd className="font-mono tabular-nums">
                {formatBootSeconds(baseline.timings.userspaceMs)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Critical chain</dt>
              <dd className="font-mono tabular-nums">
                {formatBootSeconds(baseline.timings.criticalChainMs)}
              </dd>
            </div>
          </dl>
        </div>
        <div className="border-border rounded-lg border p-3">
          <p className="text-xs font-semibold tracking-wide uppercase">
            After simulated changes
          </p>
          <dl className="mt-2 space-y-1 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Total</dt>
              <dd className="font-mono tabular-nums">
                {formatBootSeconds(state.timings.totalMs)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Userspace</dt>
              <dd className="font-mono tabular-nums">
                {formatBootSeconds(state.timings.userspaceMs)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Critical chain</dt>
              <dd className="font-mono tabular-nums">
                {formatBootSeconds(state.timings.criticalChainMs)}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="border-border rounded-lg border p-3">
        <p className="text-sm font-medium">Enabled optional candidates</p>
        <ul className="mt-2 space-y-1 text-sm">
          {state.services
            .filter((s) => s.optionalAtBoot || s.name === "data.mount")
            .map((s) => (
              <li key={s.name} className="font-mono text-xs">
                {s.name} · {s.enabled} · {s.state} ·{" "}
                {formatBootSeconds(s.durationMs)}
                {s.warning ? ` · ${s.warning}` : ""}
              </li>
            ))}
        </ul>
        {state.disabledOptional.length > 0 ? (
          <p className="text-muted-foreground mt-2 text-xs">
            Session disables: {state.disabledOptional.join(", ")}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Recommend a change</p>
        <div className="grid gap-2">
          {OPTIMIZATION_ACTIONS.map((action) => (
            <button
              key={action.id}
              type="button"
              onClick={() => apply(action.id)}
              className={cn(
                "border-border hover:bg-muted/50 rounded-lg border p-3 text-left transition-colors",
              )}
            >
              <p className="text-sm font-medium">{action.label}</p>
              <p className="text-muted-foreground text-xs">
                {action.description}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" onClick={reset}>
          Reset simulation
        </Button>
      </div>

      {message ? (
        <Callout title={lastSafe ? "Applied (simulated)" : "Blocked"}>
          {message}
        </Callout>
      ) : null}

      <div className="border-border bg-muted/40 rounded-lg border p-3 text-sm">
        <p className="font-medium">Current interpretation</p>
        <p className="text-muted-foreground mt-1 leading-relaxed">
          {state.interpretation}
        </p>
      </div>

      <Callout title="Safe optimization principles">
        Identify unnecessary enabled services, understand dependencies, review
        startup time and failures, reduce blocking dependencies carefully, never
        disable essential units blindly, and validate after every change. This
        lab only mutates in-memory state.
      </Callout>
    </div>
  );
}
