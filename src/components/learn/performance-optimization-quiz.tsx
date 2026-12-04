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

const MID_LESSON_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: "m1",
    prompt: "Why establish a performance baseline before optimizing?",
    options: [
      {
        key: "A",
        label:
          "So you can compare before-and-after metrics and know whether a change helped, hurt, or moved the bottleneck",
      },
      {
        key: "B",
        label: "Baselines are only useful for disk formatting",
      },
      {
        key: "C",
        label: "Baselines replace the need to identify bottlenecks",
      },
      {
        key: "D",
        label: "Baselines require disabling swap first",
      },
    ],
    correct: "A",
    explanation:
      "Without a baseline, you cannot validate impact or detect regressions after a change.",
  },
  {
    id: "m2",
    prompt: "What is the difference between optimization and troubleshooting?",
    options: [
      {
        key: "A",
        label:
          "Troubleshooting finds and explains problems; optimization improves measured performance toward an objective — ideally after diagnosis",
      },
      {
        key: "B",
        label: "They are identical terms",
      },
      {
        key: "C",
        label: "Optimization means changing random sysctls first",
      },
      {
        key: "D",
        label: "Troubleshooting only applies to networks",
      },
    ],
    correct: "A",
    explanation:
      "Optimize measured bottlenecks. Guess-driven tuning wastes time and creates regressions.",
  },
  {
    id: "m3",
    prompt: "Which statement about nice/renice is accurate?",
    options: [
      {
        key: "A",
        label:
          "Nice values influence CPU scheduling priority among runnable processes — useful when CPU is contested, not a fix for disk or memory exhaustion",
      },
      {
        key: "B",
        label: "Renice adds physical RAM",
      },
      {
        key: "C",
        label: "Nice values change network MTU",
      },
      {
        key: "D",
        label: "Lower nice always disables swap",
      },
    ],
    correct: "A",
    explanation:
      "CPU scheduling tweaks only help when CPU time is the contended resource.",
  },
  {
    id: "m4",
    prompt: "Why is dropping page caches usually a poor general optimization?",
    options: [
      {
        key: "A",
        label:
          "It temporarily raises free memory but forces cold-cache disk reads that often increase I/O latency afterward",
      },
      {
        key: "B",
        label: "It permanently doubles disk capacity",
      },
      {
        key: "C",
        label: "It is required before every deploy",
      },
      {
        key: "D",
        label: "It fixes packet loss",
      },
    ],
    correct: "A",
    explanation:
      "Page cache exists to avoid expensive disk I/O. Clearing it for 'free memory' is usually counterproductive.",
  },
  {
    id: "m5",
    prompt: "Latency, throughput, utilization, and saturation — which is true?",
    options: [
      {
        key: "A",
        label:
          "They measure different aspects of performance; high utilization with rising queues often means saturation and growing latency",
      },
      {
        key: "B",
        label: "They are four names for CPU clock speed",
      },
      {
        key: "C",
        label: "Saturation only exists for printers",
      },
      {
        key: "D",
        label: "Throughput always equals latency",
      },
    ],
    correct: "A",
    explanation:
      "Capacity planning watches whether demand approaches limits (saturation) and how that affects latency/throughput.",
  },
];

const FINAL_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: "f1",
    prompt:
      "What should you do before changing a configuration for performance?",
    options: [
      {
        key: "A",
        label:
          "Measure a baseline, define an objective, and identify the dominant bottleneck with evidence",
      },
      {
        key: "B",
        label: "Apply every sysctl you read about online",
      },
      {
        key: "C",
        label: "Disable all services including ssh",
      },
      {
        key: "D",
        label: "Clear caches and disable swap first",
      },
    ],
    correct: "A",
    explanation:
      "The optimization workflow starts with measurement and diagnosis, not speculative changes.",
  },
  {
    id: "f2",
    prompt: "When can raising application workers hurt performance?",
    options: [
      {
        key: "A",
        label:
          "When the database pool or a dependency is already saturated — more workers can increase contention and tail latency",
      },
      {
        key: "B",
        label: "Never; more workers always help",
      },
      {
        key: "C",
        label: "Only when disk is empty",
      },
      {
        key: "D",
        label: "Only on single-user desktops",
      },
    ],
    correct: "A",
    explanation:
      "Concurrency increases demand on shared dependencies. Match worker counts to real capacity.",
  },
  {
    id: "f3",
    prompt:
      "Why can disabling unused systemd services help — and when is it risky?",
    options: [
      {
        key: "A",
        label:
          "Optional unused daemons free CPU/memory/startup time, but disabling required units or misunderstanding dependencies can break the system",
      },
      {
        key: "B",
        label: "All services should be disabled for speed",
      },
      {
        key: "C",
        label: "systemd ignores dependencies",
      },
      {
        key: "D",
        label: "Only kernel threads may be disabled",
      },
    ],
    correct: "A",
    explanation:
      "Safe startup optimization preserves essential services and verifies Wants/Requires relationships.",
  },
  {
    id: "f4",
    prompt: "What is a performance regression in before-and-after analysis?",
    options: [
      {
        key: "A",
        label:
          "A change that worsens one or more important metrics (or moves the bottleneck) even if another metric looks better",
      },
      {
        key: "B",
        label: "Any increase in available memory",
      },
      {
        key: "C",
        label: "A successful reduction in p95 with no side effects",
      },
      {
        key: "D",
        label: "Documenting your baseline",
      },
    ],
    correct: "A",
    explanation:
      "Always compare multiple resources. Local wins can create global regressions.",
  },
  {
    id: "f5",
    prompt: "Excessive swap activity usually indicates what?",
    options: [
      {
        key: "A",
        label:
          "Memory pressure leading to thrashing — fix memory demand; do not treat swapoff as a cure-all",
      },
      {
        key: "B",
        label: "Healthy caching",
      },
      {
        key: "C",
        label: "DNS misconfiguration only",
      },
      {
        key: "D",
        label: "Too many CPUs",
      },
    ],
    correct: "A",
    explanation:
      "Swap is a symptom of memory pressure. Disabling it can raise OOM risk without adding RAM.",
  },
  {
    id: "f6",
    prompt: "Disk I/O optimization depends on what?",
    options: [
      {
        key: "A",
        label:
          "The actual workload pattern (sequential vs random), IOPS/throughput/latency needs, and device characteristics",
      },
      {
        key: "B",
        label: "Only the hostname",
      },
      {
        key: "C",
        label: "Always setting swappiness to 100",
      },
      {
        key: "D",
        label: "Disabling all logging forever",
      },
    ],
    correct: "A",
    explanation:
      "Storage tuning without workload and device context is guesswork.",
  },
  {
    id: "f7",
    prompt: "Network optimization should distinguish which signals?",
    options: [
      {
        key: "A",
        label:
          "Bandwidth/throughput saturation versus latency, jitter, packet loss, retransmits, and connection/socket pressure",
      },
      {
        key: "B",
        label: "Only CPU nice values",
      },
      {
        key: "C",
        label: "Only df -h output",
      },
      {
        key: "D",
        label: "Only systemd WantedBy lines",
      },
    ],
    correct: "A",
    explanation:
      "Different network failure modes need different remedies; retries can amplify congestion.",
  },
  {
    id: "f8",
    prompt: "What belongs in a sound optimization workflow?",
    options: [
      {
        key: "A",
        label:
          "Baseline → objective → bottleneck → one targeted change → predict impact → apply → compare → check regressions → validate → document",
      },
      {
        key: "B",
        label: "Change everything at once without measuring",
      },
      {
        key: "C",
        label: "Skip validation if the change felt right",
      },
      {
        key: "D",
        label: "Only document successes and hide regressions",
      },
    ],
    correct: "A",
    explanation:
      "One change at a time with measurement keeps cause and effect clear.",
  },
];

type AnswerState = { selected: string | null; submitted: boolean };

function QuizPanel({
  title,
  description,
  questions,
}: {
  title: string;
  description: string;
  questions: readonly QuizQuestion[];
}) {
  const [answers, setAnswers] = useState<Record<string, AnswerState>>(() =>
    Object.fromEntries(
      questions.map((q) => [q.id, { selected: null, submitted: false }]),
    ),
  );

  function patch(id: string, next: Partial<AnswerState>) {
    setAnswers((prev) => ({
      ...prev,
      [id]: { ...prev[id]!, ...next },
    }));
  }

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          {title}
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {description}
        </p>
      </div>
      <div className="space-y-6">
        {questions.map((q, index) => {
          const st = answers[q.id]!;
          return (
            <div key={q.id} className="space-y-3">
              <p className="text-sm font-medium">
                {index + 1}. {q.prompt}
              </p>
              <div className="space-y-2">
                {q.options.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    disabled={st.submitted}
                    onClick={() => patch(q.id, { selected: opt.key })}
                    className={cn(
                      "w-full rounded-lg border p-3 text-left text-sm transition-colors",
                      !st.submitted && "hover:bg-muted/60 cursor-pointer",
                      !st.submitted &&
                        st.selected === opt.key &&
                        "border-primary bg-primary/5",
                      !st.submitted &&
                        st.selected !== opt.key &&
                        "border-border",
                      st.submitted &&
                        opt.key === q.correct &&
                        "border-primary bg-primary/10",
                      st.submitted &&
                        st.selected === opt.key &&
                        opt.key !== q.correct &&
                        "border-destructive bg-destructive/10",
                      st.submitted &&
                        opt.key !== q.correct &&
                        st.selected !== opt.key &&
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
                disabled={!st.selected || st.submitted}
                onClick={() => patch(q.id, { submitted: true })}
              >
                Check answer
              </Button>
              {st.submitted ? (
                <Callout
                  title={st.selected === q.correct ? "Correct" : "Not quite"}
                >
                  {q.explanation}
                </Callout>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PerformanceOptimizationKnowledgeCheck() {
  return (
    <QuizPanel
      title="Knowledge check"
      description="Confirm baseline measurement, optimization vs troubleshooting, CPU priority, memory myths, and core performance signals before the labs."
      questions={MID_LESSON_QUESTIONS}
    />
  );
}

export function PerformanceOptimizationQuiz() {
  return (
    <QuizPanel
      title="Lesson quiz"
      description="Cover the optimization workflow, workers and pools, systemd dependencies, regressions, swap, disk and network tuning, and trade-offs."
      questions={FINAL_QUESTIONS}
    />
  );
}
