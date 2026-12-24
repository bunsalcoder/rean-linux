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
    prompt: "What does an exit status of `0` usually mean in Bash?",
    options: [
      { key: "A", label: "The command succeeded" },
      { key: "B", label: "The command is still running" },
      { key: "C", label: "The command printed no output" },
      { key: "D", label: "The command was interrupted by the user" },
    ],
    correct: "A",
    explanation:
      "`0` means success. Non-zero values indicate failure or another unsuccessful condition. Printed text is separate from the numeric status.",
  },
  {
    id: "q2",
    prompt: "What does `$?` represent?",
    options: [
      {
        key: "A",
        label: "The exit status of the most recently executed command",
      },
      { key: "B", label: "The number of arguments passed to the script" },
      { key: "C", label: "The process ID of the current shell" },
      { key: "D", label: "The name of the current script" },
    ],
    correct: "A",
    explanation:
      "`$?` holds the last command’s status. `$#` is the argument count, and `$$` is the shell PID.",
  },
  {
    id: "q3",
    prompt:
      "Why is `if check_service; then ...` often clearer than running the command and then testing `$?`?",
    options: [
      {
        key: "A",
        label:
          "The `if` tests that command directly, so a later command cannot overwrite the status you meant to inspect",
      },
      {
        key: "B",
        label:
          "`if` ignores the command’s exit status and only reads its output",
      },
      {
        key: "C",
        label: "`$?` is unavailable inside scripts",
      },
      {
        key: "D",
        label: "`if` automatically retries a failed command",
      },
    ],
    correct: "A",
    explanation:
      "Any later command, including `echo`, can change `$?`. Testing the command in `if` keeps the success/failure decision attached to that command.",
  },
  {
    id: "q4",
    prompt: "Which statement about `set -e` is most accurate?",
    options: [
      {
        key: "A",
        label:
          "It exits in many cases when a command fails, but it has exceptions and is not a substitute for explicit error handling",
      },
      {
        key: "B",
        label: "It treats unset variables as errors",
      },
      {
        key: "C",
        label: "It makes every pipeline report the first failing command",
      },
      {
        key: "D",
        label: "It guarantees a script can never hide a failure",
      },
    ],
    correct: "A",
    explanation:
      "`set -e` is useful, but Bash applies it in context-dependent ways. Keep explicit checks, validation, and tests.",
  },
  {
    id: "q5",
    prompt:
      "A pipeline `check_service | tee status.log` fails in `check_service`, but `tee` succeeds. What does `set -o pipefail` change?",
    options: [
      {
        key: "A",
        label:
          "The pipeline status can reflect the earlier failure instead of only the last command",
      },
      {
        key: "B",
        label: "The pipeline is skipped entirely",
      },
      {
        key: "C",
        label: "Unset variables become errors",
      },
      {
        key: "D",
        label: "`tee` is forced to fail whenever any command fails",
      },
    ],
    correct: "A",
    explanation:
      "Without pipefail, the pipeline status is the last command. pipefail makes an earlier failure visible.",
  },
  {
    id: "q6",
    prompt:
      "When should a deploy script reject an unexpected environment name?",
    options: [
      {
        key: "A",
        label: "Before making changes, with a clear usage or error message",
      },
      {
        key: "B",
        label: "After the production files have already been replaced",
      },
      {
        key: "C",
        label: "Only if the operator is watching the terminal",
      },
      {
        key: "D",
        label: "Never — unknown names should fall back to production",
      },
    ],
    correct: "A",
    explanation:
      "Validate required arguments, allowed values, and extra arguments first. Invalid input should not become a silent default.",
  },
  {
    id: "q7",
    prompt: "Which retry plan is safest for a fictional health check?",
    options: [
      {
        key: "A",
        label:
          "Retry only transient failures, wait between attempts, and stop at a maximum attempt count",
      },
      {
        key: "B",
        label: "Retry forever until a human notices",
      },
      {
        key: "C",
        label: "Retry every validation error with no delay",
      },
      {
        key: "D",
        label: "Repeat a destructive replace step until it happens to succeed",
      },
    ],
    correct: "A",
    explanation:
      "Bounded retries help with temporary failures. Permanent errors and non-idempotent operations should not be repeated blindly.",
  },
  {
    id: "q8",
    prompt: "What is a trap on `EXIT` commonly used for?",
    options: [
      {
        key: "A",
        label:
          "Running cleanup when the script finishes, including after many failures",
      },
      {
        key: "B",
        label: "Installing Bash packages",
      },
      {
        key: "C",
        label: "Converting every error into exit status 0",
      },
      {
        key: "D",
        label: "Reading the learner’s real home directory",
      },
    ],
    correct: "A",
    explanation:
      "`trap cleanup EXIT` can release resources on the way out. Cleanup should stay safe and should not hide the original failure.",
  },
  {
    id: "q9",
    prompt: "Why send error messages to standard error?",
    options: [
      {
        key: "A",
        label:
          "Callers can separate diagnostics from normal output, and failures stay visible even when stdout is captured",
      },
      {
        key: "B",
        label: "Standard error is encrypted by default",
      },
      {
        key: "C",
        label: "Bash ignores anything written to standard output",
      },
      {
        key: "D",
        label: "Standard error automatically retries the failed command",
      },
    ],
    correct: "A",
    explanation:
      "Informational lines often go to stdout. Errors belong on stderr, with context and without secrets.",
  },
  {
    id: "q10",
    prompt: "Which practice best avoids a silent failure?",
    options: [
      {
        key: "A",
        label:
          "Check important statuses, print a clear error, and exit with a meaningful non-zero code",
      },
      {
        key: "B",
        label: "Ignore non-zero statuses so the script always looks successful",
      },
      {
        key: "C",
        label: "Print “done” after every command, even when a step failed",
      },
      {
        key: "D",
        label: "Redirect all errors to `/dev/null` in automation",
      },
    ],
    correct: "A",
    explanation:
      "Reliable scripts fail clearly. A later success, a missing check, or discarded stderr can hide the real problem.",
  },
  {
    id: "q11",
    prompt: "What does `set -u` do in many Bash contexts?",
    options: [
      {
        key: "A",
        label: "Treats expansion of unset variables as an error",
      },
      {
        key: "B",
        label: "Enables pipeline failure reporting",
      },
      {
        key: "C",
        label: "Creates missing configuration files",
      },
      {
        key: "D",
        label: "Retries failed commands once",
      },
    ],
    correct: "A",
    explanation:
      "`set -u` (nounset) helps catch typos and missing values that would otherwise expand to empty text.",
  },
  {
    id: "q12",
    prompt: "Which combination is a common reliability starting point?",
    options: [
      { key: "A", label: "`set -euo pipefail`" },
      { key: "B", label: "`set +e` with no other checks" },
      { key: "C", label: "`eval` on every argument" },
      { key: "D", label: "Ignoring `$?` after each command" },
    ],
    correct: "A",
    explanation:
      "`set -euo pipefail` combines errexit, nounset, and pipefail. It still needs validation, explicit handling, and testing.",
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

export function BashErrorHandlingQuiz() {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const answeredCount = QUESTIONS.filter((q) => answers[q.id]).length;
  const score = QUESTIONS.filter((q) => answers[q.id] === q.correct).length;
  const allAnswered = answeredCount === QUESTIONS.length;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Knowledge check
        </h3>
        <p className="text-muted-foreground text-sm">
          Choose an answer to see immediate feedback and an explanation. Nothing
          is saved.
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
                  const showResult = Boolean(selected) && isSelected;
                  return (
                    <li key={option.key}>
                      <button
                        type="button"
                        disabled={Boolean(selected)}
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
                            !selected &&
                            "border-primary/50 bg-primary/5",
                          showResult &&
                            isCorrect &&
                            "border-green-600/40 bg-green-500/10",
                          showResult &&
                            !isCorrect &&
                            "border-destructive/40 bg-destructive/10",
                          selected && "cursor-default",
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
              {selected ? (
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
        <Button
          type="button"
          variant="outline"
          disabled={answeredCount === 0}
          onClick={() => setAnswers({})}
        >
          Reset knowledge check
        </Button>
      </div>

      {allAnswered ? (
        <Callout
          title={
            score === QUESTIONS.length
              ? "Perfect score"
              : `Score: ${score} / ${QUESTIONS.length}`
          }
        >
          <p>
            {score === QUESTIONS.length
              ? "You can explain exit status, strict mode, validation, retries, traps, logging, and reliable script design."
              : "Review the missed topics — exit status, `$?`, conditionals, strict mode, pipelines, validation, retries, traps, logging, and fail-safe design — then try again."}
          </p>
        </Callout>
      ) : null}
    </div>
  );
}
