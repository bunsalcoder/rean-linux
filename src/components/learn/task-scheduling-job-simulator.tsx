"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  JOB_STATUS_LABELS,
  SCHEDULED_JOBS,
  type JobStatus,
  type ScheduledJob,
} from "@/lib/simulate-task-scheduling";
import { cn } from "@/lib/utils";

const SCENARIOS: readonly { id: JobStatus; label: string; jobId: string }[] = [
  { id: "success", label: "Successful execution", jobId: "daily-report" },
  { id: "failed", label: "Failed execution", jobId: "backup-verify" },
  { id: "missed", label: "Missed execution", jobId: "health-check" },
  { id: "overlapping", label: "Overlapping execution", jobId: "usage-summary" },
  {
    id: "long-running",
    label: "Long-running execution",
    jobId: "temp-cleanup",
  },
] as const;

function statusClass(status: JobStatus): string {
  if (status === "success") return "text-green-700 dark:text-green-400";
  if (status === "failed" || status === "missed") {
    return "text-destructive";
  }
  return "text-amber-700 dark:text-amber-400";
}

export function TaskSchedulingJobSimulator() {
  const [selectedId, setSelectedId] = useState(SCHEDULED_JOBS[0]!.id);
  const [scenario, setScenario] = useState<JobStatus | null>(null);

  const selected = useMemo(
    () =>
      SCHEDULED_JOBS.find((job) => job.id === selectedId) ?? SCHEDULED_JOBS[0]!,
    [selectedId],
  );

  function applyScenario(next: (typeof SCENARIOS)[number]) {
    setScenario(next.id);
    setSelectedId(next.jobId);
  }

  function resetSimulator() {
    setSelectedId(SCHEDULED_JOBS[0]!.id);
    setScenario(null);
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Scheduled job simulator
        </h3>
        <p className="text-muted-foreground text-sm">
          Inspect a fictional schedule. All times, statuses, and histories are
          simulated. Creating a schedule does not guarantee that a job completed
          successfully.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((item) => (
          <Button
            key={item.id}
            type="button"
            variant={scenario === item.id ? "default" : "outline"}
            size="sm"
            onClick={() => applyScenario(item)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
          <caption className="sr-only">
            Fictional scheduled jobs and their latest simulated results
          </caption>
          <thead>
            <tr className="border-border border-b">
              <th className="text-foreground py-2 pr-3 font-medium">Job</th>
              <th className="text-foreground py-2 pr-3 font-medium">
                Schedule
              </th>
              <th className="text-foreground py-2 pr-3 font-medium">Last</th>
              <th className="text-foreground py-2 pr-3 font-medium">Next</th>
              <th className="text-foreground py-2 pr-3 font-medium">Exit</th>
              <th className="text-foreground py-2 pr-3 font-medium">
                Duration
              </th>
              <th className="text-foreground py-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {SCHEDULED_JOBS.map((job) => {
              const isSelected = job.id === selected.id;
              return (
                <tr
                  key={job.id}
                  className={cn(
                    "border-border border-b last:border-0",
                    isSelected && "bg-muted/40",
                  )}
                >
                  <td className="py-2 pr-3 align-top">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(job.id);
                        setScenario(job.currentStatus);
                      }}
                      className="text-foreground focus-visible:ring-ring rounded text-left font-medium underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:outline-none"
                    >
                      {job.name}
                    </button>
                  </td>
                  <td className="py-2 pr-3 align-top font-mono text-xs sm:text-sm">
                    {job.schedule}
                  </td>
                  <td className="text-muted-foreground py-2 pr-3 align-top">
                    {job.lastExecution}
                  </td>
                  <td className="text-muted-foreground py-2 pr-3 align-top">
                    {job.nextExecution}
                  </td>
                  <td className="py-2 pr-3 align-top font-mono">
                    {job.lastExitStatus}
                  </td>
                  <td className="text-muted-foreground py-2 pr-3 align-top">
                    {job.duration}
                  </td>
                  <td
                    className={cn(
                      "py-2 align-top font-medium",
                      statusClass(job.currentStatus),
                    )}
                  >
                    {JOB_STATUS_LABELS[job.currentStatus]}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <JobHistory job={selected} />

      <Button type="button" variant="outline" onClick={resetSimulator}>
        Reset job simulator
      </Button>
    </div>
  );
}

function JobHistory({ job }: { job: ScheduledJob }) {
  return (
    <div className="space-y-3">
      <Callout title={`${job.name} history`}>
        <p>{job.summary}</p>
      </Callout>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
          <caption className="sr-only">
            Simulated execution history for {job.name}
          </caption>
          <thead>
            <tr className="border-border border-b">
              <th className="text-foreground py-2 pr-3 font-medium">Started</th>
              <th className="text-foreground py-2 pr-3 font-medium">
                Finished
              </th>
              <th className="text-foreground py-2 pr-3 font-medium">Exit</th>
              <th className="text-foreground py-2 pr-3 font-medium">
                Duration
              </th>
              <th className="text-foreground py-2 pr-3 font-medium">Status</th>
              <th className="text-foreground py-2 font-medium">Detail</th>
            </tr>
          </thead>
          <tbody>
            {job.history.map((entry) => (
              <tr
                key={entry.id}
                className="border-border border-b last:border-0"
              >
                <td className="text-muted-foreground py-2 pr-3 align-top">
                  {entry.started}
                </td>
                <td className="text-muted-foreground py-2 pr-3 align-top">
                  {entry.finished}
                </td>
                <td className="py-2 pr-3 align-top font-mono">
                  {entry.exitStatus === null ? "—" : entry.exitStatus}
                </td>
                <td className="text-muted-foreground py-2 pr-3 align-top">
                  {entry.duration}
                </td>
                <td
                  className={cn(
                    "py-2 pr-3 align-top font-medium",
                    statusClass(entry.status),
                  )}
                >
                  {JOB_STATUS_LABELS[entry.status]}
                </td>
                <td className="text-muted-foreground py-2 align-top">
                  {entry.detail}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
