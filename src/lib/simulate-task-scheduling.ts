/**
 * Frontend-only task-scheduling simulation for Stage 06 Lesson 04.
 * Never creates cron jobs, systemd timers, background work, or host commands.
 * All schedules, histories, and terminal output are fictional and in-memory.
 */

import type { SimulateResult } from "@/lib/simulate-terminal-command";
import {
  parseCronExpression,
  type CronFieldName,
  type CronParseResult,
} from "@/lib/simulate-scheduled-tasks";

export const SIMULATED_SCHEDULING_USER = "learner";
export const SIMULATED_SCHEDULING_HOST = "rean-automation";

/** Fictional lab clock. Do not replace this with the learner's system time. */
export const FICTIONAL_REFERENCE = {
  label: "Monday, 16 March 2026 at 08:10 UTC",
  year: 2026,
  month: 3,
  day: 16,
  hour: 8,
  minute: 10,
} as const;

export const CRON_FIELD_META: Record<
  CronFieldName,
  { label: string; short: string; min: number; max: number }
> = {
  minute: { label: "Minute", short: "minute", min: 0, max: 59 },
  hour: { label: "Hour", short: "hour", min: 0, max: 23 },
  dayOfMonth: {
    label: "Day of month",
    short: "day of month",
    min: 1,
    max: 31,
  },
  month: { label: "Month", short: "month", min: 1, max: 12 },
  dayOfWeek: { label: "Day of week", short: "day of week", min: 0, max: 7 },
};

export const CRON_FIELD_ORDER: readonly CronFieldName[] = [
  "minute",
  "hour",
  "dayOfMonth",
  "month",
  "dayOfWeek",
] as const;

export type CronBuilderMode = "every" | "specific" | "list" | "range" | "step";

export type CronBuilderFields = Record<CronFieldName, string>;

export const DEFAULT_BUILDER_FIELDS: CronBuilderFields = {
  minute: "0",
  hour: "2",
  dayOfMonth: "*",
  month: "*",
  dayOfWeek: "*",
};

const MONTH_NAMES: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

const WEEKDAY_NAMES: Record<string, number> = {
  sun: 0,
  mon: 1,
  tue: 2,
  wed: 3,
  thu: 4,
  fri: 5,
  sat: 6,
};

export type CronExpandResult =
  { ok: true; values: readonly number[] } | { ok: false; error: string };

export type UpcomingRun = {
  iso: string;
  label: string;
};

export type NextOccurrencesResult =
  | { ok: true; runs: readonly UpcomingRun[]; note?: string }
  | { ok: false; error: string };

function resolveValue(raw: string, field: CronFieldName): number | null {
  const lower = raw.trim().toLowerCase();
  if (field === "month" && lower in MONTH_NAMES) {
    return MONTH_NAMES[lower]!;
  }
  if (field === "dayOfWeek" && lower in WEEKDAY_NAMES) {
    return WEEKDAY_NAMES[lower]!;
  }
  if (!/^\d+$/.test(raw.trim())) {
    return null;
  }
  return Number(raw.trim());
}

function inRange(value: number, field: CronFieldName): boolean {
  const meta = CRON_FIELD_META[field];
  if (field === "dayOfWeek") {
    return value >= 0 && value <= 7;
  }
  return value >= meta.min && value <= meta.max;
}

function addSteppedValues(
  start: number,
  end: number,
  step: number,
  values: Set<number>,
) {
  for (let value = start; value <= end; value += step) {
    values.add(value);
  }
}

function expandSegment(
  segment: string,
  field: CronFieldName,
): CronExpandResult {
  const meta = CRON_FIELD_META[field];
  const trimmed = segment.trim();
  if (!trimmed) {
    return { ok: false, error: `Empty value in ${meta.short}` };
  }

  const [base, stepRaw, extra] = trimmed.split("/");
  if (extra !== undefined) {
    return {
      ok: false,
      error: `Invalid step syntax in ${meta.short}`,
    };
  }

  let step = 1;
  if (stepRaw !== undefined) {
    if (!/^\d+$/.test(stepRaw) || Number(stepRaw) < 1) {
      return {
        ok: false,
        error: `Step in ${meta.short} must be a positive integer`,
      };
    }
    step = Number(stepRaw);
  }

  const values = new Set<number>();
  const rangeEnd = field === "dayOfWeek" ? 7 : meta.max;

  if (base === "*" || (stepRaw !== undefined && base === "")) {
    if (base === "") {
      return { ok: false, error: `Invalid step base in ${meta.short}` };
    }
    addSteppedValues(meta.min, rangeEnd, step, values);
    return { ok: true, values: [...values].sort((a, b) => a - b) };
  }

  if (base?.includes("-")) {
    const [startRaw, endRaw, rangeExtra] = base.split("-");
    if (!startRaw || !endRaw || rangeExtra !== undefined) {
      return { ok: false, error: `Invalid range in ${meta.short}` };
    }
    const start = resolveValue(startRaw, field);
    const end = resolveValue(endRaw, field);
    if (start === null || end === null) {
      return { ok: false, error: `Invalid range bounds in ${meta.short}` };
    }
    if (!inRange(start, field) || !inRange(end, field)) {
      return {
        ok: false,
        error: `${meta.label} values must be between ${meta.min} and ${meta.max}`,
      };
    }
    if (start > end) {
      return { ok: false, error: `Range start must be ≤ end in ${meta.short}` };
    }
    addSteppedValues(start, end, step, values);
    return { ok: true, values: [...values].sort((a, b) => a - b) };
  }

  if (stepRaw !== undefined) {
    const start = resolveValue(base ?? "", field);
    if (start === null || !inRange(start, field)) {
      return {
        ok: false,
        error: `Invalid step start in ${meta.short}`,
      };
    }
    addSteppedValues(start, rangeEnd, step, values);
    return { ok: true, values: [...values].sort((a, b) => a - b) };
  }

  const value = resolveValue(trimmed, field);
  if (value === null || !inRange(value, field)) {
    return {
      ok: false,
      error: `${meta.label} values must be between ${meta.min} and ${meta.max}`,
    };
  }
  return { ok: true, values: [value] };
}

export function expandCronField(
  token: string,
  field: CronFieldName,
): CronExpandResult {
  const trimmed = token.trim();
  if (!trimmed) {
    return { ok: false, error: `Empty ${CRON_FIELD_META[field].short} field` };
  }

  if (trimmed.includes(",")) {
    const parts = trimmed.split(",");
    if (parts.some((part) => !part.trim())) {
      return {
        ok: false,
        error: `Empty value in ${CRON_FIELD_META[field].short} list`,
      };
    }
    const values = new Set<number>();
    for (const part of parts) {
      const expanded = expandSegment(part, field);
      if (!expanded.ok) {
        return expanded;
      }
      for (const value of expanded.values) {
        values.add(value);
      }
    }
    return { ok: true, values: [...values].sort((a, b) => a - b) };
  }

  return expandSegment(trimmed, field);
}

export function buildCronExpression(fields: CronBuilderFields): string {
  return CRON_FIELD_ORDER.map((field) => fields[field].trim() || "").join(" ");
}

export function validateCronFields(fields: CronBuilderFields): CronParseResult {
  for (const field of CRON_FIELD_ORDER) {
    const expanded = expandCronField(fields[field], field);
    if (!expanded.ok) {
      return { ok: false, error: expanded.error, field };
    }
  }
  return parseCronExpression(buildCronExpression(fields));
}

type ExpandedSchedule = {
  minute: Set<number>;
  hour: Set<number>;
  dayOfMonth: Set<number>;
  month: Set<number>;
  dayOfWeek: Set<number>;
  dayOfMonthStar: boolean;
  dayOfWeekStar: boolean;
};

function expandSchedule(fields: CronBuilderFields): ExpandedSchedule | string {
  const expanded: Partial<Record<CronFieldName, readonly number[]>> = {};
  for (const field of CRON_FIELD_ORDER) {
    const result = expandCronField(fields[field], field);
    if (!result.ok) {
      return result.error;
    }
    expanded[field] = result.values;
  }

  const dayOfWeek = new Set(expanded.dayOfWeek);
  if (dayOfWeek.has(7)) {
    dayOfWeek.add(0);
  }

  return {
    minute: new Set(expanded.minute),
    hour: new Set(expanded.hour),
    dayOfMonth: new Set(expanded.dayOfMonth),
    month: new Set(expanded.month),
    dayOfWeek,
    dayOfMonthStar: fields.dayOfMonth.trim() === "*",
    dayOfWeekStar: fields.dayOfWeek.trim() === "*",
  };
}

function dayMatches(
  schedule: ExpandedSchedule,
  dayOfMonth: number,
  dayOfWeek: number,
): boolean {
  const domMatch = schedule.dayOfMonth.has(dayOfMonth);
  const dowMatch = schedule.dayOfWeek.has(dayOfWeek);

  if (schedule.dayOfMonthStar && schedule.dayOfWeekStar) {
    return true;
  }
  if (schedule.dayOfMonthStar) {
    return dowMatch;
  }
  if (schedule.dayOfWeekStar) {
    return domMatch;
  }
  // Vixie-style teaching rule: when both day fields are restricted, match either.
  return domMatch || dowMatch;
}

function weekdayUtc(year: number, month: number, day: number): number {
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

const WEEKDAY_LABELS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export function formatFictionalTimestamp(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
): string {
  const weekday = WEEKDAY_LABELS[weekdayUtc(year, month, day)]!;
  const monthLabel = MONTH_LABELS[month - 1]!;
  return `${weekday}, ${day} ${monthLabel} ${year} ${pad(hour)}:${pad(minute)} UTC`;
}

function incrementMinute(parts: {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}) {
  parts.minute += 1;
  if (parts.minute < 60) {
    return;
  }
  parts.minute = 0;
  parts.hour += 1;
  if (parts.hour < 24) {
    return;
  }
  parts.hour = 0;
  parts.day += 1;
  if (parts.day <= daysInMonth(parts.year, parts.month)) {
    return;
  }
  parts.day = 1;
  parts.month += 1;
  if (parts.month <= 12) {
    return;
  }
  parts.month = 1;
  parts.year += 1;
}

/**
 * Compute upcoming fictional runs from the lab reference clock.
 * This walker never reads the learner's system time.
 */
export function nextCronOccurrences(
  expression: string,
  count = 5,
): NextOccurrencesResult {
  const parsed = parseCronExpression(expression);
  if (!parsed.ok) {
    return { ok: false, error: parsed.error };
  }

  const schedule = expandSchedule(parsed.fields);
  if (typeof schedule === "string") {
    return { ok: false, error: schedule };
  }

  const cursor = {
    year: FICTIONAL_REFERENCE.year,
    month: FICTIONAL_REFERENCE.month,
    day: FICTIONAL_REFERENCE.day,
    hour: FICTIONAL_REFERENCE.hour,
    minute: FICTIONAL_REFERENCE.minute,
  };
  incrementMinute(cursor);

  const runs: UpcomingRun[] = [];
  const maxSteps = 366 * 24 * 60 * 2;

  for (let step = 0; step < maxSteps && runs.length < count; step += 1) {
    if (
      schedule.month.has(cursor.month) &&
      schedule.hour.has(cursor.hour) &&
      schedule.minute.has(cursor.minute) &&
      dayMatches(
        schedule,
        cursor.day,
        weekdayUtc(cursor.year, cursor.month, cursor.day),
      )
    ) {
      runs.push({
        iso: `${cursor.year}-${pad(cursor.month)}-${pad(cursor.day)}T${pad(cursor.hour)}:${pad(cursor.minute)}:00Z`,
        label: formatFictionalTimestamp(
          cursor.year,
          cursor.month,
          cursor.day,
          cursor.hour,
          cursor.minute,
        ),
      });
    }
    incrementMinute(cursor);
  }

  if (runs.length === 0) {
    return {
      ok: true,
      runs: [],
      note: "No matching occurrence was found in the two-year fictional search window after the lab reference time. Check impossible dates such as 31 February.",
    };
  }

  const bothRestricted =
    parsed.fields.dayOfMonth !== "*" && parsed.fields.dayOfWeek !== "*";

  return {
    ok: true,
    runs,
    note: bothRestricted
      ? "When both day-of-month and day-of-week are restricted, this lab uses a Vixie-style OR match. Other cron implementations may differ."
      : undefined,
  };
}

export type JobStatus =
  "success" | "failed" | "missed" | "overlapping" | "long-running";

export type JobHistoryEntry = {
  id: string;
  started: string;
  finished: string;
  exitStatus: number | null;
  duration: string;
  status: JobStatus;
  detail: string;
};

export type ScheduledJob = {
  id: string;
  name: string;
  schedule: string;
  lastExecution: string;
  nextExecution: string;
  lastExitStatus: string;
  duration: string;
  currentStatus: JobStatus;
  summary: string;
  history: readonly JobHistoryEntry[];
};

export const SCHEDULED_JOBS: readonly ScheduledJob[] = [
  {
    id: "daily-report",
    name: "Daily system report",
    schedule: "0 6 * * *",
    lastExecution: "Mon 16 Mar 2026 06:00 UTC",
    nextExecution: "Tue 17 Mar 2026 06:00 UTC",
    lastExitStatus: "0",
    duration: "42s",
    currentStatus: "success",
    summary: "The fictional report finished cleanly and wrote a complete log.",
    history: [
      {
        id: "dr-1",
        started: "Mon 16 Mar 2026 06:00:01 UTC",
        finished: "Mon 16 Mar 2026 06:00:43 UTC",
        exitStatus: 0,
        duration: "42s",
        status: "success",
        detail: "Report written to the fictional reports area.",
      },
      {
        id: "dr-2",
        started: "Sun 15 Mar 2026 06:00:01 UTC",
        finished: "Sun 15 Mar 2026 06:00:39 UTC",
        exitStatus: 0,
        duration: "38s",
        status: "success",
        detail: "Previous daily report also succeeded.",
      },
    ],
  },
  {
    id: "backup-verify",
    name: "Backup verification",
    schedule: "0 3 * * *",
    lastExecution: "Mon 16 Mar 2026 03:00 UTC",
    nextExecution: "Tue 17 Mar 2026 03:00 UTC",
    lastExitStatus: "1",
    duration: "18s",
    currentStatus: "failed",
    summary:
      "The job ran, but the fictional snapshot check returned a non-zero status.",
    history: [
      {
        id: "bv-1",
        started: "Mon 16 Mar 2026 03:00:02 UTC",
        finished: "Mon 16 Mar 2026 03:00:20 UTC",
        exitStatus: 1,
        duration: "18s",
        status: "failed",
        detail: "Snapshot missing from the fictional backup inventory.",
      },
      {
        id: "bv-2",
        started: "Sun 15 Mar 2026 03:00:02 UTC",
        finished: "Sun 15 Mar 2026 03:00:16 UTC",
        exitStatus: 0,
        duration: "14s",
        status: "success",
        detail: "Previous verification succeeded.",
      },
    ],
  },
  {
    id: "health-check",
    name: "Service health check",
    schedule: "*/15 * * * *",
    lastExecution: "Mon 16 Mar 2026 07:30 UTC",
    nextExecution: "Mon 16 Mar 2026 08:15 UTC",
    lastExitStatus: "—",
    duration: "—",
    currentStatus: "missed",
    summary:
      "The 07:45 and 08:00 slots have no recorded run. A schedule alone does not prove the job executed.",
    history: [
      {
        id: "hc-1",
        started: "Mon 16 Mar 2026 08:00:00 UTC",
        finished: "—",
        exitStatus: null,
        duration: "—",
        status: "missed",
        detail: "Expected run at 08:00 is missing from the fictional history.",
      },
      {
        id: "hc-2",
        started: "Mon 16 Mar 2026 07:45:00 UTC",
        finished: "—",
        exitStatus: null,
        duration: "—",
        status: "missed",
        detail: "Expected run at 07:45 is missing from the fictional history.",
      },
      {
        id: "hc-3",
        started: "Mon 16 Mar 2026 07:30:01 UTC",
        finished: "Mon 16 Mar 2026 07:30:04 UTC",
        exitStatus: 0,
        duration: "3s",
        status: "success",
        detail: "Last recorded successful health check.",
      },
    ],
  },
  {
    id: "usage-summary",
    name: "Usage summary collector",
    schedule: "*/5 * * * *",
    lastExecution: "Mon 16 Mar 2026 08:05 UTC (still running)",
    nextExecution: "Mon 16 Mar 2026 08:15 UTC",
    lastExitStatus: "running",
    duration: "6m+",
    currentStatus: "overlapping",
    summary:
      "The previous run is still active when the next slot arrives. Overlap can duplicate work or lock shared files.",
    history: [
      {
        id: "us-1",
        started: "Mon 16 Mar 2026 08:10:01 UTC",
        finished: "—",
        exitStatus: null,
        duration: "started while previous run active",
        status: "overlapping",
        detail: "Second collector started before the 08:05 run finished.",
      },
      {
        id: "us-2",
        started: "Mon 16 Mar 2026 08:05:01 UTC",
        finished: "—",
        exitStatus: null,
        duration: "6m+",
        status: "overlapping",
        detail: "First collector is still marked running.",
      },
      {
        id: "us-3",
        started: "Mon 16 Mar 2026 08:00:01 UTC",
        finished: "Mon 16 Mar 2026 08:01:12 UTC",
        exitStatus: 0,
        duration: "1m 11s",
        status: "success",
        detail: "Earlier run completed before the overlap started.",
      },
    ],
  },
  {
    id: "temp-cleanup",
    name: "Temporary data cleanup",
    schedule: "0 1 * * *",
    lastExecution: "Mon 16 Mar 2026 01:00 UTC",
    nextExecution: "Tue 17 Mar 2026 01:00 UTC",
    lastExitStatus: "0",
    duration: "48m",
    currentStatus: "long-running",
    summary:
      "The job succeeded, but it ran far longer than the usual 3 minutes. Duration is part of monitoring, not only exit status.",
    history: [
      {
        id: "tc-1",
        started: "Mon 16 Mar 2026 01:00:02 UTC",
        finished: "Mon 16 Mar 2026 01:48:11 UTC",
        exitStatus: 0,
        duration: "48m 9s",
        status: "long-running",
        detail:
          "Cleanup completed, but the fictional runtime exceeded the usual window.",
      },
      {
        id: "tc-2",
        started: "Sun 15 Mar 2026 01:00:02 UTC",
        finished: "Sun 15 Mar 2026 01:03:08 UTC",
        exitStatus: 0,
        duration: "3m 6s",
        status: "success",
        detail: "Typical cleanup duration.",
      },
    ],
  },
] as const;

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  success: "Success",
  failed: "Failed",
  missed: "Missed",
  overlapping: "Overlapping",
  "long-running": "Long-running",
};

/* -------------------------------------------------------------------------- */
/* Terminal simulation                                                        */
/* -------------------------------------------------------------------------- */

export type SimulatedTaskSchedulingState = {
  lastCommand: string | null;
  crontabPresent: boolean;
};

export type SimulateTaskSchedulingResult = {
  result: SimulateResult;
  state: SimulatedTaskSchedulingState;
};

const HELP_OUTPUT = [
  "Task scheduling lab — simulated commands only.",
  "Nothing runs on your host. Predefined examples:",
  "",
  "  help                                         Show this help",
  "  crontab -l                                   List the fictional user crontab",
  "  crontab -e                                   Show simulated editor guidance",
  "  crontab -r                                   Simulate removing the fictional crontab",
  "  systemctl list-timers                        List fictional systemd timers",
  "  systemctl status fictional-report.service    Show a fictional service status",
  "  journalctl -u fictional-report.service       Show fictional journal lines",
  "  clear                                        Clear the terminal screen",
  "",
  "This terminal is a learning simulator. It never edits a real crontab,",
  "never starts timers, and never reads host logs.",
] as const;

const CRONTAB_LIST = [
  "# Simulated crontab for learner@rean-automation",
  "# All entries are fictional. Nothing is installed on your machine.",
  "SHELL=/bin/bash",
  "PATH=/usr/local/bin:/usr/bin:/bin",
  "",
  "0 6 * * * /usr/local/bin/daily-report.sh >> /var/log/rean/daily-report.log 2>&1",
  "0 3 * * * /usr/local/bin/backup-verify.sh >> /var/log/rean/backup-verify.log 2>&1",
  "*/15 * * * * /usr/local/bin/health-check.sh >> /var/log/rean/health-check.log 2>&1",
] as const;

const CRONTAB_EDITOR = [
  "Simulated crontab editor (educational — not a real editor).",
  "",
  "On a real system, `crontab -e` opens the current user's crontab.",
  "This lab does not open an editor and does not write any file.",
  "",
  "A five-field entry looks like:",
  "  MIN HOUR DOM MON DOW COMMAND",
  "",
  "Example:",
  "  0 2 * * * /usr/local/bin/daily-report.sh",
  "",
  "Use `crontab -l` to inspect the fictional entries already shown in this lab.",
] as const;

const TIMERS_LIST = [
  "NEXT                            LEFT          LAST                            PASSED       UNIT                         ACTIVATES",
  "Tue 2026-03-17 06:00:00 UTC     21h left      Mon 2026-03-16 06:00:12 UTC     2h 9min ago  fictional-report.timer       fictional-report.service",
  "Tue 2026-03-17 03:00:00 UTC     18h left      Mon 2026-03-16 03:00:08 UTC     5h 9min ago  fictional-backup.timer       fictional-backup.service",
  "",
  "2 timers listed.",
  "(simulated — no host timers were queried)",
] as const;

const SERVICE_STATUS = [
  "● fictional-report.service - Daily fictional report",
  "     Loaded: loaded (/etc/systemd/system/fictional-report.service; static)",
  "     Active: inactive (dead) since Mon 2026-03-16 06:00:43 UTC; 2h 9min ago",
  "TriggeredBy: ● fictional-report.timer",
  "    Process: 1842 ExecStart=/usr/local/bin/daily-report.sh (code=exited, status=0/SUCCESS)",
  "   Main PID: 1842 (code=exited, status=0/SUCCESS)",
  "",
  "Mar 16 06:00:12 rean-automation systemd[1]: Starting Daily fictional report...",
  "Mar 16 06:00:43 rean-automation systemd[1]: fictional-report.service: Deactivated successfully.",
  "",
  "(simulated — no real service was queried)",
] as const;

const JOURNAL_LINES = [
  "Mar 16 06:00:12 rean-automation systemd[1]: Starting Daily fictional report...",
  "Mar 16 06:00:13 rean-automation daily-report.sh[1842]: [INFO] collecting fictional host metrics",
  "Mar 16 06:00:41 rean-automation daily-report.sh[1842]: [INFO] report complete",
  "Mar 16 06:00:43 rean-automation systemd[1]: fictional-report.service: Deactivated successfully.",
  "Mar 16 06:00:43 rean-automation systemd[1]: Finished Daily fictional report.",
  "",
  "(simulated journal — host logs were not read)",
] as const;

export function createInitialTaskSchedulingState(): SimulatedTaskSchedulingState {
  return { lastCommand: null, crontabPresent: true };
}

export function formatTaskSchedulingPrompt(): string {
  return `${SIMULATED_SCHEDULING_USER}@${SIMULATED_SCHEDULING_HOST}:~$`;
}

export const TASK_SCHEDULING_SUGGESTIONS = [
  "crontab -l",
  "crontab -e",
  "crontab -r",
  "systemctl list-timers",
  "systemctl status fictional-report.service",
  "journalctl -u fictional-report.service",
  "help",
] as const;

function normalizeCommand(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

function output(
  lines: readonly string[],
  state: SimulatedTaskSchedulingState,
  lastCommand: string,
): SimulateTaskSchedulingResult {
  return {
    result: { kind: "output", lines },
    state: { ...state, lastCommand },
  };
}

/**
 * Resolve a typed command to fictional educational output.
 * Unknown commands are rejected — this never runs cron, systemd, or a shell.
 */
export function simulateTaskSchedulingCommand(
  rawInput: string,
  state: SimulatedTaskSchedulingState,
): SimulateTaskSchedulingResult {
  const input = rawInput.trim();
  if (!input) {
    return { result: { kind: "empty" }, state };
  }

  const cmd = normalizeCommand(input);
  const lower = cmd.toLowerCase();

  if (lower === "clear") {
    return {
      result: { kind: "clear" },
      state: { ...state, lastCommand: "clear" },
    };
  }

  if (lower === "help" || lower === "?") {
    return output(HELP_OUTPUT, state, "help");
  }

  if (lower === "crontab -l") {
    if (!state.crontabPresent) {
      return output(
        [
          "no crontab for learner",
          "(simulated — the fictional crontab is empty after crontab -r)",
        ],
        state,
        "crontab -l",
      );
    }
    return output(CRONTAB_LIST, state, "crontab -l");
  }

  if (lower === "crontab -e") {
    return output(CRONTAB_EDITOR, state, "crontab -e");
  }

  if (lower === "crontab -r") {
    return output(
      [
        "Simulated: the fictional user crontab would be removed.",
        "No host crontab was changed. Reload the page to restore the lab entries.",
      ],
      { lastCommand: "crontab -r", crontabPresent: false },
      "crontab -r",
    );
  }

  if (
    lower === "systemctl list-timers" ||
    lower === "systemctl list-timers --all"
  ) {
    return output(TIMERS_LIST, state, "systemctl list-timers");
  }

  if (lower === "systemctl status fictional-report.service") {
    return output(SERVICE_STATUS, state, cmd);
  }

  if (
    lower === "journalctl -u fictional-report.service" ||
    lower === "journalctl -u fictional-report.service --no-pager"
  ) {
    return output(JOURNAL_LINES, state, cmd);
  }

  if (
    lower.startsWith("crontab") ||
    lower.startsWith("systemctl") ||
    lower.startsWith("journalctl") ||
    lower.startsWith("cron")
  ) {
    return output(
      [
        "Only predefined fictional examples are available in this lab.",
        'Try "crontab -l", "crontab -e", "systemctl list-timers", or "journalctl -u fictional-report.service".',
        "Real cron, systemd, and journal commands are not executed.",
      ],
      state,
      cmd,
    );
  }

  return output(
    [
      "Command not available in this learning terminal.",
      'Try "help" to see the predefined examples.',
    ],
    state,
    cmd,
  );
}
