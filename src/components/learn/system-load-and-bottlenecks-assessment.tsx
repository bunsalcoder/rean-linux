"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  createInitialLoadState,
  FINAL_IMPROVED_CONDITION,
  FINAL_LOAD_CONDITION,
} from "@/lib/simulate-system-load-and-bottlenecks";
import { cn } from "@/lib/utils";

type StepId =
  | "inspect"
  | "commands"
  | "interpret"
  | "identify"
  | "explain"
  | "recommend"
  | "improve"
  | "verify"
  | "complete";

// Step: initial inspection
const INSPECT_OPTIONS = [
  {
    key: "A",
    label:
      "Load is 4.44 on a 4-CPU host. That alone does not tell me whether this is CPU-bound or I/O-bound. I need to look at CPU `us` vs `wa` and check for D-state processes.",
    correct: true,
  },
  {
    key: "B",
    label:
      "Load above CPU count always means CPUs are pegged. I should immediately scale up compute.",
    correct: false,
  },
  {
    key: "C",
    label: "Memory at 4200 MiB available is the first problem. Focus on that.",
    correct: false,
  },
  {
    key: "D",
    label: "Load at 4.44 is fine for a 4-CPU host. No action is needed.",
    correct: false,
  },
] as const;

// Step: which commands to run
const COMMANDS_OPTIONS = [
  {
    key: "A",
    label:
      "`vmstat` and `mpstat` to see CPU us/wa breakdown, then `iostat -x` to check disk await and util.",
    correct: true,
  },
  {
    key: "B",
    label:
      "`renice` all processes to lower priority and restart to fix high load.",
    correct: false,
  },
  {
    key: "C",
    label: "`free -h` only — if memory is healthy then everything is fine.",
    correct: false,
  },
  {
    key: "D",
    label: "Immediately reboot the host to clear the high load.",
    correct: false,
  },
] as const;

// Step: interpret results
const INTERPRET_OPTIONS = [
  {
    key: "A",
    label:
      "CPU us is 20%, wa is 38%, and there are 5 D-state processes. High wa with many blocked tasks means the load comes from I/O wait, not from CPU burn.",
    correct: true,
  },
  {
    key: "B",
    label:
      "CPU us 20% is saturating all 4 cores. This confirms CPU-bound saturation.",
    correct: false,
  },
  {
    key: "C",
    label:
      "wa at 38% is not significant. Only the `us` field matters for performance.",
    correct: false,
  },
  {
    key: "D",
    label: "5 D-state processes are zombies. Send SIGKILL to clean them up.",
    correct: false,
  },
] as const;

// Step: identify bottleneck
const IDENTIFY_OPTIONS = [
  {
    key: "A",
    label:
      "Disk I/O bottleneck (I/O-bound). The disk is saturated, causing processes to block in D-state, which inflates load.",
    correct: true,
  },
  {
    key: "B",
    label: "CPU saturation. The runnable queue is too long.",
    correct: false,
  },
  {
    key: "C",
    label: "Memory pressure. Available memory is too low.",
    correct: false,
  },
  {
    key: "D",
    label: "Network latency. External connections are timing out.",
    correct: false,
  },
] as const;

// Step: explain the difference
const EXPLAIN_OPTIONS = [
  {
    key: "A",
    label:
      "Load average counts both runnable (R) and uninterruptible blocked (D) tasks. High load with low CPU us and high wa means work is blocked on I/O, not consuming CPU cycles.",
    correct: true,
  },
  {
    key: "B",
    label:
      "Load average only counts tasks actively running on CPUs. High load always means high CPU util.",
    correct: false,
  },
  {
    key: "C",
    label: "Load average measures disk throughput directly.",
    correct: false,
  },
  {
    key: "D",
    label:
      "wa percentage and load average are independent metrics with no relationship.",
    correct: false,
  },
] as const;

// Step: recommend
const RECOMMEND_OPTIONS = [
  {
    key: "A",
    label:
      "Identify which workload is causing the disk I/O burst (the backup-worker). Investigate whether the backup can be rescheduled, rate-limited, or whether the storage tier needs upgrading.",
    correct: true,
  },
  {
    key: "B",
    label: "Add more CPUs to handle the high load average.",
    correct: false,
  },
  {
    key: "C",
    label: "Kill all D-state processes immediately with SIGKILL.",
    correct: false,
  },
  {
    key: "D",
    label: "Increase swap space to reduce load average.",
    correct: false,
  },
] as const;

type OptionSet = {
  key: string;
  label: string;
  correct: boolean;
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

type StepState = {
  selected: string | null;
  submitted: boolean;
};

const STEPS: StepId[] = [
  "inspect",
  "commands",
  "interpret",
  "identify",
  "explain",
  "recommend",
  "improve",
  "verify",
  "complete",
];

function stepLabel(step: StepId): string {
  switch (step) {
    case "inspect":
      return "1. Initial Inspection";
    case "commands":
      return "2. Choose Commands";
    case "interpret":
      return "3. Interpret Results";
    case "identify":
      return "4. Identify Bottleneck";
    case "explain":
      return "5. Explain Load vs CPU";
    case "recommend":
      return "6. Recommend Action";
    case "improve":
      return "7. Simulated Improvement";
    case "verify":
      return "8. Verify";
    case "complete":
      return "Complete";
  }
}

export function SystemLoadAndBottlenecksAssessment() {
  const [currentStep, setCurrentStep] = useState<StepId>("inspect");
  const [stepStates, setStepStates] = useState<Record<StepId, StepState>>(
    {} as Record<StepId, StepState>,
  );
  const [improvedTerminalKey] = useState(0);

  const incidentState = createInitialLoadState(FINAL_LOAD_CONDITION);
  const improvedState = createInitialLoadState(FINAL_IMPROVED_CONDITION);

  function getStep(step: StepId): StepState {
    return stepStates[step] ?? { selected: null, submitted: false };
  }

  function updateStep(step: StepId, patch: Partial<StepState>) {
    setStepStates((prev) => ({
      ...prev,
      [step]: { ...getStep(step), ...patch },
    }));
  }

  function renderStep() {
    const ss = getStep(currentStep);

    if (currentStep === "inspect") {
      return (
        <div className="space-y-4">
          <p className="text-foreground text-sm font-semibold">
            Step 1: Initial Inspection
          </p>
          <p className="text-muted-foreground text-sm">
            You are paged at 02:14 AM. The monitoring alert says{" "}
            <span className="font-mono">load average: 4.44</span> on a 4-CPU
            host. Application response time is 1100 ms. What is your first
            assessment?
          </p>
          <div className="border-border bg-terminal text-terminal-foreground rounded border p-3 font-mono text-xs">
            <p className="text-terminal-foreground/50 mb-1">uptime</p>
            <p>{` 02:14:12 up 14 days,  6:18,  2 users,  load average: 4.44, 3.82, 2.91`}</p>
          </div>
          <StepOptions
            options={INSPECT_OPTIONS}
            selected={ss.selected}
            submitted={ss.submitted}
            onSelect={(key) => updateStep("inspect", { selected: key })}
          />
          {!ss.submitted ? (
            <Button
              size="sm"
              disabled={!ss.selected}
              onClick={() => updateStep("inspect", { submitted: true })}
            >
              Submit
            </Button>
          ) : (
            <div className="space-y-3">
              <div
                className={cn(
                  "rounded-lg border p-3",
                  ss.selected === "A"
                    ? "border-primary/40 bg-primary/5"
                    : "border-destructive/40 bg-destructive/5",
                )}
              >
                <p
                  className={cn(
                    "text-sm font-medium",
                    ss.selected === "A" ? "text-primary" : "text-destructive",
                  )}
                >
                  {ss.selected === "A" ? "Correct" : "Not quite"}
                </p>
                <p className="text-muted-foreground mt-1 text-sm">
                  {ss.selected === "A"
                    ? "Good start. High load does not automatically mean CPU saturation. You need to separate runnable vs blocked tasks and check I/O wait before concluding."
                    : "High load can come from either CPU-bound or I/O-bound work. The load number alone is not enough — you need to check cpu `wa` and D-state counts."}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setCurrentStep("commands")}
              >
                Continue →
              </Button>
            </div>
          )}
        </div>
      );
    }

    if (currentStep === "commands") {
      return (
        <div className="space-y-4">
          <p className="text-foreground text-sm font-semibold">
            Step 2: Choose Diagnostic Commands
          </p>
          <p className="text-muted-foreground text-sm">
            You need to find out whether the load comes from CPU work or from
            blocked I/O. Which commands give you the most direct evidence?
          </p>
          <TerminalSimulator
            systemLoadAndBottlenecks={FINAL_LOAD_CONDITION}
            suggestions={[
              { command: "vmstat", label: "vmstat" },
              { command: "vmstat 1 5", label: "vmstat 1 5" },
              { command: "mpstat", label: "mpstat" },
              { command: "mpstat -P ALL", label: "mpstat -P ALL" },
              { command: "iostat -x", label: "iostat -x" },
              { command: "ps aux --sort=-%cpu", label: "ps aux" },
              { command: "top", label: "top" },
            ]}
            suggestionsLabel="Run diagnostic commands"
          />
          <StepOptions
            options={COMMANDS_OPTIONS}
            selected={ss.selected}
            submitted={ss.submitted}
            onSelect={(key) => updateStep("commands", { selected: key })}
          />
          {!ss.submitted ? (
            <Button
              size="sm"
              disabled={!ss.selected}
              onClick={() => updateStep("commands", { submitted: true })}
            >
              Submit
            </Button>
          ) : (
            <div className="space-y-3">
              <div
                className={cn(
                  "rounded-lg border p-3",
                  ss.selected === "A"
                    ? "border-primary/40 bg-primary/5"
                    : "border-destructive/40 bg-destructive/5",
                )}
              >
                <p
                  className={cn(
                    "text-sm font-medium",
                    ss.selected === "A" ? "text-primary" : "text-destructive",
                  )}
                >
                  {ss.selected === "A" ? "Correct" : "Not quite"}
                </p>
                <p className="text-muted-foreground mt-1 text-sm">
                  {ss.selected === "A"
                    ? "`vmstat` gives you the r/b columns (runnable/blocked) and wa%. `mpstat` shows the per-CPU picture. `iostat -x` reveals disk util and await. These three together map the bottleneck type."
                    : "Start with `vmstat 1 5` for the r/b split and wa%, then `iostat -x` to see which device is under pressure. `free -h` alone cannot tell you if the problem is I/O-bound."}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setCurrentStep("interpret")}
              >
                Continue →
              </Button>
            </div>
          )}
        </div>
      );
    }

    if (currentStep === "interpret") {
      return (
        <div className="space-y-4">
          <p className="text-foreground text-sm font-semibold">
            Step 3: Interpret the Results
          </p>
          <p className="text-muted-foreground text-sm">
            You ran `vmstat 1 5` and `mpstat`. The output shows the values
            below. What do they tell you?
          </p>
          <div className="border-border bg-terminal text-terminal-foreground space-y-1 rounded border p-3 font-mono text-xs">
            <p className="text-terminal-foreground/50">vmstat snapshot:</p>
            <p> r b swpd free buff cache si so bi bo in cs us sy id wa st</p>
            <p>
              {" "}
              2 5 0 4300528 184320 1536000 0 0 2400 3800 1200 4800 20 8 34 38 0
            </p>
            <p className="text-terminal-foreground/50 mt-2">mpstat all:</p>
            <p> CPU %usr %nice %sys %iowait %irq %soft %steal %idle</p>
            <p> all 20.0 0.0 8.0 38.0 0.0 0.0 0.0 34.0</p>
          </div>
          <StepOptions
            options={INTERPRET_OPTIONS}
            selected={ss.selected}
            submitted={ss.submitted}
            onSelect={(key) => updateStep("interpret", { selected: key })}
          />
          {!ss.submitted ? (
            <Button
              size="sm"
              disabled={!ss.selected}
              onClick={() => updateStep("interpret", { submitted: true })}
            >
              Submit
            </Button>
          ) : (
            <div className="space-y-3">
              <div
                className={cn(
                  "rounded-lg border p-3",
                  ss.selected === "A"
                    ? "border-primary/40 bg-primary/5"
                    : "border-destructive/40 bg-destructive/5",
                )}
              >
                <p
                  className={cn(
                    "text-sm font-medium",
                    ss.selected === "A" ? "text-primary" : "text-destructive",
                  )}
                >
                  {ss.selected === "A" ? "Correct" : "Not quite"}
                </p>
                <p className="text-muted-foreground mt-1 text-sm">
                  {ss.selected === "A"
                    ? "Exactly. us=20% means CPUs are spending only 20% on user work. wa=38% means they spent much of their time waiting for I/O. The b=5 column confirms 5 tasks blocked."
                    : "D-state processes are uninterruptible sleep — waiting on I/O, not zombies. `us=20%` is not saturation. The key signals are `wa=38%` and b=5 blocked tasks."}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setCurrentStep("identify")}
              >
                Continue →
              </Button>
            </div>
          )}
        </div>
      );
    }

    if (currentStep === "identify") {
      return (
        <div className="space-y-4">
          <p className="text-foreground text-sm font-semibold">
            Step 4: Identify the Bottleneck
          </p>
          <p className="text-muted-foreground text-sm">
            You also ran `iostat -x`. Disk util is 72%, await is 68 ms, queue
            depth is 4.2. You confirm memory is healthy and network latency is 4
            ms. What is the bottleneck?
          </p>
          <StepOptions
            options={IDENTIFY_OPTIONS}
            selected={ss.selected}
            submitted={ss.submitted}
            onSelect={(key) => updateStep("identify", { selected: key })}
          />
          {!ss.submitted ? (
            <Button
              size="sm"
              disabled={!ss.selected}
              onClick={() => updateStep("identify", { submitted: true })}
            >
              Submit
            </Button>
          ) : (
            <div className="space-y-3">
              <div
                className={cn(
                  "rounded-lg border p-3",
                  ss.selected === "A"
                    ? "border-primary/40 bg-primary/5"
                    : "border-destructive/40 bg-destructive/5",
                )}
              >
                <p
                  className={cn(
                    "text-sm font-medium",
                    ss.selected === "A" ? "text-primary" : "text-destructive",
                  )}
                >
                  {ss.selected === "A" ? "Correct" : "Not quite"}
                </p>
                <p className="text-muted-foreground mt-1 text-sm">
                  {ss.selected === "A"
                    ? "Yes — disk util 72%, await 68 ms, queue 4.2 combined with 5 D-state tasks and high wa% clearly identifies a disk I/O bottleneck."
                    : "CPU us is only 20% — not saturated. Memory is healthy. Network latency is 4 ms — normal. The disk signals (util 72%, await 68 ms, wa 38%) point to I/O as the bottleneck."}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setCurrentStep("explain")}
              >
                Continue →
              </Button>
            </div>
          )}
        </div>
      );
    }

    if (currentStep === "explain") {
      return (
        <div className="space-y-4">
          <p className="text-foreground text-sm font-semibold">
            Step 5: Explain Load Average vs CPU Utilization
          </p>
          <p className="text-muted-foreground text-sm">
            Your colleague insists &ldquo;load above CPU count means CPU is
            saturated.&rdquo; How do you explain the difference?
          </p>
          <StepOptions
            options={EXPLAIN_OPTIONS}
            selected={ss.selected}
            submitted={ss.submitted}
            onSelect={(key) => updateStep("explain", { selected: key })}
          />
          {!ss.submitted ? (
            <Button
              size="sm"
              disabled={!ss.selected}
              onClick={() => updateStep("explain", { submitted: true })}
            >
              Submit
            </Button>
          ) : (
            <div className="space-y-3">
              <div
                className={cn(
                  "rounded-lg border p-3",
                  ss.selected === "A"
                    ? "border-primary/40 bg-primary/5"
                    : "border-destructive/40 bg-destructive/5",
                )}
              >
                <p
                  className={cn(
                    "text-sm font-medium",
                    ss.selected === "A" ? "text-primary" : "text-destructive",
                  )}
                >
                  {ss.selected === "A" ? "Correct" : "Not quite"}
                </p>
                <p className="text-muted-foreground mt-1 text-sm">
                  {ss.selected === "A"
                    ? "Correct. Load average is a queue of work waiting to run (R) or waiting for I/O (D). It is not a CPU utilization percentage. You must always check `wa` and blocked counts separately."
                    : "Load counts R (runnable) and D (blocked) tasks — not just CPU burn. You need to split the two signals with vmstat/mpstat to know which kind of load you have."}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setCurrentStep("recommend")}
              >
                Continue →
              </Button>
            </div>
          )}
        </div>
      );
    }

    if (currentStep === "recommend") {
      return (
        <div className="space-y-4">
          <p className="text-foreground text-sm font-semibold">
            Step 6: Recommend Action
          </p>
          <p className="text-muted-foreground text-sm">
            The backup-worker processes are driving the disk saturation. What is
            the right next action?
          </p>
          <StepOptions
            options={RECOMMEND_OPTIONS}
            selected={ss.selected}
            submitted={ss.submitted}
            onSelect={(key) => updateStep("recommend", { selected: key })}
          />
          {!ss.submitted ? (
            <Button
              size="sm"
              disabled={!ss.selected}
              onClick={() => updateStep("recommend", { submitted: true })}
            >
              Submit
            </Button>
          ) : (
            <div className="space-y-3">
              <div
                className={cn(
                  "rounded-lg border p-3",
                  ss.selected === "A"
                    ? "border-primary/40 bg-primary/5"
                    : "border-destructive/40 bg-destructive/5",
                )}
              >
                <p
                  className={cn(
                    "text-sm font-medium",
                    ss.selected === "A" ? "text-primary" : "text-destructive",
                  )}
                >
                  {ss.selected === "A" ? "Correct" : "Not quite"}
                </p>
                <p className="text-muted-foreground mt-1 text-sm">
                  {ss.selected === "A"
                    ? "Yes. The backup job is the workload causing the I/O burst. Rescheduling to off-peak hours, rate-limiting, or storage upgrade are all valid mitigations — better than adding CPUs or killing D-state tasks."
                    : "More CPUs won't help an I/O-bound workload. Killing D-state tasks is not the fix — they will keep blocking until the I/O completes. Address the root cause: the disk workload."}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setCurrentStep("improve")}
              >
                Continue →
              </Button>
            </div>
          )}
        </div>
      );
    }

    if (currentStep === "improve") {
      return (
        <div className="space-y-4">
          <p className="text-foreground text-sm font-semibold">
            Step 7: Simulated Improvement
          </p>
          <p className="text-muted-foreground text-sm">
            The backup has been rescheduled. The terminal below shows the host
            after the disk pressure is relieved. Explore the improved state.
          </p>
          <TerminalSimulator
            key={improvedTerminalKey}
            systemLoadAndBottlenecks={FINAL_IMPROVED_CONDITION}
            suggestions={[
              { command: "uptime", label: "uptime" },
              { command: "vmstat", label: "vmstat" },
              { command: "iostat -x", label: "iostat -x" },
              { command: "free -h", label: "free -h" },
              { command: "top", label: "top" },
            ]}
            suggestionsLabel="Verify the improvement"
          />
          <Button size="sm" onClick={() => setCurrentStep("verify")}>
            Continue to Verify →
          </Button>
        </div>
      );
    }

    if (currentStep === "verify") {
      return (
        <div className="space-y-4">
          <p className="text-foreground text-sm font-semibold">
            Step 8: Verify the Improvement
          </p>
          <p className="text-muted-foreground text-sm">
            Comparing the before and after snapshots, what confirms the
            bottleneck is resolved?
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div className="border-border bg-muted/40 space-y-1 rounded-lg border p-3">
              <p className="text-muted-foreground text-xs font-semibold">
                Before
              </p>
              <p className="font-mono text-xs">Load: 4.44 / 3.82 / 2.91</p>
              <p className="font-mono text-xs">wa: 38% · Blocked: 5</p>
              <p className="font-mono text-xs">Disk util: 72% · await: 68 ms</p>
              <p className="text-destructive font-mono text-xs">App: 1100 ms</p>
            </div>
            <div className="border-border bg-muted/40 space-y-1 rounded-lg border p-3">
              <p className="text-muted-foreground text-xs font-semibold">
                After
              </p>
              <p className="font-mono text-xs">
                Load: {incidentState.loadAvg[0].toFixed(2)} →{" "}
                {improvedState.loadAvg[0].toFixed(2)}
              </p>
              <p className="font-mono text-xs">
                wa: {improvedState.cpu.wa}% · Blocked:{" "}
                {improvedState.blockedTasks}
              </p>
              <p className="font-mono text-xs">
                Disk util: {improvedState.disk.utilPercent}% · await:{" "}
                {improvedState.disk.awaitMs} ms
              </p>
              <p className="text-primary font-mono text-xs">
                App: {improvedState.appResponseMs} ms
              </p>
            </div>
          </div>
          <div className="border-border bg-primary/5 border-l-primary rounded-r-lg border border-l-4 p-4">
            <p className="text-foreground text-sm font-medium">
              What to look for
            </p>
            <ul className="text-muted-foreground mt-2 list-disc space-y-1 pl-4 text-sm">
              <li>
                Load dropped below CPU count — the queue is no longer
                backlogged.
              </li>
              <li>I/O wait (`wa`) returned to a low level.</li>
              <li>Disk util and await are back to normal ranges.</li>
              <li>Blocked (D-state) task count returned to zero.</li>
              <li>Application response time recovered.</li>
            </ul>
          </div>
          <Button size="sm" onClick={() => setCurrentStep("complete")}>
            Complete Assessment →
          </Button>
        </div>
      );
    }

    if (currentStep === "complete") {
      const correctCount = (
        [
          "inspect",
          "commands",
          "interpret",
          "identify",
          "explain",
          "recommend",
        ] as StepId[]
      ).filter((step) => {
        const ss = getStep(step);
        return ss.submitted && ss.selected === "A";
      }).length;

      return (
        <div className="space-y-4">
          <div className="border-border bg-primary/5 rounded-lg border p-5 text-center">
            <p className="text-foreground font-heading text-lg font-semibold">
              Assessment Complete
            </p>
            <p className="text-muted-foreground mt-1 text-sm">
              You correctly identified {correctCount} of 6 diagnostic steps.
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-foreground text-sm font-medium">
              What you practised:
            </p>
            <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
              <li>Interpreting load average in context of CPU count</li>
              <li>
                Distinguishing CPU-bound vs I/O-bound load using `wa` and
                blocked counts
              </li>
              <li>
                Choosing the right diagnostic commands (`vmstat`, `mpstat`,
                `iostat -x`)
              </li>
              <li>Correlating D-state processes with disk await</li>
              <li>Explaining the load/CPU-util distinction clearly</li>
              <li>Recommending a targeted fix for the diagnosed bottleneck</li>
            </ul>
          </div>
        </div>
      );
    }

    return null;
  }

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="flex flex-wrap gap-2">
        {STEPS.filter((s) => s !== "complete").map((step, i) => {
          const isActive = currentStep === step;
          const isPast = STEPS.indexOf(currentStep) > i;
          return (
            <div
              key={step}
              className={cn(
                "rounded px-2.5 py-1 text-xs font-medium",
                isActive && "bg-primary text-primary-foreground",
                isPast && !isActive && "bg-primary/20 text-primary",
                !isActive && !isPast && "bg-muted text-muted-foreground",
              )}
            >
              {stepLabel(step)}
            </div>
          );
        })}
      </div>

      {/* Step content */}
      <div className="border-border bg-muted/30 space-y-5 rounded-lg border p-5">
        {renderStep()}
      </div>

      <Callout title="Simulated investigation">
        All commands, process tables, and metric values are fictional in-memory
        data. No real host data was read or any real commands executed.
      </Callout>
    </div>
  );
}
