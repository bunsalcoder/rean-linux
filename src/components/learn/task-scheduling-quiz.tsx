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
    prompt: "Why schedule a routine administration task?",
    options: [
      {
        key: "A",
        label:
          "So a predictable job can run without relying on someone remembering to start it",
      },
      { key: "B", label: "So the command never needs logging or monitoring" },
      { key: "C", label: "So Linux ignores exit status" },
      {
        key: "D",
        label: "So the task can only be started from a graphical app",
      },
    ],
    correct: "A",
    explanation:
      "Scheduling turns a repeated manual action into an automatic trigger. The job still needs logs, status checks, and review.",
  },
  {
    id: "q2",
    prompt: "What does `crontab -l` represent?",
    options: [
      { key: "A", label: "List the current user's crontab entries" },
      { key: "B", label: "Load a new Linux kernel" },
      { key: "C", label: "Lock every running process" },
      { key: "D", label: "List only systemd timers" },
    ],
    correct: "A",
    explanation:
      "`crontab -l` lists entries. `crontab -e` edits them, and `crontab -r` removes the user's crontab. This lab never runs those commands for real.",
  },
  {
    id: "q3",
    prompt: "What is the field order in a standard five-field cron expression?",
    options: [
      {
        key: "A",
        label: "Minute, hour, day of month, month, day of week",
      },
      {
        key: "B",
        label: "Hour, minute, month, day of month, day of week",
      },
      { key: "C", label: "Second, minute, hour, day, month" },
      { key: "D", label: "Year, month, day, hour, minute" },
    ],
    correct: "A",
    explanation:
      "Classic crontab lines start with minute, then hour, day of month, month, and day of week, followed by the command.",
  },
  {
    id: "q4",
    prompt: "What does `*/15 * * * *` mean?",
    options: [
      { key: "A", label: "Every 15 minutes" },
      { key: "B", label: "Once at 15:00" },
      { key: "C", label: "Every 15 days" },
      { key: "D", label: "Only on the 15th of the month" },
    ],
    correct: "A",
    explanation:
      "`*/15` in the minute field steps through minutes 0, 15, 30, and 45.",
  },
  {
    id: "q5",
    prompt: "Why can scheduling a job every minute be a poor choice?",
    options: [
      {
        key: "A",
        label:
          "It can waste resources or start overlapping runs if the job takes longer than the interval",
      },
      { key: "B", label: "Cron cannot evaluate a one-minute interval" },
      { key: "C", label: "Every-minute jobs never produce logs" },
      { key: "D", label: "Linux forbids intervals shorter than one hour" },
    ],
    correct: "A",
    explanation:
      "Frequency should match the task. Too-frequent jobs consume CPU, I/O, and time, and they can overlap.",
  },
  {
    id: "q6",
    prompt: "Why do environment differences matter for cron jobs?",
    options: [
      {
        key: "A",
        label:
          "Cron usually starts with a smaller environment than an interactive login shell",
      },
      {
        key: "B",
        label: "Cron always inherits every desktop session variable",
      },
      {
        key: "C",
        label: "Cron ignores PATH and always searches the whole disk",
      },
      { key: "D", label: "Environment variables cannot affect scripts" },
    ],
    correct: "A",
    explanation:
      "A command that works in your terminal may fail under cron because PATH, HOME, or other variables differ. Use predictable paths and explicit settings.",
  },
  {
    id: "q7",
    prompt: "Which safeguard best reduces overlapping scheduled jobs?",
    options: [
      {
        key: "A",
        label:
          "Use a lock or other concurrency control when a run may outlast the interval",
      },
      { key: "B", label: "Delete all logs after each run" },
      { key: "C", label: "Schedule the same job twice for redundancy" },
      { key: "D", label: "Ignore long-running executions" },
    ],
    correct: "A",
    explanation:
      "Locks, longer intervals, and idempotent jobs help prevent duplicate work. Monitoring duration also shows when overlap is likely.",
  },
  {
    id: "q8",
    prompt: "How does a systemd timer start work?",
    options: [
      {
        key: "A",
        label: "The timer unit activates an associated service unit",
      },
      { key: "B", label: "The timer rewrites the user's crontab" },
      { key: "C", label: "The timer replaces journald" },
      {
        key: "D",
        label: "The timer can run only once at boot and never on a calendar",
      },
    ],
    correct: "A",
    explanation:
      "A timer describes when to activate. The service unit describes what to run. `OnCalendar=`, `OnBootSec=`, and `Persistent=` shape that behavior.",
  },
  {
    id: "q9",
    prompt: "Which statement best compares cron and systemd timers?",
    options: [
      {
        key: "A",
        label:
          "Both can run recurring calendar jobs; timers integrate more naturally with services, dependencies, and journald",
      },
      { key: "B", label: "Only cron can run daily jobs" },
      { key: "C", label: "systemd timers cannot log output" },
      { key: "D", label: "cron has native unit dependency handling" },
    ],
    correct: "A",
    explanation:
      "The best choice depends on the environment. Cron is simple and widespread. Timers add service integration, dependency handling, and persistent catch-up.",
  },
  {
    id: "q10",
    prompt: "What should you inspect when monitoring a scheduled job?",
    options: [
      {
        key: "A",
        label:
          "Last run, next run, duration, exit status, failure reason, retries, missed runs, and overlap",
      },
      { key: "B", label: "Only whether a crontab file exists" },
      { key: "C", label: "Only the job name" },
      { key: "D", label: "Only the next scheduled time" },
    ],
    correct: "A",
    explanation:
      "A schedule is a plan. Monitoring checks whether the plan actually succeeded, how long it took, and whether runs were missed or overlapped.",
  },
  {
    id: "q11",
    prompt: "What does `0 9-17 * * 1-5` describe?",
    options: [
      {
        key: "A",
        label:
          "At minute 0 of each hour from 09:00 through 17:00, Monday through Friday",
      },
      { key: "B", label: "Every minute on weekdays" },
      { key: "C", label: "Once a week on Sunday at 09:17" },
      { key: "D", label: "On days 1 through 5 of each month" },
    ],
    correct: "A",
    explanation:
      "The hour range and weekday range work together. The job is limited to weekday business hours in this example.",
  },
  {
    id: "q12",
    prompt: "Why keep a scheduled job idempotent?",
    options: [
      {
        key: "A",
        label:
          "A retry, catch-up, or accidental second run should not create a harmful extra change",
      },
      { key: "B", label: "Idempotent jobs cannot fail" },
      { key: "C", label: "Idempotency removes the need for logs" },
      { key: "D", label: "Cron refuses to start non-idempotent commands" },
    ],
    correct: "A",
    explanation:
      "Scheduled automation may run more than once because of retries, overlap, or catch-up. Safe repeats keep the system in a known state.",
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

export function TaskSchedulingQuiz() {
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

      <Button
        type="button"
        variant="outline"
        disabled={answeredCount === 0}
        onClick={() => setAnswers({})}
      >
        Reset knowledge check
      </Button>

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
              ? "You can explain cron, crontab commands, syntax, frequency, environments, reliability, systemd timers, and monitoring."
              : "Review the missed topics — cron fundamentals, syntax, frequency, environments, reliability, timers, and monitoring — then try again."}
          </p>
        </Callout>
      ) : null}
    </div>
  );
}
