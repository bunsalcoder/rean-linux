"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type QuizQuestion = {
  id: string;
  prompt: string;
  options: readonly { key: string; label: string }[];
  correct: string;
  explanation: string;
};

// ---------------------------------------------------------------------------
// Mid-lesson knowledge check (4–5 questions)
// ---------------------------------------------------------------------------

const MID_LESSON_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: "m1",
    prompt: "What does load average represent on Linux?",
    options: [
      {
        key: "A",
        label:
          "A measure of the number of runnable and uninterruptible (D-state) tasks over 1-, 5-, and 15-minute windows",
      },
      {
        key: "B",
        label: "A direct percentage of CPU utilization, identical to `%us`",
      },
      { key: "C", label: "Only the count of sleeping processes" },
      {
        key: "D",
        label: "The percentage of disk I/O wait measured over five minutes",
      },
    ],
    correct: "A",
    explanation:
      "Load average counts the average number of tasks either ready to run (R) or blocked in uninterruptible wait (D) over three time windows. It is not a CPU utilization percentage.",
  },
  {
    id: "m2",
    prompt: "A 4-CPU host has load average 1.0 / 2.0 / 1.5. Is this a problem?",
    options: [
      {
        key: "A",
        label:
          "No — load 1.0 at 1 minute means only one task is competing, well within capacity. The 5-minute trend of 2.0 is worth watching but not critical.",
      },
      {
        key: "B",
        label: "Yes — any load above zero means the host is overwhelmed.",
      },
      {
        key: "C",
        label: "Yes — load 2.0 at 5 minutes means CPUs are pegged at 50%.",
      },
      {
        key: "D",
        label:
          "It depends only on the disk await value, not the load number itself.",
      },
    ],
    correct: "A",
    explanation:
      "Load of 1.0 on 4 CPUs means 0.25 average tasks per CPU — very relaxed. The 5-minute value of 2.0 is still below the CPU count. The 15-minute trend shows load came down, which is a good sign.",
  },
  {
    id: "m3",
    prompt:
      "A host has load 5.0 on 4 CPUs. CPU `us` is 20% and `wa` is 40%. What does this tell you?",
    options: [
      {
        key: "A",
        label:
          "The load is elevated by I/O-wait (blocked D-state tasks), not by CPU saturation. `us=20%` shows CPUs are mostly idle.",
      },
      { key: "B", label: "CPU is fully saturated because us=20% is high." },
      {
        key: "C",
        label: "Memory is exhausted. Add more RAM to reduce load.",
      },
      {
        key: "D",
        label: "Load 5.0 always means all 4 CPUs are running at 100%.",
      },
    ],
    correct: "A",
    explanation:
      "High load with low `us` and high `wa` is the classic I/O-wait pattern. CPUs are mostly idle; they are spending time waiting for I/O to complete. Load is inflated by D-state blocked tasks, not CPU burn.",
  },
  {
    id: "m4",
    prompt: "What does the `b` column in `vmstat` output represent?",
    options: [
      {
        key: "A",
        label:
          "The number of processes blocked in uninterruptible sleep (D state), waiting on I/O or a kernel event",
      },
      {
        key: "B",
        label: "The buffer cache size in kilobytes",
      },
      {
        key: "C",
        label: "The number of zombie processes waiting to be reaped",
      },
      {
        key: "D",
        label: "The batch job queue depth for the CPU scheduler",
      },
    ],
    correct: "A",
    explanation:
      "In `vmstat`, the `r` column is runnable tasks and `b` is blocked (uninterruptible D-state) tasks. High `b` with high `wa` confirms I/O-bound load.",
  },
  {
    id: "m5",
    prompt:
      "A host has load 0.8 on 4 CPUs and app response is 1200 ms. Host CPU, memory, and disk all show normal values. What should you investigate?",
    options: [
      {
        key: "A",
        label:
          "An upstream dependency (database, API) the app relies on — host metrics are healthy, so the bottleneck is not on this host.",
      },
      {
        key: "B",
        label:
          "CPU scheduler priority. Load 0.8 is still high enough to cause 1200 ms responses.",
      },
      {
        key: "C",
        label: "Disk await — it must be elevated even if iostat shows normal.",
      },
      {
        key: "D",
        label:
          "Memory pressure — available memory must be low even if `free` shows otherwise.",
      },
    ],
    correct: "A",
    explanation:
      "When host metrics are all healthy but the application is slow, the problem lies outside the host — typically an upstream dependency like a database or external service. Host-only metrics do not show dependency health.",
  },
];

// ---------------------------------------------------------------------------
// Final quiz (8–10 questions)
// ---------------------------------------------------------------------------

const FINAL_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: "q1",
    prompt:
      "On a 4-CPU host, load average 1-min is 6.0. What does this indicate?",
    options: [
      {
        key: "A",
        label:
          "On average, 6 tasks wanted to run or were blocked in the last minute — 2 more than the CPU count. The host is under pressure but the type (CPU vs I/O) needs further investigation.",
      },
      { key: "B", label: "CPU utilization is exactly 150%." },
      {
        key: "C",
        label: "Only 6 processes are running — not necessarily a problem.",
      },
      {
        key: "D",
        label:
          "Load 6.0 is always fine as long as the 15-minute value is below 4.",
      },
    ],
    correct: "A",
    explanation:
      "Load average counts all tasks in the runnable or uninterruptible state. 6.0 on 4 CPUs means 2 extra tasks on average are queued. You still need vmstat/mpstat to know whether it is CPU-bound or I/O-bound.",
  },
  {
    id: "q2",
    prompt:
      "Which of these best distinguishes a CPU-bound bottleneck from an I/O-bound one?",
    options: [
      {
        key: "A",
        label:
          "CPU-bound: high `us`, low `wa`, long runnable queue (r in vmstat). I/O-bound: moderate `us`, high `wa`, long blocked queue (b in vmstat).",
      },
      {
        key: "B",
        label: "CPU-bound: high disk await. I/O-bound: high CPU `us`.",
      },
      {
        key: "C",
        label:
          "CPU-bound and I/O-bound are always identical — load average tells you everything.",
      },
      {
        key: "D",
        label: "CPU-bound: high swap. I/O-bound: high load with low `wa`.",
      },
    ],
    correct: "A",
    explanation:
      "The key distinguisher is `wa` (CPU time waiting for I/O) and the vmstat `r` vs `b` columns. CPU-bound loads show high `us` and long `r`. I/O-bound loads show moderate `us`, high `wa`, and long `b`.",
  },
  {
    id: "q3",
    prompt:
      "What does the `wa` field in `mpstat` or the CPU summary in `top` represent?",
    options: [
      {
        key: "A",
        label:
          "The fraction of CPU time the processor was idle waiting for outstanding I/O to complete — high `wa` indicates I/O-bound workload",
      },
      {
        key: "B",
        label: "The percentage of CPU used by kernel (system) tasks",
      },
      { key: "C", label: "The virtual memory wait time in kilobytes" },
      {
        key: "D",
        label: "The number of processes waiting to be scheduled onto a CPU",
      },
    ],
    correct: "A",
    explanation:
      "`wa` is I/O wait — the fraction of CPU time the CPUs were idle while waiting for I/O. High `wa` combined with high blocked tasks (`b` in vmstat) is the signature of I/O-bound saturation.",
  },
  {
    id: "q4",
    prompt:
      "You run `iostat -x` and see `%util 95` and `await 120 ms`. What does this tell you?",
    options: [
      {
        key: "A",
        label:
          "The disk device is 95% utilized and each I/O request waits 120 ms on average — the storage is a bottleneck and is likely inflating I/O wait and load average.",
      },
      { key: "B", label: "The disk is healthy. 95% util is normal for SSDs." },
      {
        key: "C",
        label:
          "await 120 ms means the network is slow — these are network metrics.",
      },
      {
        key: "D",
        label: "util% and await only matter if CPU us is also above 90%.",
      },
    ],
    correct: "A",
    explanation:
      "In `iostat -x`, `%util` is how busy the device was, and `await` is the average time (ms) for I/O requests to be served, including queue time. 95% util and 120 ms await together signal a saturated storage device.",
  },
  {
    id: "q5",
    prompt:
      "Memory available is falling and swap is in use with active si/so. CPU is not saturated. What does disk I/O elevation likely indicate?",
    options: [
      {
        key: "A",
        label:
          "Swap paging — the kernel is reading and writing swap pages, inflating disk I/O as a consequence of memory pressure, not from application writes",
      },
      { key: "B", label: "A database bulk insert is saturating the drive" },
      {
        key: "C",
        label:
          "Disk I/O is unrelated to memory pressure under any circumstances",
      },
      { key: "D", label: "CPU scheduler overhead causes disk I/O to spike" },
    ],
    correct: "A",
    explanation:
      "When memory is exhausted and swap is active, the kernel reads and writes swap pages to disk. This is swap I/O — it shows up in disk util and await even though no application write workload has changed.",
  },
  {
    id: "q6",
    prompt:
      "Which command gives you the most direct evidence of I/O wait pressure and the runnable vs blocked task split?",
    options: [
      {
        key: "A",
        label:
          "`vmstat` — columns `r` (runnable), `b` (blocked), and `wa` in the CPU section directly show the split",
      },
      { key: "B", label: "`free -h` — shows all CPU and I/O metrics" },
      { key: "C", label: "`ss -s` — connection counts reveal I/O wait" },
      { key: "D", label: "`hostname` — the hostname encodes the load type" },
    ],
    correct: "A",
    explanation:
      "`vmstat` is the tool for the runnable/blocked split. `r` is the count of runnable tasks, `b` is the count of blocked (D-state) tasks, and `wa` in the CPU section confirms I/O wait time. These three together diagnose I/O-bound load.",
  },
  {
    id: "q7",
    prompt:
      "A host's 1-min load is 2.0, 5-min is 4.5, 15-min is 5.2 on a 4-CPU host. What is the trend?",
    options: [
      {
        key: "A",
        label:
          "The load is decreasing — the recent 1-min value (2.0) is well below the older 15-min value (5.2). The situation is improving.",
      },
      {
        key: "B",
        label:
          "The load is increasing — older samples are lower than the recent one.",
      },
      {
        key: "C",
        label:
          "The trend shows load is stable because the 5-min value is exactly the average of 1-min and 15-min.",
      },
      {
        key: "D",
        label: "Load trends cannot be inferred from these three numbers.",
      },
    ],
    correct: "A",
    explanation:
      "Load average samples are from most-recent to oldest: 1-min, 5-min, 15-min. When 1-min < 5-min < 15-min, the recent load is lower than the historical average — the situation is improving.",
  },
  {
    id: "q8",
    prompt:
      "All host metrics (CPU, memory, disk, network) are healthy. App latency is 1400 ms. Where should you look?",
    options: [
      {
        key: "A",
        label:
          "An upstream dependency — database, external API, or message queue — that the application waits on but that is not visible in host-level metrics",
      },
      { key: "B", label: "CPU scheduler — nice values need tuning" },
      {
        key: "C",
        label:
          "Disk — iostat must be showing saturation even if the numbers look normal",
      },
      {
        key: "D",
        label: "Memory — the kernel must be paging even if free shows headroom",
      },
    ],
    correct: "A",
    explanation:
      "Host metrics measure only the host. If they are all healthy, the bottleneck is in a dependency. Application performance investigation must include dependency health (database slow query logs, external service latency) alongside host metrics.",
  },
  {
    id: "q9",
    prompt:
      "Which two commands best reveal whether a disk device is a bottleneck?",
    options: [
      {
        key: "A",
        label:
          "`iostat -x` (shows %util, await, queue depth) and `vmstat` (shows blocked tasks and I/O wait %)",
      },
      { key: "B", label: "`hostname` and `nproc`" },
      { key: "C", label: "`free -h` and `ss -s`" },
      {
        key: "D",
        label:
          "`ps aux` alone — if processes have state D, disk is always the cause",
      },
    ],
    correct: "A",
    explanation:
      "`iostat -x` gives device-level utilization, await, and queue depth. `vmstat` shows blocked tasks and `wa`. Together they confirm both that disk is busy and that tasks are actually waiting for it.",
  },
  {
    id: "q10",
    prompt:
      "A mixed bottleneck shows memory exhausted and disk highly utilized. What is the correct order of investigation?",
    options: [
      {
        key: "A",
        label:
          "Identify the root cause first (memory exhaustion → swap → disk I/O). Fix the root cause, not the downstream symptoms.",
      },
      {
        key: "B",
        label:
          "Fix disk first by upgrading storage, then see if memory improves.",
      },
      {
        key: "C",
        label:
          "Add CPUs before anything else — memory and disk will stabilize naturally.",
      },
      {
        key: "D",
        label:
          "Kill all D-state processes immediately to clear the disk queue.",
      },
    ],
    correct: "A",
    explanation:
      "In a cascade (memory → swap → disk I/O → blocked tasks → load), fixing the downstream symptom (disk) will not solve the root cause (memory leak). Always trace the chain back to the origin and fix there.",
  },
];

// ---------------------------------------------------------------------------
// Shared quiz renderer
// ---------------------------------------------------------------------------

type QuizInstanceState = {
  answers: Record<string, string>;
  submitted: boolean;
};

function QuizInstance({
  questions,
  title,
  submitLabel = "Submit Answers",
}: {
  questions: readonly QuizQuestion[];
  title: string;
  submitLabel?: string;
}) {
  const [state, setState] = useState<QuizInstanceState>({
    answers: {},
    submitted: false,
  });

  const answered = Object.keys(state.answers).length;
  const score = questions.filter(
    (q) => state.answers[q.id] === q.correct,
  ).length;

  if (state.submitted) {
    return (
      <div className="space-y-5">
        <div className="border-border bg-primary/5 rounded-lg border p-4 text-center">
          <p className="text-foreground font-heading text-lg font-semibold">
            {title}
          </p>
          <p className="text-muted-foreground mt-1 text-sm">
            Score: {score} / {questions.length}
          </p>
        </div>
        {questions.map((q) => {
          const chosen = state.answers[q.id];
          const isCorrect = chosen === q.correct;
          return (
            <div
              key={q.id}
              className="border-border space-y-3 rounded-lg border p-4"
            >
              <p className="text-foreground text-sm font-medium">{q.prompt}</p>
              <div className="space-y-2">
                {q.options.map((opt) => (
                  <div
                    key={opt.key}
                    className={cn(
                      "rounded-lg border p-2.5 text-sm",
                      opt.key === q.correct && "border-primary/60 bg-primary/8",
                      opt.key === chosen &&
                        !isCorrect &&
                        "border-destructive/60 bg-destructive/5",
                      opt.key !== q.correct &&
                        opt.key !== chosen &&
                        "border-border opacity-60",
                    )}
                  >
                    <span className="text-muted-foreground font-mono text-xs">
                      {opt.key}.{" "}
                    </span>
                    {opt.label}
                  </div>
                ))}
              </div>
              <div
                className={cn(
                  "rounded p-2.5 text-sm",
                  isCorrect
                    ? "bg-primary/5 text-primary"
                    : "bg-destructive/5 text-destructive",
                )}
              >
                <span className="font-medium">
                  {isCorrect ? "Correct. " : `Incorrect. `}
                </span>
                <span className="text-muted-foreground">{q.explanation}</span>
              </div>
            </div>
          );
        })}
        <Button
          size="sm"
          variant="outline"
          onClick={() => setState({ answers: {}, submitted: false })}
        >
          Retake
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {questions.map((q) => {
        const chosen = state.answers[q.id];
        return (
          <div
            key={q.id}
            className="border-border space-y-3 rounded-lg border p-4"
          >
            <p className="text-foreground text-sm font-medium">{q.prompt}</p>
            <div className="space-y-2">
              {q.options.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      answers: { ...prev.answers, [q.id]: opt.key },
                    }))
                  }
                  className={cn(
                    "w-full cursor-pointer rounded-lg border p-2.5 text-left text-sm transition-colors",
                    chosen === opt.key
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/60",
                  )}
                >
                  <span className="text-muted-foreground font-mono text-xs">
                    {opt.key}.{" "}
                  </span>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      <div className="flex items-center gap-4">
        <Button
          size="sm"
          disabled={answered < questions.length}
          onClick={() => setState((prev) => ({ ...prev, submitted: true }))}
        >
          {submitLabel}
        </Button>
        {answered < questions.length && (
          <p className="text-muted-foreground text-xs">
            {questions.length - answered} question
            {questions.length - answered > 1 ? "s" : ""} remaining
          </p>
        )}
      </div>
      <Callout>Explanations are shown after you submit all answers.</Callout>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

export function SystemLoadAndBottlenecksKnowledgeCheck() {
  return (
    <QuizInstance
      questions={MID_LESSON_QUESTIONS}
      title="Knowledge Check"
      submitLabel="Check Answers"
    />
  );
}

export function SystemLoadAndBottlenecksQuiz() {
  return (
    <QuizInstance
      questions={FINAL_QUESTIONS}
      title="System Load and Bottlenecks Quiz"
      submitLabel="Submit Quiz"
    />
  );
}
