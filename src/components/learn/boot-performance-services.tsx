"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  BOOT_SCENARIOS,
  createInitialBootState,
  formatBootSeconds,
  type BootScenarioId,
  type BootService,
} from "@/lib/simulate-boot-performance";
import { cn } from "@/lib/utils";

function ServiceDetail({ service }: { service: BootService }) {
  return (
    <div className="border-border bg-muted/40 space-y-3 rounded-lg border p-4">
      <div className="space-y-1">
        <p className="font-mono text-sm font-semibold">{service.name}</p>
        <p className="text-muted-foreground text-sm">{service.description}</p>
      </div>
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted-foreground text-xs uppercase">Duration</dt>
          <dd className="font-mono tabular-nums">
            {formatBootSeconds(service.durationMs)}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-xs uppercase">State</dt>
          <dd className="font-mono">{service.state}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-xs uppercase">Enabled</dt>
          <dd className="font-mono">{service.enabled}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-xs uppercase">
            Critical chain
          </dt>
          <dd>{service.onCriticalChain ? "Yes" : "No"}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-muted-foreground text-xs uppercase">After=</dt>
          <dd className="font-mono text-xs">
            {service.after.length ? service.after.join(", ") : "(none)"}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-muted-foreground text-xs uppercase">Requires=</dt>
          <dd className="font-mono text-xs">
            {service.requires.length ? service.requires.join(", ") : "(none)"}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-muted-foreground text-xs uppercase">Wants=</dt>
          <dd className="font-mono text-xs">
            {service.wants.length ? service.wants.join(", ") : "(none)"}
          </dd>
        </div>
      </dl>
      {service.warning ? (
        <p className="text-sm text-amber-800 dark:text-amber-200">
          Warning: {service.warning}
        </p>
      ) : null}
      {service.error ? (
        <p className="text-destructive text-sm">Error: {service.error}</p>
      ) : null}
      <p className="text-muted-foreground text-xs">
        {service.essential
          ? "Treated as essential in this training environment."
          : service.optionalAtBoot
            ? "Optional at boot in this lab — candidate for careful review."
            : "Present in the fictional lab; role depends on workload."}
      </p>
    </div>
  );
}

export function BootPerformanceServices() {
  const [scenarioId, setScenarioId] = useState<BootScenarioId>("healthy");
  const state = createInitialBootState(scenarioId);
  const [selected, setSelected] = useState("nginx.service");

  const service =
    state.services.find((s) => s.name === selected) ?? state.services[0]!;

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          Service startup analyzer
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Inspect fictional units from the bootlab environment. Durations,
          enablement, and dependencies stay consistent with the selected
          scenario. Not every unit exists on every real distribution.
        </p>
      </div>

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

      <div className="border-border overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-muted/40 text-muted-foreground text-xs tracking-wide uppercase">
            <tr>
              <th className="px-3 py-2 font-medium">Unit</th>
              <th className="px-3 py-2 font-medium">Duration</th>
              <th className="px-3 py-2 font-medium">State</th>
              <th className="px-3 py-2 font-medium">Enabled</th>
              <th className="px-3 py-2 font-medium">Critical</th>
            </tr>
          </thead>
          <tbody>
            {state.services.map((s) => (
              <tr
                key={s.name}
                role="button"
                tabIndex={0}
                aria-pressed={selected === s.name}
                aria-label={`Inspect unit ${s.name}`}
                className={cn(
                  "border-border hover:bg-muted/30 focus-visible:ring-ring cursor-pointer border-t focus-visible:ring-2 focus-visible:outline-none",
                  selected === s.name && "bg-primary/5",
                )}
                onClick={() => setSelected(s.name)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelected(s.name);
                  }
                }}
              >
                <td className="px-3 py-2 font-mono text-xs">{s.name}</td>
                <td className="px-3 py-2 font-mono text-xs tabular-nums">
                  {formatBootSeconds(s.durationMs)}
                </td>
                <td className="px-3 py-2 font-mono text-xs">{s.state}</td>
                <td className="px-3 py-2 font-mono text-xs">{s.enabled}</td>
                <td className="px-3 py-2 text-xs">
                  {s.onCriticalChain ? "Yes" : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ServiceDetail service={service} />

      <Callout title="Ordering vs dependencies">
        <code className="font-mono text-xs">After=</code> /{" "}
        <code className="font-mono text-xs">Before=</code> control order.{" "}
        <code className="font-mono text-xs">Requires=</code> /{" "}
        <code className="font-mono text-xs">Wants=</code> pull other units in.
        They are related but not interchangeable — a unit can start after
        another without requiring it.
      </Callout>
    </div>
  );
}
