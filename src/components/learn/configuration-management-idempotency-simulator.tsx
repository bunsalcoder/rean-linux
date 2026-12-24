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
  applyDesiredState,
  compareServerStates,
  IDEMPOTENCY_DESIRED,
  IDEMPOTENCY_INITIAL_ACTUAL,
  introduceDrift,
  type DriftKind,
  type ServerDesiredState,
} from "@/lib/simulate-configuration-management";
import { cn } from "@/lib/utils";

const DRIFT_OPTIONS: readonly { id: DriftKind; label: string }[] = [
  { id: "service", label: "Manually disable the web service" },
  { id: "config", label: "Revert application config to Version 2" },
  { id: "monitoring", label: "Remove the monitoring agent" },
  { id: "firewall", label: "Disable the firewall policy" },
];

export function ConfigurationManagementIdempotencySimulator() {
  const [actual, setActual] = useState<ServerDesiredState>(
    IDEMPOTENCY_INITIAL_ACTUAL,
  );
  const [applications, setApplications] = useState(0);
  const [lastChanges, setLastChanges] = useState<readonly string[] | null>(
    null,
  );
  const [lastMessage, setLastMessage] = useState<string | null>(null);

  const comparisons = useMemo(
    () => compareServerStates(IDEMPOTENCY_DESIRED, actual),
    [actual],
  );
  const pendingChanges = comparisons.filter(
    (item) => item.status !== "correct",
  );

  function applyConfiguration() {
    const result = applyDesiredState(actual, IDEMPOTENCY_DESIRED);
    setActual(result.next);
    setApplications((count) => count + 1);
    setLastChanges(result.changes);
    setLastMessage(
      result.changes.length === 0
        ? "Second and later applications found no additional changes. Desired state was already reached."
        : "Configuration applied in simulation. Actual state now matches desired state.",
    );
  }

  function drift(kind: DriftKind) {
    setActual((prev) => introduceDrift(prev, kind));
    setLastChanges(null);
    setLastMessage(
      "Controlled drift introduced in memory. Apply the desired configuration again to correct it.",
    );
  }

  function resetLab() {
    setActual(IDEMPOTENCY_INITIAL_ACTUAL);
    setApplications(0);
    setLastChanges(null);
    setLastMessage(null);
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Idempotency simulator
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Apply a fictional desired configuration, then apply it again. When the
          host is already correct, the second run should make no extra changes.
          All state stays in this page.
        </p>
      </div>

      <dl className="grid gap-2 text-sm sm:grid-cols-3">
        <Stat label="Applications" value={String(applications)} />
        <Stat
          label="Changes required now"
          value={String(pendingChanges.length)}
        />
        <Stat
          label="Aligned with desired state"
          value={pendingChanges.length === 0 ? "Yes" : "No"}
        />
      </dl>

      <StateTable
        caption="Initial or current actual state compared with desired state"
        actual={actual}
      />

      <div className="space-y-2">
        <h4 className="text-foreground text-sm font-medium">
          Changes required
        </h4>
        {pendingChanges.length > 0 ? (
          <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
            {pendingChanges.map((item) => (
              <li key={item.key}>
                {item.label}: actual {item.actual}, desired {item.desired}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-sm">
            No changes are required. The fictional host already matches desired
            state.
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={applyConfiguration}>
          Apply desired configuration
        </Button>
        <Button type="button" variant="outline" onClick={resetLab}>
          Reset simulator
        </Button>
      </div>

      {lastChanges ? (
        <div className="space-y-2">
          <h4 className="text-foreground text-sm font-medium">
            Simulated application result
          </h4>
          {lastChanges.length > 0 ? (
            <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
              {lastChanges.map((change) => (
                <li key={change}>{change}</li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground text-sm">
              No additional changes were required.
            </p>
          )}
        </div>
      ) : null}

      <fieldset className="space-y-2">
        <legend className="text-foreground text-sm font-medium">
          Introduce controlled drift
        </legend>
        <div className="flex flex-wrap gap-2">
          {DRIFT_OPTIONS.map((option) => (
            <Button
              key={option.id}
              type="button"
              size="sm"
              variant="outline"
              onClick={() => drift(option.id)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </fieldset>

      {lastMessage ? (
        <Callout title="Simulation note">
          <p>{lastMessage}</p>
        </Callout>
      ) : (
        <Callout title="Try the repeat">
          <p>
            Apply once to correct the initial drift. Apply again to confirm that
            a repeated run is a no-op. Then introduce drift and apply once more.
          </p>
        </Callout>
      )}
    </div>
  );
}

function StateTable({
  caption,
  actual,
}: {
  caption: string;
  actual: ServerDesiredState;
}) {
  const rows = compareServerStates(IDEMPOTENCY_DESIRED, actual);
  return (
    <LessonTable caption={caption}>
      <LessonTableHead>
        <LessonTableHeaderCell>Setting</LessonTableHeaderCell>
        <LessonTableHeaderCell>Desired state</LessonTableHeaderCell>
        <LessonTableHeaderCell>Actual state</LessonTableHeaderCell>
        <LessonTableHeaderCell>Match</LessonTableHeaderCell>
      </LessonTableHead>
      <LessonTableBody>
        {rows.map((row) => (
          <LessonTableRow key={row.key}>
            <LessonTableCellPrimary>{row.label}</LessonTableCellPrimary>
            <LessonTableCell>{row.desired}</LessonTableCell>
            <LessonTableCell>{row.actual}</LessonTableCell>
            <LessonTableCell>
              <span
                className={cn(
                  "inline-flex rounded-md border px-2 py-0.5 text-xs font-medium",
                  row.status === "correct"
                    ? "border-green-600/40 bg-green-500/10"
                    : row.status === "missing"
                      ? "border-amber-600/40 bg-amber-500/10"
                      : "border-destructive/40 bg-destructive/10",
                )}
              >
                {row.status === "correct" ? "Aligned" : "Needs correction"}
              </span>
            </LessonTableCell>
          </LessonTableRow>
        ))}
      </LessonTableBody>
    </LessonTable>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-border bg-muted/30 rounded-md border px-3 py-2">
      <dt className="text-muted-foreground text-xs tracking-wide uppercase">
        {label}
      </dt>
      <dd className="text-foreground mt-1 font-medium">{value}</dd>
    </div>
  );
}
