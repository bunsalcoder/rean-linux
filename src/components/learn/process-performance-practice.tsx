"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  createInitialProcessPerformanceState,
  type ProcessConditionId,
  type SimulatedProcessPerformanceState,
} from "@/lib/simulate-process-performance";
import { cn } from "@/lib/utils";

type Option = {
  key: string;
  label: string;
};

type LabScenario = {
  id: string;
  title: string;
  conditionId: ProcessConditionId;
  symptoms: string;
  evidence: readonly string[];
  questions: readonly string[];
  question: string;
  hint: string;
  options: readonly Option[];
  correct: string;
  feedbackCorrect: string;
  feedbackIncorrect: string;
};

function metricLines(
  state: SimulatedProcessPerformanceState,
): readonly string[] {
  const topCpu = [...state.processes].sort((a, b) => b.cpu - a.cpu)[0];
  const topMem = [...state.processes].sort((a, b) => b.mem - a.mem)[0];
  return [
    `CPU us ${state.cpuUserPercent}% · sy ${state.cpuSystemPercent}% · id ${state.cpuIdlePercent}% · wa ${state.cpuIowaitPercent}%`,
    `Load ${state.loadAvg.map((v) => v.toFixed(2)).join(" / ")} · threads ${state.totalThreads}`,
    `States R ${state.runnableCount} · S ${state.sleepingCount} · D ${state.uninterruptibleCount} · Z ${state.zombieCount}`,
    `Memory avail ${state.memoryAvailableMiB} MiB · used ${state.memoryUsedMiB} MiB · swap ${state.swapUsedMiB} MiB`,
    `App response ${state.appResponseMs} ms`,
    topCpu
      ? `Top CPU: ${topCpu.command} pid ${topCpu.pid} ${topCpu.cpu.toFixed(1)}% [${topCpu.state}]`
      : "",
    topMem
      ? `Top MEM: ${topMem.command} pid ${topMem.pid} ${topMem.mem.toFixed(1)}% RSS ${topMem.rssMiB} MiB`
      : "",
    state.appNote,
  ].filter(Boolean);
}

const SCENARIOS: readonly LabScenario[] = [
  {
    id: "high-cpu",
    title: "Scenario 1 — High CPU Consumption",
    conditionId: "cpu-intensive",
    symptoms:
      "API latency jumped above 800 ms. Operators report one application process looks hot on the CPU charts.",
    evidence: [
      "`node` PID 2210 is in state R with about 92% CPU.",
      "Available memory still looks comfortable.",
      "Load rose with runnable work, not with I/O wait.",
    ],
    questions: [
      "Which process leads %CPU?",
      "Is the process runnable (R) or blocked?",
      "Does memory pressure explain the latency?",
    ],
    question: "What is the strongest process-level finding?",
    hint: "Sort by %CPU and read STAT together with available memory.",
    options: [
      {
        key: "A",
        label:
          "`node` dominates CPU while remaining runnable. Memory still has headroom, so investigate the compute workload first.",
      },
      {
        key: "B",
        label:
          "Zombie accumulation is the primary cause of the 800 ms latency.",
      },
      {
        key: "C",
        label: "Available memory under 700 MiB proves this is a RAM incident.",
      },
      {
        key: "D",
        label: "State D on backup-worker explains the entire outage.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "PID 2210 (`node`) is runnable and near 92% CPU while memory remains available. That pattern points at a CPU-heavy application path, not zombies or RAM exhaustion.",
    feedbackIncorrect:
      "Look at the hottest %CPU process and its state. Memory and zombies are not the loud signals in this snapshot.",
  },
  {
    id: "high-mem",
    title: "Scenario 2 — Memory-Intensive Process",
    conditionId: "memory-intensive",
    symptoms:
      "A Java service grows heavier over time. Responses slow while swap begins to appear.",
    evidence: [
      "`java` RSS climbs through the memory trend samples toward ~3120 MiB.",
      "VSZ is also very large compared with other processes.",
      "CPU is elevated but not pegged like a single hot loop.",
    ],
    questions: [
      "What are RSS and VSZ doing?",
      "Is available memory still comfortable?",
      "Would renice alone reclaim the heap?",
    ],
    question: "What should you investigate next?",
    hint: "Compare RSS growth with available memory and swap — not only %CPU.",
    options: [
      {
        key: "A",
        label:
          "Inspect `java` RSS/VSZ growth and heap behavior. Available memory is low and swap is in use — this is a memory-pressure lead.",
      },
      {
        key: "B",
        label: "Ignore RSS. Only %CPU matters for Java processes.",
      },
      {
        key: "C",
        label: "Kill every zombie first; memory charts are decorative.",
      },
      {
        key: "D",
        label: "Raise nice on nginx to shrink the JVM heap automatically.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "RSS and VSZ for `java` dominate, available memory is low, and swap is active. That is a memory investigation, not a priority tweak on an unrelated service.",
    feedbackIncorrect:
      "Read RSS, VSZ, available memory, and swap together. Priority changes will not reclaim a growing heap.",
  },
  {
    id: "zombies",
    title: "Scenario 3 — Zombie Processes",
    conditionId: "zombie-accumulation",
    symptoms:
      "Monitoring shows several zombie children. Someone suggests sending SIGKILL to each Z process.",
    evidence: [
      "Multiple `python-worker <defunct>` entries show state Z.",
      "Their PPID points at the living `python-worker` parent.",
      "CPU and memory look nearly normal; latency is only mildly affected.",
    ],
    questions: [
      "What does state Z mean?",
      "Who must reap the exited children?",
      "Does kill on the zombie reclaim the PID entry?",
    ],
    question: "What is the correct diagnostic reasoning?",
    hint: "Zombies have already exited. The parent must wait/reap them.",
    options: [
      {
        key: "A",
        label:
          "Zombies remain until the parent reaps them. Fix or restart the parent (`python-worker`); do not treat kill-on-zombie as the solution.",
      },
      {
        key: "B",
        label: "SIGKILL on each zombie always frees the PID immediately.",
      },
      {
        key: "C",
        label:
          "Zombies are runnable tasks that consume 100% CPU by definition.",
      },
      {
        key: "D",
        label: "Zombies prove the disk is full and must be reformatted.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "A zombie is an exited child waiting to be reaped. The parent still owns the responsibility. Signaling the zombie does not replace fixing the parent.",
    feedbackIncorrect:
      "State Z means the process already exited. Focus on the parent that failed to wait on its children.",
  },
  {
    id: "d-state",
    title: "Scenario 4 — Uninterruptible Sleep",
    conditionId: "uninterruptible-sleep",
    symptoms:
      "A process stays in D for a long stretch. Operators try kill repeatedly without progress.",
    evidence: [
      "`backup-worker` is in state D while wa is elevated.",
      "A postgres worker also shows D briefly.",
      "User CPU time is moderate — CPUs are waiting, not pegged on compute.",
    ],
    questions: [
      "What does D usually indicate?",
      "Why might kill appear ineffective?",
      "What resource should you inspect next?",
    ],
    question: "What is the right next step?",
    hint: "Pair STAT=D with I/O wait instead of assuming a normal kill path.",
    options: [
      {
        key: "A",
        label:
          "Treat D as a likely I/O wait. Investigate storage latency/queues instead of assuming the process can be terminated normally right away.",
      },
      {
        key: "B",
        label: "D means the process is idle forever and can be ignored.",
      },
      {
        key: "C",
        label: "Raise nice on the D-state process to unblock the disk.",
      },
      {
        key: "D",
        label: "D always means a zombie that needs SIGKILL.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Uninterruptible sleep often means the task is stuck in a kernel I/O wait. Signals may not help until the wait completes — look at the disk path.",
    feedbackIncorrect:
      "State D is not a zombie and nice will not finish the I/O. Follow the wait into storage evidence.",
  },
  {
    id: "background",
    title: "Scenario 5 — Excessive Background Workload",
    conditionId: "excessive-background",
    symptoms:
      "Several workers compete at once. Foreground API latency rises even though no single process is at 90%+ alone.",
    evidence: [
      "`backup-worker`, `python-worker`, `redis`, and `node` are all runnable.",
      "Combined CPU busy time is high and load exceeds logical CPU count.",
      "Nice values on the batch jobs are not protective in this snapshot.",
    ],
    questions: [
      "Is this one hot process or contention among many?",
      "How does load relate to runnable workers?",
      "Could scheduling priority reduce contention?",
    ],
    question: "How should you characterize the problem?",
    hint: "Look at how many processes are runnable together, not only the single top %CPU line.",
    options: [
      {
        key: "A",
        label:
          "Resource contention among several background workers. Identify overlapping workloads and scheduling priorities before scaling hardware blindly.",
      },
      {
        key: "B",
        label: "Only zombies matter when multiple processes are runnable.",
      },
      {
        key: "C",
        label: "Load above 1.0 always means the disk is failed.",
      },
      {
        key: "D",
        label: "If no process is at 99%, the system cannot be contended.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Multiple runnable workers share the CPUs. Contention can hurt latency without a single 99% process. Priorities and workload timing are part of the investigation.",
    feedbackIncorrect:
      "Sum the runnable workers and load. Contention is a many-process story here.",
  },
  {
    id: "threads",
    title: "Scenario 6 — High Thread Count",
    conditionId: "high-thread-count",
    symptoms:
      "A Java application creates hundreds of threads. Context switches soar and latency climbs.",
    evidence: [
      "`java` reports about 420 threads.",
      "Context-switch counts are far above the healthy baseline.",
      "System CPU time is elevated alongside user time.",
    ],
    questions: [
      "How do threads differ from processes here?",
      "Why can a high thread count hurt scheduling?",
      "Is %CPU alone enough?",
    ],
    question: "What is the key takeaway?",
    hint: "Thread count and context switches add overhead beyond a single %CPU reading.",
    options: [
      {
        key: "A",
        label:
          "An unusually large thread count can add scheduling and memory overhead. Inspect thread growth and context switches, not only a single %CPU number.",
      },
      {
        key: "B",
        label: "More threads always improve latency with no downside.",
      },
      {
        key: "C",
        label: "Thread count is identical to zombie count.",
      },
      {
        key: "D",
        label: "htop cannot show thread-related fields in any form.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Hundreds of threads increase scheduling work and memory cost. Pair thread count with context switches and response time.",
    feedbackIncorrect:
      "Look at the java thread count and context-switch spike. Extra threads are not free.",
  },
];

export function ProcessPerformancePractice() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState<Record<string, boolean>>({});

  const scenario = SCENARIOS[index]!;
  const state = createInitialProcessPerformanceState(scenario.conditionId);
  const isCorrect = selected === scenario.correct;

  function submit() {
    if (!selected || submitted) return;
    setSubmitted(true);
    if (!answered[scenario.id] && selected === scenario.correct) {
      setScore((value) => value + 1);
    }
    setAnswered((prev) => ({ ...prev, [scenario.id]: true }));
  }

  function go(nextIndex: number) {
    setIndex(nextIndex);
    setSelected(null);
    setShowHint(false);
    setSubmitted(false);
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Process troubleshooting lab
        </h3>
        <p className="text-muted-foreground text-sm">
          Six investigation scenarios with symptoms, simulated evidence,
          questions, optional hints, and feedback. Score: {score}/
          {SCENARIOS.length}.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((item, itemIndex) => (
          <Button
            key={item.id}
            type="button"
            size="sm"
            variant={index === itemIndex ? "default" : "outline"}
            onClick={() => go(itemIndex)}
          >
            {itemIndex + 1}
          </Button>
        ))}
      </div>

      <div className="border-border bg-muted/30 space-y-3 rounded-lg border p-4 text-sm">
        <p className="text-foreground font-medium">{scenario.title}</p>
        <p>
          <strong className="text-foreground">Symptoms:</strong>{" "}
          {scenario.symptoms}
        </p>
        <div>
          <p className="text-foreground font-medium">Evidence</p>
          <ul className="text-muted-foreground mt-1 list-disc space-y-1 pl-5">
            {scenario.evidence.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-foreground font-medium">Investigation questions</p>
          <ul className="text-muted-foreground mt-1 list-disc space-y-1 pl-5">
            {scenario.questions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <ul className="text-muted-foreground space-y-1 font-mono text-xs">
          {metricLines(state).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="text-muted-foreground text-[0.7rem] tracking-wide uppercase">
          Simulated process data — not from your host
        </p>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium">{scenario.question}</p>
        <ul className="space-y-2">
          {scenario.options.map((option) => {
            const isSelected = selected === option.key;
            const showResult = submitted && isSelected;
            return (
              <li key={option.key}>
                <button
                  type="button"
                  disabled={submitted}
                  onClick={() => setSelected(option.key)}
                  className={cn(
                    "border-border bg-background hover:bg-muted/40 flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                    "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                    isSelected &&
                      !submitted &&
                      "border-primary/50 bg-primary/5",
                    showResult &&
                      isCorrect &&
                      "border-green-600/40 bg-green-500/10",
                    showResult &&
                      !isCorrect &&
                      "border-destructive/40 bg-destructive/10",
                    submitted && "cursor-default",
                  )}
                >
                  <span className="font-mono text-xs">{option.key}.</span>
                  <span>{option.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setShowHint(true)}
          >
            Show hint
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!selected || submitted}
            onClick={submit}
          >
            Check answer
          </Button>
          {index < SCENARIOS.length - 1 ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => go(index + 1)}
            >
              Next scenario
            </Button>
          ) : null}
        </div>
        {showHint ? <Callout title="Hint">{scenario.hint}</Callout> : null}
        {submitted ? (
          <Callout title={isCorrect ? "Correct reasoning" : "Not quite"}>
            {isCorrect ? scenario.feedbackCorrect : scenario.feedbackIncorrect}
          </Callout>
        ) : null}
      </div>
    </div>
  );
}
