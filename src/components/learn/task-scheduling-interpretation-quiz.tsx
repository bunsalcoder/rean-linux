"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type InterpretationQuestion = {
  id: string;
  expression: string;
  prompt: string;
  options: readonly { key: string; label: string }[];
  correct: string;
  explanation: string;
};

const QUESTIONS: readonly InterpretationQuestion[] = [
  {
    id: "every-minute",
    expression: "* * * * *",
    prompt: "When does this job run?",
    options: [
      { key: "A", label: "Once a day at midnight" },
      { key: "B", label: "Every minute" },
      { key: "C", label: "Every hour at minute 0" },
      { key: "D", label: "Only on weekdays" },
    ],
    correct: "B",
    explanation:
      "Every field is `*`, so cron matches every minute of every hour on every day.",
  },
  {
    id: "every-15",
    expression: "*/15 * * * *",
    prompt: "When does this job run?",
    options: [
      { key: "A", label: "Every 15 hours" },
      { key: "B", label: "At minute 15 of every hour" },
      { key: "C", label: "Every 15 minutes (00, 15, 30, and 45)" },
      { key: "D", label: "Once every 15 days" },
    ],
    correct: "C",
    explanation:
      "`*/15` in the minute field steps through 0, 15, 30, and 45. The other fields are unrestricted.",
  },
  {
    id: "daily",
    expression: "0 2 * * *",
    prompt: "When does this job run?",
    options: [
      { key: "A", label: "Every day at 02:00" },
      { key: "B", label: "Every day at 00:02" },
      { key: "C", label: "On the second day of every month" },
      { key: "D", label: "Every two hours" },
    ],
    correct: "A",
    explanation:
      "Minute 0 and hour 2 with `*` for the day fields means 02:00 every day.",
  },
  {
    id: "weekly",
    expression: "0 8 * * 1",
    prompt: "When does this job run?",
    options: [
      { key: "A", label: "Every day at 08:00" },
      { key: "B", label: "Every Monday at 08:00" },
      { key: "C", label: "On the first day of every month at 08:00" },
      { key: "D", label: "Every Sunday at 08:00" },
    ],
    correct: "B",
    explanation:
      "Day of week `1` is Monday in common cron numbering. The job runs at 08:00 on Mondays.",
  },
  {
    id: "monthly",
    expression: "30 6 1 * *",
    prompt: "When does this job run?",
    options: [
      { key: "A", label: "Every day at 06:30" },
      { key: "B", label: "Every Monday at 06:30" },
      { key: "C", label: "On the first day of each month at 06:30" },
      { key: "D", label: "In January only, at 06:30" },
    ],
    correct: "C",
    explanation:
      "Day of month `1` restricts the job to the first calendar day. Minute 30 and hour 6 make 06:30.",
  },
  {
    id: "weekdays",
    expression: "0 9 * * 1-5",
    prompt: "When does this job run?",
    options: [
      { key: "A", label: "Every day at 09:00" },
      { key: "B", label: "Monday through Friday at 09:00" },
      { key: "C", label: "On days 1 through 5 of each month" },
      { key: "D", label: "Every hour from 01:00 through 05:00" },
    ],
    correct: "B",
    explanation:
      "`1-5` in the day-of-week field is Monday through Friday. The job runs at 09:00 on those days.",
  },
  {
    id: "hour-range",
    expression: "0 9-17 * * *",
    prompt: "When does this job run?",
    options: [
      { key: "A", label: "Once a day at 09:17" },
      { key: "B", label: "Every minute from 09:00 through 17:00" },
      {
        key: "C",
        label: "At minute 0 of every hour from 09:00 through 17:00",
      },
      { key: "D", label: "Only at 17:00" },
    ],
    correct: "C",
    explanation:
      "The hour range `9-17` includes 09 through 17. Minute `0` means the top of each of those hours.",
  },
  {
    id: "step-hours",
    expression: "0 */6 * * *",
    prompt: "When does this job run?",
    options: [
      { key: "A", label: "Every 6 minutes" },
      { key: "B", label: "At 06:00 every day" },
      {
        key: "C",
        label: "Every 6 hours, at minute 0 (00:00, 06:00, 12:00, 18:00)",
      },
      { key: "D", label: "On the 6th day of each month" },
    ],
    correct: "C",
    explanation:
      "`*/6` in the hour field steps by 6 hours. Combined with minute 0, the job runs four times a day.",
  },
  {
    id: "weekday-hours",
    expression: "0 9-17 * * 1-5",
    prompt: "When does this job run?",
    options: [
      {
        key: "A",
        label:
          "At minute 0 of every hour from 09:00 through 17:00, Monday through Friday",
      },
      { key: "B", label: "Every hour, every day, including weekends" },
      { key: "C", label: "Only at 09:00 and 17:00 on weekdays" },
      { key: "D", label: "On days 1 through 5 of each month" },
    ],
    correct: "A",
    explanation:
      "This combines an hour range with a weekday range. It does not run on Saturday or Sunday.",
  },
] as const;

export function TaskSchedulingInterpretationQuiz() {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const answeredCount = QUESTIONS.filter((q) => answers[q.id]).length;
  const score = QUESTIONS.filter((q) => answers[q.id] === q.correct).length;
  const allAnswered = answeredCount === QUESTIONS.length;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Schedule interpretation quiz
        </h3>
        <p className="text-muted-foreground text-sm">
          Read each expression from left to right: minute, hour, day of month,
          month, day of week. Choose an answer to see immediate feedback.
          Nothing is saved.
        </p>
      </div>

      <ol className="space-y-6">
        {QUESTIONS.map((question, index) => {
          const selected = answers[question.id];
          const isCorrect = selected === question.correct;

          return (
            <li key={question.id} className="space-y-3">
              <p className="text-foreground font-medium">
                Question {index + 1}. {question.prompt}
              </p>
              <p className="border-border bg-muted/40 overflow-x-auto rounded-lg border px-3 py-2 font-mono text-sm">
                {question.expression}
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
                        <span>{option.label}</span>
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
        Reset interpretation quiz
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
              ? "You can interpret common cron expressions, including steps, ranges, weekdays, and monthly schedules."
              : "Review the missed expressions, then try again. Read the five fields in order before choosing a time description."}
          </p>
        </Callout>
      ) : null}
    </div>
  );
}
