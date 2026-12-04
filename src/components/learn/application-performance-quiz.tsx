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
    prompt:
      "What is the difference between request rate (throughput) and latency?",
    options: [
      {
        key: "A",
        label:
          "Throughput is how many requests you complete per unit time; latency is how long one request takes — a system can have high throughput and still feel slow per request",
      },
      {
        key: "B",
        label: "They are identical metrics with different names",
      },
      {
        key: "C",
        label: "Latency only measures disk free space",
      },
      {
        key: "D",
        label: "Throughput only exists when CPU is idle",
      },
    ],
    correct: "A",
    explanation:
      "Operators watch both: volume (RPS) and experience (latency/errors).",
  },
  {
    id: "m2",
    prompt: "Why can average response time hide serious problems?",
    options: [
      {
        key: "A",
        label:
          "A small fraction of very slow requests can devastate p95/p99 while barely moving the mean — percentiles reveal tail latency",
      },
      {
        key: "B",
        label: "Averages are always higher than p99",
      },
      {
        key: "C",
        label: "Averages ignore successful requests only",
      },
      {
        key: "D",
        label: "Averages cannot be computed for HTTP",
      },
    ],
    correct: "A",
    explanation:
      "Always compare p50 with p95/p99 when users complain about intermittent slowness.",
  },
  {
    id: "m3",
    prompt: "What do p50, p95, and p99 response times represent?",
    options: [
      {
        key: "A",
        label:
          "Percentiles of the latency distribution — e.g. p95 means 95% of requests were at or below that duration",
      },
      {
        key: "B",
        label: "Three fixed CPU frequencies",
      },
      {
        key: "C",
        label: "Database pool sizes",
      },
      {
        key: "D",
        label: "Cache TTL values in seconds",
      },
    ],
    correct: "A",
    explanation:
      "Tail percentiles catch rare but painful delays that averages smooth away.",
  },
  {
    id: "m4",
    prompt:
      "How do you distinguish an application waiting on a database from one consuming excessive CPU?",
    options: [
      {
        key: "A",
        label:
          "Waiting on DB: elevated query latency / pool waits with moderate app CPU; CPU-bound: high process CPU with relatively healthy DB timings",
      },
      {
        key: "B",
        label: "They are indistinguishable by design",
      },
      {
        key: "C",
        label: "Only df -h can tell them apart",
      },
      {
        key: "D",
        label: "If RPS is high, it must be CPU-bound",
      },
    ],
    correct: "A",
    explanation:
      "Correlate lifecycle stages with host and database metrics before choosing a fix.",
  },
  {
    id: "m5",
    prompt: "What is connection pool exhaustion?",
    options: [
      {
        key: "A",
        label:
          "All pool connections are in use, so new requests wait (or fail) for a free connection even if queries would be fast once started",
      },
      {
        key: "B",
        label: "The server has no network interfaces",
      },
      {
        key: "C",
        label: "Cache hit ratio is 100%",
      },
      {
        key: "D",
        label: "Swap is disabled",
      },
    ],
    correct: "A",
    explanation:
      "Pool wait time is a distinct bottleneck from slow SQL itself.",
  },
];

const FINAL_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: "f1",
    prompt: "What does a low cache hit ratio typically increase?",
    options: [
      {
        key: "A",
        label:
          "Origin/database load and often end-to-end latency, as more requests miss and fetch from slower backends",
      },
      {
        key: "B",
        label: "Only firmware boot time",
      },
      {
        key: "C",
        label: "DNS TTL exclusively",
      },
      {
        key: "D",
        label: "Nothing — misses are free",
      },
    ],
    correct: "A",
    explanation:
      "Caching shifts work away from expensive origins when hits succeed.",
  },
  {
    id: "f2",
    prompt:
      "Why can an application be slow while its own server resources look healthy?",
    options: [
      {
        key: "A",
        label:
          "It may be waiting on external APIs, databases, DNS, or network latency — idle local CPU does not prove a fast user experience",
      },
      {
        key: "B",
        label: "Healthy CPU always means healthy UX",
      },
      {
        key: "C",
        label: "Applications never call dependencies",
      },
      {
        key: "D",
        label: "Only disk fullness causes remote timeouts",
      },
    ],
    correct: "A",
    explanation:
      "Always inspect dependency and network stages alongside host metrics.",
  },
  {
    id: "f3",
    prompt: "What is a retry storm?",
    options: [
      {
        key: "A",
        label:
          "Aggressive retries multiply traffic against a struggling dependency, consuming workers and making the outage worse",
      },
      {
        key: "B",
        label: "A weather event in the datacenter",
      },
      {
        key: "C",
        label: "A successful cache warm-up",
      },
      {
        key: "D",
        label: "A healthy p50 with no errors",
      },
    ],
    correct: "A",
    explanation:
      "Bound retries, use backoff/jitter, and consider circuit breakers.",
  },
  {
    id: "f4",
    prompt: "What happens when worker/thread pools saturate?",
    options: [
      {
        key: "A",
        label:
          "New requests queue (or time out) waiting for a free worker, raising latency even if later stages are fast",
      },
      {
        key: "B",
        label: "Latency always drops to zero",
      },
      {
        key: "C",
        label: "Databases automatically shard",
      },
      {
        key: "D",
        label: "Cache hit ratio becomes 100%",
      },
    ],
    correct: "A",
    explanation:
      "Queue depth and worker utilization are key saturation signals.",
  },
  {
    id: "f5",
    prompt:
      "Why can raising concurrency make a database or dependency bottleneck worse?",
    options: [
      {
        key: "A",
        label:
          "More parallel waiters increase pool pressure, lock contention, and upstream load without making the slow dependency faster",
      },
      {
        key: "B",
        label: "Concurrency never interacts with databases",
      },
      {
        key: "C",
        label: "Higher concurrency always reduces p99",
      },
      {
        key: "D",
        label: "Dependencies ignore extra traffic",
      },
    ],
    correct: "A",
    explanation:
      "Match concurrency to the bottleneck; sometimes less admission control is kinder.",
  },
  {
    id: "f6",
    prompt:
      "Which workflow step comes after comparing p50/p95/p99 and inspecting resources?",
    options: [
      {
        key: "A",
        label:
          "Review database, cache, and dependency signals, correlate with system metrics/logs, identify the likely bottleneck, then recommend and validate the next action",
      },
      {
        key: "B",
        label: "Disable monitoring permanently",
      },
      {
        key: "C",
        label: "Only reboot without evidence",
      },
      {
        key: "D",
        label: "Ignore validation after changes",
      },
    ],
    correct: "A",
    explanation:
      "Evidence-based troubleshooting ends with a verified result, not a guess.",
  },
  {
    id: "f7",
    prompt:
      "How should application metrics be correlated with Linux system metrics?",
    options: [
      {
        key: "A",
        label:
          "Use them together: e.g. high app latency + high CPU suggests compute pressure; high latency + calm CPU + slow dependency suggests waiting — never trust one layer alone",
      },
      {
        key: "B",
        label: "Never look at both in the same incident",
      },
      {
        key: "C",
        label: "System metrics replace application metrics entirely",
      },
      {
        key: "D",
        label: "Application metrics replace system metrics entirely",
      },
    ],
    correct: "A",
    explanation:
      "Correlation across layers prevents optimizing the wrong resource.",
  },
];

type AnswerState = {
  selected: string | null;
  submitted: boolean;
};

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

  function patch(id: string, partial: Partial<AnswerState>) {
    setAnswers((prev) => ({
      ...prev,
      [id]: { ...prev[id]!, ...partial },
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

export function ApplicationPerformanceKnowledgeCheck() {
  return (
    <QuizPanel
      title="Knowledge check"
      description="Confirm latency vs throughput, percentiles, CPU vs database waits, and connection pools before the labs. Answers stay hidden until you check each question."
      questions={MID_LESSON_QUESTIONS}
    />
  );
}

export function ApplicationPerformanceQuiz() {
  return (
    <QuizPanel
      title="Lesson quiz"
      description="Cover cache hit ratio, dependency latency, retry storms, worker saturation, concurrency trade-offs, troubleshooting workflow, and metric correlation."
      questions={FINAL_QUESTIONS}
    />
  );
}
