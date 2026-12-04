"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { BootPerformanceSequence } from "@/components/learn/boot-performance-sequence";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import { createInitialBootState } from "@/lib/simulate-boot-performance";
import { cn } from "@/lib/utils";

type StepId = "inspect" | "diagnose" | "services" | "recommend" | "complete";

type Option = { key: string; label: string; correct: boolean };

const INSPECT_OPTIONS: readonly Option[] = [
  {
    key: "A",
    label:
      "Use systemd-analyze time to separate firmware/kernel/userspace, then blame + critical-chain, and review failed/waiting units with status and journalctl -b.",
    correct: true,
  },
  {
    key: "B",
    label: "Disable every enabled unit before measuring anything.",
    correct: false,
  },
  {
    key: "C",
    label: "Only read /proc on the learner’s real host from this browser.",
    correct: false,
  },
  {
    key: "D",
    label: "Ignore firmware time because blame lists services.",
    correct: false,
  },
];

const DIAGNOSE_OPTIONS: readonly Option[] = [
  {
    key: "A",
    label:
      "Primary userspace delay is the data.mount / local-fs wait; firmware is also slower than baseline; nginx failure is a separate availability issue.",
    correct: true,
  },
  {
    key: "B",
    label: "Only bluetooth.service can explain every symptom.",
    correct: false,
  },
  {
    key: "C",
    label: "Target reached proves nginx is healthy.",
    correct: false,
  },
  {
    key: "D",
    label: "critical-chain and blame are always identical lists.",
    correct: false,
  },
];

const SERVICE_OPTIONS: readonly Option[] = [
  {
    key: "A",
    label:
      "data.mount (waiting) and nginx.service (failed) are the key units; NetworkManager is mildly slow but secondary to the mount stall.",
    correct: true,
  },
  {
    key: "B",
    label: "systemd-udevd.service must be disabled to finish the boot.",
    correct: false,
  },
  {
    key: "C",
    label: "ssh.service failed and blocked firmware.",
    correct: false,
  },
  {
    key: "D",
    label: "No units are relevant; only BIOS settings matter forever.",
    correct: false,
  },
];

const RECOMMEND_OPTIONS: readonly Option[] = [
  {
    key: "A",
    label:
      "Fix the fictional data.mount device wait first, investigate nginx’s exit-code failure, note firmware for hardware follow-up, and only then consider disabling truly optional units after dependency review.",
    correct: true,
  },
  {
    key: "B",
    label: "Disable ssh and udev immediately to win the race.",
    correct: false,
  },
  {
    key: "C",
    label: "Raise every TimeoutStartUSec without reading journals.",
    correct: false,
  },
  {
    key: "D",
    label:
      "Declare the boot healthy because multi-user.target eventually appears.",
    correct: false,
  },
];

function StepChoices({
  title,
  options,
  selected,
  submitted,
  onSelect,
  onSubmit,
  explanation,
}: {
  title: string;
  options: readonly Option[];
  selected: string | null;
  submitted: boolean;
  onSelect: (key: string) => void;
  onSubmit: () => void;
  explanation: string;
}) {
  const correct = options.find((o) => o.correct)?.key;
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">{title}</p>
      <div className="space-y-2">
        {options.map((opt) => (
          <button
            key={opt.key}
            type="button"
            disabled={submitted}
            onClick={() => onSelect(opt.key)}
            className={cn(
              "w-full rounded-lg border p-3 text-left text-sm transition-colors",
              !submitted && "hover:bg-muted/60 cursor-pointer",
              !submitted &&
                selected === opt.key &&
                "border-primary bg-primary/5",
              !submitted && selected !== opt.key && "border-border",
              submitted &&
                opt.key === correct &&
                "border-primary bg-primary/10",
              submitted &&
                selected === opt.key &&
                opt.key !== correct &&
                "border-destructive bg-destructive/10",
              submitted &&
                opt.key !== correct &&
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
        onClick={onSubmit}
      >
        Check step
      </Button>
      {submitted ? (
        <Callout title={selected === correct ? "Correct" : "Not quite"}>
          {explanation}
        </Callout>
      ) : null}
    </div>
  );
}

export function BootPerformanceAssessment() {
  const [step, setStep] = useState<StepId>("inspect");
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  function advance(next: StepId) {
    setStep(next);
    setSelected(null);
    setSubmitted(false);
  }

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          Final boot incident
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          The host boots into the multiple-problems scenario: slower firmware, a
          mount wait, and a failed nginx unit. Inspect the sequence, diagnose
          the delay, identify services, and recommend a safe optimization path.
          Answers stay hidden until you check each step.
        </p>
      </div>

      <BootPerformanceSequence
        embeddedState={createInitialBootState("multiple-problems")}
      />

      <TerminalSimulator
        title="Final incident — bootlab"
        bootPerformance="multiple-problems"
        suggestionsLabel="Inspect with"
      />

      {step === "inspect" ? (
        <StepChoices
          title="1. How do you inspect this boot?"
          options={INSPECT_OPTIONS}
          selected={selected}
          submitted={submitted}
          onSelect={setSelected}
          onSubmit={() => {
            setSubmitted(true);
            if (selected === "A") {
              // stay until they click continue via effect below
            }
          }}
          explanation="Measure stages first (time), then userspace units (blame/critical-chain), then failures (status/journal). Never disable blindly."
        />
      ) : null}

      {step === "diagnose" ? (
        <StepChoices
          title="2. What is the diagnosis?"
          options={DIAGNOSE_OPTIONS}
          selected={selected}
          submitted={submitted}
          onSelect={setSelected}
          onSubmit={() => setSubmitted(true)}
          explanation="Separate firmware delay, mount-driven userspace delay, and the nginx failure. Do not collapse them into one cause."
        />
      ) : null}

      {step === "services" ? (
        <StepChoices
          title="3. Which services matter most?"
          options={SERVICE_OPTIONS}
          selected={selected}
          submitted={submitted}
          onSelect={setSelected}
          onSubmit={() => setSubmitted(true)}
          explanation="data.mount blocks local-fs; nginx failed separately. Essential units like udev/ssh are not the problem."
        />
      ) : null}

      {step === "recommend" ? (
        <StepChoices
          title="4. What is the safe recommendation?"
          options={RECOMMEND_OPTIONS}
          selected={selected}
          submitted={submitted}
          onSelect={setSelected}
          onSubmit={() => setSubmitted(true)}
          explanation="Fix blockers and failures first; treat optional disables as a later, dependency-aware step; never gut remote access or udev."
        />
      ) : null}

      {step === "complete" ? (
        <Callout title="Incident complete">
          You separated firmware vs userspace, used critical-chain thinking,
          identified mount and nginx issues, and chose a safe remediation order.
          Continue to the quiz to lock in the concepts.
        </Callout>
      ) : null}

      {submitted && step !== "complete" ? (
        <Button
          type="button"
          size="sm"
          onClick={() => {
            if (step === "inspect") advance("diagnose");
            else if (step === "diagnose") advance("services");
            else if (step === "services") advance("recommend");
            else if (step === "recommend") advance("complete");
          }}
          disabled={
            (step === "inspect" && selected !== "A") ||
            (step === "diagnose" && selected !== "A") ||
            (step === "services" && selected !== "A") ||
            (step === "recommend" && selected !== "A")
          }
        >
          Continue
        </Button>
      ) : null}
    </div>
  );
}
