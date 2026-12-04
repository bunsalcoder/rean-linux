"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  APP_SCENARIOS,
  createInitialAppState,
  formatAppMs,
  getSlowestLifecycleStage,
  type AppLifecycleStage,
  type AppScenarioId,
  type LifecycleStageId,
  type SimulatedAppState,
} from "@/lib/simulate-application-performance";
import { cn } from "@/lib/utils";

function statusStyles(status: AppLifecycleStage["status"]): string {
  if (status === "failed") {
    return "border-destructive bg-destructive/10 text-destructive";
  }
  if (status === "delayed") {
    return "border-amber-500/50 bg-amber-500/10 text-amber-800 dark:text-amber-200";
  }
  return "border-border bg-background text-foreground";
}

function outcomeLabel(outcome: SimulatedAppState["requestOutcome"]): string {
  if (outcome === "failed") return "Failed request";
  if (outcome === "delayed") return "Delayed request";
  return "Successful request";
}

function StageDetail({
  stage,
  isSlowest,
  totalMs,
}: {
  stage: AppLifecycleStage;
  isSlowest: boolean;
  totalMs: number;
}) {
  const share =
    totalMs > 0 ? Math.round((stage.durationMs / totalMs) * 100) : 0;
  return (
    <div className="border-border bg-muted/40 space-y-2 rounded-lg border p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-foreground text-sm font-semibold">{stage.label}</p>
        <p className="font-mono text-sm tabular-nums">
          {formatAppMs(stage.durationMs)} · {share}%
        </p>
      </div>
      <p className="text-muted-foreground text-sm leading-relaxed">
        {stage.detail}
      </p>
      <p className="text-sm leading-relaxed">
        <span className="font-medium">This scenario: </span>
        {stage.summary}
      </p>
      {isSlowest ? (
        <p className="text-xs text-amber-800 dark:text-amber-200">
          Slowest stage on this request path — delays here dominate total
          duration.
        </p>
      ) : null}
    </div>
  );
}

export function ApplicationPerformanceLifecycle({
  embeddedState,
  onScenarioChange,
}: {
  embeddedState?: SimulatedAppState;
  onScenarioChange?: (id: AppScenarioId) => void;
} = {}) {
  const [scenarioId, setScenarioId] = useState<AppScenarioId>("healthy");
  const [selectedStage, setSelectedStage] =
    useState<LifecycleStageId>("worker");

  const state = embeddedState ?? createInitialAppState(scenarioId);
  const slowest = getSlowestLifecycleStage(state.lifecycle);
  const stage =
    state.lifecycle.find((s) => s.id === selectedStage) ?? state.lifecycle[0]!;

  const sumCheck = state.lifecycle.reduce((acc, s) => acc + s.durationMs, 0);

  function selectScenario(id: AppScenarioId) {
    setScenarioId(id);
    onScenarioChange?.(id);
    const next = createInitialAppState(id);
    const problem = next.lifecycle.find(
      (s) => s.status === "delayed" || s.status === "failed",
    );
    const focus = problem ?? getSlowestLifecycleStage(next.lifecycle);
    setSelectedStage(focus.id);
  }

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          Application request lifecycle
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Follow Client → Network → Application server → Worker → Cache /
          Database / External dependency → Response. Stage times sum to the
          total request duration.
        </p>
      </div>

      {!embeddedState ? (
        <div className="flex flex-wrap gap-2">
          {APP_SCENARIOS.map((s) => (
            <Button
              key={s.id}
              type="button"
              size="sm"
              variant={s.id === scenarioId ? "default" : "outline"}
              onClick={() => selectScenario(s.id)}
            >
              {s.label}
            </Button>
          ))}
        </div>
      ) : null}

      <div className="flex gap-2 overflow-x-auto pb-1">
        {state.lifecycle.map((s, index) => {
          const isSlowest = s.id === slowest.id;
          return (
            <div key={s.id} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedStage(s.id)}
                className={cn(
                  "min-w-[7rem] rounded-lg border px-3 py-2 text-left transition-colors",
                  "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                  statusStyles(s.status),
                  selectedStage === s.id && "ring-ring ring-2",
                  isSlowest && s.status === "ok" && "ring-1 ring-amber-500/40",
                )}
              >
                <p className="text-[0.65rem] font-semibold tracking-wide uppercase">
                  {s.label}
                </p>
                <p className="mt-1 font-mono text-xs tabular-nums">
                  {formatAppMs(s.durationMs)}
                </p>
                {s.status !== "ok" ? (
                  <p className="mt-1 text-[0.65rem] capitalize">{s.status}</p>
                ) : isSlowest ? (
                  <p className="mt-1 text-[0.65rem]">slowest</p>
                ) : null}
              </button>
              {index < state.lifecycle.length - 1 ? (
                <span
                  className="text-muted-foreground hidden shrink-0 sm:inline"
                  aria-hidden
                >
                  →
                </span>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="border-border grid gap-3 rounded-lg border p-3 sm:grid-cols-3">
        <div>
          <p className="text-xs font-semibold tracking-wide uppercase">
            Total duration
          </p>
          <p className="mt-1 font-mono text-sm tabular-nums">
            {formatAppMs(state.totalRequestMs)}
          </p>
          <p className="text-muted-foreground mt-1 text-[0.65rem]">
            Stage sum {formatAppMs(sumCheck)}
            {sumCheck === state.totalRequestMs ? " · consistent" : " · check"}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-wide uppercase">
            Request state
          </p>
          <p className="mt-1 text-sm">{outcomeLabel(state.requestOutcome)}</p>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-wide uppercase">
            Slowest stage
          </p>
          <p className="mt-1 text-sm">
            {slowest.label} ({formatAppMs(slowest.durationMs)})
          </p>
        </div>
      </div>

      <StageDetail
        stage={stage}
        isSlowest={stage.id === slowest.id}
        totalMs={state.totalRequestMs}
      />

      <Callout title="How delays accumulate">
        Each dependency on the path adds to wall-clock time. A healthy app
        server can still look slow when cache misses, database waits, or
        external API latency dominate — and retries can multiply that cost.
      </Callout>
    </div>
  );
}
