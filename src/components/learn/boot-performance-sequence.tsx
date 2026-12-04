"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  BOOT_SCENARIOS,
  createInitialBootState,
  formatBootSeconds,
  type BootScenarioId,
  type BootStage,
  type BootStageId,
  type SimulatedBootState,
} from "@/lib/simulate-boot-performance";
import { cn } from "@/lib/utils";

function statusStyles(status: BootStage["status"]): string {
  if (status === "failed") {
    return "border-destructive bg-destructive/10 text-destructive";
  }
  if (status === "slow" || status === "waiting") {
    return "border-amber-500/50 bg-amber-500/10 text-amber-800 dark:text-amber-200";
  }
  return "border-border bg-background text-foreground";
}

function StageDetail({ stage }: { stage: BootStage }) {
  return (
    <div className="border-border bg-muted/40 space-y-2 rounded-lg border p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-foreground text-sm font-semibold">{stage.label}</p>
        <p className="font-mono text-sm tabular-nums">
          {formatBootSeconds(stage.durationMs)}
        </p>
      </div>
      <p className="text-muted-foreground text-sm leading-relaxed">
        {stage.detail}
      </p>
      <p className="text-sm leading-relaxed">
        <span className="font-medium">This scenario: </span>
        {stage.summary}
      </p>
      <p className="text-muted-foreground text-xs">
        {stage.sequential
          ? "Sequential stage — later stages wait for this one."
          : "Service startup is largely parallel; dependencies still serialize critical paths."}
      </p>
    </div>
  );
}

export function BootPerformanceSequence({
  embeddedState,
  onScenarioChange,
}: {
  embeddedState?: SimulatedBootState;
  onScenarioChange?: (id: BootScenarioId) => void;
} = {}) {
  const [scenarioId, setScenarioId] = useState<BootScenarioId>("healthy");
  const [selectedStage, setSelectedStage] = useState<BootStageId>("firmware");

  const state = embeddedState ?? createInitialBootState(scenarioId);
  const stage =
    state.stages.find((s) => s.id === selectedStage) ?? state.stages[0]!;

  function selectScenario(id: BootScenarioId) {
    setScenarioId(id);
    onScenarioChange?.(id);
    const next = createInitialBootState(id);
    const problem = next.stages.find(
      (s) =>
        s.status === "slow" || s.status === "failed" || s.status === "waiting",
    );
    setSelectedStage(problem?.id ?? "firmware");
  }

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          Boot sequence visualization
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Follow Firmware → Bootloader → Kernel → Initramfs → Root filesystem →
          systemd → Services → Target. Select a stage for details. Service
          startup is the main parallel phase.
        </p>
      </div>

      {!embeddedState ? (
        <div className="flex flex-wrap gap-2">
          {BOOT_SCENARIOS.map((s) => (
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
        {state.stages.map((s, index) => (
          <div key={s.id} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedStage(s.id)}
              className={cn(
                "min-w-[7.5rem] rounded-lg border px-3 py-2 text-left transition-colors",
                "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                statusStyles(s.status),
                selectedStage === s.id && "ring-ring ring-2",
              )}
            >
              <p className="text-[0.65rem] font-semibold tracking-wide uppercase">
                {s.label}
              </p>
              <p className="mt-1 font-mono text-xs tabular-nums">
                {formatBootSeconds(s.durationMs)}
              </p>
              {s.status !== "ok" ? (
                <p className="mt-1 text-[0.65rem] capitalize">{s.status}</p>
              ) : null}
            </button>
            {index < state.stages.length - 1 ? (
              <span
                className="text-muted-foreground hidden shrink-0 sm:inline"
                aria-hidden
              >
                →
              </span>
            ) : null}
          </div>
        ))}
      </div>

      <div className="border-border grid gap-3 rounded-lg border p-3 sm:grid-cols-3">
        <div>
          <p className="text-xs font-semibold tracking-wide uppercase">Total</p>
          <p className="mt-1 font-mono text-sm tabular-nums">
            {formatBootSeconds(state.timings.totalMs)}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-wide uppercase">
            Userspace
          </p>
          <p className="mt-1 font-mono text-sm tabular-nums">
            {formatBootSeconds(state.timings.userspaceMs)}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-wide uppercase">
            Critical chain
          </p>
          <p className="mt-1 font-mono text-sm tabular-nums">
            {formatBootSeconds(state.timings.criticalChainMs)}
          </p>
        </div>
      </div>

      <StageDetail stage={stage} />

      <Callout title="Sequential vs parallel">
        Firmware through PID 1 setup are largely sequential. Once systemd starts
        the unit graph, many services activate in parallel — so the slowest
        single service is not always what delays the final target.
      </Callout>
    </div>
  );
}
