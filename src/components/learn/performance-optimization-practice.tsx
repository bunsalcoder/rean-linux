"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  createInitialOptState,
  type OptScenarioId,
} from "@/lib/simulate-performance-optimization";
import { cn } from "@/lib/utils";

type Option = { key: string; label: string };

type Exercise = {
  id: string;
  title: string;
  scenarioId: OptScenarioId;
  situation: string;
  evidence: readonly string[];
  commands: readonly string[];
  question: string;
  hint: string;
  options: readonly Option[];
  correct: string;
  feedbackCorrect: string;
  feedbackIncorrect: string;
};

const EXERCISES: readonly Exercise[] = [
  {
    id: "cpu",
    title: "Exercise A — CPU saturation",
    scenarioId: "cpu-saturation",
    situation:
      "Interactive API latency rises while a nightly batch reporter is still running at nice 0.",
    evidence: [
      "CPU util ~96%, load well above CPU count",
      "batch-reporter near top of CPU consumers",
      "Disk and network look comparatively calm",
    ],
    commands: ["top", "ps aux --sort=-%cpu", "nproc", "uptime"],
    question: "What is the most appropriate next optimization step?",
    hint: "Match the action to the saturated resource and whether the work is optional.",
    options: [
      {
        key: "A",
        label:
          "Lower batch priority or stop optional CPU-heavy work first; add CPU capacity only if needed business work still saturates cores.",
      },
      {
        key: "B",
        label: "Disable swap immediately because load average is high.",
      },
      {
        key: "C",
        label: "Raise database pool size — high load always means DB pressure.",
      },
      {
        key: "D",
        label: "Drop page caches to free CPU cycles.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Evidence points to CPU saturation from competing work. Priority/workload reduction is safer and cheaper than assuming capacity or unrelated tunables.",
    feedbackIncorrect:
      "Re-check top/ps: CPU is saturated by runnable work. Swap, DB pool, and cache drops do not address that evidence.",
  },
  {
    id: "memory",
    title: "Exercise B — Memory pressure",
    scenarioId: "memory-pressure",
    situation:
      "Available memory is critically low; the app RSS is high and some swap is in use.",
    evidence: [
      "Available memory only hundreds of MiB",
      "Cache still present but reclaim pressure high",
      "Swap used but not necessarily thrashing yet",
    ],
    commands: ["free -h", "vmstat", "ps aux --sort=-%mem", "swapon --show"],
    question: "Which recommendation fits the evidence?",
    hint: "Separate pressure from thrashing; avoid fake fixes.",
    options: [
      {
        key: "A",
        label:
          "Treat this as memory pressure: reduce application memory demand / limits, keep measuring over time before calling a leak, and avoid indiscriminate cache drops or swapoff.",
      },
      {
        key: "B",
        label: "Disable swap and drop caches — free memory always helps.",
      },
      {
        key: "C",
        label: "Renice a quiet batch job as the primary fix.",
      },
      {
        key: "D",
        label: "Ignore memory because CPU is not at 100%.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Low available memory is actionable pressure. Clearing caches or disabling swap often worsens outcomes; nice values do not add RAM.",
    feedbackIncorrect:
      "Review free/vmstat/ps memory evidence. Fake free-memory tricks are not sound optimizations.",
  },
  {
    id: "disk",
    title: "Exercise C — Disk I/O bottleneck",
    scenarioId: "disk-io-bottleneck",
    situation:
      "Export jobs hammer storage. Application p95 rises while CPU still shows idle time.",
    evidence: [
      "Disk util near 100%, high await and queue depth",
      "Elevated iowait",
      "Moderate CPU utilization",
    ],
    commands: ["iostat", "iotop", "df -h", "vmstat"],
    question: "What optimization matches the bottleneck?",
    hint: "Tune the saturated device/workload, not CPU priority alone.",
    options: [
      {
        key: "A",
        label:
          "Reduce or reschedule the write-heavy workload (and review retention/logging) — storage characteristics and IOPS/latency drive this case.",
      },
      {
        key: "B",
        label: "Add application workers to hide disk latency.",
      },
      {
        key: "C",
        label: "Disable ssh to free disk bandwidth.",
      },
      {
        key: "D",
        label: "Lower swappiness as the primary disk fix.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. High util/await/queue with spare CPU idle points to storage saturation. Cut or reshape the I/O workload.",
    feedbackIncorrect:
      "Workers and unrelated service disables do not fix saturated disks. Match the action to IOPS/latency evidence.",
  },
  {
    id: "network",
    title: "Exercise D — Network congestion",
    scenarioId: "network-congestion",
    situation:
      "Users report slow API calls. Host CPU/memory/disk look healthy.",
    evidence: [
      "High path latency and packet loss",
      "Elevated retransmits",
      "Retry rate amplified",
      "RX/TX near capacity",
    ],
    commands: ["ss -s", "ss -tan", "ip -s link", "ip route"],
    question: "How should you interpret and act?",
    hint: "Separate bandwidth saturation from loss/latency/retries.",
    options: [
      {
        key: "A",
        label:
          "Treat this as network congestion/loss: reduce retry amplification and address path capacity/loss — host CPU tuning will not fix retransmits.",
      },
      {
        key: "B",
        label: "Renice batch jobs because latency always means CPU.",
      },
      {
        key: "C",
        label: "Drop page caches to improve network MTU.",
      },
      {
        key: "D",
        label: "Raise workers until retransmits disappear.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Calm host resources with loss/retransmits/retries indicate a network path problem plus possible retry amplification.",
    feedbackIncorrect:
      "CPU/memory tricks do not clear packet loss. Inspect ss/ip evidence and retry behavior.",
  },
  {
    id: "startup",
    title: "Exercise E — Startup optimization",
    scenarioId: "unnecessary-services",
    situation:
      "A headless API host runs bluetooth, cups, and snapd. Operators want a faster/quieter baseline.",
    evidence: [
      "Optional services enabled and consuming CPU/memory",
      "ssh and udevd are essential",
      "App itself is not the only consumer",
    ],
    commands: [
      "systemctl status snapd",
      "systemctl status bluetooth",
      "systemd-analyze",
      "top",
    ],
    question: "Which action is safe and effective?",
    hint: "Disable nonessential units only after dependency checks.",
    options: [
      {
        key: "A",
        label:
          "Disable unused optional services (bluetooth/cups/snapd) after confirming no dependencies — never disable ssh/udevd for ‘performance’.",
      },
      {
        key: "B",
        label: "Disable ssh.service to reclaim the most resources.",
      },
      {
        key: "C",
        label: "Mask systemd-udevd because device events are rare.",
      },
      {
        key: "D",
        label: "Disable postgresql because caches exist.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Optional daemons can be candidates; essential remote-access and device management units are not.",
    feedbackIncorrect:
      "Essential service disables break operability. Target unused optional units only.",
  },
  {
    id: "app",
    title: "Exercise F — Application bottleneck",
    scenarioId: "db-connection-pressure",
    situation:
      "p95 is high. Workers are busy-ish but the DB pool is at 100% with waiters.",
    evidence: [
      "DB pool used == pool size",
      "Queued requests waiting on connections",
      "CPU not fully saturated",
      "Cache hit ratio depressed",
    ],
    commands: ["systemctl status rean-api", "ss -tan", "top", "free -h"],
    question: "What should you recommend first?",
    hint: "Raising workers against a full pool often worsens waits.",
    options: [
      {
        key: "A",
        label:
          "Address pool pressure (sizing versus DB capacity, connection holders, caching) — avoid blindly raising workers which can deepen connection waits.",
      },
      {
        key: "B",
        label: "Max out workers and retries immediately.",
      },
      {
        key: "C",
        label: "Disable swap to accelerate SQL.",
      },
      {
        key: "D",
        label: "Only add CPUs; pools never matter.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Pool exhaustion is a concurrency/dependency limit. More workers without pool/DB headroom moves the bottleneck and can raise p95.",
    feedbackIncorrect:
      "Match the change to pool evidence. Blind worker/retry/CPU increases are risky here.",
  },
];

export function PerformanceOptimizationPractice() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const exercise = EXERCISES[index]!;
  const state = createInitialOptState(exercise.scenarioId);

  function submit() {
    setSubmitted(true);
  }

  function next() {
    setIndex((i) => Math.min(EXERCISES.length - 1, i + 1));
    setSelected(null);
    setSubmitted(false);
  }

  function prev() {
    setIndex((i) => Math.max(0, i - 1));
    setSelected(null);
    setSubmitted(false);
  }

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
            {exercise.title}
          </h3>
          <p className="text-muted-foreground text-sm">
            Exercise {index + 1} of {EXERCISES.length}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={index === 0}
            onClick={prev}
          >
            Previous
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={index === EXERCISES.length - 1}
            onClick={next}
          >
            Next
          </Button>
        </div>
      </div>

      <p className="text-sm leading-relaxed">{exercise.situation}</p>

      <div className="border-border rounded-lg border p-3">
        <p className="text-xs font-semibold tracking-wide uppercase">
          Evidence
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          {exercise.evidence.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
        <p className="text-muted-foreground mt-2 text-xs">
          Bottleneck label: {state.bottleneck}
        </p>
      </div>

      <TerminalSimulator
        key={exercise.id}
        title={`optlab — ${exercise.id}`}
        performanceOptimization={exercise.scenarioId}
        suggestions={exercise.commands.map((c) => ({
          command: c,
          label: c,
        }))}
        suggestionsLabel="Try a command"
      />

      <div className="space-y-3">
        <p className="text-sm font-medium">{exercise.question}</p>
        <p className="text-muted-foreground text-xs">Hint: {exercise.hint}</p>
        <div className="space-y-2">
          {exercise.options.map((opt) => (
            <button
              key={opt.key}
              type="button"
              disabled={submitted}
              onClick={() => setSelected(opt.key)}
              className={cn(
                "w-full rounded-lg border p-3 text-left text-sm transition-colors",
                !submitted && "hover:bg-muted/60 cursor-pointer",
                !submitted &&
                  selected === opt.key &&
                  "border-primary bg-primary/5",
                !submitted && selected !== opt.key && "border-border",
                submitted &&
                  opt.key === exercise.correct &&
                  "border-primary bg-primary/10",
                submitted &&
                  selected === opt.key &&
                  opt.key !== exercise.correct &&
                  "border-destructive bg-destructive/10",
                submitted &&
                  opt.key !== exercise.correct &&
                  selected !== opt.key &&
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
        <Button
          type="button"
          size="sm"
          disabled={!selected || submitted}
          onClick={submit}
        >
          Check answer
        </Button>
        {submitted ? (
          <Callout
            title={selected === exercise.correct ? "Correct" : "Not quite"}
          >
            {selected === exercise.correct
              ? exercise.feedbackCorrect
              : exercise.feedbackIncorrect}
          </Callout>
        ) : null}
      </div>
    </div>
  );
}
