"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  applyOptimization,
  compareMetrics,
  createInitialOptState,
  type OptimizationActionId,
  type SimulatedOptState,
} from "@/lib/simulate-performance-optimization";
import { cn } from "@/lib/utils";

type StepId =
  | "baseline"
  | "inspect"
  | "bottleneck"
  | "optimize"
  | "compare"
  | "side-effects"
  | "decision"
  | "complete";

type Option = { key: string; label: string; correct: boolean };

const INSPECT_OPTIONS: readonly Option[] = [
  {
    key: "A",
    label:
      "Review CPU, memory/swap, disk latency, network loss/retransmits, and application RPS/p95/pool together — do not stop at a single red graph.",
    correct: true,
  },
  {
    key: "B",
    label: "Only look at average CPU idle and ignore application percentiles.",
    correct: false,
  },
  {
    key: "C",
    label: "Assume firmware boot time explains steady-state p95.",
    correct: false,
  },
  {
    key: "D",
    label: "Skip memory because disk util is also elevated.",
    correct: false,
  },
];

const BOTTLENECK_OPTIONS: readonly Option[] = [
  {
    key: "A",
    label:
      "Dominant issue is mixed pressure led by memory/swap cascading into disk I/O and application latency — address memory demand and amplifiers before random CPU capacity adds.",
    correct: true,
  },
  {
    key: "B",
    label:
      "Exclusive network MTU misconfiguration with healthy memory and disk.",
    correct: false,
  },
  {
    key: "C",
    label: "The system is healthy; ignore p95 and swap activity.",
    correct: false,
  },
  {
    key: "D",
    label: "Only bluetooth.service explains every metric.",
    correct: false,
  },
];

const OPTIMIZE_OPTIONS: readonly Option[] = [
  {
    key: "A",
    label:
      "Prefer reducing amplifiers and memory/I/O pressure (optional services if unused, retries, cache effectiveness) over blindly raising workers against pool pressure or disabling swap.",
    correct: true,
  },
  {
    key: "B",
    label: "Disable swap and drop caches first for a quick win.",
    correct: false,
  },
  {
    key: "C",
    label: "Max workers and DB pool with no measurement.",
    correct: false,
  },
  {
    key: "D",
    label: "Disable ssh.service to free resources.",
    correct: false,
  },
];

const DECISION_OPTIONS: readonly Option[] = [
  {
    key: "A",
    label:
      "Keep only changes that improve the dominant bottleneck without unacceptable regressions elsewhere; revert unsafe or low-benefit actions and document remaining limits.",
    correct: true,
  },
  {
    key: "B",
    label: "Keep every change because more configuration is always better.",
    correct: false,
  },
  {
    key: "C",
    label: "Revert improvements that lowered p95 because change is scary.",
    correct: false,
  },
  {
    key: "D",
    label: "Ignore side effects if one metric moved.",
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

const RECOMMENDED: OptimizationActionId[] = [
  "disable-optional-service",
  "reduce-retries",
  "improve-cache-ttl",
  "lower-swappiness",
];

export function PerformanceOptimizationAssessment() {
  const [step, setStep] = useState<StepId>("baseline");
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [incident] = useState(() => createInitialOptState("mixed-bottleneck"));
  const [improved, setImproved] = useState<SimulatedOptState | null>(null);

  function advance(next: StepId) {
    setStep(next);
    setSelected(null);
    setSubmitted(false);
  }

  function applyRecommended() {
    let next = createInitialOptState("mixed-bottleneck");
    for (const action of RECOMMENDED) {
      next = applyOptimization(next, action).state;
    }
    setImproved(next);
  }

  const comparisons =
    improved !== null ? compareMetrics(incident, improved) : [];

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          Final optimization assessment
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          You receive a fictional Linux server with multiple performance
          problems. Establish a baseline, inspect resources, identify the
          dominant bottleneck, apply a simulated optimization set, review
          before/after metrics and side effects, then decide. Answers stay
          hidden until you check each step.
        </p>
      </div>

      <div className="border-border grid gap-3 rounded-lg border p-3 sm:grid-cols-3">
        <div>
          <p className="text-xs font-semibold uppercase">CPU</p>
          <p className="font-mono text-sm">
            {incident.cpu.utilPercent}% · load {incident.cpu.loadAvg[0]}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase">Memory</p>
          <p className="font-mono text-sm">
            avail {incident.memory.availMiB} · swap{" "}
            {incident.memory.swapUsedMiB}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase">App</p>
          <p className="font-mono text-sm">
            p95 {incident.application.p95Ms}ms · pool{" "}
            {incident.application.dbPoolUsed}/{incident.application.dbPoolSize}
          </p>
        </div>
      </div>

      {step === "baseline" ? (
        <div className="space-y-3">
          <p className="text-sm font-medium">1. Establish the baseline</p>
          <p className="text-muted-foreground text-sm">
            Snapshot the mixed-bottleneck metrics above. This is your before
            state — do not change configurations until you have inspected
            evidence.
          </p>
          <TerminalSimulator
            title="optlab — assessment baseline"
            performanceOptimization="mixed-bottleneck"
            suggestions={[
              { command: "uptime", label: "uptime" },
              { command: "free -h", label: "free -h" },
              { command: "iostat", label: "iostat" },
              { command: "ss -s", label: "ss -s" },
              { command: "top", label: "top" },
            ]}
          />
          <Button type="button" size="sm" onClick={() => advance("inspect")}>
            Baseline recorded — continue
          </Button>
        </div>
      ) : null}

      {step === "inspect" ? (
        <div className="space-y-3">
          <StepChoices
            title="2. How should you inspect the system?"
            options={INSPECT_OPTIONS}
            selected={selected}
            submitted={submitted}
            onSelect={setSelected}
            onSubmit={() => setSubmitted(true)}
            explanation="Correlate CPU, memory/swap, disk, network, and application signals. Cascading failures need a multi-resource view."
          />
          {submitted && selected === "A" ? (
            <Button
              type="button"
              size="sm"
              onClick={() => advance("bottleneck")}
            >
              Continue
            </Button>
          ) : null}
        </div>
      ) : null}

      {step === "bottleneck" ? (
        <div className="space-y-3">
          <StepChoices
            title="3. What is the dominant bottleneck?"
            options={BOTTLENECK_OPTIONS}
            selected={selected}
            submitted={submitted}
            onSelect={setSelected}
            onSubmit={() => setSubmitted(true)}
            explanation="Memory/swap pressure cascading into disk and app latency is the teaching focus — not a single optional service or healthy-network story."
          />
          {submitted && selected === "A" ? (
            <Button type="button" size="sm" onClick={() => advance("optimize")}>
              Continue
            </Button>
          ) : null}
        </div>
      ) : null}

      {step === "optimize" ? (
        <div className="space-y-3">
          <StepChoices
            title="4. Which optimization approach fits?"
            options={OPTIMIZE_OPTIONS}
            selected={selected}
            submitted={submitted}
            onSelect={setSelected}
            onSubmit={() => setSubmitted(true)}
            explanation="Reduce amplifiers and pressure safely. Avoid swapoff/cache drops and essential-service disables; do not max concurrency without evidence."
          />
          {submitted && selected === "A" ? (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                applyRecommended();
                advance("compare");
              }}
            >
              Apply recommended simulated set
            </Button>
          ) : null}
        </div>
      ) : null}

      {step === "compare" && improved ? (
        <div className="space-y-3">
          <p className="text-sm font-medium">5. Before-and-after metrics</p>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="p-2">Metric</th>
                  <th className="p-2">Before</th>
                  <th className="p-2">After</th>
                  <th className="p-2">Result</th>
                </tr>
              </thead>
              <tbody>
                {comparisons
                  .filter((r) =>
                    [
                      "cpuUtil",
                      "memAvail",
                      "swapUsed",
                      "diskLatency",
                      "p95",
                      "rps",
                      "errors",
                      "dbPoolUtil",
                      "cacheHit",
                    ].includes(r.key),
                  )
                  .map((row) => (
                    <tr key={row.key} className="border-t">
                      <td className="p-2">{row.label}</td>
                      <td className="p-2 font-mono">
                        {row.baseline}
                        {row.unit}
                      </td>
                      <td className="p-2 font-mono">
                        {row.current}
                        {row.unit}
                      </td>
                      <td
                        className={cn(
                          "p-2 capitalize",
                          row.direction === "improved" && "text-primary",
                          row.direction === "regressed" && "text-destructive",
                        )}
                      >
                        {row.direction}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() => advance("side-effects")}
          >
            Continue to side effects
          </Button>
        </div>
      ) : null}

      {step === "side-effects" && improved ? (
        <div className="space-y-3">
          <p className="text-sm font-medium">6. Identify side effects</p>
          <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
            {improved.sideEffects.length > 0 ? (
              improved.sideEffects.map((s) => <li key={s}>{s}</li>)
            ) : (
              <li>No major side-effect notes for this path.</li>
            )}
          </ul>
          <Callout title="Teaching point">
            Optional service disables require dependency checks. Cache TTL and
            retry changes trade freshness and failure visibility for stability.
          </Callout>
          <Button type="button" size="sm" onClick={() => advance("decision")}>
            Continue
          </Button>
        </div>
      ) : null}

      {step === "decision" ? (
        <div className="space-y-3">
          <StepChoices
            title="7. Final recommendation"
            options={DECISION_OPTIONS}
            selected={selected}
            submitted={submitted}
            onSelect={setSelected}
            onSubmit={() => setSubmitted(true)}
            explanation="Evaluate by diagnosis quality, evidence, safety, and effectiveness — not by how many knobs you turned."
          />
          {submitted && selected === "A" ? (
            <Button type="button" size="sm" onClick={() => advance("complete")}>
              Finish assessment
            </Button>
          ) : null}
        </div>
      ) : null}

      {step === "complete" ? (
        <Callout title="Assessment complete">
          You established a baseline, correlated multi-resource evidence,
          identified the dominant mixed bottleneck, applied a cautious simulated
          optimization set, reviewed regressions/side effects, and chose a
          keep/revert philosophy based on effectiveness and safety. Continue to
          the quiz to reinforce the concepts.
        </Callout>
      ) : null}
    </div>
  );
}
