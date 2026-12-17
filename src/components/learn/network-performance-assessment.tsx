"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { NetworkPerformanceTopology } from "@/components/learn/network-performance-topology";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  createInitialNetPerfState,
  FINAL_NETPERF_CONDITION,
  FINAL_NETPERF_IMPROVED_CONDITION,
} from "@/lib/simulate-network-performance";
import { cn } from "@/lib/utils";

type StepId =
  | "scope"
  | "commands"
  | "interpret"
  | "identify"
  | "recommend"
  | "verify"
  | "complete";

type OptionSet = {
  key: string;
  label: string;
  correct: boolean;
};

const SCOPE_OPTIONS: readonly OptionSet[] = [
  {
    key: "A",
    label:
      "Multiple symptoms appear together (elevated latency, mild loss, slow DNS, high util). I should inspect topology, interface counters, DNS timing, and sockets before naming a single root cause.",
    correct: true,
  },
  {
    key: "B",
    label: "App latency alone proves the NIC cable is unplugged.",
    correct: false,
  },
  {
    key: "C",
    label: "Any DNS time above 10 ms means the entire internet is down.",
    correct: false,
  },
  {
    key: "D",
    label: "Skip metrics — reboot the server immediately.",
    correct: false,
  },
] as const;

const COMMANDS_OPTIONS: readonly OptionSet[] = [
  {
    key: "A",
    label:
      "`ip -s link`, `ping`/`traceroute`, `dig`/`resolvectl status`, and `ss -s`/`ss -tan` — cover interface counters, path latency/loss, DNS, and socket pressure.",
    correct: true,
  },
  {
    key: "B",
    label: "Only `echo hello` — network tools are unnecessary.",
    correct: false,
  },
  {
    key: "C",
    label: "Only `ethtool` forever; ignore DNS and sockets.",
    correct: false,
  },
  {
    key: "D",
    label: "Run real traceroute against production from this browser lab.",
    correct: false,
  },
] as const;

const INTERPRET_OPTIONS: readonly OptionSet[] = [
  {
    key: "A",
    label:
      "Util ~72%, latency ~95 ms, loss ~1.1%, DNS ~210 ms, and rising connections — a mixed network problem spanning congestion and resolver delay.",
    correct: true,
  },
  {
    key: "B",
    label: "Everything is healthy because CPU is only 30%.",
    correct: false,
  },
  {
    key: "C",
    label: "DNS at 210 ms is irrelevant when util is high.",
    correct: false,
  },
  {
    key: "D",
    label: "Packet loss of 1.1% can only mean the disk is full.",
    correct: false,
  },
] as const;

const IDENTIFY_OPTIONS: readonly OptionSet[] = [
  {
    key: "A",
    label:
      "Mixed network performance problem: congested uplink/path plus slowed DNS compounding application latency.",
    correct: true,
  },
  {
    key: "B",
    label: "Pure disk I/O bottleneck with no network involvement.",
    correct: false,
  },
  {
    key: "C",
    label: "Healthy baseline — ignore the red metrics.",
    correct: false,
  },
  {
    key: "D",
    label: "Only an MTU blackhole with zero congestion signals.",
    correct: false,
  },
] as const;

const RECOMMEND_OPTIONS: readonly OptionSet[] = [
  {
    key: "A",
    label:
      "Next: separate congestion (top talkers / capacity) from DNS (resolver health/caching) using timeline correlation, then remediate the leading contributor first while watching app response.",
    correct: true,
  },
  {
    key: "B",
    label: "Disable all monitoring so alerts stop.",
    correct: false,
  },
  {
    key: "C",
    label: "Set MTU to 64 and hope large transfers improve.",
    correct: false,
  },
  {
    key: "D",
    label: "Blame the database exclusively despite healthy DB RTT.",
    correct: false,
  },
] as const;

type StepState = {
  selected: string | null;
  submitted: boolean;
};

function StepOptions({
  options,
  selected,
  submitted,
  onSelect,
}: {
  options: readonly OptionSet[];
  selected: string | null;
  submitted: boolean;
  onSelect: (key: string) => void;
}) {
  return (
    <div className="space-y-2">
      {options.map((opt) => (
        <button
          key={opt.key}
          type="button"
          disabled={submitted}
          onClick={() => {
            if (!submitted) onSelect(opt.key);
          }}
          className={cn(
            "focus-visible:ring-ring w-full rounded-lg border p-3 text-left text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none",
            !submitted && "hover:bg-muted/60 cursor-pointer",
            !submitted && selected === opt.key && "border-primary bg-primary/5",
            !submitted && selected !== opt.key && "border-border",
            submitted && opt.correct && "border-primary bg-primary/10",
            submitted &&
              selected === opt.key &&
              !opt.correct &&
              "border-destructive bg-destructive/10",
            submitted &&
              selected !== opt.key &&
              !opt.correct &&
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
  );
}

function Feedback({
  ok,
  good,
  bad,
  onContinue,
}: {
  ok: boolean;
  good: string;
  bad: string;
  onContinue: () => void;
}) {
  return (
    <div className="space-y-3">
      <div
        className={cn(
          "rounded-lg border p-3",
          ok
            ? "border-primary/40 bg-primary/5"
            : "border-destructive/40 bg-destructive/5",
        )}
      >
        <p
          className={cn(
            "text-sm font-medium",
            ok ? "text-primary" : "text-destructive",
          )}
        >
          {ok ? "Correct" : "Not quite"}
        </p>
        <p className="text-muted-foreground mt-1 text-sm">{ok ? good : bad}</p>
      </div>
      <Button size="sm" variant="outline" onClick={onContinue}>
        Continue →
      </Button>
    </div>
  );
}

export function NetworkPerformanceAssessment() {
  const [currentStep, setCurrentStep] = useState<StepId>("scope");
  const [stepStates, setStepStates] = useState<Record<string, StepState>>({});
  const incidentState = createInitialNetPerfState(FINAL_NETPERF_CONDITION);
  const improvedState = createInitialNetPerfState(
    FINAL_NETPERF_IMPROVED_CONDITION,
  );

  function getStep(step: StepId): StepState {
    return stepStates[step] ?? { selected: null, submitted: false };
  }

  function updateStep(step: StepId, patch: Partial<StepState>) {
    setStepStates((prev) => ({
      ...prev,
      [step]: { ...getStep(step), ...patch },
    }));
  }

  const ss = getStep(currentStep);

  return (
    <div className="space-y-6">
      <div className="border-border bg-muted/40 rounded-lg border p-4">
        <p className="text-foreground text-sm font-semibold">
          Integrated Network Incident
        </p>
        <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
          Users report ~1250 ms app responses. Monitoring shows elevated
          latency, mild packet loss, slower DNS, and rising interface
          utilization. Inspect the topology, run simulated commands, interpret
          evidence, identify the problem class, and recommend the next
          diagnostic step.
        </p>
      </div>

      {currentStep !== "complete" && currentStep !== "verify" && (
        <NetworkPerformanceTopology state={incidentState} />
      )}

      {currentStep === "scope" && (
        <div className="space-y-4">
          <p className="text-foreground text-sm font-semibold">
            Step 1 — Establish affected scope
          </p>
          <p className="text-muted-foreground text-sm">
            Multiple signals fired at once. How do you frame the incident?
          </p>
          <StepOptions
            options={SCOPE_OPTIONS}
            selected={ss.selected}
            submitted={ss.submitted}
            onSelect={(key) => updateStep("scope", { selected: key })}
          />
          {!ss.submitted ? (
            <Button
              size="sm"
              disabled={!ss.selected}
              onClick={() => updateStep("scope", { submitted: true })}
            >
              Submit
            </Button>
          ) : (
            <Feedback
              ok={ss.selected === "A"}
              good="Right — mixed symptoms need structured evidence gathering, not a single-metric guess."
              bad="Do not jump to reboot or a single absolute claim. Scope the path, DNS, and sockets first."
              onContinue={() => setCurrentStep("commands")}
            />
          )}
        </div>
      )}

      {currentStep === "commands" && (
        <div className="space-y-4">
          <p className="text-foreground text-sm font-semibold">
            Step 2 — Run diagnostic commands
          </p>
          <p className="text-muted-foreground text-sm">
            Use the simulated terminal, then choose the command set that covers
            interface, path, DNS, and sockets.
          </p>
          <TerminalSimulator
            networkPerformance={FINAL_NETPERF_CONDITION}
            suggestions={[
              { command: "ip -s link", label: "ip -s link" },
              { command: "ping 8.8.8.8", label: "ping 8.8.8.8" },
              { command: "traceroute 8.8.8.8", label: "traceroute" },
              { command: "dig api.example.com", label: "dig" },
              { command: "ss -s", label: "ss -s" },
              { command: "ss -tan", label: "ss -tan" },
              { command: "resolvectl status", label: "resolvectl" },
            ]}
            suggestionsLabel="Investigate the incident"
          />
          <StepOptions
            options={COMMANDS_OPTIONS}
            selected={ss.selected}
            submitted={ss.submitted}
            onSelect={(key) => updateStep("commands", { selected: key })}
          />
          {!ss.submitted ? (
            <Button
              size="sm"
              disabled={!ss.selected}
              onClick={() => updateStep("commands", { submitted: true })}
            >
              Submit
            </Button>
          ) : (
            <Feedback
              ok={ss.selected === "A"}
              good="Those four areas — counters, path, DNS, sockets — match a systematic network performance workflow."
              bad="You need interface stats, path latency/loss, DNS timing, and socket state — not a single unrelated command."
              onContinue={() => setCurrentStep("interpret")}
            />
          )}
        </div>
      )}

      {currentStep === "interpret" && (
        <div className="space-y-4">
          <p className="text-foreground text-sm font-semibold">
            Step 3 — Interpret evidence
          </p>
          <div className="border-border bg-terminal text-terminal-foreground space-y-1 rounded border p-3 font-mono text-xs">
            <p>util 72% · latency 95 ms · loss 1.1% · retransmits 64</p>
            <p>DNS query time 210 ms · ESTAB 320 · TIME_WAIT 180</p>
            <p>App response 1250 ms · CPU 30% · disk await 3 ms</p>
          </div>
          <StepOptions
            options={INTERPRET_OPTIONS}
            selected={ss.selected}
            submitted={ss.submitted}
            onSelect={(key) => updateStep("interpret", { selected: key })}
          />
          {!ss.submitted ? (
            <Button
              size="sm"
              disabled={!ss.selected}
              onClick={() => updateStep("interpret", { submitted: true })}
            >
              Submit
            </Button>
          ) : (
            <Feedback
              ok={ss.selected === "A"}
              good="You correlated util, latency/loss, and DNS instead of stopping at one green host metric."
              bad="CPU being moderate does not clear network or DNS. Read the network-specific signals together."
              onContinue={() => setCurrentStep("identify")}
            />
          )}
        </div>
      )}

      {currentStep === "identify" && (
        <div className="space-y-4">
          <p className="text-foreground text-sm font-semibold">
            Step 4 — Identify the problem class
          </p>
          <StepOptions
            options={IDENTIFY_OPTIONS}
            selected={ss.selected}
            submitted={ss.submitted}
            onSelect={(key) => updateStep("identify", { selected: key })}
          />
          {!ss.submitted ? (
            <Button
              size="sm"
              disabled={!ss.selected}
              onClick={() => updateStep("identify", { submitted: true })}
            >
              Submit
            </Button>
          ) : (
            <Feedback
              ok={ss.selected === "A"}
              good="Mixed congestion + DNS drag matches the topology highlights and metric bundle."
              bad="This incident is not a quiet healthy baseline or a pure disk/MTU-only story."
              onContinue={() => setCurrentStep("recommend")}
            />
          )}
        </div>
      )}

      {currentStep === "recommend" && (
        <div className="space-y-4">
          <p className="text-foreground text-sm font-semibold">
            Step 5 — Recommend the next diagnostic action
          </p>
          <StepOptions
            options={RECOMMEND_OPTIONS}
            selected={ss.selected}
            submitted={ss.submitted}
            onSelect={(key) => updateStep("recommend", { selected: key })}
          />
          {!ss.submitted ? (
            <Button
              size="sm"
              disabled={!ss.selected}
              onClick={() => updateStep("recommend", { submitted: true })}
            >
              Submit
            </Button>
          ) : (
            <Feedback
              ok={ss.selected === "A"}
              good="Separate contributors, prioritize with timeline correlation, and verify app response after each change."
              bad="Avoid destructive or unrelated next steps. Stay on congestion vs DNS separation."
              onContinue={() => setCurrentStep("verify")}
            />
          )}
        </div>
      )}

      {currentStep === "verify" && (
        <div className="space-y-4">
          <p className="text-foreground text-sm font-semibold">
            Step 6 — Verify improved baseline
          </p>
          <p className="text-muted-foreground text-sm">
            After simulated remediation, metrics return toward the healthy
            baseline. Confirm with topology and a quick terminal check.
          </p>
          <NetworkPerformanceTopology state={improvedState} />
          <TerminalSimulator
            networkPerformance={FINAL_NETPERF_IMPROVED_CONDITION}
            suggestions={[
              { command: "ip -s link", label: "ip -s link" },
              { command: "ping 8.8.8.8", label: "ping 8.8.8.8" },
              { command: "dig api.example.com", label: "dig" },
              { command: "ss -s", label: "ss -s" },
            ]}
            suggestionsLabel="Verify recovery"
          />
          <Button size="sm" onClick={() => setCurrentStep("complete")}>
            Mark investigation complete
          </Button>
        </div>
      )}

      {currentStep === "complete" && (
        <div className="border-border bg-primary/5 space-y-3 rounded-lg border p-5">
          <p className="text-foreground text-sm font-semibold">
            Investigation complete
          </p>
          <p className="text-muted-foreground text-sm leading-relaxed">
            You scoped a mixed incident, gathered interface/path/DNS/socket
            evidence, identified congestion plus DNS drag, and recommended
            correlated next steps — without trusting a single metric in
            isolation.
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setCurrentStep("scope");
              setStepStates({});
            }}
          >
            Restart assessment
          </Button>
        </div>
      )}

      <Callout title="Simulated incident only">
        Topology, metrics, and terminal output are fictional in-memory data.
        Nothing here touches real networks.
      </Callout>
    </div>
  );
}
