"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  TIMELINE_INCIDENTS,
  type TimelineIncident,
  type TimelineSample,
} from "@/lib/simulate-system-load-and-bottlenecks";
import { cn } from "@/lib/utils";

type MetricKey = keyof Omit<TimelineSample, "t">;

const METRIC_META: Record<
  MetricKey,
  {
    label: string;
    unit: string;
    warningThreshold: number;
    criticalThreshold: number;
    higherIsBad: boolean;
  }
> = {
  cpuUtilPercent: {
    label: "CPU Util",
    unit: "%",
    warningThreshold: 70,
    criticalThreshold: 90,
    higherIsBad: true,
  },
  memAvailMiB: {
    label: "Mem Avail",
    unit: " MiB",
    warningThreshold: 1500,
    criticalThreshold: 500,
    higherIsBad: false,
  },
  diskAwaitMs: {
    label: "Disk Await",
    unit: " ms",
    warningThreshold: 40,
    criticalThreshold: 100,
    higherIsBad: true,
  },
  netLatencyMs: {
    label: "Net Latency",
    unit: " ms",
    warningThreshold: 80,
    criticalThreshold: 200,
    higherIsBad: true,
  },
  appResponseMs: {
    label: "App Response",
    unit: " ms",
    warningThreshold: 400,
    criticalThreshold: 1000,
    higherIsBad: true,
  },
};

type SampleStatus = "normal" | "warning" | "critical";

function getSampleStatus(key: MetricKey, value: number): SampleStatus {
  const meta = METRIC_META[key];
  if (meta.higherIsBad) {
    if (value >= meta.criticalThreshold) return "critical";
    if (value >= meta.warningThreshold) return "warning";
    return "normal";
  } else {
    if (value <= meta.criticalThreshold) return "critical";
    if (value <= meta.warningThreshold) return "warning";
    return "normal";
  }
}

function getBarHeight(
  key: MetricKey,
  value: number,
  samples: readonly TimelineSample[],
): number {
  const values = samples.map((s) => s[key] as number);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const meta = METRIC_META[key];
  if (meta.higherIsBad) {
    return Math.max(4, ((value - min) / range) * 100);
  } else {
    // invert so lower available mem = taller bar
    return Math.max(4, ((max - value) / range) * 100);
  }
}

function MiniChart({
  incident,
  metricKey,
  selectedT,
  onSelectT,
}: {
  incident: TimelineIncident;
  metricKey: MetricKey;
  selectedT: number;
  onSelectT: (t: number) => void;
}) {
  const meta = METRIC_META[metricKey];
  const samples = incident.samples;

  return (
    <div className="border-border bg-background space-y-2 rounded-lg border p-3">
      <p className="text-foreground text-xs font-semibold">
        {meta.label}{" "}
        <span className="text-muted-foreground font-normal">
          ({meta.unit.trim()})
        </span>
      </p>
      <div className="flex items-end gap-0.5" style={{ height: "60px" }}>
        {samples.map((s) => {
          const value = s[metricKey] as number;
          const status = getSampleStatus(metricKey, value);
          const height = getBarHeight(metricKey, value, samples);
          return (
            <button
              key={s.t}
              type="button"
              onClick={() => onSelectT(s.t)}
              aria-label={`Select T+${s.t} minutes, ${meta.label} ${value}${meta.unit}, ${status}`}
              aria-pressed={s.t === selectedT}
              title={`T+${s.t}m: ${value}${meta.unit} (${status})`}
              style={{ height: `${height}%`, minHeight: "4px" }}
              className={cn(
                "focus-visible:ring-ring flex-1 rounded-t transition-opacity focus-visible:ring-2 focus-visible:outline-none",
                s.t === selectedT &&
                  "ring-foreground/40 opacity-100 ring-1 ring-offset-1",
                s.t !== selectedT && "opacity-70 hover:opacity-90",
                status === "critical" && "bg-destructive/70",
                status === "warning" && "bg-amber-500/60",
                status === "normal" && "bg-primary/50",
              )}
            />
          );
        })}
      </div>
      <div className="text-muted-foreground flex justify-between text-[0.65rem]">
        <span>T+0m</span>
        <span>T+{samples[samples.length - 1]?.t ?? 0}m</span>
      </div>
    </div>
  );
}

type QuestionState = {
  selected: string | null;
  submitted: boolean;
};

const ANSWER_LABELS: Record<string, string> = {
  cpuUtilPercent: "CPU utilization",
  memAvailMiB: "available memory",
  diskAwaitMs: "disk await",
  netLatencyMs: "network latency",
  appResponseMs: "application response time",
};

export function SystemLoadAndBottlenecksTimeline() {
  const [incidentIndex, setIncidentIndex] = useState(0);
  const [selectedT, setSelectedT] = useState(0);
  const [questionState, setQuestionState] = useState<
    Record<string, QuestionState>
  >({});

  const incident = TIMELINE_INCIDENTS[incidentIndex]!;
  const sample =
    incident.samples.find((s) => s.t === selectedT) ?? incident.samples[0]!;

  const qs = questionState[incident.id] ?? { selected: null, submitted: false };

  function updateQs(id: string, patch: Partial<QuestionState>) {
    setQuestionState((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? { selected: null, submitted: false }), ...patch },
    }));
  }

  const metricKeys: MetricKey[] = [
    "cpuUtilPercent",
    "memAvailMiB",
    "diskAwaitMs",
    "netLatencyMs",
    "appResponseMs",
  ];

  const questionOptions: { key: MetricKey; label: string }[] = metricKeys.map(
    (k) => ({
      key: k,
      label: `${METRIC_META[k].label} — ${ANSWER_LABELS[k]}`,
    }),
  );

  const isCorrect = qs.selected === incident.answerKey;

  return (
    <div className="space-y-6">
      {/* Incident selector */}
      <div className="space-y-3">
        <p className="text-foreground text-sm font-medium">Incident Timeline</p>
        <div className="flex flex-wrap gap-2">
          {TIMELINE_INCIDENTS.map((inc, i) => (
            <Button
              key={inc.id}
              variant={incidentIndex === i ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setIncidentIndex(i);
                setSelectedT(0);
              }}
            >
              {inc.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Incident description */}
      <div className="border-border bg-muted/40 rounded-lg border p-4">
        <p className="text-foreground text-sm font-semibold">
          {incident.label}
        </p>
        <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
          {incident.description}
        </p>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {metricKeys.map((key) => (
          <MiniChart
            key={key}
            incident={incident}
            metricKey={key}
            selectedT={selectedT}
            onSelectT={setSelectedT}
          />
        ))}
      </div>

      {/* Time scrubber */}
      <div className="space-y-2">
        <div className="text-muted-foreground flex items-center justify-between text-xs">
          <span>T+0m</span>
          <span className="text-foreground font-medium">
            Selected: T+{selectedT}m
          </span>
          <span>
            T+{incident.samples[incident.samples.length - 1]?.t ?? 0}m
          </span>
        </div>
        <div className="flex gap-1">
          {incident.samples.map((s) => (
            <button
              key={s.t}
              type="button"
              aria-label={`Jump to T+${s.t} minutes`}
              aria-pressed={s.t === selectedT}
              onClick={() => setSelectedT(s.t)}
              className={cn(
                "focus-visible:ring-ring flex-1 rounded py-1.5 font-mono text-[0.6rem] transition-colors focus-visible:ring-2 focus-visible:outline-none",
                s.t === selectedT
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80",
              )}
            >
              {s.t}
            </button>
          ))}
        </div>
      </div>

      {/* Selected sample detail */}
      <div className="border-border bg-background grid grid-cols-2 gap-3 rounded-lg border p-4 sm:grid-cols-3 lg:grid-cols-5">
        <p className="text-foreground col-span-full text-xs font-semibold tracking-wide uppercase">
          At T+{selectedT}m
        </p>
        {metricKeys.map((key) => {
          const value = sample[key] as number;
          const status = getSampleStatus(key, value);
          const meta = METRIC_META[key];
          return (
            <div key={key} className="space-y-1">
              <p className="text-muted-foreground text-xs">{meta.label}</p>
              <p
                className={cn(
                  "font-mono text-sm font-semibold tabular-nums",
                  status === "critical" && "text-destructive",
                  status === "warning" && "text-amber-600 dark:text-amber-400",
                  status === "normal" && "text-foreground",
                )}
              >
                {value}
                {meta.unit}
              </p>
              <p className="text-muted-foreground text-[0.65rem] capitalize">
                {status}
              </p>
            </div>
          );
        })}
      </div>

      {/* Teaching point */}
      <div className="border-border border-l-primary bg-primary/5 rounded-r-lg border border-l-4 p-4">
        <p className="text-foreground text-sm font-medium">Teaching Point</p>
        <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
          {incident.teachingPoint}
        </p>
      </div>

      {/* Correlation question */}
      <div className="border-border bg-muted/30 space-y-4 rounded-lg border p-5">
        <p className="text-foreground text-sm font-semibold">
          Correlation Question
        </p>
        <p className="text-foreground text-sm">{incident.question}</p>
        <div className="space-y-2">
          {questionOptions.map((opt) => (
            <button
              key={opt.key}
              type="button"
              disabled={qs.submitted}
              onClick={() => {
                if (!qs.submitted) {
                  updateQs(incident.id, { selected: opt.key });
                }
              }}
              className={cn(
                "focus-visible:ring-ring w-full rounded-lg border p-3 text-left text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none",
                !qs.submitted && "hover:bg-muted/60 cursor-pointer",
                !qs.submitted &&
                  qs.selected === opt.key &&
                  "border-primary bg-primary/5",
                !qs.submitted && qs.selected !== opt.key && "border-border",
                qs.submitted &&
                  opt.key === incident.answerKey &&
                  "border-primary bg-primary/10",
                qs.submitted &&
                  qs.selected === opt.key &&
                  opt.key !== incident.answerKey &&
                  "border-destructive bg-destructive/10",
                qs.submitted &&
                  qs.selected !== opt.key &&
                  opt.key !== incident.answerKey &&
                  "border-border opacity-60",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {!qs.submitted ? (
          <Button
            size="sm"
            disabled={!qs.selected}
            onClick={() => updateQs(incident.id, { submitted: true })}
          >
            Check
          </Button>
        ) : (
          <div
            className={cn(
              "rounded-lg border p-4",
              isCorrect
                ? "border-primary/40 bg-primary/5"
                : "border-destructive/40 bg-destructive/5",
            )}
          >
            <p
              className={cn(
                "text-sm font-medium",
                isCorrect ? "text-primary" : "text-destructive",
              )}
            >
              {isCorrect ? "Correct" : "Not quite"}
            </p>
            <p className="text-muted-foreground mt-1 text-sm">
              {isCorrect
                ? `Right — ${ANSWER_LABELS[incident.answerKey]} is the leading indicator. ${incident.teachingPoint}`
                : `The answer is ${METRIC_META[incident.answerKey as MetricKey].label} (${ANSWER_LABELS[incident.answerKey]}). ${incident.teachingPoint}`}
            </p>
          </div>
        )}
      </div>

      <Callout title="Simulated timeline">
        These incident timelines are fictional, deterministic datasets — not
        recorded from a real system. Use them to practice recognising which
        metric leads, lags, or correlates with the application latency.
      </Callout>
    </div>
  );
}
