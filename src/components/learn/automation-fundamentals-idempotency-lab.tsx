"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TARGET_LINE = "ListenAddress 127.0.0.1";
const INITIAL_LINES = [
  "# /etc/ssh/sshd_config (simulated excerpt)",
  "Port 22",
  "PermitRootLogin no",
] as const;

type Approach = "non-idempotent" | "idempotent";

type ApproachState = {
  lines: string[];
  executions: number;
};

function countDuplicates(lines: readonly string[], target: string): number {
  const matches = lines.filter((line) => line === target).length;
  return Math.max(0, matches - 1);
}

function hasDesiredState(lines: readonly string[], target: string): boolean {
  return lines.filter((line) => line === target).length === 1;
}

function createInitialApproachState(): ApproachState {
  return {
    lines: [...INITIAL_LINES],
    executions: 0,
  };
}

function applyNonIdempotent(state: ApproachState): ApproachState {
  return {
    executions: state.executions + 1,
    lines: [...state.lines, TARGET_LINE],
  };
}

function applyIdempotent(state: ApproachState): ApproachState {
  const alreadyPresent = state.lines.includes(TARGET_LINE);
  return {
    executions: state.executions + 1,
    lines: alreadyPresent ? [...state.lines] : [...state.lines, TARGET_LINE],
  };
}

function ApproachPanel({
  title,
  description,
  state,
  onExecute,
  onReset,
  variant,
}: {
  title: string;
  description: string;
  state: ApproachState;
  onExecute: () => void;
  onReset: () => void;
  variant: Approach;
}) {
  const duplicates = countDuplicates(state.lines, TARGET_LINE);
  const desired = hasDesiredState(state.lines, TARGET_LINE);
  const nextChanges =
    variant === "non-idempotent" ? true : !state.lines.includes(TARGET_LINE);

  return (
    <div className="border-border space-y-4 rounded-lg border p-4">
      <div className="space-y-1">
        <h4 className="text-foreground font-medium">{title}</h4>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {description}
        </p>
      </div>

      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div className="border-border bg-muted/30 rounded-md border px-3 py-2">
          <dt className="text-muted-foreground text-xs tracking-wide uppercase">
            Executions
          </dt>
          <dd className="text-foreground font-mono text-lg tabular-nums">
            {state.executions}
          </dd>
        </div>
        <div className="border-border bg-muted/30 rounded-md border px-3 py-2">
          <dt className="text-muted-foreground text-xs tracking-wide uppercase">
            Duplicate lines
          </dt>
          <dd
            className={cn(
              "font-mono text-lg tabular-nums",
              duplicates > 0 ? "text-destructive" : "text-foreground",
            )}
          >
            {duplicates}
          </dd>
        </div>
        <div className="border-border bg-muted/30 rounded-md border px-3 py-2">
          <dt className="text-muted-foreground text-xs tracking-wide uppercase">
            Desired state
          </dt>
          <dd className="text-foreground font-medium">
            {desired ? "Achieved (exactly once)" : "Not yet / incorrect"}
          </dd>
        </div>
        <div className="border-border bg-muted/30 rounded-md border px-3 py-2">
          <dt className="text-muted-foreground text-xs tracking-wide uppercase">
            Next run changes result?
          </dt>
          <dd className="text-foreground font-medium">
            {nextChanges ? "Yes" : "No — already correct"}
          </dd>
        </div>
      </dl>

      <div className="space-y-2">
        <p className="text-foreground text-sm font-medium">
          Simulated configuration
        </p>
        <pre className="border-border bg-muted/40 overflow-x-auto rounded-md border p-3 font-mono text-xs leading-relaxed">
          {state.lines.join("\n")}
        </pre>
        <p className="text-muted-foreground text-[0.7rem] tracking-wide uppercase">
          Fictional file excerpt — never written to your host
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={onExecute}>
          Execute approach
        </Button>
        <Button type="button" variant="outline" onClick={onReset}>
          Reset
        </Button>
      </div>
    </div>
  );
}

export function AutomationFundamentalsIdempotencyLab() {
  const [nonIdempotent, setNonIdempotent] = useState<ApproachState>(
    createInitialApproachState,
  );
  const [idempotent, setIdempotent] = useState<ApproachState>(
    createInitialApproachState,
  );

  function resetAll() {
    setNonIdempotent(createInitialApproachState());
    setIdempotent(createInitialApproachState());
  }

  const nonDupes = countDuplicates(nonIdempotent.lines, TARGET_LINE);
  const idempDesired = hasDesiredState(idempotent.lines, TARGET_LINE);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Idempotency lab
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Ensure the fictional line{" "}
          <code className="bg-muted rounded px-1.5 py-0.5 font-mono text-[0.875em]">
            {TARGET_LINE}
          </code>{" "}
          appears exactly once. Run each approach several times and compare the
          results.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ApproachPanel
          variant="non-idempotent"
          title="Approach A — Non-idempotent"
          description="Each execution appends another copy of the configuration line without checking whether it already exists."
          state={nonIdempotent}
          onExecute={() => setNonIdempotent((prev) => applyNonIdempotent(prev))}
          onReset={() => setNonIdempotent(createInitialApproachState())}
        />
        <ApproachPanel
          variant="idempotent"
          title="Approach B — Idempotent"
          description="Each execution checks the current state and ensures the required line exists exactly once."
          state={idempotent}
          onExecute={() => setIdempotent((prev) => applyIdempotent(prev))}
          onReset={() => setIdempotent(createInitialApproachState())}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={resetAll}>
          Reset both approaches
        </Button>
      </div>

      {nonIdempotent.executions >= 2 || idempotent.executions >= 2 ? (
        <Callout title="What you should notice">
          <p>
            {nonDupes > 0
              ? `Approach A created ${nonDupes} duplicate line${nonDupes === 1 ? "" : "s"} after repeated runs — retries changed the result.`
              : "Run Approach A at least twice to see duplicates accumulate."}{" "}
            {idempDesired && idempotent.executions >= 2
              ? "Approach B reached the desired state and further runs left it unchanged — that is idempotency."
              : "Run Approach B multiple times: after the line exists once, extra executions should not alter the file."}
          </p>
        </Callout>
      ) : (
        <Callout title="Try it">
          <p>
            Execute Approach A twice, then Approach B twice. Compare duplicate
            counts and whether another run still changes the configuration.
          </p>
        </Callout>
      )}
    </div>
  );
}
