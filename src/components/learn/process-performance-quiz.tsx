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
    prompt: "What is a process on Linux?",
    options: [
      {
        key: "A",
        label:
          "A running instance of a program with its own PID, memory mappings, and scheduling state",
      },
      {
        key: "B",
        label: "Only the on-disk binary file, never something that runs",
      },
      {
        key: "C",
        label: "A synonym for a filesystem mount point",
      },
      {
        key: "D",
        label: "A network interface counter from ss",
      },
    ],
    correct: "A",
    explanation:
      "A program is the executable. A process is that program running: it gets a PID, address space, and a state the scheduler can manage.",
  },
  {
    id: "m2",
    prompt: "What do PID and PPID identify?",
    options: [
      {
        key: "A",
        label:
          "PID is the process ID. PPID is the parent process ID that created or adopted it.",
      },
      {
        key: "B",
        label: "PID is always 1. PPID is always the hostname.",
      },
      {
        key: "C",
        label: "PID and PPID are interchangeable nice values.",
      },
      {
        key: "D",
        label: "PPID is the percent of CPU only.",
      },
    ],
    correct: "A",
    explanation:
      "Every process has a PID. PPID points at the parent. That relationship is how trees and orphan/zombie stories are told.",
  },
  {
    id: "m3",
    prompt: "How do threads relate to processes at a high level?",
    options: [
      {
        key: "A",
        label:
          "Threads are schedulable execution contexts that usually share a process address space; a process can own many threads",
      },
      {
        key: "B",
        label: "Threads and processes are identical in every kernel metric",
      },
      {
        key: "C",
        label: "A process can never have more than one thread",
      },
      {
        key: "D",
        label: "Threads only exist for zombie processes",
      },
    ],
    correct: "A",
    explanation:
      "Processes own resources. Threads share most of that space while remaining separately schedulable — which is why huge thread counts can add overhead.",
  },
  {
    id: "m4",
    prompt:
      "What does process state D usually indicate during troubleshooting?",
    options: [
      {
        key: "A",
        label:
          "Uninterruptible sleep — often waiting on I/O — where signals may not help until the wait completes",
      },
      {
        key: "B",
        label: "The process finished cleanly and was reaped",
      },
      {
        key: "C",
        label: "The process is only a userspace nice value",
      },
      {
        key: "D",
        label: "The process is guaranteed to be a zombie",
      },
    ],
    correct: "A",
    explanation:
      "State D commonly appears for tasks blocked in uninterruptible waits (often disk). Investigate the underlying I/O instead of assuming a normal kill path.",
  },
];

const FINAL_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: "q1",
    prompt: "What is a zombie process?",
    options: [
      {
        key: "A",
        label:
          "A process that has exited but still occupies a PID entry until its parent reaps it",
      },
      {
        key: "B",
        label: "A process using 100% CPU in state R",
      },
      {
        key: "C",
        label: "Any daemon started by systemd",
      },
      {
        key: "D",
        label: "A thread with a high nice value",
      },
    ],
    correct: "A",
    explanation:
      "Zombies are already dead; they wait for the parent to collect their exit status. Fix the parent (or let init adopt), rather than treating kill-on-zombie as the real cure.",
  },
  {
    id: "q2",
    prompt: "What is the practical difference between RSS and VSZ?",
    options: [
      {
        key: "A",
        label:
          "RSS is resident physical memory in use. VSZ is the larger virtual address-space size, including mappings that may not be resident",
      },
      {
        key: "B",
        label: "RSS and VSZ are identical on every process",
      },
      {
        key: "C",
        label: "VSZ is always smaller than RSS",
      },
      {
        key: "D",
        label: "RSS measures only network buffers",
      },
    ],
    correct: "A",
    explanation:
      "RSS answers how much RAM is currently touched. VSZ describes the virtual map, which can look huge without meaning that much RAM is used.",
  },
  {
    id: "q3",
    prompt: "Why is high resource consumption not automatically a problem?",
    options: [
      {
        key: "A",
        label:
          "Busy processes can be healthy under load; trends, SLOs, and competing work decide whether the usage is harmful",
      },
      {
        key: "B",
        label: "Any %CPU above 1% requires an immediate reboot",
      },
      {
        key: "C",
        label: "RSS above 10 MiB always means swap thrashing",
      },
      {
        key: "D",
        label: "Process metrics never need workload context",
      },
    ],
    correct: "A",
    explanation:
      "A database using CPU and RAM during peak traffic can be normal. Compare against capacity, response time, and whether other work is starved.",
  },
  {
    id: "q4",
    prompt: "What do nice and renice change?",
    options: [
      {
        key: "A",
        label:
          "Scheduling preference (lower nice → higher priority preference). They do not guarantee exact CPU share or fix every bottleneck",
      },
      {
        key: "B",
        label: "Filesystem mount options only",
      },
      {
        key: "C",
        label: "The process PID permanently",
      },
      {
        key: "D",
        label: "DNS resolution order",
      },
    ],
    correct: "A",
    explanation:
      "nice/renice adjust relative priority. They are fairness tools, not a substitute for finding the real cause of saturation.",
  },
  {
    id: "q5",
    prompt: "Which statement about process priority is accurate?",
    options: [
      {
        key: "A",
        label:
          "Priority reflects scheduling preference; changing it is not a substitute for fixing an underlying bottleneck",
      },
      {
        key: "B",
        label: "Priority deletes zombies automatically",
      },
      {
        key: "C",
        label: "Priority equals %MEM in every `ps` listing",
      },
      {
        key: "D",
        label: "Priority is only meaningful for state I kernel threads",
      },
    ],
    correct: "A",
    explanation:
      "Priority steers who gets CPU preference. It will not repair a disk stall, reclaim a leaky heap, or replace diagnosis.",
  },
  {
    id: "q6",
    prompt: "Why inspect parent-child relationships during an incident?",
    options: [
      {
        key: "A",
        label:
          "They reveal application structure — masters and workers, which parent owns zombies, and where work actually lives",
      },
      {
        key: "B",
        label: "PPID is only decorative and never used in triage",
      },
      {
        key: "C",
        label: "Children never inherit any relationship to daemons",
      },
      {
        key: "D",
        label: "Only PID 1 can have children",
      },
    ],
    correct: "A",
    explanation:
      "`pstree` and PPID columns show how services are composed. That context keeps you from blaming the wrong process.",
  },
  {
    id: "q7",
    prompt: "What does state S mean?",
    options: [
      {
        key: "A",
        label:
          "Interruptible sleep — waiting for an event, common for healthy idle services",
      },
      {
        key: "B",
        label: "The process is uninterruptible forever",
      },
      {
        key: "C",
        label: "The process is a zombie",
      },
      {
        key: "D",
        label: "The process was stopped by a debugger only",
      },
    ],
    correct: "A",
    explanation:
      "Most daemons spend time in S waiting for work. It is normal unless accompanied by other unhealthy signals.",
  },
  {
    id: "q8",
    prompt: "Which command family helps locate PIDs by name?",
    options: [
      {
        key: "A",
        label: "`pgrep` and `pidof`",
      },
      {
        key: "B",
        label: "`mkfs` and `fdisk`",
      },
      {
        key: "C",
        label: "`useradd` and `passwd`",
      },
      {
        key: "D",
        label: "`iptables` and `nft`",
      },
    ],
    correct: "A",
    explanation:
      "`pgrep` finds PIDs matching a pattern. `pidof` returns PIDs for a command name. Both are process-discovery tools.",
  },
  {
    id: "q9",
    prompt:
      "A process stays in D while wa is high. What is a sound next thought?",
    options: [
      {
        key: "A",
        label:
          "Investigate possible I/O problems underneath; do not assume a normal terminate-and-forget path",
      },
      {
        key: "B",
        label: "Raise nice until the disk latency disappears",
      },
      {
        key: "C",
        label: "Delete /proc to clear D-state tasks",
      },
      {
        key: "D",
        label: "D-state always means the CPU is out of cores",
      },
    ],
    correct: "A",
    explanation:
      "D plus elevated wa points at waiting for I/O. Follow storage evidence instead of treating it like an ordinary runnable task.",
  },
  {
    id: "q10",
    prompt: "What should you remember about CPU time allocation and fairness?",
    options: [
      {
        key: "A",
        label:
          "The scheduler shares CPU among runnable tasks; nice values bias preference but do not promise exact percentages",
      },
      {
        key: "B",
        label: "Only one process may ever run on a multi-core host",
      },
      {
        key: "C",
        label: "Nice 19 always receives 100% of every CPU",
      },
      {
        key: "D",
        label: "Fairness means ignoring process states entirely",
      },
    ],
    correct: "A",
    explanation:
      "Linux scheduling aims for fairness among runnable work. Nice adjusts relative weight. Exact CPU shares still depend on who is runnable and for how long.",
  },
];

function QuizPanel({
  title,
  description,
  questions,
}: {
  title: string;
  description: string;
  questions: readonly QuizQuestion[];
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const allAnswered = questions.every((question) => answers[question.id]);
  const score = questions.filter(
    (question) => answers[question.id] === question.correct,
  ).length;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          {title}
        </h3>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>

      <ol className="space-y-4">
        {questions.map((question, index) => {
          const selected = answers[question.id];
          const isCorrect = selected === question.correct;
          return (
            <li key={question.id} className="space-y-2">
              <p className="text-sm">
                {index + 1}. {question.prompt}
              </p>
              <ul className="space-y-2">
                {question.options.map((option) => {
                  const isSelected = selected === option.key;
                  const showResult = submitted && isSelected;
                  return (
                    <li key={option.key}>
                      <button
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [question.id]: option.key,
                          }))
                        }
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
              {submitted ? (
                <Callout title={isCorrect ? "Correct" : "Explanation"}>
                  {question.explanation}
                </Callout>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          disabled={!allAnswered || submitted}
          onClick={() => setSubmitted(true)}
        >
          Check answers
        </Button>
        {submitted ? (
          <p className="text-muted-foreground text-sm">
            Score: {score}/{questions.length}
          </p>
        ) : null}
        {submitted ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
            }}
          >
            Retry
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function ProcessPerformanceKnowledgeCheck() {
  return (
    <QuizPanel
      title="Knowledge check"
      description="Quick checks on processes, PID/PPID, threads, and the D state before you continue the labs."
      questions={MID_LESSON_QUESTIONS}
    />
  );
}

export function ProcessPerformanceQuiz() {
  return (
    <QuizPanel
      title="Knowledge check"
      description="Ten questions on process states, zombies, RSS versus VSZ, nice values, priority, and parent-child relationships. Explanations appear after you submit."
      questions={FINAL_QUESTIONS}
    />
  );
}
