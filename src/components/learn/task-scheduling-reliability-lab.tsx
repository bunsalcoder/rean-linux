"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { cn } from "@/lib/utils";

type ProblemId =
  "environment" | "path" | "logs" | "failure" | "overlap" | "workdir";

type ImprovementId =
  | "absolute-path"
  | "explicit-env"
  | "log-redirect"
  | "check-status"
  | "lock"
  | "idempotent";

const PROBLEMS: readonly {
  id: ProblemId;
  label: string;
  explanation: string;
}[] = [
  {
    id: "environment",
    label: "Missing environment assumptions",
    explanation:
      "Cron starts with a minimal environment. A job that expects an interactive PATH, HOME helpers, or unset variables from a login shell can fail even when the same command works by hand.",
  },
  {
    id: "path",
    label: "Invalid executable path",
    explanation:
      "`cleanup.sh` is a relative name. Under cron, the working directory is often the user's home, not the project folder you used interactively.",
  },
  {
    id: "logs",
    label: "Missing log handling",
    explanation:
      "If output is discarded or never captured, a later failure is hard to diagnose. Scheduled jobs need a durable record of what they printed.",
  },
  {
    id: "failure",
    label: "No failure checking",
    explanation:
      "A schedule only starts the command. Without checking the exit status, a non-zero result can go unnoticed.",
  },
  {
    id: "overlap",
    label: "Duplicate execution risk",
    explanation:
      "The job runs every 10 minutes. If a run lasts longer than 10 minutes, another copy can start unless the job uses a lock or a longer interval.",
  },
  {
    id: "workdir",
    label: "Incorrect working directory assumptions",
    explanation:
      "The entry never changes to a known directory. Relative data paths inside the script may point somewhere unexpected.",
  },
] as const;

const IMPROVEMENTS: readonly {
  id: ImprovementId;
  label: string;
  explanation: string;
}[] = [
  {
    id: "absolute-path",
    label: "Call the script with an absolute path",
    explanation:
      "Use `/usr/local/bin/cleanup.sh` so cron does not depend on PATH or the current directory to find the program.",
  },
  {
    id: "explicit-env",
    label: "Set a predictable PATH in the crontab or script",
    explanation:
      "Define PATH, and any required variables, explicitly. Do not assume the interactive shell environment is present.",
  },
  {
    id: "log-redirect",
    label: "Record stdout and stderr",
    explanation:
      "Redirect both streams to a known log file, for example `>> /var/log/rean/cleanup.log 2>&1`, so operators can inspect the last run.",
  },
  {
    id: "check-status",
    label: "Check the exit status and alert on failure",
    explanation:
      "Treat a non-zero status as a failed job. Monitoring should look at the result, not only at whether cron started the command.",
  },
  {
    id: "lock",
    label: "Add a lock to prevent overlapping runs",
    explanation:
      "A lock file or similar concurrency control stops a second copy from starting while the first is still running.",
  },
  {
    id: "idempotent",
    label: "Keep the cleanup idempotent",
    explanation:
      "If the job runs twice, the second run should be safe. Deleting already-removed fictional temporary data should not cause a destructive surprise.",
  },
] as const;

const BROKEN_JOB = `*/10 * * * * cleanup.sh`;

export function TaskSchedulingReliabilityLab() {
  const [problems, setProblems] = useState<ProblemId[]>([]);
  const [improvements, setImprovements] = useState<ImprovementId[]>([]);
  const [checkedProblems, setCheckedProblems] = useState(false);

  const missingProblems = PROBLEMS.filter(
    (problem) => !problems.includes(problem.id),
  );
  const extraSafe = problems.length === PROBLEMS.length;

  function toggleProblem(id: ProblemId) {
    setCheckedProblems(false);
    setProblems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function toggleImprovement(id: ImprovementId) {
    setImprovements((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function resetLab() {
    setProblems([]);
    setImprovements([]);
    setCheckedProblems(false);
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Job reliability lab
        </h3>
        <p className="text-muted-foreground text-sm">
          Review a fictional crontab entry, identify the reliability problems,
          then choose improvements. Nothing is installed or executed.
        </p>
      </div>

      <CodeBlock
        title="Fictional crontab entry"
        language="cron"
        code={BROKEN_JOB}
      />

      <fieldset className="space-y-3">
        <legend className="text-foreground text-sm font-medium">
          Identify the problems
        </legend>
        <ul className="space-y-2">
          {PROBLEMS.map((problem) => {
            const selected = problems.includes(problem.id);
            return (
              <li key={problem.id}>
                <label
                  className={cn(
                    "border-border bg-background flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 text-sm",
                    "focus-within:ring-ring focus-within:ring-2",
                    selected && "border-primary/40 bg-primary/5",
                  )}
                >
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={selected}
                    onChange={() => toggleProblem(problem.id)}
                  />
                  <span>{problem.label}</span>
                </label>
              </li>
            );
          })}
        </ul>
        <Button
          type="button"
          variant="outline"
          onClick={() => setCheckedProblems(true)}
        >
          Check identified problems
        </Button>
        {checkedProblems ? (
          <Callout
            title={
              extraSafe
                ? "All listed problems identified"
                : "Review the remaining problems"
            }
          >
            {extraSafe ? (
              <p>
                This entry can fail because of PATH, relative names, missing
                logs, ignored status, overlap, and working-directory
                assumptions.
              </p>
            ) : (
              <p>
                Still unmarked:{" "}
                {missingProblems.map((problem) => problem.label).join("; ")}.
              </p>
            )}
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {PROBLEMS.filter((problem) => problems.includes(problem.id)).map(
                (problem) => (
                  <li key={problem.id}>{problem.explanation}</li>
                ),
              )}
            </ul>
          </Callout>
        ) : null}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="text-foreground text-sm font-medium">
          Choose improvements
        </legend>
        <ul className="space-y-2">
          {IMPROVEMENTS.map((improvement) => {
            const selected = improvements.includes(improvement.id);
            return (
              <li key={improvement.id} className="space-y-2">
                <label
                  className={cn(
                    "border-border bg-background flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 text-sm",
                    "focus-within:ring-ring focus-within:ring-2",
                    selected && "border-primary/40 bg-primary/5",
                  )}
                >
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={selected}
                    onChange={() => toggleImprovement(improvement.id)}
                  />
                  <span>{improvement.label}</span>
                </label>
                {selected ? (
                  <p className="text-muted-foreground pl-8 text-sm">
                    {improvement.explanation}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      </fieldset>

      {improvements.length === IMPROVEMENTS.length ? (
        <Callout title="Safer scheduled job design">
          <p>
            A more reliable fictional entry would use an absolute path, a known
            environment, captured logs, status checks, overlap protection, and
            idempotent cleanup.
          </p>
        </Callout>
      ) : null}

      <Button type="button" variant="outline" onClick={resetLab}>
        Reset reliability lab
      </Button>
    </div>
  );
}
