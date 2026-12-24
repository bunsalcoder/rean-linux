"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import {
  LessonTable,
  LessonTableBody,
  LessonTableCell,
  LessonTableCellPrimary,
  LessonTableHead,
  LessonTableHeaderCell,
  LessonTableRow,
} from "@/components/learn/lesson-table";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { cn } from "@/lib/utils";

type OperationId =
  | "service-ok"
  | "missing-config"
  | "invalid-argument"
  | "failed-dependency"
  | "report-ok";

type Operation = {
  id: OperationId;
  label: string;
  command: string;
  exitStatus: number;
  stdout: readonly string[];
  stderr: readonly string[];
  meaning: string;
  response: string;
};

const OPERATIONS: readonly Operation[] = [
  {
    id: "service-ok",
    label: "Successful service check",
    command: "./health-check.sh report-agent",
    exitStatus: 0,
    stdout: ["report-agent: running", "Result: healthy"],
    stderr: [],
    meaning: "The fictional probe completed and the service looked healthy.",
    response:
      "Continue. Record the successful check and proceed to the next step.",
  },
  {
    id: "missing-config",
    label: "Missing configuration",
    command: "./deploy.sh production",
    exitStatus: 3,
    stdout: [],
    stderr: [
      "[ERROR] Required configuration lab-app.conf was not found in the fictional inventory",
    ],
    meaning:
      "The script cannot act safely because a required setting is absent. This is a validation or setup failure, not a healthy skip.",
    response:
      "Stop before changing anything. Restore or provide the missing configuration, then rerun.",
  },
  {
    id: "invalid-argument",
    label: "Invalid argument",
    command: "./deploy.sh lab-sandbox",
    exitStatus: 2,
    stdout: [],
    stderr: [
      "[ERROR] Unsupported environment: lab-sandbox",
      "Usage: ./deploy.sh <development|staging|production>",
    ],
    meaning:
      "The caller supplied a value the script does not accept. The failure happened before any work started.",
    response:
      "Reject the input, print usage, and exit non-zero. Do not guess a default environment.",
  },
  {
    id: "failed-dependency",
    label: "Failed dependency",
    command: "./health-check.sh database-proxy",
    exitStatus: 1,
    stdout: ["database-proxy: unreachable"],
    stderr: ["[ERROR] Required dependency database-proxy did not respond"],
    meaning:
      "An external dependency failed. The script itself ran, but the operation it needed could not succeed.",
    response:
      "Fail clearly. If the failure is transient, a bounded retry may be justified; otherwise stop and report the dependency.",
  },
  {
    id: "report-ok",
    label: "Successful report generation",
    command: "./generate-report.sh daily",
    exitStatus: 0,
    stdout: ["Wrote fictional report: daily-report", "Result: success"],
    stderr: [],
    meaning: "The fictional report job finished with a success status.",
    response:
      "Treat the run as successful, keep the report output, and exit 0.",
  },
] as const;

const DEFAULT_ID: OperationId = "service-ok";

function formatLines(lines: readonly string[]): string {
  return lines.length === 0 ? "(none)" : lines.join("\n");
}

export function BashErrorHandlingExitStatusExplorer() {
  const [selectedId, setSelectedId] = useState<OperationId>(DEFAULT_ID);
  const selected =
    OPERATIONS.find((operation) => operation.id === selectedId) ??
    OPERATIONS[0]!;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Exit status explorer
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Select a fictional operation and inspect its simulated command,
          streams, exit status, and a recommended response. Nothing is executed.
        </p>
      </div>

      <ol
        className="flex flex-wrap gap-2"
        aria-label="Fictional operations with different outcomes"
      >
        {OPERATIONS.map((operation) => {
          const isSelected = operation.id === selectedId;
          return (
            <li key={operation.id}>
              <Button
                type="button"
                size="sm"
                variant={isSelected ? "default" : "outline"}
                aria-pressed={isSelected}
                onClick={() => setSelectedId(operation.id)}
                className={cn(isSelected && "shadow-sm")}
              >
                {operation.label}
              </Button>
            </li>
          );
        })}
      </ol>

      <div className="border-border space-y-4 rounded-lg border p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-foreground font-heading text-base font-semibold tracking-tight sm:text-lg">
            {selected.label}
          </h4>
          <p
            className={cn(
              "font-mono text-sm font-medium",
              selected.exitStatus === 0
                ? "text-green-700 dark:text-green-400"
                : "text-destructive",
            )}
          >
            Exit status: {selected.exitStatus}
          </p>
        </div>

        <CodeBlock
          code={selected.command}
          language="bash"
          title="Simulated command"
        />

        <LessonTable caption="Simulated command results">
          <LessonTableHead>
            <LessonTableHeaderCell>Channel</LessonTableHeaderCell>
            <LessonTableHeaderCell>Simulated content</LessonTableHeaderCell>
          </LessonTableHead>
          <LessonTableBody>
            <LessonTableRow>
              <LessonTableCellPrimary>Exit status</LessonTableCellPrimary>
              <LessonTableCell>
                <span className="font-mono">{selected.exitStatus}</span>
                {selected.exitStatus === 0 ? " — success" : " — unsuccessful"}
              </LessonTableCell>
            </LessonTableRow>
            <LessonTableRow>
              <LessonTableCellPrimary>Standard output</LessonTableCellPrimary>
              <LessonTableCell>
                <pre className="font-mono text-[0.875em] whitespace-pre-wrap">
                  {formatLines(selected.stdout)}
                </pre>
              </LessonTableCell>
            </LessonTableRow>
            <LessonTableRow>
              <LessonTableCellPrimary>Standard error</LessonTableCellPrimary>
              <LessonTableCell>
                <pre className="font-mono text-[0.875em] whitespace-pre-wrap">
                  {formatLines(selected.stderr)}
                </pre>
              </LessonTableCell>
            </LessonTableRow>
          </LessonTableBody>
        </LessonTable>

        <p className="text-sm leading-relaxed">{selected.meaning}</p>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Recommended response: {selected.response}
        </p>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setSelectedId(DEFAULT_ID)}
          >
            Reset explorer
          </Button>
        </div>
      </div>

      <Callout title="Read the status, then decide">
        <p>
          Automation should inspect the numeric result, not only the printed
          text. A command can write a message and still fail. Checking the
          command directly in if is often clearer than reading $? later, because
          another command can overwrite $?.
        </p>
      </Callout>
    </div>
  );
}
