"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { cn } from "@/lib/utils";

type ImprovementId =
  "timestamps" | "streams" | "context" | "secrets" | "outcome";

type Improvement = {
  id: ImprovementId;
  label: string;
  description: string;
};

const IMPROVEMENTS: readonly Improvement[] = [
  {
    id: "timestamps",
    label: "Add timestamps",
    description:
      "Prefix each line with a fictional time so the run can be ordered.",
  },
  {
    id: "streams",
    label: "Separate info and error messages",
    description:
      "Send informational lines to standard output and errors to standard error.",
  },
  {
    id: "context",
    label: "Include operation context",
    description: "Name the operation and environment on every important line.",
  },
  {
    id: "secrets",
    label: "Avoid secret values",
    description: "Replace the password-like token with a redacted placeholder.",
  },
  {
    id: "outcome",
    label: "Record the final outcome",
    description: "End with a clear success or failure result and status.",
  },
] as const;

const POOR_LOG = `starting
using token hunter2-demo
deploy failed
done`;

function buildLog(selected: readonly ImprovementId[]): string {
  const has = (id: ImprovementId) => selected.includes(id);
  const stamp = (time: string) => (has("timestamps") ? `${time} ` : "");
  const context = has("context") ? " deploy production:" : "";
  const secret = has("secrets") ? "[redacted]" : "hunter2-demo";
  const infoPrefix = has("streams") ? "[INFO]" : "";
  const errorPrefix = has("streams") ? "[ERROR]" : "";

  const lines = [
    `${stamp("2026-12-24T08:00:01Z")}${infoPrefix}${context} starting fictional deploy`
      .replace(/\s+/g, " ")
      .trim(),
    `${stamp("2026-12-24T08:00:02Z")}${infoPrefix}${context} using token ${secret}`
      .replace(/\s+/g, " ")
      .trim(),
    `${stamp("2026-12-24T08:00:03Z")}${errorPrefix}${context} deploy failed: health check returned status 1`
      .replace(/\s+/g, " ")
      .trim(),
  ];

  if (has("outcome")) {
    lines.push(
      `${stamp("2026-12-24T08:00:04Z")}${errorPrefix}${context} result=failure exit_status=1`
        .replace(/\s+/g, " ")
        .trim(),
    );
  } else {
    lines.push("done");
  }

  return lines.join("\n");
}

export function BashErrorHandlingLoggingLab() {
  const [selected, setSelected] = useState<ImprovementId[]>([]);
  const improved = useMemo(() => buildLog(selected), [selected]);

  function toggle(id: ImprovementId) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Logging lab
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Start from a poorly structured fictional log. Toggle improvements and
          inspect the simulated result. The token is a lab placeholder, not a
          real secret.
        </p>
      </div>

      <CodeBlock
        code={POOR_LOG}
        language="text"
        title="Poorly structured simulated log"
      />

      <ul className="space-y-2">
        {IMPROVEMENTS.map((item) => {
          const active = selected.includes(item.id);
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => toggle(item.id)}
                className={cn(
                  "border-border hover:bg-muted/40 flex w-full flex-col gap-1 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                  "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                  active && "border-primary/40 bg-primary/5",
                )}
              >
                <span className="text-foreground font-medium">
                  {active ? "On: " : "Off: "}
                  {item.label}
                </span>
                <span className="text-muted-foreground">
                  {item.description}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <CodeBlock
        code={improved}
        language="text"
        title="Improved simulated log"
      />

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => setSelected([])}>
          Reset lab
        </Button>
      </div>

      <Callout title="Useful logs explain the run">
        <p>
          Good logs include timestamps, operation names, the reason for a
          failure, and the final result. Keep passwords, tokens, and other
          secrets out of both standard output and standard error.
        </p>
      </Callout>
    </div>
  );
}
