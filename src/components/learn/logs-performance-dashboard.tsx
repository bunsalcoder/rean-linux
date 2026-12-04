"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  getLogEntriesForScenario,
  getLogPerfScenarioMeta,
  LOGPERF_SCENARIOS,
  type LogPerfScenarioId,
} from "@/lib/simulate-logs-and-performance-diagnosis";
import { cn } from "@/lib/utils";

export function LogsPerformanceDashboard() {
  const [scenarioId, setScenarioId] =
    useState<LogPerfScenarioId>("memory-exhaustion");
  const meta = getLogPerfScenarioMeta(scenarioId);
  const entries = getLogEntriesForScenario(scenarioId);

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          Scenario lab
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Switch among fictional host conditions. The embedded terminal output
          stays consistent with the selected scenario — never reading real
          journals or /var/log.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {LOGPERF_SCENARIOS.map((s) => (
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

      <div className="border-border max-h-40 overflow-y-auto rounded-lg border p-3">
        <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
          Active log sample ({entries.length})
        </p>
        <ul className="space-y-1 font-mono text-[0.7rem]">
          {entries.map((e) => (
            <li
              key={e.id}
              className={cn(
                e.severity === "err" ||
                  e.severity === "crit" ||
                  e.severity === "emerg" ||
                  e.severity === "alert"
                  ? "text-destructive"
                  : e.severity === "warning"
                    ? "text-amber-800 dark:text-amber-200"
                    : "text-foreground",
              )}
            >
              {e.time} {e.severity} {e.service}: {e.message}
            </li>
          ))}
        </ul>
      </div>

      <TerminalSimulator
        key={scenarioId}
        title={`${meta.label} — logperf-lab`}
        logsAndPerformanceDiagnosis={scenarioId}
        suggestionsLabel="Try a command"
      />

      <Callout title="Safety">
        All commands return deterministic fictional output. The simulator never
        executes a host shell, never reads /proc or /var/log, and never opens
        the real systemd journal.
      </Callout>
    </div>
  );
}
