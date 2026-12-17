"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  getAllExplorerEntries,
  SEVERITY_LABELS,
  type LogEntry,
  type LogPerfCategory,
  type LogPerfSeverity,
  type LogPerfSource,
} from "@/lib/simulate-logs-and-performance-diagnosis";
import { cn } from "@/lib/utils";

const SEVERITIES: readonly LogPerfSeverity[] = [
  "emerg",
  "alert",
  "crit",
  "err",
  "warning",
  "notice",
  "info",
  "debug",
];

const SERVICES = [
  "all",
  "systemd",
  "kernel",
  "nginx",
  "api-worker",
  "postgresql",
  "sshd",
  "cron",
  "rsyslogd",
  "systemd-networkd",
] as const;

const CATEGORIES: readonly (LogPerfCategory | "all")[] = [
  "all",
  "oom",
  "disk",
  "filesystem",
  "network",
  "service",
  "application",
  "database",
  "auth",
  "boot",
  "resource",
  "general",
];

const TIME_RANGES = [
  { id: "all", label: "All day", minMinutes: 0 },
  {
    id: "morning",
    label: "12:00–13:00",
    minMinutes: 12 * 60,
    maxMinutes: 13 * 60,
  },
  {
    id: "incident",
    label: "13:00–14:00",
    minMinutes: 13 * 60,
    maxMinutes: 14 * 60,
  },
  {
    id: "afternoon",
    label: "14:00+",
    minMinutes: 14 * 60,
    maxMinutes: 24 * 60,
  },
] as const;

function severityClass(severity: LogPerfSeverity): string {
  switch (severity) {
    case "emerg":
    case "alert":
    case "crit":
      return "text-destructive border-destructive/40 bg-destructive/5";
    case "err":
      return "text-destructive/90 border-destructive/30 bg-destructive/5";
    case "warning":
      return "text-amber-800 dark:text-amber-200 border-amber-500/30 bg-amber-500/5";
    case "notice":
    case "info":
      return "text-foreground border-border bg-background";
    case "debug":
      return "text-muted-foreground border-border bg-muted/30";
    default: {
      const _exhaustive: never = severity;
      return _exhaustive;
    }
  }
}

function sourceLabel(source: LogPerfSource): string {
  switch (source) {
    case "journal":
      return "journal";
    case "kernel":
      return "kernel";
    case "syslog":
      return "syslog";
    case "auth":
      return "auth";
    case "application":
      return "app";
    case "database":
      return "database";
    case "metric":
      return "metric";
    default: {
      const _exhaustive: never = source;
      return _exhaustive;
    }
  }
}

export function LogsPerformanceExplorer() {
  const allEntries = getAllExplorerEntries();
  const [severity, setSeverity] = useState<LogPerfSeverity | "all">("all");
  const [service, setService] = useState<(typeof SERVICES)[number]>("all");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("all");
  const [timeRangeId, setTimeRangeId] =
    useState<(typeof TIME_RANGES)[number]["id"]>("all");
  const [keyword, setKeyword] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const range =
      TIME_RANGES.find((r) => r.id === timeRangeId) ?? TIME_RANGES[0];
    const needle = keyword.trim().toLowerCase();

    return allEntries.filter((entry) => {
      if (severity !== "all" && entry.severity !== severity) {
        return false;
      }
      if (service !== "all" && entry.service !== service) {
        return false;
      }
      if (category !== "all" && entry.category !== category) {
        return false;
      }
      if (range.id !== "all") {
        const max = "maxMinutes" in range ? range.maxMinutes : 24 * 60;
        if (entry.minutes < range.minMinutes || entry.minutes >= max) {
          return false;
        }
      }
      if (needle) {
        const hay =
          `${entry.message} ${entry.service} ${entry.category} ${entry.source}`.toLowerCase();
        if (!hay.includes(needle)) {
          return false;
        }
      }
      return true;
    });
  }, [allEntries, severity, service, category, timeRangeId, keyword]);

  const selected: LogEntry | null =
    filtered.find((e) => e.id === selectedId) ??
    allEntries.find((e) => e.id === selectedId) ??
    null;

  function resetFilters() {
    setSeverity("all");
    setService("all");
    setCategory("all");
    setTimeRangeId("all");
    setKeyword("");
  }

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          Interactive Log Explorer
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Filter fictional log entries by severity, service, category, time
          range, and keyword. Select a row to inspect details. Nothing here
          reads your real system logs.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            Severity
          </span>
          <select
            value={severity}
            onChange={(e) =>
              setSeverity(e.target.value as LogPerfSeverity | "all")
            }
            className="border-border bg-background w-full rounded-md border px-2 py-1.5 text-sm"
          >
            <option value="all">All severities</option>
            {SEVERITIES.map((s) => (
              <option key={s} value={s}>
                {SEVERITY_LABELS[s]}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            Service
          </span>
          <select
            value={service}
            onChange={(e) =>
              setService(e.target.value as (typeof SERVICES)[number])
            }
            className="border-border bg-background w-full rounded-md border px-2 py-1.5 text-sm"
          >
            {SERVICES.map((s) => (
              <option key={s} value={s}>
                {s === "all" ? "All services" : s}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            Event category
          </span>
          <select
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as (typeof CATEGORIES)[number])
            }
            className="border-border bg-background w-full rounded-md border px-2 py-1.5 text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === "all" ? "All categories" : c}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            Time range
          </span>
          <select
            value={timeRangeId}
            onChange={(e) =>
              setTimeRangeId(
                e.target.value as (typeof TIME_RANGES)[number]["id"],
              )
            }
            className="border-border bg-background w-full rounded-md border px-2 py-1.5 text-sm"
          >
            {TIME_RANGES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-sm sm:col-span-2">
          <span className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            Search keyword
          </span>
          <input
            type="search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. oom, timeout, nginx…"
            className="border-border bg-background w-full rounded-md border px-2 py-1.5 text-sm"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <p className="text-muted-foreground text-xs">
          Showing {filtered.length} of {allEntries.length} entries
        </p>
        <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
          Reset filters
        </Button>
      </div>

      <div className="border-border overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="bg-muted/40 text-muted-foreground text-xs uppercase">
            <tr>
              <th className="px-3 py-2 font-medium">Time</th>
              <th className="px-3 py-2 font-medium">Severity</th>
              <th className="px-3 py-2 font-medium">Source</th>
              <th className="px-3 py-2 font-medium">Service</th>
              <th className="px-3 py-2 font-medium">Message</th>
              <th className="px-3 py-2 font-medium">Category</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="text-muted-foreground px-3 py-6 text-center text-sm"
                >
                  No entries match these filters.
                </td>
              </tr>
            ) : (
              filtered.map((entry) => (
                <tr
                  key={entry.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={selectedId === entry.id}
                  aria-label={`View log entry at ${entry.time}: ${entry.message}`}
                  onClick={() => setSelectedId(entry.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedId(entry.id);
                    }
                  }}
                  className={cn(
                    "border-border focus-visible:ring-ring cursor-pointer border-t transition-colors focus-visible:ring-2 focus-visible:outline-none",
                    selectedId === entry.id
                      ? "bg-primary/5"
                      : "hover:bg-muted/40",
                  )}
                >
                  <td className="px-3 py-2 font-mono text-xs whitespace-nowrap">
                    {entry.time}
                  </td>
                  <td className="px-3 py-2">
                    <span
                      className={cn(
                        "inline-block rounded border px-1.5 py-0.5 font-mono text-[0.65rem] uppercase",
                        severityClass(entry.severity),
                      )}
                    >
                      {entry.severity}
                    </span>
                  </td>
                  <td className="text-muted-foreground px-3 py-2 text-xs">
                    {sourceLabel(entry.source)}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">
                    {entry.service}
                  </td>
                  <td className="max-w-[18rem] truncate px-3 py-2 text-xs sm:max-w-md">
                    {entry.message}
                  </td>
                  <td className="text-muted-foreground px-3 py-2 text-xs">
                    {entry.category}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selected ? (
        <div className="border-border bg-background space-y-2 rounded-lg border p-4">
          <h4 className="text-sm font-semibold">Entry detail</h4>
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground text-xs">Timestamp</dt>
              <dd className="font-mono">{selected.time}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-xs">Severity</dt>
              <dd>{SEVERITY_LABELS[selected.severity]}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-xs">Source</dt>
              <dd>{sourceLabel(selected.source)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-xs">
                Service / process
              </dt>
              <dd className="font-mono">
                {selected.service} / {selected.process}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-xs">Category</dt>
              <dd>{selected.category}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground text-xs">Simulated file</dt>
              <dd className="font-mono text-xs">
                {selected.filePath ?? "(journal only)"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-muted-foreground text-xs">Message</dt>
              <dd className="mt-0.5 leading-relaxed">{selected.message}</dd>
            </div>
          </dl>
          <Callout title="Observation vs interpretation">
            This line is a simulated <strong>observation</strong>. Linking it to
            a root cause still requires correlating time, metrics, and other
            sources — one warning is not automatically the cause.
          </Callout>
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">
          Select a log entry to inspect its details.
        </p>
      )}
    </div>
  );
}
