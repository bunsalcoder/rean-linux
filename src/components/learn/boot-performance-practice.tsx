"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  createInitialBootState,
  formatBootSeconds,
  type BootScenarioId,
} from "@/lib/simulate-boot-performance";
import { cn } from "@/lib/utils";

type Option = { key: string; label: string };

type Investigation = {
  id: string;
  title: string;
  scenarioId: BootScenarioId;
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
    id: "slow-boot",
    title: "Investigation A — Slow boot",
    scenarioId: "slow-firmware",
    situation:
      "Operators report the server takes much longer to become reachable after power-on.",
    symptoms: [
      "Remote login eventually works",
      "No failed application units after boot",
      "Wall-clock delay felt before userspace tools even start",
    ],
    commands: [
      "systemd-analyze time",
      "systemd-analyze blame",
      "systemd-analyze critical-chain",
    ],
    question: "Where does most of the extra delay live in this scenario?",
    hint: "Compare firmware time to userspace. Blame lists userspace units only.",
    options: [
      {
        key: "A",
        label:
          "Firmware initialization is abnormally long; systemd-analyze blame will not explain most of the wall-clock delay.",
      },
      {
        key: "B",
        label: "nginx.service alone accounts for the entire delay.",
      },
      {
        key: "C",
        label: "Only journalctl -b -p warning can show firmware timing.",
      },
      {
        key: "D",
        label: "Disabling ssh.service is the correct first response.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. systemd-analyze time separates firmware/loader/kernel/userspace. Long firmware means look outside unit blame.",
    feedbackIncorrect:
      "Re-run systemd-analyze time and compare firmware vs userspace. Blame only covers userspace units.",
    nextAction:
      "Next: document firmware timing, check UEFI option ROMs / hardware probe (conceptually), and avoid chasing innocent services.",
  },
  {
    id: "slow-network",
    title: "Investigation B — Slow network initialization",
    scenarioId: "slow-network",
    situation:
      "The web tier comes up late even though CPU looks idle during boot.",
    symptoms: [
      "nginx starts only after the network is online",
      "NetworkManager DHCP retries appear in the journal",
      "Other unrelated services finished earlier",
    ],
    commands: [
      "systemd-analyze critical-chain",
      "systemctl status NetworkManager",
      "journalctl -b -p warning",
    ],
    question: "What best explains the delayed service?",
    hint: "Look at network-online on the critical chain versus parallel units.",
    options: [
      {
        key: "A",
        label:
          "network-online / NetworkManager sit on the critical path for nginx; parallel services finished earlier, so the critical chain — not the single longest unrelated unit — explains the delay.",
      },
      {
        key: "B",
        label: "cron.service Requires=nginx and blocks the network.",
      },
      {
        key: "C",
        label: "Firmware time is the only metric that matters here.",
      },
      {
        key: "D",
        label: "Active equals enabled, so NetworkManager cannot be slow.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Ordering + network-online dependency stretches the path to the target even when other units race ahead.",
    feedbackIncorrect:
      "Inspect critical-chain and NetworkManager wait-online behavior. Parallel startup hides some long units off the critical path.",
    nextAction:
      "Next: decide whether the app truly needs network-online at boot, or can use network.target / restart-on-failure patterns instead.",
  },
  {
    id: "failed-service",
    title: "Investigation C — Failed startup service",
    scenarioId: "failed-service",
    situation:
      "Monitoring shows the host is up, but the site returns errors immediately after reboot.",
    symptoms: [
      "multi-user.target reached",
      "nginx.service is failed",
      "Boot duration looks near baseline",
    ],
    commands: [
      "systemctl list-units --failed",
      "systemctl status nginx",
      "journalctl -b -p warning",
    ],
    question: "How should you interpret this boot?",
    hint: "Separate boot duration from application availability.",
    options: [
      {
        key: "A",
        label:
          "A failed unit can leave overall boot timing acceptable while the application is down — inspect status and journal for the exit-code/config error.",
      },
      {
        key: "B",
        label: "If the target is reached, every enabled service succeeded.",
      },
      {
        key: "C",
        label: "Only dmesg can diagnose nginx config failures.",
      },
      {
        key: "D",
        label: "Raise TimeoutStartUSec first without reading status.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Target reached ≠ every app healthy. Failed units need status/journal review; timeouts are a different failure mode.",
    feedbackIncorrect:
      "Check list-units --failed and systemctl status nginx. Config exit-code is not a start-timeout problem.",
    nextAction:
      "Next: fix the fictional nginx config error, reset the failed unit conceptually, and re-check is-active.",
  },
  {
    id: "slow-mount",
    title: "Investigation D — Filesystem mount delay",
    scenarioId: "slow-mount",
    situation:
      "Boot hangs for tens of seconds before local filesystems are ready.",
    symptoms: [
      "data.mount waits on a missing label",
      "local-fs.target is delayed",
      "postgresql starts only after local-fs completes",
    ],
    commands: [
      "systemd-analyze blame",
      "systemctl status data.mount",
      "journalctl -b -p warning",
    ],
    question: "What is the sound diagnosis?",
    hint: "Connect the mount unit to local-fs.target dependents.",
    options: [
      {
        key: "A",
        label:
          "data.mount waiting on an unavailable device blocks local-fs.target and delays dependents — fix the device/fstab entry rather than disabling local-fs.target.",
      },
      {
        key: "B",
        label: "Disable systemd-udevd to skip mount waits.",
      },
      {
        key: "C",
        label: "Mount delays only affect graphical.target, never multi-user.",
      },
      {
        key: "D",
        label: "blame never shows mount units.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Mount dependencies are a classic boot stall. Essential filesystem targets must stay intact.",
    feedbackIncorrect:
      "Review data.mount and local-fs.target. Never disable udev or local-fs to hide a missing device.",
    nextAction:
      "Next: verify the fictional disk label/UUID, consider nofail only with clear risk acceptance, and re-measure userspace time.",
  },
  {
    id: "service-timeout",
    title: "Investigation E — Service timeout",
    scenarioId: "service-timeout",
    situation:
      "Boot feels stuck for over a minute; docker never becomes ready.",
    symptoms: [
      "docker.service stays activating then fails",
      "Journal shows start operation timed out",
      "Critical chain includes the timed-out unit",
    ],
    commands: [
      "systemctl status docker",
      "systemd-analyze blame",
      "journalctl -b -p warning",
    ],
    question: "What should you do first?",
    hint: "Timeout is a symptom of a unit that never became ready.",
    options: [
      {
        key: "A",
        label:
          "Treat the timeout as evidence the unit hung during start — inspect why readiness never arrived before casually raising TimeoutStartUSec.",
      },
      {
        key: "B",
        label: "Disable NetworkManager immediately; timeouts are always DHCP.",
      },
      {
        key: "C",
        label: "Ignore journal errors because blame already lists durations.",
      },
      {
        key: "D",
        label: "A timeout always means firmware is slow.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Raising timeouts without finding the hang often hides failures and lengthens every bad boot.",
    feedbackIncorrect:
      "Read the timeout journal lines and status. Fix readiness/hangs first; firmware is unrelated here.",
    nextAction:
      "Next: identify the blocking dependency or socket for docker, fix it in the lab narrative, then re-check critical-chain.",
  },
  {
    id: "critical-chain",
    title: "Investigation F — Critical-chain investigation",
    scenarioId: "dependency-delay",
    situation:
      "Several services show non-trivial start times, but login delay tracks one dependency chain.",
    symptoms: [
      "postgresql recovers slowly",
      "docker Requires=/After= postgresql",
      "snapd may appear high on blame but off the critical path",
    ],
    commands: [
      "systemd-analyze blame",
      "systemd-analyze critical-chain",
      "systemctl status docker",
    ],
    question: "What distinction must learners make?",
    hint: "Blame sorts individual durations; critical-chain follows dependencies to the target.",
    options: [
      {
        key: "A",
        label:
          "The longest individual service on blame is not always the critical path — dependency ordering can make a shorter unit on the chain delay the target more than a long parallel unit.",
      },
      {
        key: "B",
        label: "blame and critical-chain always print identical unit lists.",
      },
      {
        key: "C",
        label: "Requires= only affects logging, never start order.",
      },
      {
        key: "D",
        label: "Parallel startup means dependencies never matter.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Parallelism + dependencies is why critical-chain exists alongside blame.",
    feedbackIncorrect:
      "Compare blame vs critical-chain in this scenario. postgresql → docker is the teaching path.",
    nextAction:
      "Next: challenge whether docker must Require postgresql at boot, or can start independently and reconnect.",
  },
];

export function BootPerformancePractice() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const item = INVESTIGATIONS[index]!;
  const state = createInitialBootState(item.scenarioId);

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
          Snapshot: total {formatBootSeconds(state.timings.totalMs)} · userspace{" "}
          {formatBootSeconds(state.timings.userspaceMs)} · critical chain{" "}
          {formatBootSeconds(state.timings.criticalChainMs)}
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
        title={`${item.title} — bootlab`}
        bootPerformance={item.scenarioId}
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
