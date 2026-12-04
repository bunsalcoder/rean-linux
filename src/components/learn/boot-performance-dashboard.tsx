"use client";

import { useState } from "react";

import { BootPerformanceSequence } from "@/components/learn/boot-performance-sequence";
import { Callout } from "@/components/learn/callout";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  BOOT_SCENARIOS,
  createInitialBootState,
  formatBootSeconds,
  getBootScenarioMeta,
  getFailedServices,
  getWaitingServices,
  type BootScenarioId,
} from "@/lib/simulate-boot-performance";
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
  tone?: "normal" | "warning" | "critical";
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
          {tone === "critical" ? "Issue" : tone === "warning" ? "Slow" : "OK"}
        </span>
      </div>
      <p className="text-foreground font-mono text-lg tabular-nums">{value}</p>
      <p className="text-muted-foreground text-xs">{detail}</p>
    </div>
  );
}

export function BootPerformanceDashboard() {
  const [scenarioId, setScenarioId] = useState<BootScenarioId>("healthy");
  const state = createInitialBootState(scenarioId);
  const meta = getBootScenarioMeta(scenarioId);
  const failed = getFailedServices(state);
  const waiting = getWaitingServices(state);

  const firmwareTone =
    state.stages.find((s) => s.id === "firmware")?.status === "slow"
      ? "warning"
      : "normal";
  const kernelTone =
    state.stages.find((s) => s.id === "kernel")?.status === "slow"
      ? "warning"
      : "normal";
  const initTone =
    state.stages.find((s) => s.id === "initramfs")?.status === "slow"
      ? "warning"
      : "normal";
  const userspaceTone =
    state.timings.userspaceMs > 15000
      ? "warning"
      : failed.length > 0
        ? "critical"
        : "normal";

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="text-foreground text-sm font-medium">Boot scenario</p>
        <div className="flex flex-wrap gap-2">
          {BOOT_SCENARIOS.map((s) => (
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

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <MetricCard
          title="Firmware"
          value={formatBootSeconds(state.timings.firmwareMs)}
          detail="BIOS/UEFI initialization"
          tone={firmwareTone}
        />
        <MetricCard
          title="Bootloader"
          value={formatBootSeconds(state.timings.bootloaderMs)}
          detail="Loader handoff"
        />
        <MetricCard
          title="Kernel"
          value={formatBootSeconds(state.timings.kernelMs)}
          detail="Kernel init"
          tone={kernelTone}
        />
        <MetricCard
          title="Initramfs"
          value={formatBootSeconds(state.timings.initramfsMs)}
          detail="Early userspace"
          tone={initTone}
        />
        <MetricCard
          title="Userspace"
          value={formatBootSeconds(state.timings.userspaceMs)}
          detail="PID 1 → target"
          tone={userspaceTone}
        />
        <MetricCard
          title="Total boot"
          value={formatBootSeconds(state.timings.totalMs)}
          detail={`Critical chain ${formatBootSeconds(state.timings.criticalChainMs)}`}
          tone={state.timings.totalMs > 25000 ? "warning" : "normal"}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="border-border rounded-lg border p-3">
          <p className="text-xs font-semibold tracking-wide uppercase">
            Failed services
          </p>
          {failed.length === 0 ? (
            <p className="text-muted-foreground mt-2 text-sm">None</p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm">
              {failed.map((s) => (
                <li key={s.name} className="text-destructive font-mono text-xs">
                  {s.name}
                  {s.error ? ` — ${s.error}` : ""}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="border-border rounded-lg border p-3">
          <p className="text-xs font-semibold tracking-wide uppercase">
            Waiting / delayed
          </p>
          {waiting.length === 0 ? (
            <p className="text-muted-foreground mt-2 text-sm">
              None highlighted
            </p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm">
              {waiting.map((s) => (
                <li
                  key={s.name}
                  className="font-mono text-xs text-amber-800 dark:text-amber-200"
                >
                  {s.name}
                  {s.warning ? ` — ${s.warning}` : ""}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="border-border bg-muted/40 rounded-lg border p-4">
        <p className="text-foreground text-sm font-semibold">Interpretation</p>
        <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
          {state.interpretation}
        </p>
      </div>

      <BootPerformanceSequence embeddedState={state} />

      <TerminalSimulator
        key={scenarioId}
        title={`${meta.label} — bootlab`}
        bootPerformance={scenarioId}
        suggestionsLabel="Try a command"
      />

      <Callout title="Safety">
        All timings, units, and journal lines are fictional in-memory data. This
        simulator never runs systemd-analyze, never reads host journals, and
        never changes startup configuration on your machine.
      </Callout>
    </div>
  );
}
