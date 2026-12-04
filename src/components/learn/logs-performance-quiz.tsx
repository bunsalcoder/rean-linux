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
    prompt: "Why do Linux systems generate logs?",
    options: [
      {
        key: "A",
        label:
          "To record what the kernel, services, and applications did over time so operators can diagnose failures and performance issues",
      },
      {
        key: "B",
        label: "Only to decorate the /var directory with random text",
      },
      {
        key: "C",
        label: "Logs exist solely to replace monitoring metrics",
      },
      {
        key: "D",
        label: "Linux never generates logs on modern systems",
      },
    ],
    correct: "A",
    explanation:
      "Logs capture historical events from the kernel, systemd journal, and applications — essential evidence during incidents.",
  },
  {
    id: "m2",
    prompt: "How do traditional log files relate to the systemd journal?",
    options: [
      {
        key: "A",
        label:
          "Many distros still keep files under /var/log while journald collects structured service/kernel messages — both may be present and differ by distribution",
      },
      {
        key: "B",
        label: "journald deletes /var/log permanently on every boot",
      },
      {
        key: "C",
        label:
          "/var/log/auth.log is identical on every Linux distribution always",
      },
      {
        key: "D",
        label: "Kernel messages never appear in either place",
      },
    ],
    correct: "A",
    explanation:
      "Distributions vary: Debian/Ubuntu often have syslog/auth.log; RHEL-like systems may use messages/secure. journald is the structured systemd collector.",
  },
  {
    id: "m3",
    prompt: "What does `journalctl -p warning` mean?",
    options: [
      {
        key: "A",
        label:
          "Show journal entries at warning priority and more severe (emergency through warning)",
      },
      {
        key: "B",
        label: "Show only debug messages",
      },
      {
        key: "C",
        label: "Delete all warnings from the journal",
      },
      {
        key: "D",
        label: "Follow auth.log exclusively",
      },
    ],
    correct: "A",
    explanation:
      "Priority filters include the named level and everything more severe — useful when hunting errors and warnings.",
  },
  {
    id: "m4",
    prompt:
      "Why do timestamps and time synchronization matter during diagnosis?",
    options: [
      {
        key: "A",
        label:
          "Accurate clocks let you correlate logs across hosts and with metrics; skewed time breaks timelines",
      },
      {
        key: "B",
        label: "Timestamps are decorative and never used in investigations",
      },
      {
        key: "C",
        label: "NTP only matters for desktop wallpapers",
      },
      {
        key: "D",
        label: "journalctl ignores time entirely",
      },
    ],
    correct: "A",
    explanation:
      "Incident timelines depend on comparable clocks. Preserve evidence with trustworthy timestamps.",
  },
  {
    id: "m5",
    prompt: "Kernel messages versus service messages — which is accurate?",
    options: [
      {
        key: "A",
        label:
          "Kernel messages describe hardware/driver/memory manager events; service messages come from units like nginx or api-worker",
      },
      {
        key: "B",
        label: "Kernel and nginx messages are always the same text",
      },
      {
        key: "C",
        label: "Only application logs can mention OOM killer activity",
      },
      {
        key: "D",
        label: "Services never log through journald",
      },
    ],
    correct: "A",
    explanation:
      "OOM killer lines are classic kernel evidence; application logs often show the resulting crash or timeout symptom.",
  },
];

const FINAL_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: "f1",
    prompt:
      "Which paths are common traditional log locations (varying by distro)?",
    options: [
      {
        key: "A",
        label:
          "/var/log/syslog or messages, auth.log or secure, kern.log, dmesg, plus application-specific logs and the systemd journal",
      },
      {
        key: "B",
        label: "Only /tmp/random.log on every distro",
      },
      {
        key: "C",
        label: "/proc is the only place logs exist",
      },
      {
        key: "D",
        label: "Logs live exclusively in the browser cache",
      },
    ],
    correct: "A",
    explanation:
      "Know the common files and that availability differs between distributions; journald complements them.",
  },
  {
    id: "f2",
    prompt: "What does `journalctl -u nginx` do?",
    options: [
      {
        key: "A",
        label: "Filter the journal to the nginx unit’s messages",
      },
      {
        key: "B",
        label: "Uninstall nginx",
      },
      {
        key: "C",
        label: "Always print the entire kernel ring buffer only",
      },
      {
        key: "D",
        label: "Disable log rotation permanently",
      },
    ],
    correct: "A",
    explanation:
      "Unit filtering focuses investigation on one service’s journal stream.",
  },
  {
    id: "f3",
    prompt: "Which pattern often indicates memory exhaustion?",
    options: [
      {
        key: "A",
        label:
          "Kernel OOM killer lines naming a process, often after memory-pressure warnings and rising latency",
      },
      {
        key: "B",
        label: "A single successful SSH login",
      },
      {
        key: "C",
        label: "Log rotation notice alone",
      },
      {
        key: "D",
        label: "debug-level cache miss rate with no other signals",
      },
    ],
    correct: "A",
    explanation:
      "OOM killer messages are strong memory-exhaustion evidence; still correlate with metrics and earlier symptoms.",
  },
  {
    id: "f4",
    prompt: "How should you treat temporal correlation?",
    options: [
      {
        key: "A",
        label:
          "Use it to build timelines and hypotheses — but correlation alone does not prove causation; check alternatives",
      },
      {
        key: "B",
        label: "If two events share a minute, causation is proven forever",
      },
      {
        key: "C",
        label: "Never compare log times to metrics",
      },
      {
        key: "D",
        label: "Only the latest warning can be the cause",
      },
    ],
    correct: "A",
    explanation:
      "Good diagnosis orders events and tests competing explanations; time alignment is evidence, not automatic proof.",
  },
  {
    id: "f5",
    prompt: "Symptom versus root cause — which example is right?",
    options: [
      {
        key: "A",
        label:
          "Application timeouts can be a symptom of a slow database query; the slow query log is closer to the dependency cause",
      },
      {
        key: "B",
        label: "Every warning line is automatically the root cause",
      },
      {
        key: "C",
        label: "Symptoms never appear in application logs",
      },
      {
        key: "D",
        label: "Root causes cannot appear in kernel logs",
      },
    ],
    correct: "A",
    explanation:
      "Users feel the app; the database duration line may explain why. Do not stop at the first symptom.",
  },
  {
    id: "f6",
    prompt:
      "What belongs in an evidence-based next action after an OOM incident?",
    options: [
      {
        key: "A",
        label:
          "Preserve relevant logs, inspect memory consumers/limits, and verify whether pressure returns — not reboot-and-delete-evidence",
      },
      {
        key: "B",
        label: "Wipe journals immediately so the incident cannot be reviewed",
      },
      {
        key: "C",
        label: "Ignore OOM because the process might restart",
      },
      {
        key: "D",
        label: "Tune only DNS TTL and skip memory analysis",
      },
    ],
    correct: "A",
    explanation:
      "Preserve evidence, measure the suspected resource, and validate after changes.",
  },
  {
    id: "f7",
    prompt: "Which journalctl flag follows new entries (in concept)?",
    options: [
      {
        key: "A",
        label: "journalctl -f",
      },
      {
        key: "B",
        label: "journalctl --delete-all",
      },
      {
        key: "C",
        label: "journalctl --ignore-time",
      },
      {
        key: "D",
        label: "journalctl --only-emojis",
      },
    ],
    correct: "A",
    explanation:
      "`-f` follows the journal stream — simulated here without a live host feed.",
  },
  {
    id: "f8",
    prompt:
      "In a mixed incident with OOM at 13:22 and a slow query at 14:00, what is careful prioritization?",
    options: [
      {
        key: "A",
        label:
          "Treat the earlier memory/OOM chain as the primary outage candidate; evaluate later disk/DB/nginx findings as separate or secondary unless evidence links them",
      },
      {
        key: "B",
        label: "Blame the 14:00 query for causing the 13:22 OOM",
      },
      {
        key: "C",
        label: "Declare every line equally primary with no timeline",
      },
      {
        key: "D",
        label: "Discard kernel evidence because apps are louder",
      },
    ],
    correct: "A",
    explanation:
      "Order matters. Later warnings can be real and still not explain an earlier OOM window.",
  },
];

type AnswerMap = Record<
  string,
  { selected: string | null; submitted: boolean }
>;

function QuizPanel({
  title,
  description,
  questions,
}: {
  title: string;
  description: string;
  questions: readonly QuizQuestion[];
}) {
  const [answers, setAnswers] = useState<AnswerMap>({});

  function patch(
    id: string,
    partial: { selected?: string | null; submitted?: boolean },
  ) {
    setAnswers((prev) => ({
      ...prev,
      [id]: {
        selected: prev[id]?.selected ?? null,
        submitted: prev[id]?.submitted ?? false,
        ...partial,
      },
    }));
  }

  const submittedCount = questions.filter(
    (q) => answers[q.id]?.submitted,
  ).length;
  const correctCount = questions.filter(
    (q) => answers[q.id]?.submitted && answers[q.id]?.selected === q.correct,
  ).length;

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          {title}
        </h3>
        <p className="text-muted-foreground text-sm">{description}</p>
        <p className="text-muted-foreground text-xs">
          Score {correctCount}/{submittedCount} checked
          {submittedCount < questions.length
            ? ` · ${questions.length - submittedCount} remaining`
            : ""}
        </p>
      </div>

      <div className="space-y-6">
        {questions.map((q, index) => {
          const st = answers[q.id] ?? { selected: null, submitted: false };
          return (
            <div key={q.id} className="space-y-2">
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

export function LogsPerformanceKnowledgeCheck() {
  return (
    <QuizPanel
      title="Knowledge check"
      description="Confirm logging fundamentals, journalctl filtering, severity, and kernel vs application messages before the labs. Answers stay hidden until you check each question."
      questions={MID_LESSON_QUESTIONS}
    />
  );
}

export function LogsPerformanceQuiz() {
  return (
    <QuizPanel
      title="Lesson quiz"
      description="Cover log locations, severity, performance patterns, timeline correlation, symptom vs cause, and evidence-based next steps."
      questions={FINAL_QUESTIONS}
    />
  );
}
