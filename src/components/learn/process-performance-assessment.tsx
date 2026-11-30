"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  createInitialProcessPerformanceState,
  FINAL_IMPROVED_CONDITION,
  FINAL_PROCESS_CONDITION,
  type SimulatedProcessPerformanceState,
} from "@/lib/simulate-process-performance";
import { cn } from "@/lib/utils";

type StepId =
  | "inspect"
  | "hot"
  | "states"
  | "memory"
  | "tree"
  | "contention"
  | "recommend"
  | "improve"
  | "verify"
  | "complete";

const HOT_OPTIONS = [
  {
    key: "A",
    label:
      "`node` PID 2210 is runnable at about 92% CPU. That is the unusual process-level signal.",
    correct: true,
  },
  {
    key: "B",
    label: "Every process is idle. Only swap activity looks abnormal.",
    correct: false,
  },
  {
    key: "C",
    label: "`sshd` at 0.1% CPU is the dominant consumer.",
    correct: false,
  },
  {
    key: "D",
    label: "Zombie count above 10 is the primary finding in this incident.",
    correct: false,
  },
] as const;

const STATE_OPTIONS = [
  {
    key: "A",
    label:
      "`node` is in state R (runnable/running). That fits a compute-heavy workload still on the CPU, not a D-state I/O stall or a zombie.",
    correct: true,
  },
  {
    key: "B",
    label: "State R always means the process already exited.",
    correct: false,
  },
  {
    key: "C",
    label: "State R proves the disk is full.",
    correct: false,
  },
  {
    key: "D",
    label: "State R is identical to state Z.",
    correct: false,
  },
] as const;

const MEMORY_OPTIONS = [
  {
    key: "A",
    label:
      "Available memory still looks comfortable and swap is unused. Memory is not the primary bottleneck in this snapshot.",
    correct: true,
  },
  {
    key: "B",
    label:
      "Available memory under 700 MiB with heavy swap proves RAM exhaustion is the cause.",
    correct: false,
  },
  {
    key: "C",
    label: "RSS for java above 3000 MiB is the loudest signal here.",
    correct: false,
  },
  {
    key: "D",
    label: "Memory metrics are irrelevant whenever %CPU is above 5%.",
    correct: false,
  },
] as const;

const TREE_OPTIONS = [
  {
    key: "A",
    label:
      "`node` is a direct child of systemd in this lab. The hot work is in that application process itself, not a swarm of child workers under it.",
    correct: true,
  },
  {
    key: "B",
    label: "All CPU must come from nginx workers because they share a master.",
    correct: false,
  },
  {
    key: "C",
    label: "Parent/child links never matter for performance triage.",
    correct: false,
  },
  {
    key: "D",
    label: "The hot process must be PID 1 because systemd owns everything.",
    correct: false,
  },
] as const;

const CONTENTION_OPTIONS = [
  {
    key: "A",
    label:
      "One process dominates CPU. Other services are comparatively quiet, so this is not a many-worker background pile-up in this particular incident.",
    correct: true,
  },
  {
    key: "B",
    label:
      "backup, python, redis, and node are all near 25% and equally to blame.",
    correct: false,
  },
  {
    key: "C",
    label: "Only zombies create load average changes.",
    correct: false,
  },
  {
    key: "D",
    label: "Contention can be ruled out without reading the process list.",
    correct: false,
  },
] as const;

const RECOMMEND_OPTIONS = [
  {
    key: "A",
    label:
      "Profile or inspect the `node` workload that keeps the process on CPU. Confirm with sorted `ps`/`top`, then decide whether code, traffic, or capacity is wrong — do not invent a disk failure the metrics do not show.",
    correct: true,
  },
  {
    key: "B",
    label: "Replace the disk first. Any slow API means storage is broken.",
    correct: false,
  },
  {
    key: "C",
    label:
      "SIGKILL every zombie even though none are present in this incident.",
    correct: false,
  },
  {
    key: "D",
    label: "Add swap only. High %CPU always means RAM is exhausted.",
    correct: false,
  },
] as const;

const IMPROVE_OPTIONS = [
  {
    key: "A",
    label:
      "Simulated improvement: reduce the runaway `node` compute loop / scale the app path, then re-check %CPU, load, and response time on a healthier snapshot.",
    correct: true,
  },
  {
    key: "B",
    label: "Format /var/backups even though disk wait is not the lead signal.",
    correct: false,
  },
  {
    key: "C",
    label:
      "Lower nice on backup-worker only and declare victory without rechecking node.",
    correct: false,
  },
  {
    key: "D",
    label: "Ignore verification — any change is an improvement.",
    correct: false,
  },
] as const;

const VERIFY_COMMANDS = [
  "ps aux",
  "ps aux --sort=-%cpu",
  "ps -ef",
  "top",
  "htop",
  "pstree",
  "pgrep node",
  "pidof node",
  "ps -p 2210",
] as const;

function MetricBrief({ state }: { state: SimulatedProcessPerformanceState }) {
  const top = [...state.processes].sort((a, b) => b.cpu - a.cpu).slice(0, 5);
  return (
    <div className="border-border bg-muted/30 space-y-3 rounded-lg border p-4 text-sm">
      <p className="text-foreground font-medium">
        Simulated investigation brief — proc-lab
      </p>
      <p>
        <strong className="text-foreground">User-reported symptoms:</strong>{" "}
        Application responses slowed to about {state.appResponseMs} ms with
        intermittent resource exhaustion reports. CPU charts look busy; memory
        graphs are less dramatic.
      </p>
      <ul className="text-muted-foreground space-y-1 font-mono text-xs">
        <li>
          CPU us {state.cpuUserPercent}% · sy {state.cpuSystemPercent}% · id{" "}
          {state.cpuIdlePercent}% · wa {state.cpuIowaitPercent}%
        </li>
        <li>
          Load {state.loadAvg.map((v) => v.toFixed(2)).join(" / ")} · threads{" "}
          {state.totalThreads}
        </li>
        <li>
          States R {state.runnableCount} · S {state.sleepingCount} · D{" "}
          {state.uninterruptibleCount} · Z {state.zombieCount}
        </li>
        <li>
          Memory avail {state.memoryAvailableMiB} / {state.memoryTotalMiB} MiB ·
          swap {state.swapUsedMiB} MiB
        </li>
        {top.map((process) => (
          <li key={process.pid}>
            {process.command} pid {process.pid} ppid {process.ppid} [
            {process.state}] cpu {process.cpu.toFixed(1)}% mem{" "}
            {process.mem.toFixed(1)}% nice {process.nice} thr {process.threads}{" "}
            css {process.contextSwitches}
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground text-[0.7rem] tracking-wide uppercase">
        All metrics simulated — not from your host
      </p>
    </div>
  );
}

function OptionList({
  options,
  selected,
  onToggle,
}: {
  options: readonly { key: string; label: string; correct: boolean }[];
  selected: string | null;
  onToggle: (key: string) => void;
}) {
  return (
    <ul className="space-y-2">
      {options.map((option) => {
        const isSelected = selected === option.key;
        return (
          <li key={option.key}>
            <button
              type="button"
              onClick={() => onToggle(option.key)}
              className={cn(
                "border-border bg-background hover:bg-muted/40 flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                isSelected && "border-primary/50 bg-primary/5",
              )}
            >
              <span className="text-muted-foreground font-mono text-xs font-medium">
                {option.key}.
              </span>
              <span>{option.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function normalizeCommand(command: string): string {
  return command.trim().replace(/\s+/g, " ").toLowerCase();
}

export function ProcessPerformanceAssessment() {
  const [step, setStep] = useState<StepId>("inspect");
  const [hotAns, setHotAns] = useState<string | null>(null);
  const [stateAns, setStateAns] = useState<string | null>(null);
  const [memoryAns, setMemoryAns] = useState<string | null>(null);
  const [treeAns, setTreeAns] = useState<string | null>(null);
  const [contentionAns, setContentionAns] = useState<string | null>(null);
  const [recommendAns, setRecommendAns] = useState<string | null>(null);
  const [improveAns, setImproveAns] = useState<string | null>(null);
  const [checkedCommands, setCheckedCommands] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [incidentState] = useState<SimulatedProcessPerformanceState>(() =>
    createInitialProcessPerformanceState(FINAL_PROCESS_CONDITION),
  );
  const [verifyCondition, setVerifyCondition] = useState(
    FINAL_PROCESS_CONDITION,
  );
  const [terminalKey, setTerminalKey] = useState(0);

  const improved = createInitialProcessPerformanceState(
    FINAL_IMPROVED_CONDITION,
  );
  const verified = checkedCommands.some((command) =>
    VERIFY_COMMANDS.some((item) => normalizeCommand(item) === command),
  );

  function advanceSingle(
    selected: string | null,
    options: readonly { key: string; correct: boolean }[],
    next: StepId,
    missMessage: string,
  ) {
    const correct = options.find((option) => option.correct)?.key;
    if (selected === correct) {
      setFeedback(null);
      setStep(next);
      return;
    }
    setFeedback(missMessage);
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Practical process investigation
        </h3>
        <p className="text-muted-foreground text-sm">
          A fictional application server is slow with intermittent resource
          exhaustion. Follow the process evidence. Do not force a process
          diagnosis if the numbers point elsewhere — in this incident they point
          at a hot application process.
        </p>
      </div>

      <MetricBrief state={incidentState} />

      {step === "inspect" ? (
        <div className="space-y-3">
          <p className="text-sm">
            Step 1 — Inspect the process list. Note PID/PPID, STAT, %CPU, %MEM,
            nice, threads, and context switches. Continue when you can name the
            main application processes (`nginx`, `postgres`, `node`, `java`,
            `redis`, workers).
          </p>
          <Button type="button" onClick={() => setStep("hot")}>
            Continue to resource-intensive processes
          </Button>
        </div>
      ) : null}

      {step === "hot" ? (
        <div className="space-y-3">
          <p className="text-foreground font-medium">
            Step 2 — Identify unusually resource-intensive processes
          </p>
          <OptionList
            options={HOT_OPTIONS}
            selected={hotAns}
            onToggle={setHotAns}
          />
          <Button
            type="button"
            disabled={!hotAns}
            onClick={() =>
              advanceSingle(
                hotAns,
                HOT_OPTIONS,
                "states",
                "Sort by %CPU. `node` near 92% is the outlier. Zombies and idle sshd are not.",
              )
            }
          >
            Confirm the hot process
          </Button>
        </div>
      ) : null}

      {step === "states" ? (
        <div className="space-y-3">
          <p className="text-foreground font-medium">
            Step 3 — Interpret process states
          </p>
          <OptionList
            options={STATE_OPTIONS}
            selected={stateAns}
            onToggle={setStateAns}
          />
          <Button
            type="button"
            disabled={!stateAns}
            onClick={() =>
              advanceSingle(
                stateAns,
                STATE_OPTIONS,
                "memory",
                "`node` is R — runnable/running — which matches a CPU-bound application path.",
              )
            }
          >
            Confirm the state reading
          </Button>
        </div>
      ) : null}

      {step === "memory" ? (
        <div className="space-y-3">
          <p className="text-foreground font-medium">
            Step 4 — Investigate memory consumption
          </p>
          <OptionList
            options={MEMORY_OPTIONS}
            selected={memoryAns}
            onToggle={setMemoryAns}
          />
          <Button
            type="button"
            disabled={!memoryAns}
            onClick={() =>
              advanceSingle(
                memoryAns,
                MEMORY_OPTIONS,
                "tree",
                "Available memory is still comfortable and swap is unused. Do not invent a RAM incident the brief does not show.",
              )
            }
          >
            Confirm the memory reading
          </Button>
        </div>
      ) : null}

      {step === "tree" ? (
        <div className="space-y-3">
          <p className="text-foreground font-medium">
            Step 5 — Examine parent-child relationships
          </p>
          <OptionList
            options={TREE_OPTIONS}
            selected={treeAns}
            onToggle={setTreeAns}
          />
          <Button
            type="button"
            disabled={!treeAns}
            onClick={() =>
              advanceSingle(
                treeAns,
                TREE_OPTIONS,
                "contention",
                "In this lab `node` sits under systemd without a fan-out of hot children. The expensive work is in that process.",
              )
            }
          >
            Confirm the hierarchy reading
          </Button>
        </div>
      ) : null}

      {step === "contention" ? (
        <div className="space-y-3">
          <p className="text-foreground font-medium">
            Step 6 — Identify potential resource contention
          </p>
          <OptionList
            options={CONTENTION_OPTIONS}
            selected={contentionAns}
            onToggle={setContentionAns}
          />
          <Button
            type="button"
            disabled={!contentionAns}
            onClick={() =>
              advanceSingle(
                contentionAns,
                CONTENTION_OPTIONS,
                "recommend",
                "One process dominates. That is different from the excessive-background scenario where several workers share the CPUs.",
              )
            }
          >
            Confirm the contention reading
          </Button>
        </div>
      ) : null}

      {step === "recommend" ? (
        <div className="space-y-3">
          <p className="text-foreground font-medium">
            Step 7 — Recommend an appropriate investigation
          </p>
          <OptionList
            options={RECOMMEND_OPTIONS}
            selected={recommendAns}
            onToggle={setRecommendAns}
          />
          <Button
            type="button"
            disabled={!recommendAns}
            onClick={() =>
              advanceSingle(
                recommendAns,
                RECOMMEND_OPTIONS,
                "improve",
                "Follow the hot `node` process. The brief does not support a disk-first or zombie-first story.",
              )
            }
          >
            Confirm the investigation plan
          </Button>
        </div>
      ) : null}

      {step === "improve" ? (
        <div className="space-y-3">
          <p className="text-foreground font-medium">
            Step 8 — Select a simulated improvement
          </p>
          <OptionList
            options={IMPROVE_OPTIONS}
            selected={improveAns}
            onToggle={setImproveAns}
          />
          <Button
            type="button"
            disabled={!improveAns}
            onClick={() => {
              const correct = IMPROVE_OPTIONS.find(
                (option) => option.correct,
              )?.key;
              if (improveAns === correct) {
                setFeedback(null);
                setVerifyCondition(FINAL_IMPROVED_CONDITION);
                setTerminalKey((value) => value + 1);
                setCheckedCommands([]);
                setStep("verify");
                return;
              }
              setFeedback(
                "Choose the improvement that addresses the runaway node compute path, then verify on a healthier snapshot.",
              );
            }}
          >
            Apply simulated improvement
          </Button>
        </div>
      ) : null}

      {step === "verify" || step === "complete" ? (
        <div className="space-y-3">
          <p className="text-foreground font-medium">
            Step 9 — Verify the resulting system condition
          </p>
          <p className="text-muted-foreground text-sm">
            After the simulated improvement, the host returns toward a healthy
            process profile (response about {improved.appResponseMs} ms, quieter
            CPU). Confirm with process commands.
          </p>
          <div className="border-border bg-background rounded-lg border p-3 text-sm">
            <p className="text-foreground font-medium">
              {verifyCondition === FINAL_IMPROVED_CONDITION
                ? "Healthy post-improvement snapshot"
                : "Incident snapshot still loaded"}
            </p>
            <p className="text-muted-foreground text-xs">
              {verifyCondition === FINAL_IMPROVED_CONDITION
                ? improved.interpretation
                : incidentState.interpretation}
            </p>
          </div>
          <TerminalSimulator
            key={terminalKey}
            title="proc-lab"
            processPerformance={verifyCondition}
            suggestions={[
              { command: "ps aux --sort=-%cpu", label: "ps aux" },
              { command: "top", label: "top" },
              { command: "pstree", label: "pstree" },
              { command: "pgrep node", label: "pgrep node" },
              { command: "ps -p 2210", label: "ps -p 2210" },
              { command: "help", label: "help" },
            ]}
            suggestionsLabel="Verify with commands"
            onCommandRun={(command) => {
              const normalized = normalizeCommand(command);
              if (
                VERIFY_COMMANDS.some(
                  (item) => normalizeCommand(item) === normalized,
                )
              ) {
                setCheckedCommands((prev) =>
                  prev.includes(normalized) ? prev : [...prev, normalized],
                );
              }
            }}
          />
          {step === "verify" ? (
            <Button
              type="button"
              disabled={!verified}
              onClick={() => setStep("complete")}
            >
              Mark conclusion verified
            </Button>
          ) : null}
          {!verified ? (
            <p className="text-muted-foreground text-sm">
              Run a verification command above to unlock completion.
            </p>
          ) : null}
        </div>
      ) : null}

      {step === "complete" ? (
        <Callout title="Investigation complete">
          <p>
            The simulated evidence supports a CPU-intensive `node` process as
            the primary lead. Memory remained available, zombies were not
            present, and I/O wait was not the dominant CPU column. Parent/child
            inspection showed the cost inside that application process rather
            than a fan-out of workers.
          </p>
          <p className="mt-2">
            After the simulated improvement, process CPU and response time
            return toward a healthy baseline. Always re-check the numbers — and
            if a future incident shows disk wait, RAM exhaustion, or network
            loss, follow that evidence instead of forcing a process story.
          </p>
        </Callout>
      ) : null}

      {feedback ? (
        <Callout title="Check the evidence">
          <p>{feedback}</p>
        </Callout>
      ) : null}
    </div>
  );
}
