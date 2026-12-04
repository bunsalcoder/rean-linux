"use client";

import { useState } from "react";

import { ApplicationPerformanceLifecycle } from "@/components/learn/application-performance-lifecycle";
import { Callout } from "@/components/learn/callout";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  createInitialAppState,
  formatAppMs,
  updateAppConfigSetting,
  type SimulatedAppState,
} from "@/lib/simulate-application-performance";
import { cn } from "@/lib/utils";

type StepId =
  | "lifecycle"
  | "metrics"
  | "system"
  | "data"
  | "bottleneck"
  | "optimize"
  | "validate"
  | "complete";

type Option = { key: string; label: string; correct: boolean };

const LIFECYCLE_OPTIONS: readonly Option[] = [
  {
    key: "A",
    label:
      "Inspect each stage’s duration, note the slowest stages (database and external), and confirm the sum matches total request time before blaming a single host metric.",
    correct: true,
  },
  {
    key: "B",
    label:
      "Only look at average response time and ignore percentiles and stages.",
    correct: false,
  },
  {
    key: "C",
    label: "Assume firmware boot time explains application p99.",
    correct: false,
  },
  {
    key: "D",
    label: "Skip the lifecycle because CPU is never relevant.",
    correct: false,
  },
];

const METRICS_OPTIONS: readonly Option[] = [
  {
    key: "A",
    label:
      "Compare p50 vs p95/p99, error/timeout rates, concurrency, and queue depth — averages alone hide the mixed incident’s tail latency.",
    correct: true,
  },
  {
    key: "B",
    label: "If average latency looks okay, percentiles cannot matter.",
    correct: false,
  },
  {
    key: "C",
    label: "RPS alone identifies the root cause without latency or errors.",
    correct: false,
  },
  {
    key: "D",
    label: "Ignore concurrent requests when the queue is deep.",
    correct: false,
  },
];

const SYSTEM_OPTIONS: readonly Option[] = [
  {
    key: "A",
    label:
      "Use top/free/ss/journalctl to correlate host CPU, memory, sockets, and app logs with request symptoms — without treating every warning as the root cause.",
    correct: true,
  },
  {
    key: "B",
    label:
      "Run real shell commands against the learner’s host from the browser.",
    correct: false,
  },
  {
    key: "C",
    label:
      "System metrics are irrelevant once an application dashboard exists.",
    correct: false,
  },
  {
    key: "D",
    label: "Only df -h can explain dependency timeouts.",
    correct: false,
  },
];

const DATA_OPTIONS: readonly Option[] = [
  {
    key: "A",
    label:
      "Cache hit ratio is depressed (more origin/DB load), the DB pool is near capacity with elevated query time, and dependency retries are high — all three amplify p99.",
    correct: true,
  },
  {
    key: "B",
    label: "Cache hit ratio above 90% and an empty pool explain this incident.",
    correct: false,
  },
  {
    key: "C",
    label: "Only disk free space matters for payment dependency latency.",
    correct: false,
  },
  {
    key: "D",
    label: "Database metrics are unused when cache exists.",
    correct: false,
  },
];

const BOTTLENECK_OPTIONS: readonly Option[] = [
  {
    key: "A",
    label:
      "Most likely: mixed bottleneck — cache inefficiency feeding DB pool pressure, compounded by dependency retries. Prioritize reducing amplifiers and the largest lifecycle contributors.",
    correct: true,
  },
  {
    key: "B",
    label:
      "Exclusive CPU saturation with a perfectly healthy dependency and pool.",
    correct: false,
  },
  {
    key: "C",
    label: "Only a full disk on / explains every metric.",
    correct: false,
  },
  {
    key: "D",
    label: "The application is healthy; ignore p99.",
    correct: false,
  },
];

const OPTIMIZE_OPTIONS: readonly Option[] = [
  {
    key: "A",
    label:
      "Lower retry aggressiveness first, improve cache effectiveness (TTL/keys) thoughtfully, and size the DB pool to real capacity — avoid blindly raising workers against dependency/DB waits.",
    correct: true,
  },
  {
    key: "B",
    label:
      "Max workers, max retries, and max pool size immediately with no measurement.",
    correct: false,
  },
  {
    key: "C",
    label: "Disable the database to improve cache hit ratio.",
    correct: false,
  },
  {
    key: "D",
    label: "Set request timeout to zero so nothing can fail.",
    correct: false,
  },
];

function StepChoices({
  title,
  options,
  selected,
  submitted,
  onSelect,
  onSubmit,
  explanation,
}: {
  title: string;
  options: readonly Option[];
  selected: string | null;
  submitted: boolean;
  onSelect: (key: string) => void;
  onSubmit: () => void;
  explanation: string;
}) {
  const correct = options.find((o) => o.correct)?.key;
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">{title}</p>
      <div className="space-y-2">
        {options.map((opt) => (
          <button
            key={opt.key}
            type="button"
            disabled={submitted}
            onClick={() => onSelect(opt.key)}
            className={cn(
              "w-full rounded-lg border p-3 text-left text-sm transition-colors",
              !submitted && "hover:bg-muted/60 cursor-pointer",
              !submitted &&
                selected === opt.key &&
                "border-primary bg-primary/5",
              !submitted && selected !== opt.key && "border-border",
              submitted &&
                opt.key === correct &&
                "border-primary bg-primary/10",
              submitted &&
                selected === opt.key &&
                opt.key !== correct &&
                "border-destructive bg-destructive/10",
              submitted &&
                opt.key !== correct &&
                selected !== opt.key &&
                "border-border opacity-60",
            )}
          >
            <span className="text-muted-foreground font-mono text-xs">
              {opt.key}.{" "}
            </span>
            {opt.label}
          </button>
        ))}
      </div>
      <Button
        type="button"
        size="sm"
        disabled={!selected || submitted}
        onClick={onSubmit}
      >
        Check step
      </Button>
      {submitted ? (
        <Callout title={selected === correct ? "Correct" : "Not quite"}>
          {explanation}
        </Callout>
      ) : null}
    </div>
  );
}

export function ApplicationPerformanceAssessment() {
  const [step, setStep] = useState<StepId>("lifecycle");
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [incident] = useState(() => createInitialAppState("mixed-incident"));
  const [improved, setImproved] = useState<SimulatedAppState | null>(null);

  function advance(next: StepId) {
    setStep(next);
    setSelected(null);
    setSubmitted(false);
  }

  function applyRecommendedOptimization() {
    let next = incident;
    next = updateAppConfigSetting(next, "retryLimit", 1).state;
    next = updateAppConfigSetting(next, "cacheTtlSeconds", 600).state;
    next = updateAppConfigSetting(next, "dbPoolSize", 30).state;
    setImproved(next);
  }

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          Final application incident
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Work the mixed incident end-to-end: lifecycle, metrics, system
          evidence, database/cache behavior, bottleneck call, optimization, and
          validation. Answers stay hidden until you check each step.
        </p>
      </div>

      <div className="border-border rounded-lg border p-3 text-sm">
        <p className="font-medium">Incident snapshot</p>
        <p className="text-muted-foreground mt-1">
          p50 {formatAppMs(incident.request.p50Ms)} · p95{" "}
          {formatAppMs(incident.request.p95Ms)} · p99{" "}
          {formatAppMs(incident.request.p99Ms)} · cache{" "}
          {incident.cache.hitRatioPercent}% · pool{" "}
          {incident.database.poolUtilizationPercent}% · retries{" "}
          {incident.dependency.retryCount}
        </p>
      </div>

      <ApplicationPerformanceLifecycle embeddedState={incident} />

      <TerminalSimulator
        title="Final incident — applab"
        applicationPerformance="mixed-incident"
        suggestionsLabel="Inspect with"
      />

      {step === "lifecycle" ? (
        <StepChoices
          title="1. How do you inspect the request lifecycle?"
          options={LIFECYCLE_OPTIONS}
          selected={selected}
          submitted={submitted}
          onSelect={setSelected}
          onSubmit={() => setSubmitted(true)}
          explanation="Stage timings show where wall-clock went. Database and external stages dominate this mixed incident; totals must stay consistent."
        />
      ) : null}

      {step === "metrics" ? (
        <StepChoices
          title="2. How should you read application metrics?"
          options={METRICS_OPTIONS}
          selected={selected}
          submitted={submitted}
          onSelect={setSelected}
          onSubmit={() => setSubmitted(true)}
          explanation="Percentiles expose tail pain that averages hide. Pair latency with errors, timeouts, and concurrency."
        />
      ) : null}

      {step === "system" ? (
        <StepChoices
          title="3. How do system metrics and logs help?"
          options={SYSTEM_OPTIONS}
          selected={selected}
          submitted={submitted}
          onSelect={setSelected}
          onSubmit={() => setSubmitted(true)}
          explanation="Correlate host signals and journal lines with app metrics. Simulation only — never real host inspection."
        />
      ) : null}

      {step === "data" ? (
        <StepChoices
          title="4. What do database and cache signals show?"
          options={DATA_OPTIONS}
          selected={selected}
          submitted={submitted}
          onSelect={setSelected}
          onSubmit={() => setSubmitted(true)}
          explanation="Low hit ratio feeds the database; the pool is nearly full; retries amplify dependency cost."
        />
      ) : null}

      {step === "bottleneck" ? (
        <StepChoices
          title="5. What is the most likely bottleneck class?"
          options={BOTTLENECK_OPTIONS}
          selected={selected}
          submitted={submitted}
          onSelect={setSelected}
          onSubmit={() => setSubmitted(true)}
          explanation="Call it a mixed incident: cache + DB pool pressure + dependency retries. Do not collapse it into a single false cause."
        />
      ) : null}

      {step === "optimize" ? (
        <StepChoices
          title="6. What optimization approach fits?"
          options={OPTIMIZE_OPTIONS}
          selected={selected}
          submitted={submitted}
          onSelect={setSelected}
          onSubmit={() => {
            setSubmitted(true);
            if (selected === "A") {
              applyRecommendedOptimization();
            }
          }}
          explanation="Reduce retry amplification, improve caching carefully, and size pools to capacity. Blind concurrency increases often worsen dependency waits."
        />
      ) : null}

      {step === "validate" ? (
        <div className="space-y-3">
          <p className="text-sm font-medium">
            7. Validate the simulated result
          </p>
          {!improved ? (
            <Button
              type="button"
              size="sm"
              onClick={applyRecommendedOptimization}
            >
              Apply recommended simulated changes
            </Button>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="border-border rounded-lg border p-3 text-sm">
                <p className="text-xs font-semibold tracking-wide uppercase">
                  Before
                </p>
                <p className="mt-2 font-mono text-xs">
                  p99 {formatAppMs(incident.request.p99Ms)} · retries{" "}
                  {incident.dependency.retryCount} · cache{" "}
                  {incident.cache.hitRatioPercent}% · pool{" "}
                  {incident.database.poolUtilizationPercent}%
                </p>
              </div>
              <div className="border-border rounded-lg border p-3 text-sm">
                <p className="text-xs font-semibold tracking-wide uppercase">
                  After
                </p>
                <p className="mt-2 font-mono text-xs">
                  p99 {formatAppMs(improved.request.p99Ms)} · retries{" "}
                  {improved.dependency.retryCount} · cache{" "}
                  {improved.cache.hitRatioPercent}% · pool{" "}
                  {improved.database.poolUtilizationPercent}%
                </p>
              </div>
            </div>
          )}
          <Callout title="Validation">
            Re-check percentiles, error/timeout rates, pool utilization, cache
            hit ratio, and retry counts after each change. Improvement in the
            simulation is evidence for the teaching scenario — not a real
            production change.
          </Callout>
          <Button
            type="button"
            size="sm"
            disabled={!improved}
            onClick={() => advance("complete")}
          >
            Complete investigation
          </Button>
        </div>
      ) : null}

      {step === "complete" ? (
        <Callout title="Incident complete">
          You inspected the lifecycle, correlated application and system
          signals, identified a mixed bottleneck, recommended controlled
          optimizations, and validated simulated metrics. Continue to the quiz
          to lock in the concepts.
        </Callout>
      ) : null}

      {submitted && step !== "validate" && step !== "complete" ? (
        <Button
          type="button"
          size="sm"
          onClick={() => {
            const order: StepId[] = [
              "lifecycle",
              "metrics",
              "system",
              "data",
              "bottleneck",
              "optimize",
              "validate",
            ];
            const idx = order.indexOf(step);
            const answers: Partial<Record<StepId, string>> = {
              lifecycle: "A",
              metrics: "A",
              system: "A",
              data: "A",
              bottleneck: "A",
              optimize: "A",
            };
            if (
              selected === answers[step] &&
              idx >= 0 &&
              idx < order.length - 1
            ) {
              advance(order[idx + 1]!);
            }
          }}
        >
          Continue
        </Button>
      ) : null}
    </div>
  );
}
