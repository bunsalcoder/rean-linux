"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  buildCronExpression,
  CRON_FIELD_META,
  CRON_FIELD_ORDER,
  DEFAULT_BUILDER_FIELDS,
  FICTIONAL_REFERENCE,
  nextCronOccurrences,
  validateCronFields,
  type CronBuilderFields,
  type CronBuilderMode,
} from "@/lib/simulate-task-scheduling";
import type { CronFieldName } from "@/lib/simulate-scheduled-tasks";
import { cn } from "@/lib/utils";

const MODE_OPTIONS: readonly { id: CronBuilderMode; label: string }[] = [
  { id: "every", label: "Every (*)" },
  { id: "specific", label: "Specific value" },
  { id: "list", label: "List (,)" },
  { id: "range", label: "Range (-)" },
  { id: "step", label: "Step (/)" },
] as const;

const PRESETS: readonly { label: string; fields: CronBuilderFields }[] = [
  {
    label: "Daily 02:00",
    fields: {
      minute: "0",
      hour: "2",
      dayOfMonth: "*",
      month: "*",
      dayOfWeek: "*",
    },
  },
  {
    label: "Every 15 minutes",
    fields: {
      minute: "*/15",
      hour: "*",
      dayOfMonth: "*",
      month: "*",
      dayOfWeek: "*",
    },
  },
  {
    label: "Monday 08:00",
    fields: {
      minute: "0",
      hour: "8",
      dayOfMonth: "*",
      month: "*",
      dayOfWeek: "1",
    },
  },
  {
    label: "Invalid minute",
    fields: {
      minute: "60",
      hour: "2",
      dayOfMonth: "*",
      month: "*",
      dayOfWeek: "*",
    },
  },
] as const;

function inferMode(value: string): CronBuilderMode {
  const trimmed = value.trim();
  if (trimmed === "*") return "every";
  if (trimmed.includes("/")) return "step";
  if (trimmed.includes(",")) return "list";
  if (trimmed.includes("-")) return "range";
  return "specific";
}

function defaultValueForMode(
  mode: CronBuilderMode,
  field: CronFieldName,
): string {
  const meta = CRON_FIELD_META[field];
  if (mode === "every") return "*";
  if (mode === "specific") return String(meta.min);
  if (mode === "list") return `${meta.min},${Math.min(meta.min + 1, meta.max)}`;
  if (mode === "range")
    return `${meta.min}-${Math.min(meta.min + 2, meta.max)}`;
  return "*/15";
}

function placeholderForMode(
  mode: CronBuilderMode,
  field: CronFieldName,
): string {
  if (mode === "specific") return String(CRON_FIELD_META[field].min);
  if (mode === "list") return "1,15,30";
  if (mode === "range") return "1-5";
  if (mode === "step") return "*/15 or 0-30/10";
  return "*";
}

export function TaskSchedulingCronBuilder() {
  const [fields, setFields] = useState<CronBuilderFields>(
    DEFAULT_BUILDER_FIELDS,
  );
  const [modes, setModes] = useState<Record<CronFieldName, CronBuilderMode>>(
    () => ({
      minute: "specific",
      hour: "specific",
      dayOfMonth: "every",
      month: "every",
      dayOfWeek: "every",
    }),
  );

  const expression = buildCronExpression(fields);
  const parsed = useMemo(() => validateCronFields(fields), [fields]);
  const upcoming = useMemo(
    () => (parsed.ok ? nextCronOccurrences(expression, 5) : null),
    [parsed.ok, expression],
  );

  function updateField(field: CronFieldName, value: string) {
    setFields((prev) => ({ ...prev, [field]: value }));
  }

  function updateMode(field: CronFieldName, mode: CronBuilderMode) {
    setModes((prev) => ({ ...prev, [field]: mode }));
    updateField(field, defaultValueForMode(mode, field));
  }

  function applyFields(next: CronBuilderFields) {
    setFields(next);
    setModes({
      minute: inferMode(next.minute),
      hour: inferMode(next.hour),
      dayOfMonth: inferMode(next.dayOfMonth),
      month: inferMode(next.month),
      dayOfWeek: inferMode(next.dayOfWeek),
    });
  }

  function resetBuilder() {
    applyFields(DEFAULT_BUILDER_FIELDS);
  }

  return (
    <div className="border-border bg-muted/30 space-y-5 rounded-lg border p-4 sm:p-5">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight">
          Cron expression builder
        </h3>
        <p className="text-muted-foreground text-sm">
          Configure each field, then inspect the generated expression. Upcoming
          times use the fictional lab reference{" "}
          <span className="text-foreground font-medium">
            {FICTIONAL_REFERENCE.label}
          </span>
          , not your system clock.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <Button
            key={preset.label}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => applyFields(preset.fields)}
          >
            {preset.label}
          </Button>
        ))}
      </div>

      <div className="space-y-4">
        {CRON_FIELD_ORDER.map((field) => {
          const meta = CRON_FIELD_META[field];
          const mode = modes[field];
          const fieldInvalid = !parsed.ok && parsed.field === field;
          return (
            <fieldset
              key={field}
              className="border-border bg-background space-y-3 rounded-lg border p-3 sm:p-4"
            >
              <legend className="text-foreground px-1 text-sm font-medium">
                {meta.label}{" "}
                <span className="text-muted-foreground font-normal">
                  ({meta.min}–{meta.max}
                  {field === "dayOfWeek" ? ", Sunday = 0 or 7" : ""})
                </span>
              </legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm">
                  <span className="text-muted-foreground text-xs">
                    Value type
                  </span>
                  <select
                    value={mode}
                    onChange={(event) =>
                      updateMode(field, event.target.value as CronBuilderMode)
                    }
                    className="border-border bg-background focus-visible:ring-ring rounded-md border px-3 py-2 text-sm outline-none focus-visible:ring-2"
                  >
                    {MODE_OPTIONS.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-sm">
                  <span className="text-muted-foreground text-xs">
                    Field value
                  </span>
                  <Input
                    value={fields[field]}
                    onChange={(event) => updateField(field, event.target.value)}
                    disabled={mode === "every"}
                    spellCheck={false}
                    autoComplete="off"
                    aria-invalid={fieldInvalid}
                    placeholder={placeholderForMode(mode, field)}
                    className="font-mono"
                  />
                </label>
              </div>
            </fieldset>
          );
        })}
      </div>

      <div className="space-y-2">
        <p className="text-foreground text-sm font-medium">
          Generated expression
        </p>
        <p
          className={cn(
            "border-border bg-background overflow-x-auto rounded-lg border px-3 py-2 font-mono text-sm",
            parsed.ok ? "text-foreground" : "text-destructive",
          )}
        >
          {expression}
        </p>
      </div>

      {parsed.ok ? (
        <Callout title="Human-readable explanation">
          <p>{parsed.summary}</p>
          {parsed.note ? <p className="mt-2">{parsed.note}</p> : null}
        </Callout>
      ) : (
        <Callout title="Validation feedback">
          <p>
            {parsed.error}
            {parsed.field
              ? ` Check the ${CRON_FIELD_META[parsed.field].label.toLowerCase()} field.`
              : null}
          </p>
        </Callout>
      )}

      {parsed.ok && upcoming ? (
        <div className="space-y-2">
          <p className="text-foreground text-sm font-medium">
            Example upcoming occurrences
          </p>
          <p className="text-muted-foreground text-xs">
            Counted forward from {FICTIONAL_REFERENCE.label}. These times are
            educational only.
          </p>
          {upcoming.ok ? (
            upcoming.runs.length > 0 ? (
              <ol className="text-foreground list-decimal space-y-1 pl-5 text-sm">
                {upcoming.runs.map((run) => (
                  <li key={run.iso}>{run.label}</li>
                ))}
              </ol>
            ) : (
              <p className="text-muted-foreground text-sm">{upcoming.note}</p>
            )
          ) : (
            <p className="text-destructive text-sm">{upcoming.error}</p>
          )}
          {upcoming.ok && upcoming.note && upcoming.runs.length > 0 ? (
            <p className="text-muted-foreground text-sm">{upcoming.note}</p>
          ) : null}
        </div>
      ) : null}

      <Button type="button" variant="outline" onClick={resetBuilder}>
        Reset builder
      </Button>
    </div>
  );
}
