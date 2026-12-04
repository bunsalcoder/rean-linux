"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  createInitialAppState,
  formatAppMs,
  type AppScenarioId,
} from "@/lib/simulate-application-performance";
import { cn } from "@/lib/utils";

type Option = { key: string; label: string };

type Investigation = {
  id: string;
  title: string;
  scenarioId: AppScenarioId;
  situation: string;
  symptoms: readonly string[];
  commands: readonly string[];
  question: string;
  hint: string;
  options: readonly Option[];
  correct: string;
  feedbackCorrect: string;
  feedbackIncorrect: string;
  nextAction: string;
};

const INVESTIGATIONS: readonly Investigation[] = [
  {
    id: "cpu-bound",
    title: "Investigation A — CPU-bound application",
    scenarioId: "cpu-saturation",
    situation:
      "Operators report slower report endpoints while the database team says queries look normal.",
    symptoms: [
      "p95/p99 climb",
      "Application CPU near saturation",
      "DB query time remains near baseline",
    ],
    commands: ["top", "ps aux --sort=-%cpu", "systemctl status rean-api"],
    question: "What best explains the latency rise?",
    hint: "Compare app CPU with database query latency in the metrics snapshot.",
    options: [
      {
        key: "A",
        label:
          "Workers are CPU-bound — process CPU is high while DB latency stays healthy, so optimize or scale compute rather than blaming the database first.",
      },
      {
        key: "B",
        label: "The connection pool must be exhausted because CPU is high.",
      },
      {
        key: "C",
        label: "Only cache miss ratio can explain high CPU.",
      },
      {
        key: "D",
        label: "Raise retry limit immediately to hide the latency.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. High app CPU with calm DB metrics points to application-side compute pressure.",
    feedbackIncorrect:
      "Re-check top/ps CPU for the node workers versus database query time. Do not jump to pool or retry fixes without evidence.",
    nextAction:
      "Next: profile the hot code path (conceptually), reduce expensive work per request, or add capacity — then re-check p95/p99.",
  },
  {
    id: "memory-pressure",
    title: "Investigation B — Memory pressure",
    scenarioId: "memory-pressure",
    situation:
      "Latency became unstable overnight. Available memory is low and application RSS is near its limit.",
    symptoms: [
      "RSS near memory limit",
      "Host available memory low; some swap in use",
      "Response times uneven across similar requests",
    ],
    commands: ["free -h", "ps aux --sort=-%mem", "top"],
    question: "How should you interpret a single memory snapshot?",
    hint: "Pressure is real; a leak requires a trend over time.",
    options: [
      {
        key: "A",
        label:
          "Treat this as memory pressure affecting stability, keep measuring over time before declaring a leak, and correlate GC/allocator pauses with latency jitter.",
      },
      {
        key: "B",
        label: "One high RSS sample proves a memory leak with certainty.",
      },
      {
        key: "C",
        label: "Ignore memory because CPU is not at 100%.",
      },
      {
        key: "D",
        label: "Disable swap and stop investigating.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Memory pressure is actionable now; calling it a leak needs a rising trend, not one sample.",
    feedbackIncorrect:
      "Review free -h and RSS together. Pressure can hurt latency immediately; leak claims need a timeline.",
    nextAction:
      "Next: chart RSS and avail memory over a longer window, review recent deploys/caches, and watch for OOM risk.",
  },
  {
    id: "slow-db",
    title: "Investigation C — Slow database queries",
    scenarioId: "slow-database",
    situation:
      "Checkout feels slow. App hosts do not look CPU-saturated, but p99 tracks database query time.",
    symptoms: [
      "Elevated query response time and slow-query count",
      "Moderate application CPU",
      "Lifecycle shows database as the dominant stage",
    ],
    commands: ["systemctl status postgresql", "journalctl -p warning", "top"],
    question: "What is the sound diagnosis?",
    hint: "Distinguish waiting on DB from burning local CPU.",
    options: [
      {
        key: "A",
        label:
          "The application is waiting on slow database work — query latency and lock waits explain the user-visible delay more than local CPU exhaustion.",
      },
      {
        key: "B",
        label: "Double the worker count first; databases never matter.",
      },
      {
        key: "C",
        label: "Average response time alone proves the network is down.",
      },
      {
        key: "D",
        label: "High cache hit ratio is the primary problem here.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Calm app CPU plus slow queries means optimize SQL/indexes/locks, not just add app workers.",
    feedbackIncorrect:
      "Compare database stage time with app CPU. Waiting on SQL is not fixed by blindly raising concurrency.",
    nextAction:
      "Next: inspect the slow query text (simulated logs), check indexes/locks, and re-measure p95 after a targeted change.",
  },
  {
    id: "pool-exhaustion",
    title: "Investigation D — Connection pool exhaustion",
    scenarioId: "connection-pool-exhaustion",
    situation:
      "Requests queue even though individual queries are not extremely slow once they start.",
    symptoms: [
      "Pool utilization at 100%",
      "Queued requests waiting for connections",
      "Timeouts while waiting to check out a connection",
    ],
    commands: ["systemctl status rean-api", "journalctl -p warning", "ss -tan"],
    question: "What evidence points to pool exhaustion?",
    hint: "Look at active connections versus pool size and waiter/queue signals.",
    options: [
      {
        key: "A",
        label:
          "Active connections equal the pool limit with waiters/queued requests — capacity is exhausted at the pool, so raising workers alone can make waits worse.",
      },
      {
        key: "B",
        label: "Only df -h can diagnose connection pools.",
      },
      {
        key: "C",
        label: "Pool exhaustion always means the NIC is saturated.",
      },
      {
        key: "D",
        label: "If queries are 35 ms, pooling cannot matter.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Fast queries still stall if every pool slot is held. Fix pool sizing, connection lifetime, or upstream concurrency carefully.",
    feedbackIncorrect:
      "Check pool utilization and waiters. Query speed after checkout is not the same as time spent waiting for a slot.",
    nextAction:
      "Next: review pool size vs database capacity, find connection holders, and avoid multiplying clients without evidence.",
  },
  {
    id: "cache-inefficiency",
    title: "Investigation E — Cache inefficiency",
    scenarioId: "low-cache-hit",
    situation:
      "After a catalog deploy, database read volume jumped and page latency rose.",
    symptoms: [
      "Cache hit ratio dropped sharply",
      "Misses per second and DB load rose together",
      "Evictions elevated",
    ],
    commands: ["systemctl status redis", "journalctl -p warning", "top"],
    question: "How do cache misses affect the rest of the system?",
    hint: "Misses turn into origin/DB work.",
    options: [
      {
        key: "A",
        label:
          "Lower hit ratio increases database/origin load and end-to-end latency — investigate TTL, keys, invalidation, and stampede risk rather than only adding CPU.",
      },
      {
        key: "B",
        label: "Cache misses never affect databases.",
      },
      {
        key: "C",
        label: "Always set TTL to zero to maximize freshness with no downside.",
      },
      {
        key: "D",
        label: "Hit ratio below 50% proves DNS failure.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Cache behavior shifts work to the database. Fix caching strategy thoughtfully; watch stale-data trade-offs.",
    feedbackIncorrect:
      "Correlate hit ratio with DB query volume. Misses are not a DNS or “CPU only” story here.",
    nextAction:
      "Next: review invalidation/TTL, warm critical keys, and re-check hit ratio vs DB load.",
  },
  {
    id: "external-slowdown",
    title: "Investigation F — External dependency slowdown",
    scenarioId: "external-api-slowdown",
    situation:
      "Payments feel stuck. The API host’s CPU, memory, and database look fine.",
    symptoms: [
      "Healthy local resources",
      "Dependency latency and timeouts elevated",
      "Lifecycle dominated by the external stage",
    ],
    commands: ["top", "free -h", "journalctl -p warning"],
    question: "Why can the app be slow while the server looks healthy?",
    hint: "Local idle time can mean waiting on someone else.",
    options: [
      {
        key: "A",
        label:
          "The application waits on a slow external dependency — local CPU/memory can look fine while user latency and timeouts track upstream RTT.",
      },
      {
        key: "B",
        label: "Healthy CPU always means the user experience is fine.",
      },
      {
        key: "C",
        label: "Only iostat can detect external API timeouts.",
      },
      {
        key: "D",
        label: "Increase DB pool size to fix payment timeouts.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Dependency latency is a first-class bottleneck class. Add timeouts, backoff, and graceful degradation — do not “fix” the host CPU.",
    feedbackIncorrect:
      "When local resources are calm, inspect dependency latency/timeouts and the external lifecycle stage.",
    nextAction:
      "Next: confirm upstream SLOs, tighten timeouts, consider circuit breaking, and avoid retry storms.",
  },
  {
    id: "retry-storm",
    title: "Investigation G — Retry storm",
    scenarioId: "retry-storm",
    situation:
      "A brief payments blip turned into a prolonged outage. Error rate and RPS both spiked.",
    symptoms: [
      "Huge retry counts against the dependency",
      "Synthetic load rises while successes fall",
      "Workers busy retrying instead of serving fresh work",
    ],
    commands: ["journalctl -p warning", "systemctl status rean-api", "ss -s"],
    question: "What should you recommend?",
    hint: "Retries without bounds amplify failure.",
    options: [
      {
        key: "A",
        label:
          "Reduce retry aggressiveness, add backoff/jitter and circuit breaking, shed load, and restore controlled recovery — more blind retries make the incident worse.",
      },
      {
        key: "B",
        label: "Max out retry limit and worker count immediately.",
      },
      {
        key: "C",
        label: "Ignore retries because error rate already proves success.",
      },
      {
        key: "D",
        label: "Delete the cache TTL to stop retries.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Retry storms are self-inflicted load. Control retries and concurrency to let the dependency recover.",
    feedbackIncorrect:
      "Look at retry count vs dependency timeouts. Amplification is the problem — do not raise retries further.",
    nextAction:
      "Next: lower retry limit in the optimization lab, watch RPS/errors fall, then validate dependency latency.",
  },
];

export function ApplicationPerformancePractice() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const item = INVESTIGATIONS[index]!;
  const state = createInitialAppState(item.scenarioId);

  function go(next: number) {
    setIndex(next);
    setSelected(null);
    setSubmitted(false);
  }

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
            {item.title}
          </h3>
          <p className="text-muted-foreground text-sm">
            Investigation {index + 1} of {INVESTIGATIONS.length}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={index === 0}
            onClick={() => go(index - 1)}
          >
            Previous
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={index >= INVESTIGATIONS.length - 1}
            onClick={() => go(index + 1)}
          >
            Next
          </Button>
        </div>
      </div>

      <div className="border-border space-y-2 rounded-lg border p-3">
        <p className="text-sm font-medium">Situation</p>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {item.situation}
        </p>
        <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
          {item.symptoms.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <p className="text-muted-foreground text-xs">
          Snapshot: p95 {formatAppMs(state.request.p95Ms)} · p99{" "}
          {formatAppMs(state.request.p99Ms)} · CPU {state.resources.cpuPercent}%
          · DB {formatAppMs(state.database.queryResponseMs)} · cache hit{" "}
          {state.cache.hitRatioPercent}% · dependency{" "}
          {formatAppMs(state.dependency.responseMs)}
        </p>
      </div>

      <div>
        <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
          Suggested commands
        </p>
        <div className="flex flex-wrap gap-2">
          {item.commands.map((c) => (
            <code
              key={c}
              className="bg-muted rounded px-2 py-1 font-mono text-xs"
            >
              {c}
            </code>
          ))}
        </div>
      </div>

      <TerminalSimulator
        key={item.scenarioId + item.id}
        title={`${item.title} — applab`}
        applicationPerformance={item.scenarioId}
        suggestions={item.commands.map((command) => ({
          command,
          label: command,
        }))}
        suggestionsLabel="Try these"
      />

      <div className="space-y-2">
        <p className="text-sm font-medium">{item.question}</p>
        <p className="text-muted-foreground text-xs">Hint: {item.hint}</p>
        <div className="space-y-2">
          {item.options.map((opt) => (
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
                  opt.key === item.correct &&
                  "border-primary bg-primary/10",
                submitted &&
                  selected === opt.key &&
                  opt.key !== item.correct &&
                  "border-destructive bg-destructive/10",
                submitted &&
                  opt.key !== item.correct &&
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
          onClick={() => setSubmitted(true)}
        >
          Check answer
        </Button>
        {submitted ? (
          <Callout title={selected === item.correct ? "Correct" : "Not quite"}>
            {selected === item.correct
              ? item.feedbackCorrect
              : item.feedbackIncorrect}
            <span className="mt-2 block">{item.nextAction}</span>
          </Callout>
        ) : null}
      </div>
    </div>
  );
}
