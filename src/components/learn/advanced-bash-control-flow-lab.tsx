"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Structure = "if" | "case" | "for" | "while" | "until";

type Scenario = {
  id: string;
  title: string;
  situation: string;
  options: readonly { key: Structure; label: string }[];
  correct: Structure;
  acceptable?: readonly Structure[];
  trace: readonly string[];
  explanation: string;
};

const SCENARIOS: readonly Scenario[] = [
  {
    id: "environment",
    title: "Scenario 1 — Select a deployment environment",
    situation:
      "A fictional script receives an environment label such as production, staging, or lab. It should choose a matching configuration block.",
    options: [
      { key: "if", label: "if / elif / else" },
      { key: "case", label: "case" },
      { key: "for", label: "for" },
      { key: "while", label: "while" },
    ],
    correct: "case",
    acceptable: ["if"],
    trace: [
      'ENVIRONMENT="staging"',
      'case "${ENVIRONMENT}" in',
      '  production) echo "Using production settings" ;;',
      '  staging)    echo "Using staging settings" ;;',
      '  lab)        echo "Using lab settings" ;;',
      '  *)          echo "Unknown environment"; exit 1 ;;',
      "esac",
      "",
      "Simulated output: Using staging settings",
    ],
    explanation:
      "case matches one label against several patterns. if / elif can also branch on the label; case is often clearer when the value is one of a known set.",
  },
  {
    id: "service",
    title: "Scenario 2 — Check a simulated service state",
    situation:
      "The lab reports that fictional nginx is either running or stopped. The script should print a different message for each state.",
    options: [
      { key: "if", label: "if / else" },
      { key: "case", label: "case" },
      { key: "for", label: "for" },
      { key: "until", label: "until" },
    ],
    correct: "if",
    acceptable: ["case"],
    trace: [
      'SERVICE_STATE="stopped"',
      'if [[ "${SERVICE_STATE}" == "running" ]]; then',
      '  echo "nginx is healthy"',
      "else",
      '  echo "nginx needs attention"',
      "fi",
      "",
      "Simulated output: nginx needs attention",
    ],
    explanation:
      "A yes/no or running/stopped decision fits if. case can also match those two strings, but a simple if is the usual first choice.",
  },
  {
    id: "inventory",
    title: "Scenario 3 — Process every server in an inventory",
    situation:
      "The script must inspect web-01, web-02, and db-01 in order. Each server should be handled once.",
    options: [
      { key: "for", label: "for" },
      { key: "if", label: "if" },
      { key: "while", label: "while" },
      { key: "case", label: "case" },
    ],
    correct: "for",
    trace: [
      'servers=("web-01" "web-02" "db-01")',
      'for server in "${servers[@]}"; do',
      '  echo "Inspecting ${server}"',
      "done",
      "",
      "Simulated output:",
      "Inspecting web-01",
      "Inspecting web-02",
      "Inspecting db-01",
    ],
    explanation:
      "for iterates a known list. while can also walk an index, but for is the natural fit when you already have the inventory.",
  },
  {
    id: "retry",
    title: "Scenario 4 — Retry a fictional operation",
    situation:
      "A simulated health probe fails twice, then succeeds. The script should try at most three times and stop when the probe succeeds or the limit is reached.",
    options: [
      { key: "while", label: "while with a counter" },
      { key: "until", label: "until success or limit" },
      { key: "for", label: "for" },
      { key: "if", label: "if once" },
    ],
    correct: "while",
    acceptable: ["until", "for"],
    trace: [
      "attempt=1",
      "max_attempts=3",
      "while (( attempt <= max_attempts )); do",
      '  echo "Attempt ${attempt}"',
      "  # fictional probe: fail, fail, then succeed",
      "  if probe_succeeds; then",
      "    break",
      "  fi",
      "  attempt=$((attempt + 1))",
      "done",
      "",
      "Simulated trace:",
      "Attempt 1 — probe failed",
      "Attempt 2 — probe failed",
      "Attempt 3 — probe succeeded; break",
    ],
    explanation:
      "A while loop with a counter and a maximum prevents an infinite retry. until or a counted for loop can express the same bounded retry.",
  },
] as const;

export function AdvancedBashControlFlowLab() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<Structure | null>(null);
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
          Conditional and loop lab
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Choose the control structure that best fits each fictional scenario.
          Traces are simulated — no Bash process runs.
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

        <div className="space-y-3">
          <p className="text-foreground font-medium">
            Which control structure fits best?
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
          <div className="space-y-3">
            <Callout
              title={
                isFullyCorrect
                  ? "Strong choice"
                  : isAcceptable
                    ? "Acceptable choice"
                    : "Not the best fit"
              }
            >
              <p>{scenario.explanation}</p>
            </Callout>
            <pre className="bg-code text-code-foreground overflow-x-auto rounded-lg p-4 font-mono text-sm leading-relaxed">
              {scenario.trace.join("\n")}
            </pre>
          </div>
        ) : null}
      </div>
    </div>
  );
}
