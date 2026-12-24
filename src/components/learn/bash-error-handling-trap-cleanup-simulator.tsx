"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { cn } from "@/lib/utils";

type ScenarioId = "success" | "failure" | "interrupt";

type Scenario = {
  id: ScenarioId;
  label: string;
  signal: string;
  workResult: string;
  originalStatus: number;
};

type LifecycleStep = {
  title: string;
  detail: string;
};

const SCENARIOS: readonly Scenario[] = [
  {
    id: "success",
    label: "Success",
    signal: "normal completion",
    workResult: "Fictional report job finished.",
    originalStatus: 0,
  },
  {
    id: "failure",
    label: "Failure",
    signal: "work step failed",
    workResult: "Fictional dependency check failed.",
    originalStatus: 1,
  },
  {
    id: "interrupt",
    label: "Interruption",
    signal: "INT (Ctrl+C in a real shell)",
    workResult: "The fictional run was interrupted before the work finished.",
    originalStatus: 130,
  },
] as const;

const RESOURCES = [
  "in-memory lock: report-job",
  "in-memory workspace: lab-workspace",
  "in-memory buffer: partial-report",
] as const;

function buildLifecycle(scenario: Scenario): {
  steps: LifecycleStep[];
  cleanup: readonly string[];
  finalStatus: number;
} {
  const cleanup = [
    "Release the fictional report-job lock",
    "Discard the fictional lab-workspace object",
    "Drop any partial-report buffer",
  ];

  return {
    steps: [
      {
        title: "1. Initialize",
        detail: `Acquire fictional resources: ${RESOURCES.join("; ")}.`,
      },
      {
        title: "2. Perform simulated work",
        detail: scenario.workResult,
      },
      {
        title: "3. Encounter outcome",
        detail: `Outcome: ${scenario.label.toLowerCase()} (${scenario.signal}). Original status: ${scenario.originalStatus}.`,
      },
      {
        title: "4. Run cleanup handler",
        detail:
          "The EXIT trap runs cleanup. Cleanup is written to preserve the original failure instead of replacing it with a later success.",
      },
      {
        title: "5. Final exit status",
        detail: `The script reports status ${scenario.originalStatus}. Cleanup must not hide a failure by exiting 0.`,
      },
    ],
    cleanup,
    finalStatus: scenario.originalStatus,
  };
}

export function BashErrorHandlingTrapCleanupSimulator() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>("success");
  const scenario =
    SCENARIOS.find((item) => item.id === scenarioId) ?? SCENARIOS[0]!;
  const lifecycle = useMemo(() => buildLifecycle(scenario), [scenario]);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Trap and cleanup simulator
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Walk through a fictional script lifecycle. Resources exist only as
          in-memory labels. No temporary files are created or deleted.
        </p>
      </div>

      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Script outcome scenarios"
      >
        {SCENARIOS.map((item) => {
          const isSelected = item.id === scenarioId;
          return (
            <Button
              key={item.id}
              type="button"
              size="sm"
              variant={isSelected ? "default" : "outline"}
              aria-pressed={isSelected}
              onClick={() => setScenarioId(item.id)}
            >
              {item.label}
            </Button>
          );
        })}
      </div>

      <CodeBlock
        language="bash"
        title="Conceptual trap (not executed)"
        code={`cleanup() {
    echo "Cleaning up temporary resources"
}

trap cleanup EXIT
trap 'echo "Interrupted"; exit 130' INT TERM`}
      />

      <ol className="space-y-2">
        {lifecycle.steps.map((step) => (
          <li
            key={step.title}
            className="border-border rounded-lg border px-3 py-2.5"
          >
            <p className="text-foreground text-sm font-medium">{step.title}</p>
            <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
              {step.detail}
            </p>
          </li>
        ))}
      </ol>

      <div className="border-border space-y-2 rounded-lg border p-4 sm:p-5">
        <p className="text-foreground text-sm font-medium">
          Cleanup actions that would run
        </p>
        <ul className="space-y-1.5">
          {lifecycle.cleanup.map((action) => (
            <li key={action} className="text-muted-foreground text-sm">
              {action}
            </li>
          ))}
        </ul>
        <p
          className={cn(
            "pt-2 font-mono text-sm font-medium",
            lifecycle.finalStatus === 0
              ? "text-green-700 dark:text-green-400"
              : "text-destructive",
          )}
        >
          Final simulated exit status: {lifecycle.finalStatus}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setScenarioId("success")}
        >
          Reset simulator
        </Button>
      </div>

      <Callout title="Cleanup must be safe">
        <p>
          A cleanup handler should be idempotent enough to run after success,
          failure, or interruption. It should release fictional resources
          without masking the original error. If cleanup itself fails, log that
          separately rather than pretending the first problem disappeared.
        </p>
      </Callout>
    </div>
  );
}
