"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  INCIDENT_TIMELINE_EVENTS,
  METRIC_TIMELINE,
  type TimelineEvent,
  type TimelineEventKind,
} from "@/lib/simulate-logs-and-performance-diagnosis";
import { cn } from "@/lib/utils";

const KIND_META: Record<
  TimelineEventKind,
  { label: string; className: string; hint: string }
> = {
  observed: {
    label: "Observed event",
    className: "border-border bg-muted/40 text-foreground",
    hint: "Logged fact — not yet labeled as cause or symptom.",
  },
  symptom: {
    label: "Performance symptom",
    className:
      "border-amber-500/40 bg-amber-500/10 text-amber-950 dark:text-amber-100",
    hint: "User-visible or metric degradation. May be an effect, not a cause.",
  },
  suspected: {
    label: "Suspected cause",
    className:
      "border-orange-500/40 bg-orange-500/10 text-orange-950 dark:text-orange-100",
    hint: "Strong candidate based on timing — still needs confirmation.",
  },
  confirmed: {
    label: "Confirmed finding",
    className: "border-primary/40 bg-primary/10 text-foreground",
    hint: "Corroborated within this fictional scenario.",
  },
};

function KindBadge({ kind }: { kind: TimelineEventKind }) {
  const meta = KIND_META[kind];
  return (
    <span
      className={cn(
        "inline-flex rounded border px-1.5 py-0.5 text-[0.65rem] font-medium tracking-wide uppercase",
        meta.className,
      )}
    >
      {meta.label}
    </span>
  );
}

export function LogsPerformanceTimeline() {
  const [selectedId, setSelectedId] = useState<string>(
    INCIDENT_TIMELINE_EVENTS[0]!.id,
  );
  const [showMetrics, setShowMetrics] = useState(true);

  const selected: TimelineEvent =
    INCIDENT_TIMELINE_EVENTS.find((e) => e.id === selectedId) ??
    INCIDENT_TIMELINE_EVENTS[0]!;

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          Performance Incident Timeline
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Compare related events from the journal, kernel, application,
          database, and metrics. Temporal order matters — correlation alone does
          not prove causation.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(KIND_META) as TimelineEventKind[]).map((kind) => (
          <div
            key={kind}
            className="text-muted-foreground flex items-center gap-1.5 text-xs"
          >
            <KindBadge kind={kind} />
            <span className="hidden sm:inline">{KIND_META[kind].hint}</span>
          </div>
        ))}
      </div>

      <ol className="border-border relative ml-2 space-y-0 border-l pl-4 sm:ml-3 sm:pl-5">
        {INCIDENT_TIMELINE_EVENTS.map((event) => {
          const active = event.id === selectedId;
          return (
            <li key={event.id} className="relative pb-4 last:pb-0">
              <span
                className={cn(
                  "absolute top-1.5 -left-[1.3rem] size-2.5 rounded-full border-2 sm:-left-[1.55rem]",
                  active
                    ? "border-primary bg-primary"
                    : "border-border bg-background",
                )}
                aria-hidden
              />
              <button
                type="button"
                onClick={() => setSelectedId(event.id)}
                className={cn(
                  "w-full rounded-lg border p-3 text-left transition-colors",
                  active
                    ? "border-primary bg-primary/5"
                    : "border-border hover:bg-muted/40",
                )}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs">{event.time}</span>
                  <KindBadge kind={event.kind} />
                  <span className="text-muted-foreground text-xs capitalize">
                    {event.source}
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium">{event.label}</p>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="border-border bg-background space-y-2 rounded-lg border p-4">
        <h4 className="text-sm font-semibold">Event detail</h4>
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground text-xs">Time</dt>
            <dd className="font-mono">{selected.time}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-xs">Classification</dt>
            <dd>
              <KindBadge kind={selected.kind} />
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-muted-foreground text-xs">Detail</dt>
            <dd className="mt-0.5 leading-relaxed">{selected.detail}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-muted-foreground text-xs">Related log IDs</dt>
            <dd className="font-mono text-xs">
              {selected.relatedLogIds.length > 0
                ? selected.relatedLogIds.join(", ")
                : "(metric-only sample)"}
            </dd>
          </div>
        </dl>
        <p className="text-muted-foreground text-xs">
          {KIND_META[selected.kind].hint}
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-semibold">Metric samples</h4>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowMetrics((v) => !v)}
          >
            {showMetrics ? "Hide" : "Show"}
          </Button>
        </div>
        {showMetrics ? (
          <div className="border-border overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[36rem] text-left text-xs">
              <thead className="bg-muted/40 text-muted-foreground uppercase">
                <tr>
                  <th className="px-2 py-1.5 font-medium">Time</th>
                  <th className="px-2 py-1.5 font-medium">CPU%</th>
                  <th className="px-2 py-1.5 font-medium">Mem avail</th>
                  <th className="px-2 py-1.5 font-medium">Swap</th>
                  <th className="px-2 py-1.5 font-medium">Disk await</th>
                  <th className="px-2 py-1.5 font-medium">Retrans</th>
                  <th className="px-2 py-1.5 font-medium">App ms</th>
                </tr>
              </thead>
              <tbody>
                {METRIC_TIMELINE.map((m) => (
                  <tr key={m.time} className="border-border border-t">
                    <td className="px-2 py-1.5 font-mono">{m.time}</td>
                    <td className="px-2 py-1.5">{m.cpuPercent}</td>
                    <td className="px-2 py-1.5">{m.memAvailMiB} MiB</td>
                    <td className="px-2 py-1.5">{m.swapUsedMiB} MiB</td>
                    <td className="px-2 py-1.5">{m.diskAwaitMs} ms</td>
                    <td className="px-2 py-1.5">{m.netRetransmits}</td>
                    <td className="px-2 py-1.5">{m.appResponseMs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      <Callout title="Build the story carefully">
        In this fictional window, latency rises and memory falls <em>before</em>{" "}
        the OOM kill. Disk errors and a later slow query appear afterward —
        useful context, but not automatic proof they caused the earlier outage.
      </Callout>
    </div>
  );
}
