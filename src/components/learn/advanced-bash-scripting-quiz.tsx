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
    prompt:
      "What is the usual purpose of a shebang such as `#!/usr/bin/env bash`?",
    options: [
      {
        key: "A",
        label:
          "It tells a compatible launcher which interpreter should run the script",
      },
      {
        key: "B",
        label: "It installs Bash on the system",
      },
      {
        key: "C",
        label: "It is required for every Linux command typed at a prompt",
      },
      {
        key: "D",
        label: "It encrypts the rest of the script",
      },
    ],
    correct: "A",
    explanation:
      "The shebang identifies the interpreter. Comments, variables, functions, and the main flow come after it.",
  },
  {
    id: "q2",
    prompt: "Why separate reusable functions from the main execution flow?",
    options: [
      {
        key: "A",
        label:
          "Readers can follow configuration, helpers, and main() without untangling one long command list",
      },
      {
        key: "B",
        label: "Bash refuses to run a script unless main() exists",
      },
      {
        key: "C",
        label: "Functions automatically retry failed commands",
      },
      {
        key: "D",
        label: "It prevents the script from ever needing comments",
      },
    ],
    correct: "A",
    explanation:
      "Clear structure improves maintainability. Bash does not require a main function, but organizing one helps people review the script.",
  },
  {
    id: "q3",
    prompt: "Which statement about quoting is correct?",
    options: [
      {
        key: "A",
        label:
          "Double quotes still expand variables; single quotes treat the text literally",
      },
      {
        key: "B",
        label: "Single quotes expand variables and command substitution",
      },
      {
        key: "C",
        label: "Quoting never affects word-splitting",
      },
      {
        key: "D",
        label: "Unquoted variables are always safer",
      },
    ],
    correct: "A",
    explanation:
      'Use "$name" when you want expansion without word-splitting. Use single quotes when the characters must stay literal.',
  },
  {
    id: "q4",
    prompt:
      "If a script is started as `./report.sh production daily`, what is `$2`?",
    options: [
      { key: "A", label: "`daily`" },
      { key: "B", label: "`production`" },
      { key: "C", label: "`./report.sh`" },
      { key: "D", label: "`2`" },
    ],
    correct: "A",
    explanation:
      "`$0` is the script name, `$1` is production, and `$2` is daily. `$#` would be 2.",
  },
  {
    id: "q5",
    prompt: "What does `$#` represent?",
    options: [
      {
        key: "A",
        label:
          "The number of positional arguments supplied to the script or function",
      },
      {
        key: "B",
        label: "The process ID of the current shell",
      },
      {
        key: "C",
        label: "The last command’s exit status",
      },
      {
        key: "D",
        label: "A comment that hides the next line",
      },
    ],
    correct: "A",
    explanation:
      "`$#` counts positional parameters. `$?` is the previous exit status, and `$$` is the shell PID — different special parameters.",
  },
  {
    id: "q6",
    prompt: "What is a local variable inside a Bash function for?",
    options: [
      {
        key: "A",
        label:
          "Keeping a name scoped to that function so it does not overwrite a global variable by accident",
      },
      {
        key: "B",
        label: "Storing the value on a remote server",
      },
      {
        key: "C",
        label: "Making the function ignore its arguments",
      },
      {
        key: "D",
        label: "Forcing the function to print its return status",
      },
    ],
    correct: "A",
    explanation:
      '`local server_name="$1"` keeps the parameter inside the function. Function arguments still arrive as `$1`, `$2`, and so on.',
  },
  {
    id: "q7",
    prompt:
      "How are a function’s printed output and its return status different?",
    options: [
      {
        key: "A",
        label:
          "Output is text the function writes; return status is a numeric success/failure code",
      },
      {
        key: "B",
        label: "They are the same value under two names",
      },
      {
        key: "C",
        label: "Return status is always the last line the function echoed",
      },
      {
        key: "D",
        label: "Output can only be a number from 0 to 255",
      },
    ],
    correct: "A",
    explanation:
      "`echo` produces output a caller can capture. `return` or the last command’s status is the numeric result, usually checked with `$?` or `if`.",
  },
  {
    id: "q8",
    prompt:
      "How do you read the number of elements in indexed array `servers`?",
    options: [
      { key: "A", label: "`${#servers[@]}`" },
      { key: "B", label: "`$servers.length`" },
      { key: "C", label: "`$#servers`" },
      { key: "D", label: "`${servers}` always returns the length" },
    ],
    correct: "A",
    explanation:
      '`${#servers[@]}` is the element count. `${servers[0]}` is the first element. `"${servers[@]}"` expands each element.',
  },
  {
    id: "q9",
    prompt:
      'At an introductory level, how do `"${servers[@]}"` and `"${servers[*]}"` differ?',
    options: [
      {
        key: "A",
        label:
          '"`"${servers[@]}"`" keeps each element separate; "`"${servers[*]}"`" joins them into one string',
      },
      {
        key: "B",
        label: "They are always identical in every context",
      },
      {
        key: "C",
        label: '`"*"` deletes the array',
      },
      {
        key: "D",
        label: "`[@]` can only be used with associative arrays",
      },
    ],
    correct: "A",
    explanation:
      'Prefer `"${servers[@]}"` when looping over servers so names with spaces stay intact. `"${servers[*]}"` is useful when you want one combined string.',
  },
  {
    id: "q10",
    prompt: "When is `case` often clearer than a long `if` / `elif` chain?",
    options: [
      {
        key: "A",
        label:
          "When one value should match one of several known labels, such as environment names",
      },
      {
        key: "B",
        label: "When the script must retry a command forever",
      },
      {
        key: "C",
        label: "When you need to declare an array",
      },
      {
        key: "D",
        label: "When the shebang is missing",
      },
    ],
    correct: "A",
    explanation:
      "`case` is designed for matching one word against patterns. `if` remains a good fit for true/false tests.",
  },
  {
    id: "q11",
    prompt: "How can a retry loop avoid running forever?",
    options: [
      {
        key: "A",
        label:
          "Use a maximum attempt count, update the counter, and `break` on success",
      },
      {
        key: "B",
        label: "Omit the loop condition so Bash stops automatically",
      },
      {
        key: "C",
        label: "Replace the loop with a comment",
      },
      {
        key: "D",
        label: "Call `continue` on every iteration and never increment",
      },
    ],
    correct: "A",
    explanation:
      "Infinite loops happen when nothing moves the script toward the stop condition. Bound retries and make progress each pass.",
  },
  {
    id: "q12",
    prompt: "Why should a reusable automation script validate input?",
    options: [
      {
        key: "A",
        label:
          "Missing or unexpected arguments should fail clearly instead of acting on the wrong environment or inventory",
      },
      {
        key: "B",
        label: "Validation is only needed for interactive desktop apps",
      },
      {
        key: "C",
        label: "Bash scripts cannot read `$1`",
      },
      {
        key: "D",
        label: "A script that worked once will always be safe later",
      },
    ],
    correct: "A",
    explanation:
      "Automation that worked on one careful run can still fail when reused. Validate inputs, use clear names, and keep logic small and reviewable.",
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

export function AdvancedBashScriptingQuiz() {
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
              ? "You can explain script structure, quoting, arguments, functions, arrays, control flow, and maintainable automation."
              : "Review the missed topics — structure, quoting, positional parameters, functions and return status, arrays, conditionals, loops, validation, and maintainability — then try again."}
          </p>
        </Callout>
      ) : null}
    </div>
  );
}
