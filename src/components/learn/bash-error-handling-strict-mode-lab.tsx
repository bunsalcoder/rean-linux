"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";

type ModeId = "none" | "errexit" | "nounset" | "pipefail" | "strict";
type ScenarioId = "failed-command" | "unset-variable" | "pipeline";

type Mode = {
  id: ModeId;
  label: string;
  settings: string;
};

type Scenario = {
  id: ScenarioId;
  label: string;
  summary: string;
  script: string;
};

type Simulation = {
  detected: boolean;
  continued: boolean;
  report: readonly string[];
  explanation: string;
};

const MODES: readonly Mode[] = [
  { id: "none", label: "No strict mode", settings: "# no set options" },
  { id: "errexit", label: "set -e", settings: "set -e" },
  { id: "nounset", label: "set -u", settings: "set -u" },
  { id: "pipefail", label: "set -o pipefail", settings: "set -o pipefail" },
  {
    id: "strict",
    label: "set -euo pipefail",
    settings: "set -euo pipefail",
  },
] as const;

const SCENARIOS: readonly Scenario[] = [
  {
    id: "failed-command",
    label: "Failed command",
    summary:
      "A fictional check_service command returns status 1. The script then tries to print a follow-up message.",
    script: `check_service
echo "Continuing after the service check"`,
  },
  {
    id: "unset-variable",
    label: "Unset variable",
    summary:
      "The script expands ENVIRONMENT, but that name was never assigned in this lab.",
    script: `echo "Target environment: \${ENVIRONMENT}"
echo "Continuing with the remaining steps"`,
  },
  {
    id: "pipeline",
    label: "Pipeline with an earlier failure",
    summary:
      "check_service fails, then tee would succeed. Without pipefail, the pipeline status is the last command.",
    script: `check_service | tee status.log
echo "Pipeline step finished"`,
  },
] as const;

function simulate(mode: ModeId, scenario: ScenarioId): Simulation {
  const errexit = mode === "errexit" || mode === "strict";
  const nounset = mode === "nounset" || mode === "strict";
  const pipefail = mode === "pipefail" || mode === "strict";

  if (scenario === "failed-command") {
    if (errexit) {
      return {
        detected: true,
        continued: false,
        report: [
          "check_service: fictional probe failed (status 1)",
          "Script stopped because set -e treated the failed command as an error.",
          "Simulated script exit status: 1",
        ],
        explanation:
          "In this simplified model, set -e stops the script after the failed command. The later echo does not run.",
      };
    }
    return {
      detected: false,
      continued: true,
      report: [
        "check_service: fictional probe failed (status 1)",
        "Continuing after the service check",
        "The shell did not stop. The failure is easy to miss unless the script checks the status.",
        "Simulated script exit status: 0 (last echo succeeded)",
      ],
      explanation:
        "Without set -e, a failed command does not automatically stop the script. Later commands can still run and hide the earlier failure.",
    };
  }

  if (scenario === "unset-variable") {
    if (nounset) {
      return {
        detected: true,
        continued: false,
        report: [
          "ENVIRONMENT: unbound variable",
          "Script stopped because set -u treated the unset name as an error.",
          "Simulated script exit status: 1",
        ],
        explanation:
          "set -u makes many unset-variable expansions fail instead of becoming empty text.",
      };
    }
    return {
      detected: false,
      continued: true,
      report: [
        "Target environment: ",
        "Continuing with the remaining steps",
        "The unset name expanded to an empty value. The script kept going.",
        "Simulated script exit status: 0",
      ],
      explanation:
        "Without set -u, an unset variable often expands to empty. The script can continue with a blank environment label.",
    };
  }

  if (pipefail) {
    if (errexit) {
      return {
        detected: true,
        continued: false,
        report: [
          "check_service: fictional probe failed (status 1)",
          "tee: wrote the failing output to the fictional status.log buffer",
          "Pipeline status: 1 because pipefail kept the earlier failure visible",
          "Script stopped because set -e saw the failed pipeline.",
          "Simulated script exit status: 1",
        ],
        explanation:
          "pipefail makes the pipeline unsuccessful when check_service fails. Combined with set -e, the script stops.",
      };
    }
    return {
      detected: true,
      continued: true,
      report: [
        "check_service: fictional probe failed (status 1)",
        "tee: wrote the failing output to the fictional status.log buffer",
        "Pipeline status: 1 (pipefail)",
        "Pipeline step finished",
        "The failure is now visible in the pipeline status, but this mode did not stop the script by itself.",
        "Simulated script exit status: 0 (later echo succeeded)",
      ],
      explanation:
        "pipefail reports the earlier failure. It does not exit unless the script also uses set -e or checks the status.",
    };
  }

  return {
    detected: false,
    continued: true,
    report: [
      "check_service: fictional probe failed (status 1)",
      "tee: succeeded and hid the earlier failure in the pipeline status",
      "Pipeline status: 0 (status of tee)",
      "Pipeline step finished",
      "Simulated script exit status: 0",
    ],
    explanation:
      "Without pipefail, a pipeline’s status is the last command. A later success can hide an earlier failure.",
  };
}

export function BashErrorHandlingStrictModeLab() {
  const [modeId, setModeId] = useState<ModeId>("none");
  const [scenarioId, setScenarioId] = useState<ScenarioId>("failed-command");

  const mode = MODES.find((item) => item.id === modeId) ?? MODES[0]!;
  const scenario =
    SCENARIOS.find((item) => item.id === scenarioId) ?? SCENARIOS[0]!;
  const result = useMemo(
    () => simulate(modeId, scenarioId),
    [modeId, scenarioId],
  );

  function resetLab() {
    setModeId("none");
    setScenarioId("failed-command");
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Strict mode lab
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Compare predefined shell options against three fictional failure
          cases. This is a simplified teaching model, not a complete
          implementation of Bash’s context-dependent error semantics.
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-foreground text-sm font-medium">Shell options</p>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Strict mode options"
        >
          {MODES.map((item) => {
            const isSelected = item.id === modeId;
            return (
              <Button
                key={item.id}
                type="button"
                size="sm"
                variant={isSelected ? "default" : "outline"}
                aria-pressed={isSelected}
                onClick={() => setModeId(item.id)}
              >
                {item.label}
              </Button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-foreground text-sm font-medium">Scenario</p>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Strict mode scenarios"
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
      </div>

      <div className="border-border space-y-4 rounded-lg border p-4 sm:p-5">
        <p className="text-sm leading-relaxed">{scenario.summary}</p>
        <CodeBlock
          code={`${mode.settings}\n\n${scenario.script}`}
          language="bash"
          title="Simulated script fragment"
        />

        <dl className="grid gap-3 sm:grid-cols-2">
          <div className="border-border rounded-lg border px-3 py-2.5">
            <dt className="text-muted-foreground text-xs tracking-wide uppercase">
              Failure detected
            </dt>
            <dd className="text-foreground mt-1 text-sm font-medium">
              {result.detected ? "Yes" : "No"}
            </dd>
          </div>
          <div className="border-border rounded-lg border px-3 py-2.5">
            <dt className="text-muted-foreground text-xs tracking-wide uppercase">
              Execution continues
            </dt>
            <dd className="text-foreground mt-1 text-sm font-medium">
              {result.continued ? "Yes" : "No"}
            </dd>
          </div>
        </dl>

        <div>
          <p className="text-foreground mb-2 text-sm font-medium">
            Simulated report
          </p>
          <ul className="space-y-1.5">
            {result.report.map((line) => (
              <li
                key={line}
                className="text-muted-foreground font-mono text-sm leading-relaxed"
              >
                {line}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm leading-relaxed">{result.explanation}</p>

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={resetLab}>
            Reset lab
          </Button>
        </div>
      </div>

      <Callout title="Strict mode is a helper, not a safety plan">
        <p>
          set -e has exceptions: failures inside some conditionals, || / &&
          lists, and other contexts may not exit the script. Pair options such
          as set -euo pipefail with explicit checks, validation, and tests.
        </p>
      </Callout>
    </div>
  );
}
