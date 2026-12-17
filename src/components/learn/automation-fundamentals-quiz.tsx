"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type QuizQuestion = {
  id: string;
  prompt: string;
  options: readonly { key: string; label: string }[];
  correct: string;
  explanation: string;
};

const QUESTIONS: readonly QuizQuestion[] = [
  {
    id: "q1",
    prompt: "What does automation mean in practical Linux administration?",
    options: [
      {
        key: "A",
        label:
          "Defining a repeatable process that can execute consistently — instead of relying on people to remember and retype the same steps",
      },
      {
        key: "B",
        label: "Removing all humans from every operational decision forever",
      },
      {
        key: "C",
        label: "Only writing Ansible playbooks — Bash does not count",
      },
      {
        key: "D",
        label: "Running any command as root so it finishes faster",
      },
    ],
    correct: "A",
    explanation:
      "Automation encodes a process so the same work can be repeated with consistent results. It does not replace judgment for unclear or high-risk situations.",
  },
  {
    id: "q2",
    prompt:
      "Which task is usually a poor automation candidate without extra safeguards?",
    options: [
      {
        key: "A",
        label: "Generating a daily metrics report from a fixed template",
      },
      {
        key: "B",
        label:
          "A destructive cleanup whose targets are unclear and require subjective judgment",
      },
      {
        key: "C",
        label:
          "Ensuring the same package set exists on ten identical app servers",
      },
      {
        key: "D",
        label: "Running a trusted health-check script every morning",
      },
    ],
    correct: "B",
    explanation:
      "Unclear procedures, subjective judgment, and destructive actions without verification are poor automation candidates until scope, checks, and approvals exist.",
  },
  {
    id: "q3",
    prompt: "Which pairing of tool to main purpose is most accurate?",
    options: [
      {
        key: "A",
        label:
          "cron — schedule recurring tasks; Ansible — manage configuration across systems",
      },
      {
        key: "B",
        label: "Docker — replace Git for source control",
      },
      {
        key: "C",
        label: "CI/CD — only reboot servers on a timer",
      },
      {
        key: "D",
        label: "Bash — store secrets in world-readable files by design",
      },
    ],
    correct: "A",
    explanation:
      "Cron (and systemd timers) schedule work; Ansible-style tools converge configuration across inventories. Git tracks changes; CI/CD automates build/test/deploy; Docker packages applications.",
  },
  {
    id: "q4",
    prompt:
      "Imperative versus declarative automation — which statement is correct?",
    options: [
      {
        key: "A",
        label:
          "Imperative describes the steps to take; declarative describes the desired final state",
      },
      {
        key: "B",
        label: "Declarative always means manually typing every command live",
      },
      {
        key: "C",
        label: "Imperative and declarative are identical terms",
      },
      {
        key: "D",
        label: "Only declarative tools can ever schedule a cron job",
      },
    ],
    correct: "A",
    explanation:
      "A Bash script that runs enable then start is imperative. Saying “service X should be enabled” and letting the tool reconcile is declarative.",
  },
  {
    id: "q5",
    prompt: "What does idempotency mean for automation?",
    options: [
      {
        key: "A",
        label:
          "Applying the operation multiple times preserves the same intended result (no accumulating duplicates or unintended increments)",
      },
      {
        key: "B",
        label: "The operation must never be run more than once in production",
      },
      {
        key: "C",
        label: "Every script must print the word idempotent",
      },
      {
        key: "D",
        label: "Failures are impossible once automation exists",
      },
    ],
    correct: "A",
    explanation:
      "Idempotent ensure-style operations check current state and converge — retries and re-runs stay safe when the desired state is already met.",
  },
  {
    id: "q6",
    prompt: "Which example is non-idempotent behavior?",
    options: [
      {
        key: "A",
        label: "Ensuring a directory exists with mkdir -p semantics",
      },
      {
        key: "B",
        label:
          "Ensuring a service is enabled without re-enabling endlessly as a side effect",
      },
      {
        key: "C",
        label:
          "Appending the same configuration line on every run without checking whether it already exists",
      },
      {
        key: "D",
        label:
          "Setting a config value to a specific required value after reading the current value",
      },
    ],
    correct: "C",
    explanation:
      "Blind appends create duplicates. Ensure-exists / ensure-enabled / ensure-value patterns are the idempotent alternatives.",
  },
  {
    id: "q7",
    prompt:
      "In the automation lifecycle (Define → Inspect → Plan → Validate → Apply → Verify → Report), why is skipping Validate risky?",
    options: [
      {
        key: "A",
        label:
          "Dry-run/check mode and review catch wrong scope, typos, and destructive steps before they hit real systems",
      },
      {
        key: "B",
        label:
          "Validation is optional because Apply always rolls back automatically",
      },
      {
        key: "C",
        label: "Validate only matters for printing banners",
      },
      {
        key: "D",
        label: "Skipping Validate makes Verify unnecessary forever",
      },
    ],
    correct: "A",
    explanation:
      "Validate is the last chance to catch plan errors before Apply. Verify still matters afterward — exit codes alone are not proof of desired state.",
  },
  {
    id: "q8",
    prompt: "Which safety practice belongs in responsible automation design?",
    options: [
      {
        key: "A",
        label:
          "Least privilege, dry-run when available, scoped targets, backups before risky changes, secret protection, logging, and rollback planning",
      },
      {
        key: "B",
        label: "Trust any unattended script because humans make more mistakes",
      },
      {
        key: "C",
        label:
          "Store production credentials in the playbook repository in plain text",
      },
      {
        key: "D",
        label: "Disable all logging so automation runs faster",
      },
    ],
    correct: "A",
    explanation:
      "Automation amplifies mistakes as easily as it amplifies good procedures. Safety controls and human approval for sensitive operations remain essential.",
  },
  {
    id: "q9",
    prompt: "A benefit of automation — and a related caution — is:",
    options: [
      {
        key: "A",
        label:
          "It improves consistency and scale, but poorly designed automation can amplify mistakes across many systems quickly",
      },
      {
        key: "B",
        label: "It guarantees zero incidents once scheduled",
      },
      {
        key: "C",
        label: "It removes the need for auditing",
      },
      {
        key: "D",
        label: "It only helps desktop wallpaper rotation",
      },
    ],
    correct: "A",
    explanation:
      "Consistency, repeatability, and scale are core benefits — which is why incorrect automation is dangerous at the same scale.",
  },
] as const;

function renderOptionLabel(label: string) {
  const parts = label.split(/(`[^`]+`)/g);
  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={`${part}-${index}`}
          className="bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-[0.875em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={`${part}-${index}`}>{part}</span>;
  });
}

export function AutomationFundamentalsQuiz() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const allAnswered = QUESTIONS.every((q) => answers[q.id]);
  const score = QUESTIONS.filter((q) => answers[q.id] === q.correct).length;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Knowledge check
        </h3>
        <p className="text-muted-foreground text-sm">
          Choose the best answer for each question. Explanations appear after
          you check. Nothing is saved.
        </p>
      </div>

      <ol className="space-y-6">
        {QUESTIONS.map((question, index) => {
          const selected = answers[question.id];
          const isCorrect = selected === question.correct;

          return (
            <li key={question.id} className="space-y-3">
              <p className="text-foreground font-medium">
                Question {index + 1}. {renderOptionLabel(question.prompt)}
              </p>
              <ul className="space-y-2">
                {question.options.map((option) => {
                  const isSelected = selected === option.key;
                  const showResult = submitted && isSelected;
                  return (
                    <li key={option.key}>
                      <button
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [question.id]: option.key,
                          }))
                        }
                        className={cn(
                          "border-border bg-background hover:bg-muted/40 flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                          "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                          isSelected &&
                            !submitted &&
                            "border-primary/50 bg-primary/5",
                          showResult &&
                            isCorrect &&
                            "border-green-600/40 bg-green-500/10",
                          showResult &&
                            !isCorrect &&
                            "border-destructive/40 bg-destructive/10",
                          submitted && "cursor-default",
                        )}
                      >
                        <span className="text-muted-foreground font-mono text-xs font-medium">
                          {option.key}.
                        </span>
                        <span>{renderOptionLabel(option.label)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {submitted ? (
                <div className="space-y-1 text-sm">
                  {!isCorrect ? (
                    <p className="text-muted-foreground">
                      Correct answer:{" "}
                      <span className="text-foreground font-medium">
                        {question.correct}
                      </span>
                    </p>
                  ) : null}
                  <p className="text-muted-foreground">
                    {question.explanation}
                  </p>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap gap-2">
        {!submitted ? (
          <Button
            type="button"
            disabled={!allAnswered}
            onClick={() => setSubmitted(true)}
          >
            Check answers
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
            }}
          >
            Try again
          </Button>
        )}
      </div>

      {submitted ? (
        <Callout
          title={
            score === QUESTIONS.length
              ? "Perfect score"
              : `Score: ${score} / ${QUESTIONS.length}`
          }
        >
          <p>
            {score === QUESTIONS.length
              ? "You can explain automation fundamentals, choose appropriate tools, reason about idempotency and lifecycle steps, and keep safety in mind."
              : "Review when to automate, tool roles, imperative vs declarative, idempotency, lifecycle validation/verification, and safety controls — then try again."}
          </p>
        </Callout>
      ) : null}
    </div>
  );
}
