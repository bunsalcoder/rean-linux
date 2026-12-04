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
    prompt: "Which order best describes the Linux boot sequence?",
    options: [
      {
        key: "A",
        label:
          "Firmware → bootloader → kernel → initramfs → root filesystem → systemd (PID 1) → services → target / login",
      },
      {
        key: "B",
        label: "nginx → docker → firmware → kernel",
      },
      {
        key: "C",
        label: "Userspace services always start before the kernel",
      },
      {
        key: "D",
        label: "Initramfs only runs after multi-user.target",
      },
    ],
    correct: "A",
    explanation:
      "Each stage depends on the previous handoff. A failure early prevents later stages from starting normally.",
  },
  {
    id: "m2",
    prompt: "What does BIOS/UEFI firmware do during boot?",
    options: [
      {
        key: "A",
        label:
          "Initializes hardware and hands control to the bootloader — delays here inflate total boot time before Linux userspace tools run",
      },
      {
        key: "B",
        label: "Starts nginx and postgresql directly",
      },
      {
        key: "C",
        label: "Replaces systemd on modern systems",
      },
      {
        key: "D",
        label: "Only runs after network-online.target",
      },
    ],
    correct: "A",
    explanation:
      "Firmware time is visible in systemd-analyze time but not in userspace blame lists.",
  },
  {
    id: "m3",
    prompt: "What is the initramfs for?",
    options: [
      {
        key: "A",
        label:
          "A temporary early userspace that loads modules and finds/mounts the real root before handing off to PID 1",
      },
      {
        key: "B",
        label: "The final multi-user.target itself",
      },
      {
        key: "C",
        label: "Only a graphical login manager",
      },
      {
        key: "D",
        label: "A replacement for the bootloader",
      },
    ],
    correct: "A",
    explanation:
      "Slow root device discovery in initramfs delays everything that follows.",
  },
  {
    id: "m4",
    prompt:
      "How do default.target, multi-user.target, and graphical.target relate?",
    options: [
      {
        key: "A",
        label:
          "default.target usually aliases multi-user or graphical; those targets are boot milestones that pull in their dependency trees",
      },
      {
        key: "B",
        label: "They are unrelated filesystems on /boot",
      },
      {
        key: "C",
        label: "graphical.target always starts before the kernel",
      },
      {
        key: "D",
        label: "multi-user.target disables all networking forever",
      },
    ],
    correct: "A",
    explanation:
      "Targets are synchronization points. Reaching a target does not prove every optional unit succeeded.",
  },
  {
    id: "m5",
    prompt: "After= versus Requires= — which statement is accurate?",
    options: [
      {
        key: "A",
        label:
          "After=/Before= order units; Requires=/Wants= pull dependencies — ordering and dependency are related but not interchangeable",
      },
      {
        key: "B",
        label: "After= always starts and fails the other unit",
      },
      {
        key: "C",
        label: "Requires= only changes log formatting",
      },
      {
        key: "D",
        label: "Wants= is identical to Requires= in every case",
      },
    ],
    correct: "A",
    explanation:
      "You can order without requiring, and weak wants differ from hard requires.",
  },
];

const FINAL_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: "f1",
    prompt: "What does `systemd-analyze blame` show?",
    options: [
      {
        key: "A",
        label:
          "Userspace units sorted by how long they took to start — not firmware time and not automatically the critical path",
      },
      {
        key: "B",
        label: "Only BIOS option ROM versions",
      },
      {
        key: "C",
        label: "A guarantee that the top unit delayed the target the most",
      },
      {
        key: "D",
        label: "Kernel module signatures exclusively",
      },
    ],
    correct: "A",
    explanation:
      "Blame is individual start durations. Use critical-chain for dependency path delay.",
  },
  {
    id: "f2",
    prompt: "Why might the slowest blame entry not determine total boot time?",
    options: [
      {
        key: "A",
        label:
          "Services start in parallel; a long unit off the critical path may finish while another dependency chain still blocks the target",
      },
      {
        key: "B",
        label: "systemd never starts more than one unit",
      },
      {
        key: "C",
        label: "blame includes firmware seconds for every unit",
      },
      {
        key: "D",
        label: "All units are always sequential end-to-end",
      },
    ],
    correct: "A",
    explanation:
      "Parallelism is why critical-chain analysis exists alongside blame.",
  },
  {
    id: "f3",
    prompt: "Enabled versus active — which is right?",
    options: [
      {
        key: "A",
        label:
          "Enabled means start at boot (unit file state); active means running now — a unit can be enabled but failed/inactive after a bad start",
      },
      {
        key: "B",
        label:
          "Enabled and active are always identical words for the same state",
      },
      {
        key: "C",
        label: "Active units cannot have dependencies",
      },
      {
        key: "D",
        label: "Disabled units always remain active forever",
      },
    ],
    correct: "A",
    explanation:
      "is-enabled and is-active answer different questions during troubleshooting.",
  },
  {
    id: "f4",
    prompt: "Warning vs failure vs performance bottleneck?",
    options: [
      {
        key: "A",
        label:
          "A warning flags abnormal conditions; a failure means a unit did not succeed; a bottleneck is something that stretches the path to ready even if units eventually succeed",
      },
      {
        key: "B",
        label: "Every warning is a hard failure and a bottleneck",
      },
      {
        key: "C",
        label: "Bottlenecks never appear without failed units",
      },
      {
        key: "D",
        label: "Failures never appear in journalctl -b",
      },
    ],
    correct: "A",
    explanation:
      "Slow DHCP can bottleneck without failing; nginx exit-code fails without necessarily lengthening firmware time.",
  },
  {
    id: "f5",
    prompt: "When is disabling a service a safe boot optimization?",
    options: [
      {
        key: "A",
        label:
          "After confirming it is unnecessary for the host’s role, reviewing dependents, measuring impact, and validating functionality — never by disabling essentials like ssh/udev blindly",
      },
      {
        key: "B",
        label: "Always disable the top blame entry immediately",
      },
      {
        key: "C",
        label: "Disable local-fs.target to skip mounts",
      },
      {
        key: "D",
        label: "Disable PID 1 to speed startup",
      },
    ],
    correct: "A",
    explanation:
      "Blind disables break remote access, devices, and dependent apps. Measure and validate.",
  },
  {
    id: "f6",
    prompt: "What does `journalctl -b -p warning` emphasize?",
    options: [
      {
        key: "A",
        label:
          "Messages from the current boot at warning priority and more severe — useful for delayed mounts, timeouts, and failed starts",
      },
      {
        key: "B",
        label: "Only debug spam from previous boots",
      },
      {
        key: "C",
        label: "Deletes warnings from the journal",
      },
      {
        key: "D",
        label: "Prints firmware option ROM bytes only",
      },
    ],
    correct: "A",
    explanation:
      "Boot-scoped priority filters focus the investigation without dumping every info line.",
  },
  {
    id: "f7",
    prompt:
      "How do you distinguish boot-time problems from post-startup problems?",
    options: [
      {
        key: "A",
        label:
          "Boot-time issues appear in firmware/kernel/userspace startup timing and early journal/-b lines; post-startup issues begin after the target is reached during steady-state operation",
      },
      {
        key: "B",
        label: "Everything after power-on is forever a boot problem",
      },
      {
        key: "C",
        label: "dmesg only records events after lunchtime",
      },
      {
        key: "D",
        label: "If ping works, boot never had issues",
      },
    ],
    correct: "A",
    explanation:
      "A slow API at noon may be load or app logic — not the same as a 40s mount wait at boot.",
  },
  {
    id: "f8",
    prompt: "What does `systemd-analyze critical-chain` help you see?",
    options: [
      {
        key: "A",
        label:
          "The dependency path that delays reaching the default target, including ordering waits — complementary to blame",
      },
      {
        key: "B",
        label: "A random list of disabled timers",
      },
      {
        key: "C",
        label: "Only the single longest parallel unit always",
      },
      {
        key: "D",
        label: "UEFI secure boot certificates exclusively",
      },
    ],
    correct: "A",
    explanation:
      "Critical-chain answers “what held up the target?” rather than “what took longest alone?”",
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

export function BootPerformanceKnowledgeCheck() {
  return (
    <QuizPanel
      title="Knowledge check"
      description="Confirm boot sequence, firmware/bootloader/kernel/initramfs roles, targets, and unit ordering vs dependencies before the labs. Answers stay hidden until you check each question."
      questions={MID_LESSON_QUESTIONS}
    />
  );
}

export function BootPerformanceQuiz() {
  return (
    <QuizPanel
      title="Lesson quiz"
      description="Cover systemd-analyze, critical-chain vs blame, enabled vs active, failures vs bottlenecks, safe optimization, and boot vs post-startup issues."
      questions={FINAL_QUESTIONS}
    />
  );
}
