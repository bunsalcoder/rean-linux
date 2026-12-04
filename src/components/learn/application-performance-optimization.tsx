"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  APP_CONFIG_SETTINGS,
  createInitialAppState,
  DEFAULT_APP_CONFIG,
  formatAppMs,
  updateAppConfigSetting,
  type ConfigSettingId,
  type SimulatedAppState,
} from "@/lib/simulate-application-performance";
import { cn } from "@/lib/utils";

function MetricLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-mono tabular-nums">{value}</dd>
    </div>
  );
}

function snapshot(state: SimulatedAppState) {
  return {
    p95: formatAppMs(state.request.p95Ms),
    p99: formatAppMs(state.request.p99Ms),
    rps: String(state.request.rps),
    errors: `${state.request.errorRatePercent}%`,
    cpu: `${state.resources.cpuPercent}%`,
    queue: String(state.resources.queuedRequests),
    pool: `${state.database.poolUtilizationPercent}%`,
    cache: `${state.cache.hitRatioPercent}%`,
    retries: String(state.dependency.retryCount),
    dep: formatAppMs(state.dependency.responseMs),
  };
}

export function ApplicationPerformanceOptimization() {
  const [baseline] = useState(() => createInitialAppState("mixed-incident"));
  const [state, setState] = useState(() =>
    createInitialAppState("mixed-incident"),
  );
  const [message, setMessage] = useState<string | null>(null);
  const [lastSafe, setLastSafe] = useState<boolean | null>(null);
  const [selected, setSelected] = useState<ConfigSettingId>("retryLimit");

  const before = snapshot(baseline);
  const after = snapshot(state);
  const setting = APP_CONFIG_SETTINGS.find((s) => s.id === selected)!;

  function applyValue(value: number) {
    const result = updateAppConfigSetting(state, selected, value);
    setState(result.state);
    setMessage(result.message);
    setLastSafe(result.safe);
  }

  function reset() {
    setState(
      createInitialAppState("mixed-incident", { ...DEFAULT_APP_CONFIG }),
    );
    setMessage(null);
    setLastSafe(null);
  }

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          Application optimization lab
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Start from the mixed incident. Adjust fictional settings and compare
          metrics. Indiscriminate increases against database or dependency
          bottlenecks are called out — session-only, in memory.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="border-border rounded-lg border p-3">
          <p className="text-xs font-semibold tracking-wide uppercase">
            Baseline
          </p>
          <dl className="mt-2 space-y-1">
            <MetricLine label="p95" value={before.p95} />
            <MetricLine label="p99" value={before.p99} />
            <MetricLine label="RPS" value={before.rps} />
            <MetricLine label="Errors" value={before.errors} />
            <MetricLine label="CPU" value={before.cpu} />
            <MetricLine label="Queue" value={before.queue} />
            <MetricLine label="DB pool" value={before.pool} />
            <MetricLine label="Cache hit" value={before.cache} />
            <MetricLine label="Retries" value={before.retries} />
            <MetricLine label="Dependency" value={before.dep} />
          </dl>
        </div>
        <div className="border-border rounded-lg border p-3">
          <p className="text-xs font-semibold tracking-wide uppercase">
            After simulated changes
          </p>
          <dl className="mt-2 space-y-1">
            <MetricLine label="p95" value={after.p95} />
            <MetricLine label="p99" value={after.p99} />
            <MetricLine label="RPS" value={after.rps} />
            <MetricLine label="Errors" value={after.errors} />
            <MetricLine label="CPU" value={after.cpu} />
            <MetricLine label="Queue" value={after.queue} />
            <MetricLine label="DB pool" value={after.pool} />
            <MetricLine label="Cache hit" value={after.cache} />
            <MetricLine label="Retries" value={after.retries} />
            <MetricLine label="Dependency" value={after.dep} />
          </dl>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-medium">Select a setting</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {APP_CONFIG_SETTINGS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelected(s.id)}
              className={cn(
                "rounded-lg border p-3 text-left transition-colors",
                selected === s.id
                  ? "border-primary bg-primary/5"
                  : "border-border hover:bg-muted/50",
              )}
            >
              <p className="text-sm font-medium">{s.label}</p>
              <p className="text-muted-foreground text-xs">
                Current: {state.config[s.id]} {s.unit}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="border-border space-y-3 rounded-lg border p-3">
        <p className="text-sm font-medium">{setting.label}</p>
        <p className="text-muted-foreground text-sm">{setting.description}</p>
        <p className="text-muted-foreground text-xs leading-relaxed">
          Trade-off: {setting.tradeoff}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-sm" htmlFor="app-config-range">
            Value:{" "}
            <span className="font-mono tabular-nums">
              {state.config[setting.id]} {setting.unit}
            </span>
          </label>
          <input
            id="app-config-range"
            type="range"
            min={setting.min}
            max={setting.max}
            step={setting.step}
            value={state.config[setting.id]}
            onChange={(e) => applyValue(Number(e.target.value))}
            className="accent-primary w-full max-w-md"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => applyValue(state.config[setting.id] - setting.step)}
          >
            Decrease
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => applyValue(state.config[setting.id] + setting.step)}
          >
            Increase
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={reset}>
            Reset simulation
          </Button>
        </div>
      </div>

      {message ? (
        <Callout
          title={
            lastSafe === false ? "Applied with warning" : "Applied (simulated)"
          }
        >
          {message}
        </Callout>
      ) : null}

      <div className="border-border bg-muted/40 rounded-lg border p-3 text-sm">
        <p className="font-medium">Current interpretation</p>
        <p className="text-muted-foreground mt-1 leading-relaxed">
          {state.interpretation}
        </p>
      </div>

      <Callout title="Optimization principles">
        Match changes to the bottleneck. Raising workers or concurrency against
        a slow database or dependency can worsen queues and tail latency.
        Lowering retries during a storm often helps more than adding capacity.
        All changes stay in memory for this lesson session only.
      </Callout>
    </div>
  );
}
