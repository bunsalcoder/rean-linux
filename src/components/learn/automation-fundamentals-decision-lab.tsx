"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Approach =
  "manual" | "bash" | "scheduled" | "config-mgmt" | "orchestration" | "cicd";

type Scenario = {
  id: string;
  title: string;
  situation: string;
  considerations: readonly string[];
  options: readonly { key: Approach; label: string }[];
  correct: Approach;
  /** Acceptable alternate answers that still earn credit with nuanced feedback. */
  acceptable?: readonly Approach[];
  feedbackCorrect: string;
  feedbackIncorrect: string;
  nuance: string;
};

const APPROACH_LABELS: Record<Approach, string> = {
  manual: "Manual operation",
  bash: "Bash script",
  scheduled: "Scheduled task",
  "config-mgmt": "Configuration management",
  orchestration: "Orchestration",
  cicd: "CI/CD pipeline",
};

const SCENARIOS: readonly Scenario[] = [
  {
    id: "daily-report",
    title: "Scenario 1 — Daily metrics report",
    situation:
      "Every morning, an operator pastes fictional metrics from three hosts into a report template. The steps are identical and take about 20 minutes.",
    considerations: [
      "The procedure is clear and predictable.",
      "The same inputs produce the same report format.",
      "Nobody needs to invent judgment calls mid-run.",
    ],
    options: [
      { key: "manual", label: APPROACH_LABELS.manual },
      { key: "bash", label: APPROACH_LABELS.bash },
      { key: "scheduled", label: APPROACH_LABELS.scheduled },
      { key: "config-mgmt", label: APPROACH_LABELS["config-mgmt"] },
      { key: "orchestration", label: APPROACH_LABELS.orchestration },
      { key: "cicd", label: APPROACH_LABELS.cicd },
    ],
    correct: "scheduled",
    acceptable: ["bash"],
    feedbackCorrect:
      "A scheduled task (cron or a systemd timer) fits a recurring, predictable report. A Bash script can collect and format the data; scheduling ensures it runs every morning without relying on memory.",
    feedbackIncorrect:
      "Configuration management, orchestration, and CI/CD are heavier than needed for a daily report. Pure manual work repeats human effort and error risk.",
    nuance:
      "A one-off Bash script is a reasonable first step; scheduling it is the fuller automation answer once the script is reliable.",
  },
  {
    id: "ten-servers",
    title: "Scenario 2 — Same config on ten servers",
    situation:
      "Ten fictional application servers must keep the same nginx site config, package set, and service enablement. Drift appears whenever someone edits a host by hand.",
    considerations: [
      "Desired state must match across many machines.",
      "Repeating SSH-and-edit steps does not scale safely.",
      "You want to re-apply without inventing new steps each time.",
    ],
    options: [
      { key: "manual", label: APPROACH_LABELS.manual },
      { key: "bash", label: APPROACH_LABELS.bash },
      { key: "scheduled", label: APPROACH_LABELS.scheduled },
      { key: "config-mgmt", label: APPROACH_LABELS["config-mgmt"] },
      { key: "orchestration", label: APPROACH_LABELS.orchestration },
      { key: "cicd", label: APPROACH_LABELS.cicd },
    ],
    correct: "config-mgmt",
    feedbackCorrect:
      "Configuration management (for example Ansible) declares desired state across an inventory and is designed for consistent multi-host configuration with idempotent apply.",
    feedbackIncorrect:
      "A single Bash script can help one host, but managing ten with ad hoc scripts tends to drift. Scheduling alone does not define desired state. CI/CD deploys software pipelines; it is not the primary tool for host config convergence.",
    nuance:
      "Orchestration can coordinate multi-step rollouts, but the core need here is desired-state configuration across the inventory.",
  },
  {
    id: "morning-health",
    title: "Scenario 3 — Routine morning health check",
    situation:
      "A short health-check script already exists. Operators forget to run it on busy days, so missed alerts happen.",
    considerations: [
      "The script is trusted and read-only.",
      "It should run at a fixed time every day.",
      "Human memory is the weak link, not the procedure.",
    ],
    options: [
      { key: "manual", label: APPROACH_LABELS.manual },
      { key: "bash", label: APPROACH_LABELS.bash },
      { key: "scheduled", label: APPROACH_LABELS.scheduled },
      { key: "config-mgmt", label: APPROACH_LABELS["config-mgmt"] },
      { key: "orchestration", label: APPROACH_LABELS.orchestration },
      { key: "cicd", label: APPROACH_LABELS.cicd },
    ],
    correct: "scheduled",
    feedbackCorrect:
      "You already have the script — schedule it. Cron or a systemd timer removes reliance on someone remembering to run it.",
    feedbackIncorrect:
      "Writing another Bash script does not fix forgotten execution. Manual runs are what failed. Config management and CI/CD are the wrong layer for a simple recurring check.",
    nuance:
      "Keep the job observable: log output and alert on non-zero exit so a silent failure is visible.",
  },
  {
    id: "code-change-pipeline",
    title: "Scenario 4 — Build and test on every code change",
    situation:
      "A fictional web app lives in Git. Reviewers want every push to run unit tests and produce a build artifact before anyone deploys.",
    considerations: [
      "The trigger is a code change, not a clock time.",
      "Build and test should be consistent for every commit.",
      "Deploy can stay gated behind human approval.",
    ],
    options: [
      { key: "manual", label: APPROACH_LABELS.manual },
      { key: "bash", label: APPROACH_LABELS.bash },
      { key: "scheduled", label: APPROACH_LABELS.scheduled },
      { key: "config-mgmt", label: APPROACH_LABELS["config-mgmt"] },
      { key: "orchestration", label: APPROACH_LABELS.orchestration },
      { key: "cicd", label: APPROACH_LABELS.cicd },
    ],
    correct: "cicd",
    feedbackCorrect:
      "A CI/CD pipeline is built for change-triggered build, test, and (optionally) deploy workflows with repeatable stages and artifacts.",
    feedbackIncorrect:
      "A nightly cron job is the wrong trigger for “on every push.” Manual test runs miss commits. Config management manages host state, not application build pipelines.",
    nuance:
      "Bash scripts often power pipeline steps — but the orchestration of “on push → build → test” is the CI/CD system.",
  },
  {
    id: "incident",
    title: "Scenario 5 — Unexpected production incident",
    situation:
      "Latency spiked on a fictional checkout service. Symptoms are new, dashboards disagree, and nobody yet knows whether the cause is a bad deploy, a dependency, or capacity.",
    considerations: [
      "The procedure is not clear yet.",
      "Subjective judgment and live investigation are required.",
      "Blindly re-running last week’s fix script could make things worse.",
    ],
    options: [
      { key: "manual", label: APPROACH_LABELS.manual },
      { key: "bash", label: APPROACH_LABELS.bash },
      { key: "scheduled", label: APPROACH_LABELS.scheduled },
      { key: "config-mgmt", label: APPROACH_LABELS["config-mgmt"] },
      { key: "orchestration", label: APPROACH_LABELS.orchestration },
      { key: "cicd", label: APPROACH_LABELS.cicd },
    ],
    correct: "manual",
    feedbackCorrect:
      "Investigate manually first. Automation amplifies whatever you encode — and you do not yet know the correct action. Gather evidence, form a hypothesis, then consider a controlled fix.",
    feedbackIncorrect:
      "Triggering CI/CD redeploys, sweeping config management runs, or scheduled “fix” jobs without understanding the incident can widen the outage.",
    nuance:
      "After you understand the failure mode, you may automate detection, runbooks, or remediation — with validation and approval gates.",
  },
  {
    id: "multi-env-deploy",
    title: "Scenario 6 — Consistent deploys across environments",
    situation:
      "The same application version must roll out to fictional staging, then production, with health checks between steps and a way to stop if staging fails.",
    considerations: [
      "Multiple environments and ordered steps matter.",
      "Consistency beats one-off SSH copy commands.",
      "Human approval before production is required.",
    ],
    options: [
      { key: "manual", label: APPROACH_LABELS.manual },
      { key: "bash", label: APPROACH_LABELS.bash },
      { key: "scheduled", label: APPROACH_LABELS.scheduled },
      { key: "config-mgmt", label: APPROACH_LABELS["config-mgmt"] },
      { key: "orchestration", label: APPROACH_LABELS.orchestration },
      { key: "cicd", label: APPROACH_LABELS.cicd },
    ],
    correct: "cicd",
    acceptable: ["orchestration"],
    feedbackCorrect:
      "A CI/CD pipeline (often with an orchestration layer for multi-step rollout) encodes environment promotion, checks, and approval gates so deploys stay consistent.",
    feedbackIncorrect:
      "Pure manual SSH deploys diverge between environments. A lone Bash script rarely encodes staging→prod gates well by itself. Scheduling a deploy at 3am without a pipeline skips validation.",
    nuance:
      "Orchestration focuses on coordinating steps across systems; CI/CD is the usual home for build-to-deploy promotion. Either answer can be defended when gates and verification exist.",
  },
] as const;

export function AutomationFundamentalsDecisionLab() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<Approach | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [solved, setSolved] = useState<Record<string, boolean>>({});

  const scenario = SCENARIOS[index] ?? SCENARIOS[0]!;
  const isFullyCorrect = selected === scenario.correct;
  const isAcceptable =
    selected !== null &&
    (isFullyCorrect || (scenario.acceptable?.includes(selected) ?? false));
  const solvedCount = Object.values(solved).filter(Boolean).length;

  function submitAnswer() {
    if (!selected) return;
    setSubmitted(true);
    if (
      selected === scenario.correct ||
      scenario.acceptable?.includes(selected)
    ) {
      setSolved((prev) => ({ ...prev, [scenario.id]: true }));
    }
  }

  function goTo(nextIndex: number) {
    setIndex(nextIndex);
    setSelected(null);
    setSubmitted(false);
  }

  function resetLab() {
    setIndex(0);
    setSelected(null);
    setSubmitted(false);
    setSolved({});
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Automation decision lab
        </h3>
        <p className="text-muted-foreground text-sm">
          Choose the most appropriate approach for each fictional operations
          task. Some cases reward judgment — not every situation should be
          automated.
        </p>
        <p className="text-muted-foreground text-sm">
          Progress: {solvedCount} / {SCENARIOS.length} scenarios solved
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((item, itemIndex) => (
          <Button
            key={item.id}
            type="button"
            size="sm"
            variant={itemIndex === index ? "default" : "outline"}
            onClick={() => goTo(itemIndex)}
          >
            {itemIndex + 1}
            {solved[item.id] ? " ✓" : ""}
          </Button>
        ))}
      </div>

      <div className="border-border space-y-4 rounded-lg border p-4">
        <div className="space-y-2">
          <h4 className="text-foreground font-medium">{scenario.title}</h4>
          <p className="text-sm leading-relaxed">{scenario.situation}</p>
        </div>

        <div className="space-y-2">
          <p className="text-foreground text-sm font-medium">Considerations</p>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {scenario.considerations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <p className="text-foreground font-medium">
            Which approach fits best?
          </p>
          <ul className="space-y-2">
            {scenario.options.map((option) => {
              const isSelected = selected === option.key;
              const showResult = submitted && isSelected;
              return (
                <li key={option.key}>
                  <button
                    type="button"
                    disabled={submitted}
                    onClick={() => setSelected(option.key)}
                    className={cn(
                      "border-border bg-background hover:bg-muted/40 flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                      "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                      isSelected &&
                        !submitted &&
                        "border-primary/50 bg-primary/5",
                      showResult &&
                        isAcceptable &&
                        "border-green-600/40 bg-green-500/10",
                      showResult &&
                        !isAcceptable &&
                        "border-destructive/40 bg-destructive/10",
                      submitted && "cursor-default",
                    )}
                  >
                    <span>{option.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-wrap gap-2">
          {!submitted ? (
            <Button type="button" disabled={!selected} onClick={submitAnswer}>
              Check answer
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setSelected(null);
                  setSubmitted(false);
                }}
              >
                Try again
              </Button>
              {index < SCENARIOS.length - 1 ? (
                <Button type="button" onClick={() => goTo(index + 1)}>
                  Next scenario
                </Button>
              ) : null}
              <Button type="button" variant="outline" onClick={resetLab}>
                Reset lab
              </Button>
            </>
          )}
        </div>

        {submitted ? (
          <Callout
            title={
              isFullyCorrect
                ? "Strong choice"
                : isAcceptable
                  ? "Acceptable choice"
                  : "Not the best fit"
            }
          >
            <p>
              {isAcceptable
                ? scenario.feedbackCorrect
                : scenario.feedbackIncorrect}
            </p>
            <p className="mt-2">{scenario.nuance}</p>
            {!isFullyCorrect && isAcceptable ? (
              <p className="text-muted-foreground mt-2 text-sm">
                Preferred answer: {APPROACH_LABELS[scenario.correct]}.
              </p>
            ) : null}
            {!isAcceptable ? (
              <p className="text-muted-foreground mt-2 text-sm">
                Preferred answer: {APPROACH_LABELS[scenario.correct]}.
              </p>
            ) : null}
          </Callout>
        ) : null}
      </div>
    </div>
  );
}
