"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { LogsPerformanceTimeline } from "@/components/learn/logs-performance-timeline";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import { getLogEntriesForScenario } from "@/lib/simulate-logs-and-performance-diagnosis";
import { cn } from "@/lib/utils";

type StepId =
  | "define"
  | "inspect"
  | "correlate"
  | "timeline"
  | "diagnose"
  | "next"
  | "complete";

type OptionSet = {
  key: string;
  label: string;
  correct: boolean;
};

const DEFINE_OPTIONS: readonly OptionSet[] = [
  {
    key: "A",
    label:
      "Users saw API slowdown then failures in a ~13:15–13:23 window on logperf-lab; I will treat that as the primary performance problem to investigate.",
    correct: true,
  },
  {
    key: "B",
    label: "Any single info log means the whole datacenter is healthy forever.",
    correct: false,
  },
  {
    key: "C",
    label: "Skip defining the problem and reboot all hosts immediately.",
    correct: false,
  },
  {
    key: "D",
    label: "Only DNS can ever cause application latency.",
    correct: false,
  },
];

const INSPECT_OPTIONS: readonly OptionSet[] = [
  {
    key: "A",
    label:
      "Filter journal by priority/unit, inspect kernel/OOM lines, and review application errors for the affected window.",
    correct: true,
  },
  {
    key: "B",
    label: "Read only /etc/hosts and ignore journals.",
    correct: false,
  },
  {
    key: "C",
    label: "Run real journalctl against the learner’s host from this browser.",
    correct: false,
  },
  {
    key: "D",
    label: "Assume nginx is guilty without opening any logs.",
    correct: false,
  },
];

const CORRELATE_OPTIONS: readonly OptionSet[] = [
  {
    key: "A",
    label:
      "Memory availability collapses and latency rises before OOM kill lines; that correlation supports a memory story more than a later disk or DB warning alone.",
    correct: true,
  },
  {
    key: "B",
    label: "A log at 14:00 proves it caused an event at 13:22.",
    correct: false,
  },
  {
    key: "C",
    label: "Correlation always equals causation — no alternatives needed.",
    correct: false,
  },
  {
    key: "D",
    label: "Metrics and logs should never be compared.",
    correct: false,
  },
];

const TIMELINE_OPTIONS: readonly OptionSet[] = [
  {
    key: "A",
    label:
      "Latency / memory pressure → OOM kill → worker exit; later disk/nginx/DB events are secondary findings for this primary window.",
    correct: true,
  },
  {
    key: "B",
    label: "Boot message at 12:00 is the only event that matters.",
    correct: false,
  },
  {
    key: "C",
    label: "Put the DB slow query first because databases are always guilty.",
    correct: false,
  },
  {
    key: "D",
    label: "Timelines are optional when severity looks colorful.",
    correct: false,
  },
];

const DIAGNOSE_OPTIONS: readonly OptionSet[] = [
  {
    key: "A",
    label:
      "Most likely primary issue: memory pressure culminating in OOM termination of api-worker. Disk and later DB warnings remain possible separate issues.",
    correct: true,
  },
  {
    key: "B",
    label: "Healthy baseline with no actionable findings.",
    correct: false,
  },
  {
    key: "C",
    label: "Only eth0 link flaps explain the OOM killer messages.",
    correct: false,
  },
  {
    key: "D",
    label: "ssh publickey acceptance is the root cause of memory exhaustion.",
    correct: false,
  },
];

const NEXT_OPTIONS: readonly OptionSet[] = [
  {
    key: "A",
    label:
      "Inspect memory consumers / cgroup limits for api-worker growth, preserve relevant log evidence, then re-check whether OOM recurs — triage disk/nginx afterward if still present.",
    correct: true,
  },
  {
    key: "B",
    label: "Delete /var/log to free space as the first step.",
    correct: false,
  },
  {
    key: "C",
    label: "Disable all logging so warnings stop appearing.",
    correct: false,
  },
  {
    key: "D",
    label: "Declare victory without a next measurement.",
    correct: false,
  },
];

type StepState = {
  selected: string | null;
  submitted: boolean;
};

function StepOptions({
  options,
  selected,
  submitted,
  onSelect,
}: {
  options: readonly OptionSet[];
  selected: string | null;
  submitted: boolean;
  onSelect: (key: string) => void;
}) {
  return (
    <div className="space-y-2">
      {options.map((opt) => (
        <button
          key={opt.key}
          type="button"
          onClick={() => {
            if (!submitted) onSelect(opt.key);
          }}
          className={cn(
            "w-full rounded-lg border p-3 text-left text-sm transition-colors",
            !submitted && "hover:bg-muted/60 cursor-pointer",
            !submitted && selected === opt.key && "border-primary bg-primary/5",
            !submitted && selected !== opt.key && "border-border",
            submitted && opt.correct && "border-primary bg-primary/10",
            submitted &&
              selected === opt.key &&
              !opt.correct &&
              "border-destructive bg-destructive/10",
            submitted &&
              selected !== opt.key &&
              !opt.correct &&
              "border-border opacity-60",
          )}
        >
          <span className="text-muted-foreground font-mono text-xs">
            {opt.key}.{" "}
          </span>
          {opt.label}
        </button>
      ))}
    </div>
  );
}

const STEPS: readonly {
  id: StepId;
  title: string;
  prompt: string;
  options: readonly OptionSet[];
}[] = [
  {
    id: "define",
    title: "1. Define the problem",
    prompt: "What performance problem are you investigating?",
    options: DEFINE_OPTIONS,
  },
  {
    id: "inspect",
    title: "2. Inspect logs",
    prompt: "How should you inspect system and application logs?",
    options: INSPECT_OPTIONS,
  },
  {
    id: "correlate",
    title: "3. Correlate with metrics",
    prompt: "How do logs and metrics relate in this incident?",
    options: CORRELATE_OPTIONS,
  },
  {
    id: "timeline",
    title: "4. Build a timeline",
    prompt: "Which timeline best fits the evidence?",
    options: TIMELINE_OPTIONS,
  },
  {
    id: "diagnose",
    title: "5. Identify the likely explanation",
    prompt: "What is the most likely primary diagnosis?",
    options: DIAGNOSE_OPTIONS,
  },
  {
    id: "next",
    title: "6. Recommend next action",
    prompt: "What should you do next?",
    options: NEXT_OPTIONS,
  },
];

export function LogsPerformanceAssessment() {
  const [stepIndex, setStepIndex] = useState(0);
  const [states, setStates] = useState<Record<string, StepState>>({});
  const mixedLogs = getLogEntriesForScenario("mixed");

  const step = STEPS[stepIndex];
  const done = stepIndex >= STEPS.length;

  function patch(id: string, partial: Partial<StepState>) {
    setStates((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] ?? { selected: null, submitted: false }),
        ...partial,
      },
    }));
  }

  if (done) {
    return (
      <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          Final investigation complete
        </h3>
        <Callout title="Evidence-based diagnosis">
          You walked the workflow: define the problem, inspect and filter logs,
          correlate with metrics, build a timeline, name the likely primary
          issue (memory / OOM), acknowledge secondary findings, and recommend a
          concrete next diagnostic step — all on fictional data.
        </Callout>
        <Button type="button" variant="outline" onClick={() => setStepIndex(0)}>
          Review from the start
        </Button>
      </div>
    );
  }

  const current = step!;
  const st = states[current.id] ?? { selected: null, submitted: false };
  const correctOpt = current.options.find((o) => o.correct)!;

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          Integrated performance incident
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Work a mixed incident end to end. Inspect simulated logs, correlate
          metrics, use the timeline, and produce an evidence-based diagnosis.
          Answers stay hidden until you check each step.
        </p>
      </div>

      <div className="border-border space-y-2 rounded-lg border p-3">
        <p className="text-xs font-semibold tracking-wide uppercase">
          Scenario brief
        </p>
        <p className="text-sm leading-relaxed">
          Host <span className="font-mono">logperf-lab</span> showed API
          slowdown after 13:15, then failures. Journals mention memory pressure;
          kernel lines mention OOM; later samples also show disk warnings, nginx
          churn, and a slow database query. Prioritize carefully.
        </p>
        <ul className="max-h-40 space-y-1 overflow-y-auto font-mono text-[0.7rem]">
          {mixedLogs.map((e) => (
            <li key={e.id}>
              {e.time} {e.severity} {e.service}: {e.message}
            </li>
          ))}
        </ul>
      </div>

      {stepIndex <= 1 ? (
        <TerminalSimulator
          title="Mixed incident terminal"
          logsAndPerformanceDiagnosis="mixed"
          suggestions={[
            {
              command: "journalctl -p warning",
              label: "journalctl -p warning",
            },
            { command: "journalctl -k", label: "journalctl -k" },
            {
              command: "grep -i oom /var/log/kern.log",
              label: "grep oom",
            },
            {
              command: "systemctl status api-worker",
              label: "status api-worker",
            },
            { command: "help", label: "help" },
          ]}
          suggestionsLabel="Inspect logs"
        />
      ) : null}

      {stepIndex >= 2 && stepIndex <= 3 ? <LogsPerformanceTimeline /> : null}

      <div className="space-y-3">
        <p className="text-muted-foreground text-xs">
          Step {stepIndex + 1} of {STEPS.length}
        </p>
        <h4 className="text-sm font-semibold">{current.title}</h4>
        <p className="text-sm">{current.prompt}</p>
        <StepOptions
          options={current.options}
          selected={st.selected}
          submitted={st.submitted}
          onSelect={(key) => patch(current.id, { selected: key })}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            disabled={!st.selected || st.submitted}
            onClick={() => patch(current.id, { submitted: true })}
          >
            Check step
          </Button>
          {st.submitted ? (
            <Button
              type="button"
              size="sm"
              onClick={() => setStepIndex((i) => i + 1)}
            >
              {stepIndex === STEPS.length - 1 ? "Finish" : "Continue"}
            </Button>
          ) : null}
        </div>
        {st.submitted ? (
          <Callout
            title={
              st.selected === correctOpt.key ? "Good reasoning" : "Reconsider"
            }
          >
            {st.selected === correctOpt.key
              ? "That matches the fictional evidence."
              : `Prefer: ${correctOpt.label}`}
          </Callout>
        ) : null}
      </div>
    </div>
  );
}
