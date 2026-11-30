"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  createInitialLoadState,
  loadMetricStatus,
  type LoadConditionId,
  type SimulatedLoadState,
} from "@/lib/simulate-system-load-and-bottlenecks";
import { cn } from "@/lib/utils";

type Option = {
  key: string;
  label: string;
};

type PracticeScenario = {
  id: string;
  title: string;
  conditionId: LoadConditionId;
  symptoms: string;
  evidence: readonly string[];
  questions: readonly string[];
  question: string;
  hint: string;
  options: readonly Option[];
  correct: string;
  feedbackCorrect: string;
  feedbackIncorrect: string;
  nextStep: string;
};

function metricLines(state: SimulatedLoadState): readonly string[] {
  const topCpu = [...state.processes].sort(
    (a, b) => b.cpuPercent - a.cpuPercent,
  )[0];
  const dCount = state.processes.filter((p) => p.state === "D").length;
  return [
    `Load avg: ${state.loadAvg.map((v) => v.toFixed(2)).join(" / ")} (${state.logicalCpus} CPUs)`,
    `CPU us ${state.cpu.us}% · sy ${state.cpu.sy}% · id ${state.cpu.id}% · wa ${state.cpu.wa}%`,
    `Runnable ${state.runnableTasks} · Blocked (D) ${state.blockedTasks}`,
    `Memory avail ${state.memory.availMiB} MiB · swap used ${state.memory.swapUsedMiB} MiB`,
    `Disk util ${state.disk.utilPercent}% · await ${state.disk.awaitMs} ms · queue ${state.disk.queueDepth.toFixed(1)}`,
    `Net latency ${state.network.latencyMs} ms · loss ${state.network.packetLossPercent}%`,
    `App response ${state.appResponseMs} ms`,
    topCpu
      ? `Top CPU: ${topCpu.command} (${topCpu.pid}) ${topCpu.cpuPercent.toFixed(1)}% [${topCpu.state}]`
      : "",
    dCount > 0 ? `D-state processes: ${dCount}` : "",
    state.memory.swapInKBs > 0
      ? `Swap in ${state.memory.swapInKBs} kB/s · out ${state.memory.swapOutKBs} kB/s`
      : "",
  ].filter(Boolean);
}

const SCENARIOS: readonly PracticeScenario[] = [
  {
    id: "cpu-bound",
    title: "Investigation A — CPU-Bound Saturation",
    conditionId: "cpu-saturation",
    symptoms:
      "Users report API responses are very slow (around 850 ms). The on-call engineer notices the load average is well above the CPU count.",
    evidence: [
      "Load 5.82 on a 4-CPU host.",
      "CPU us is 86%; id is only 5%.",
      "I/O wait is 2%; runnableTasks is 7.",
      "`node` PID 2210 shows state R and over 91% CPU.",
      "Memory available is comfortable; no swap activity.",
    ],
    questions: [
      "Is load high because of compute or because of I/O?",
      "Which process is leading CPU consumption?",
      "Would adding more swap help here?",
    ],
    question: "What is the primary finding, and what should you investigate?",
    hint: "Look at CPU `us` vs `wa`, and cross-check runnable count with D-state count.",
    options: [
      {
        key: "A",
        label:
          "`node` is consuming almost all CPU (us 86%) and the runnable queue is long. This is compute-bound saturation — investigate the application code path.",
      },
      {
        key: "B",
        label:
          "I/O wait at 2% is the dominant signal. The backup worker is blocking everything.",
      },
      {
        key: "C",
        label:
          "Memory is nearly exhausted and swap is driving load. Add more RAM.",
      },
      {
        key: "D",
        label: "Network latency is causing the slowness — check the uplink.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. High `us` (86%) with a long runnable queue (7) and low `wa` (2%) points directly at CPU saturation from a compute-heavy workload. Memory is healthy, so RAM is not the issue.",
    feedbackIncorrect:
      "Look at `us` versus `wa`. When `us` is high and `wa` is low, CPUs are busy computing, not waiting for I/O. Memory and network are within normal ranges here.",
    nextStep:
      "Next: profile the `node` process, look for tight compute loops or blocking synchronous operations.",
  },
  {
    id: "io-bound",
    title: "Investigation B — I/O-Wait Induced Load",
    conditionId: "io-wait-load",
    symptoms:
      "Load average is above the CPU count. A colleague says 'CPU must be saturated'. You pull `vmstat` and see something interesting.",
    evidence: [
      "Load 4.44 on a 4-CPU host.",
      "CPU us is 20%; wa is 38%.",
      "5 blocked (D-state) tasks — postgres workers and backup-worker.",
      "Disk util 72%; await 68 ms.",
      "Memory is comfortable; no swap activity.",
    ],
    questions: [
      "Is CPU actually saturated?",
      "Why is load high if CPU is not busy?",
      "What do D-state tasks indicate?",
    ],
    question:
      "Your colleague says 'CPU must be saturated'. What does the evidence show?",
    hint: "High load does not always mean high CPU utilization. Look at `wa` and the blocked task count.",
    options: [
      {
        key: "A",
        label:
          "CPU is not saturated — us is only 20%. Load is elevated by I/O-wait: 5 D-state tasks are blocked on disk, and that blocked work inflates load average.",
      },
      {
        key: "B",
        label:
          "Your colleague is right. Load above CPU count always means CPU is pegged.",
      },
      {
        key: "C",
        label:
          "Swap activity is the root cause. Reduce memory usage to fix it.",
      },
      {
        key: "D",
        label:
          "Network latency is making the processes wait and inflating load.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Load counts runnable AND blocked tasks. When `wa` is 38% and 5 tasks are in state D, load is high because of I/O blocking, not CPU saturation. This is a critical distinction.",
    feedbackIncorrect:
      "Load average includes blocked (D-state) tasks, not just runnable ones. High load with low CPU us and high `wa` means the system is waiting on I/O, not burning compute cycles.",
    nextStep:
      "Next: investigate with `iostat -x` to find the saturated device, then check what workload is driving it.",
  },
  {
    id: "memory-pressure",
    title: "Investigation C — Memory Pressure",
    conditionId: "memory-pressure",
    symptoms:
      "Application responses are around 640 ms and degrading gradually. Memory available was comfortable this morning but has been shrinking.",
    evidence: [
      "Memory available: 420 MiB (from ~4600 MiB this morning).",
      "Swap used: 580 MiB; si 182 kB/s; so 94 kB/s.",
      "`java` RSS is 3100 MiB — far above any other process.",
      "CPU us 26%; wa 7% — CPU is not the bottleneck.",
      "Disk util elevated slightly (32%) from swap paging.",
    ],
    questions: [
      "Is CPU saturation causing the slowness?",
      "What do `si` and `so` tell you?",
      "Why is disk I/O elevated even though there is no explicit heavy write workload?",
    ],
    question: "What is driving the application slowdown?",
    hint: "Look at si/so and correlate memory trend with disk util.",
    options: [
      {
        key: "A",
        label:
          "Memory exhaustion is the root cause. `java` has leaked heap until swap is in use, forcing the kernel to page — that disk I/O elevates await and slows the app.",
      },
      {
        key: "B",
        label:
          "CPU at 26% is the bottleneck. The Java process needs more cores.",
      },
      {
        key: "C",
        label:
          "Disk is saturated from application writes. Optimize the write path.",
      },
      {
        key: "D",
        label: "Network packet loss is degrading latency. Check the switch.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Available memory is nearly gone, si/so show active swap paging, and the disk util elevation comes from that paging — not from application I/O. Fixing the memory leak is the right next step.",
    feedbackIncorrect:
      "CPU is under 30% — not the bottleneck. Disk util is elevated but it is a symptom of swap paging, not the cause. The chain is: memory leak → swap → disk paging → slow app.",
    nextStep:
      "Next: identify the heap leak in `java` (heap dump / GC metrics). Consider a temporary service restart to restore available memory while you investigate.",
  },
  {
    id: "network-latency",
    title: "Investigation D — Network Latency",
    conditionId: "network-latency",
    symptoms:
      "Users report slow responses (~1200 ms). CPU, memory, and disk dashboards all look green. Load is low.",
    evidence: [
      "Load 0.84; CPU us 12%; id 83%.",
      "Memory avail 4500 MiB; no swap.",
      "Disk util 7%; await 2 ms.",
      "Network latency: 280 ms with 1.2% packet loss.",
      "App response: 1200 ms despite healthy host.",
    ],
    questions: [
      "If host resources are healthy, why is the app slow?",
      "What does packet loss imply for TCP connections?",
      "Which metric here is the anomaly?",
    ],
    question: "Host resources look healthy. What is the actual bottleneck?",
    hint: "Check the network metrics — look at latency and packet loss.",
    options: [
      {
        key: "A",
        label:
          "Network path latency (280 ms) and packet loss (1.2%) are the bottleneck. Every round-trip is expensive — investigate the upstream network path, not the host.",
      },
      {
        key: "B",
        label:
          "CPU at 12% is high enough to explain 1200 ms responses. Scale up compute.",
      },
      {
        key: "C",
        label:
          "Memory at 4500 MiB available is too low. Add RAM to fix the slowness.",
      },
      {
        key: "D",
        label: "Disk await at 2 ms is causing the application bottleneck.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. When host resources are healthy, look further — network latency and packet loss explain slow responses. Tools like `ping`, traceroute, or checking CDN/upstream connectivity are the next step.",
    feedbackIncorrect:
      "CPU 12%, memory 4500 MiB available, disk await 2 ms — all healthy. The only anomaly is network: 280 ms latency with 1.2% packet loss. That explains the 1200 ms response time.",
    nextStep:
      "Next: investigate the network path (ping to upstream endpoints, check for packet loss on the route, review network equipment logs).",
  },
  {
    id: "app-dependency",
    title: "Investigation E — Application Dependency",
    conditionId: "app-dependency",
    symptoms:
      "Application is very slow (1400 ms). The host looks completely healthy across all resource dimensions.",
    evidence: [
      "Load 0.92; CPU us 14%.",
      "Memory avail 4480 MiB; no swap.",
      "Disk util 6%; await 2 ms.",
      "Network latency 4 ms; 0% packet loss.",
      "Dependency (database) response: 1240 ms.",
    ],
    questions: [
      "If all host metrics are within normal ranges, where is the slowness coming from?",
      "What would you check next?",
    ],
    question: "Host metrics are all healthy. Why is the application slow?",
    hint: "Host resources only tell you about the host itself — not about services it depends on.",
    options: [
      {
        key: "A",
        label:
          "The database dependency is responding in 1240 ms. The application is waiting on the dependency, not consuming host resources. Investigate the database, not the host.",
      },
      {
        key: "B",
        label: "CPU at 14% is the latency source. Tune the kernel scheduler.",
      },
      {
        key: "C",
        label: "Disk await at 2 ms is causing the bottleneck. Upgrade storage.",
      },
      {
        key: "D",
        label:
          "Load at 0.92 on 4 CPUs means the system is saturated. Add more CPUs.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Host resources can be perfectly healthy while the application is slow because a dependency (database, external API) is slow. This is why investigation should always include dependency health, not just host metrics.",
    feedbackIncorrect:
      "All host metrics are within normal ranges. The latency must come from somewhere the host metrics do not capture — the upstream dependency. Investigating the database is the logical next step.",
    nextStep:
      "Next: investigate the database — slow query log, connection pool saturation, DB server resources.",
  },
  {
    id: "mixed",
    title: "Investigation F — Mixed Bottleneck",
    conditionId: "mixed-bottleneck",
    symptoms:
      "Multiple metrics are red. Load is well above CPU count, disk is very busy, memory is almost gone, and the app is at 1800 ms.",
    evidence: [
      "Load 4.88; CPU us 28%; wa 40%.",
      "Memory avail 240 MiB; swap used 1240 MiB; si 480 kB/s; so 210 kB/s.",
      "Disk util 82%; await 94 ms.",
      "`java` RSS 3380 MiB, dominating memory.",
      "4 D-state processes (blocked).",
    ],
    questions: [
      "Which metric deteriorated first?",
      "Why is disk so busy if there is no write-heavy application workload?",
      "What is the root cause vs. what are the downstream symptoms?",
    ],
    question:
      "Several resources look bad. What is the root cause, and which symptoms follow from it?",
    hint: "Find the metric that explains the others. Memory exhaustion can cascade into disk and load issues.",
    options: [
      {
        key: "A",
        label:
          "Memory exhaustion (`java` leak) is the root cause. Swap paging inflates disk I/O and await, blocked paging tasks raise load average. Fix the memory leak first.",
      },
      {
        key: "B",
        label:
          "Disk saturation is the root cause. Increase disk IOPS to fix memory and load.",
      },
      {
        key: "C",
        label:
          "CPU at 28% is saturating all 4 cores and causing everything else.",
      },
      {
        key: "D",
        label:
          "Network packet loss is cascading into memory and disk pressure.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Memory exhaustion is the primary bottleneck. Swap paging drives disk I/O up, which causes processes to wait (D-state), which inflates load average. Fix the root cause (memory leak) before treating symptoms.",
    feedbackIncorrect:
      "Disk is busy — but only because swap paging is forcing the kernel to page out. Disk saturation is a downstream effect. Memory is the signal that appeared first and explains the cascade.",
    nextStep:
      "Next: restart the leaking `java` service to recover memory, then investigate the heap growth path to prevent recurrence.",
  },
];

type ScenarioState = {
  selected: string | null;
  submitted: boolean;
  expanded: boolean;
};

export function SystemLoadAndBottlenecksPractice() {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [scenarioStates, setScenarioStates] = useState<
    Record<string, ScenarioState>
  >({});

  const scenario = SCENARIOS[scenarioIndex]!;
  const metricState = createInitialLoadState(scenario.conditionId);
  const sc = scenarioStates[scenario.id] ?? {
    selected: null,
    submitted: false,
    expanded: false,
  };

  function getState(id: string): ScenarioState {
    return (
      scenarioStates[id] ?? {
        selected: null,
        submitted: false,
        expanded: false,
      }
    );
  }

  function updateState(id: string, patch: Partial<ScenarioState>) {
    setScenarioStates((prev) => ({
      ...prev,
      [id]: { ...getState(id), ...patch },
    }));
  }

  const isCorrect = sc.selected === scenario.correct;
  const lines = metricLines(metricState);

  return (
    <div className="space-y-6">
      {/* Scenario nav */}
      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((s, i) => {
          const ss = getState(s.id);
          const done = ss.submitted;
          const correct = ss.selected === s.correct;
          return (
            <Button
              key={s.id}
              variant={scenarioIndex === i ? "default" : "outline"}
              size="sm"
              onClick={() => setScenarioIndex(i)}
              className={cn(
                done && correct && "border-primary/60",
                done && !correct && "border-destructive/60",
              )}
            >
              {s.title.split("—")[0]!.trim()}
            </Button>
          );
        })}
      </div>

      {/* Scenario */}
      <div className="border-border bg-muted/30 space-y-5 rounded-lg border p-5">
        <div>
          <p className="text-foreground font-heading text-base font-semibold">
            {scenario.title}
          </p>
          <p className="text-muted-foreground mt-1 text-sm">
            {scenario.symptoms}
          </p>
        </div>

        {/* Evidence */}
        <div>
          <p className="text-foreground mb-2 text-sm font-medium">Evidence</p>
          <ul className="space-y-1">
            {scenario.evidence.map((e) => (
              <li key={e} className="text-muted-foreground flex gap-2 text-sm">
                <span className="text-primary mt-0.5 shrink-0">•</span>
                {e}
              </li>
            ))}
          </ul>
        </div>

        {/* Metric snapshot */}
        <div className="border-border bg-terminal text-terminal-foreground overflow-x-auto rounded border p-3">
          <p className="text-terminal-foreground/50 mb-1 text-xs">
            Metric snapshot
          </p>
          <ul className="space-y-0.5 font-mono text-xs">
            {lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>

        {/* Load status */}
        <div className="flex flex-wrap gap-3">
          {(
            [
              ["load", "Load"] as const,
              ["cpu", "CPU"] as const,
              ["iowait", "I/O Wait"] as const,
              ["memory", "Memory"] as const,
              ["disk", "Disk"] as const,
              ["network", "Network"] as const,
            ] as const
          ).map(([kind, label]) => {
            const status = loadMetricStatus(kind, metricState);
            return (
              <span
                key={kind}
                className={cn(
                  "rounded px-2 py-0.5 text-xs font-medium",
                  status === "critical" && "bg-destructive/15 text-destructive",
                  status === "warning" &&
                    "bg-amber-500/15 text-amber-700 dark:text-amber-400",
                  status === "normal" && "bg-primary/10 text-primary",
                )}
              >
                {label}: {status}
              </span>
            );
          })}
        </div>

        {/* Guiding questions */}
        <div>
          <p className="text-foreground mb-2 text-sm font-medium">
            Consider these questions:
          </p>
          <ol className="list-decimal space-y-1 pl-5">
            {scenario.questions.map((q) => (
              <li key={q} className="text-muted-foreground text-sm">
                {q}
              </li>
            ))}
          </ol>
        </div>

        {/* Question */}
        <div>
          <p className="text-foreground text-sm font-semibold">
            {scenario.question}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            Hint: {scenario.hint}
          </p>
        </div>

        {/* Options */}
        <div className="space-y-2">
          {scenario.options.map((opt) => {
            const chosen = sc.selected === opt.key;
            const correct = opt.key === scenario.correct;
            return (
              <button
                key={opt.key}
                onClick={() => {
                  if (!sc.submitted) {
                    updateState(scenario.id, { selected: opt.key });
                  }
                }}
                className={cn(
                  "w-full rounded-lg border p-3 text-left text-sm transition-colors",
                  !sc.submitted && "hover:bg-muted/60 cursor-pointer",
                  !sc.submitted && chosen && "border-primary bg-primary/5",
                  !sc.submitted && !chosen && "border-border",
                  sc.submitted && correct && "border-primary bg-primary/10",
                  sc.submitted &&
                    chosen &&
                    !correct &&
                    "border-destructive bg-destructive/10",
                  sc.submitted &&
                    !chosen &&
                    !correct &&
                    "border-border opacity-60",
                )}
              >
                <span className="text-muted-foreground font-mono text-xs">
                  {opt.key}.{" "}
                </span>
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Submit / Feedback */}
        {!sc.submitted ? (
          <Button
            size="sm"
            disabled={!sc.selected}
            onClick={() => updateState(scenario.id, { submitted: true })}
          >
            Check Answer
          </Button>
        ) : (
          <div className="space-y-3">
            <div
              className={cn(
                "rounded-lg border p-4",
                isCorrect
                  ? "border-primary/40 bg-primary/5"
                  : "border-destructive/40 bg-destructive/5",
              )}
            >
              <p
                className={cn(
                  "text-sm font-medium",
                  isCorrect ? "text-primary" : "text-destructive",
                )}
              >
                {isCorrect ? "Correct" : "Not quite"}
              </p>
              <p className="text-muted-foreground mt-1 text-sm">
                {isCorrect
                  ? scenario.feedbackCorrect
                  : scenario.feedbackIncorrect}
              </p>
            </div>
            <div className="border-border bg-muted/30 rounded-lg border p-3">
              <p className="text-foreground text-xs font-semibold tracking-wide uppercase">
                Next diagnostic step
              </p>
              <p className="text-muted-foreground mt-1 text-sm">
                {scenario.nextStep}
              </p>
            </div>
            {scenarioIndex < SCENARIOS.length - 1 && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setScenarioIndex((i) => i + 1)}
              >
                Next Investigation →
              </Button>
            )}
          </div>
        )}
      </div>

      <Callout title="Simulated investigations">
        All metric values and process states are fictional. No real commands
        were executed and no host data was read.
      </Callout>
    </div>
  );
}
