"use client";

import { useMemo, useState } from "react";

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
import {
  compareServerStates,
  DESIRED_STATE_SERVERS,
  serverHasDrift,
  type ComparisonStatus,
  type FictionalServer,
} from "@/lib/simulate-configuration-management";
import { cn } from "@/lib/utils";

const STATUS_LABELS: Record<ComparisonStatus, string> = {
  correct: "Correct",
  missing: "Missing",
  incorrect: "Incorrect",
  drift: "Drift",
};

function statusClassName(status: ComparisonStatus): string {
  if (status === "correct") {
    return "border-green-600/40 bg-green-500/10";
  }
  if (status === "missing") {
    return "border-amber-600/40 bg-amber-500/10";
  }
  return "border-destructive/40 bg-destructive/10";
}

function StatusBadge({ status }: { status: ComparisonStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-md border px-2 py-0.5 text-xs font-medium",
        statusClassName(status),
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

export function ConfigurationManagementDesiredStateLab() {
  const [selectedId, setSelectedId] = useState(DESIRED_STATE_SERVERS[0]!.id);

  const selected =
    DESIRED_STATE_SERVERS.find((server) => server.id === selectedId) ??
    DESIRED_STATE_SERVERS[0]!;

  const comparisons = useMemo(
    () => compareServerStates(selected.desired, selected.actual),
    [selected],
  );
  const drifted = serverHasDrift(comparisons);
  const correctCount = comparisons.filter(
    (item) => item.status === "correct",
  ).length;
  const missingCount = comparisons.filter(
    (item) => item.status === "missing",
  ).length;
  const incorrectCount = comparisons.filter(
    (item) => item.status === "incorrect",
  ).length;

  function resetLab() {
    setSelectedId(DESIRED_STATE_SERVERS[0]!.id);
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Desired state comparison lab
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Inspect a fictional inventory. Select a server to compare desired
          state with actual state. All hosts exist only in this lesson.
        </p>
      </div>

      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Fictional servers"
      >
        {DESIRED_STATE_SERVERS.map((server) => (
          <ServerButton
            key={server.id}
            server={server}
            selected={server.id === selected.id}
            onSelect={() => setSelectedId(server.id)}
          />
        ))}
      </div>

      <dl className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <SummaryStat label="Correct settings" value={String(correctCount)} />
        <SummaryStat label="Missing settings" value={String(missingCount)} />
        <SummaryStat
          label="Incorrect settings"
          value={String(incorrectCount)}
        />
        <SummaryStat
          label="Configuration drift"
          value={drifted ? "Detected" : "None"}
        />
      </dl>

      <div className="flex flex-wrap gap-2 text-xs">
        <StatusBadge status="correct" />
        <StatusBadge status="missing" />
        <StatusBadge status="incorrect" />
        <span
          className={cn(
            "inline-flex rounded-md border px-2 py-0.5 font-medium",
            drifted
              ? "border-amber-600/40 bg-amber-500/10"
              : "border-green-600/40 bg-green-500/10",
          )}
        >
          {drifted ? "Host has drift" : "Host matches desired state"}
        </span>
      </div>

      <div className="space-y-2">
        <p className="text-foreground text-sm font-medium">
          {selected.hostname} · {selected.role} · {selected.environment}
        </p>
        <LessonTable
          caption={`Desired versus actual state for fictional host ${selected.hostname}`}
        >
          <LessonTableHead>
            <LessonTableHeaderCell>Setting</LessonTableHeaderCell>
            <LessonTableHeaderCell>Desired state</LessonTableHeaderCell>
            <LessonTableHeaderCell>Actual state</LessonTableHeaderCell>
            <LessonTableHeaderCell>Status</LessonTableHeaderCell>
          </LessonTableHead>
          <LessonTableBody>
            {comparisons.map((item) => (
              <LessonTableRow key={item.key}>
                <LessonTableCellPrimary>{item.label}</LessonTableCellPrimary>
                <LessonTableCell>{item.desired}</LessonTableCell>
                <LessonTableCell>{item.actual}</LessonTableCell>
                <LessonTableCell>
                  <StatusBadge status={item.status} />
                </LessonTableCell>
              </LessonTableRow>
            ))}
          </LessonTableBody>
        </LessonTable>
      </div>

      <div className="space-y-2">
        <h4 className="text-foreground text-sm font-medium">
          Differences on {selected.hostname}
        </h4>
        {drifted ? (
          <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
            {comparisons
              .filter((item) => item.status !== "correct")
              .map((item) => (
                <li key={item.key}>
                  <span className="text-foreground font-medium">
                    {item.label}
                  </span>
                  : desired {item.desired}, actual {item.actual}.{" "}
                  {item.explanation}
                </li>
              ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-sm">
            Actual state already matches the desired configuration on this
            fictional host.
          </p>
        )}
      </div>

      <Callout title="How to read the comparison">
        <p>
          Correct means the actual value matches the intended value. Missing
          means a required package or agent is absent. Incorrect means a value
          is present but wrong. Any difference is configuration drift.
        </p>
      </Callout>

      <Button type="button" variant="outline" onClick={resetLab}>
        Reset comparison lab
      </Button>
    </div>
  );
}

function ServerButton({
  server,
  selected,
  onSelect,
}: {
  server: FictionalServer;
  selected: boolean;
  onSelect: () => void;
}) {
  const drifted = serverHasDrift(
    compareServerStates(server.desired, server.actual),
  );
  return (
    <Button
      type="button"
      size="sm"
      variant={selected ? "default" : "outline"}
      aria-pressed={selected}
      onClick={onSelect}
    >
      {server.hostname}
      <span className="text-[0.7rem] opacity-80">
        {drifted ? "drift" : "aligned"}
      </span>
    </Button>
  );
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-border bg-muted/30 rounded-md border px-3 py-2">
      <dt className="text-muted-foreground text-xs tracking-wide uppercase">
        {label}
      </dt>
      <dd className="text-foreground mt-1 font-medium">{value}</dd>
    </div>
  );
}
