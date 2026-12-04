"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  getLogEntriesForScenario,
  getLogPerfScenarioMeta,
  type LogPerfScenarioId,
} from "@/lib/simulate-logs-and-performance-diagnosis";
import { cn } from "@/lib/utils";

type Option = {
  key: string;
  label: string;
};

type PracticeScenario = {
  id: string;
  title: string;
  scenarioId: LogPerfScenarioId;
  symptoms: string;
  metrics: readonly string[];
  commands: readonly string[];
  questions: readonly string[];
  question: string;
  hint: string;
  options: readonly Option[];
  correct: string;
  feedbackCorrect: string;
  feedbackIncorrect: string;
  nextStep: string;
};

const SCENARIOS: readonly PracticeScenario[] = [
  {
    id: "memory",
    title: "Investigation A — Memory exhaustion",
    scenarioId: "memory-exhaustion",
    symptoms:
      "Users report the API slowing down around 13:15. Shortly after, requests fail and the worker process disappears.",
    metrics: [
      "Mem avail drops from ~2400 MiB to ~90 MiB by 13:22",
      "Swap climbs to ~980 MiB",
      "App response rises to 2400 ms before the kill",
    ],
    commands: [
      "journalctl -p warning",
      "journalctl -k",
      "grep -i oom /var/log/kern.log",
      "systemctl status api-worker",
    ],
    questions: [
      "Did latency rise before or after the OOM kill?",
      "Which log source confirms process termination by the kernel?",
      "Is the slowdown itself the root cause?",
    ],
    question: "What best connects the symptoms to the logged evidence?",
    hint: "Compare the 13:15 latency warning with the 13:22 OOM kernel lines.",
    options: [
      {
        key: "A",
        label:
          "Memory pressure and OOM killer terminated api-worker after the app already showed latency — the slowdown was a symptom of pressure, not the cause of the kill.",
      },
      {
        key: "B",
        label: "A disk I/O error at 13:30 caused the earlier OOM events.",
      },
      {
        key: "C",
        label:
          "sshd accepted a key at 13:00, so authentication caused the outage.",
      },
      {
        key: "D",
        label:
          "There are no OOM messages; the worker exited cleanly on its own.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Latency and memory pressure precede the OOM kill. The kill confirms memory exhaustion; the earlier slowdown was a symptom.",
    feedbackIncorrect:
      "Re-check timestamps: pressure and latency appear before the kill. Disk and auth events do not explain the OOM lines.",
    nextStep:
      "Next: identify which process grew RSS / hit a cgroup limit, and whether the worker restarts into the same pattern.",
  },
  {
    id: "disk",
    title: "Investigation B — Disk I/O errors",
    scenarioId: "disk-io-errors",
    symptoms:
      "The server feels sluggish. Application writes fail intermittently. Storage metrics show elevated await.",
    metrics: [
      "Disk await rises to ~85 ms around 13:30",
      "App response climbs while CPU stays moderate",
      "Kernel logs I/O and EXT4 warnings",
    ],
    commands: [
      "journalctl -k",
      "grep -i error /var/log/kern.log",
      "tail -n 20 /var/log/app/api.log",
      "dmesg",
    ],
    questions: [
      "Do kernel I/O errors align with the slow responses?",
      "Is an application EIO a cause or a symptom of storage failure?",
      "Would restarting the app alone fix underlying media errors?",
    ],
    question: "What is the most evidence-based interpretation?",
    hint: "Align blk_update_request / EXT4 warnings with the app EIO and await spike.",
    options: [
      {
        key: "A",
        label:
          "Kernel storage errors and filesystem warnings coincide with high disk await and application EIO — investigate the disk path; app errors are likely symptoms.",
      },
      {
        key: "B",
        label: "The app EIO proves DNS is broken.",
      },
      {
        key: "C",
        label: "OOM killer messages are the only relevant evidence here.",
      },
      {
        key: "D",
        label: "Elevated await always means the NIC is down.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Kernel I/O/FS warnings plus await and app EIO form a coherent storage story. Fixing only the app ignores the disk evidence.",
    feedbackIncorrect:
      "Focus on storage signals: kernel I/O errors, EXT4 warnings, await, and application EIO.",
    nextStep:
      "Next: correlate smart/device health (conceptually), check filesystem remount/ro state, and confirm whether errors continue.",
  },
  {
    id: "restart",
    title: "Investigation C — Service restart loop",
    scenarioId: "service-restart-loop",
    symptoms:
      "The site flaps. Monitoring shows nginx repeatedly leaving the active state.",
    metrics: [
      "systemd restart counter climbs (3, then 4)",
      "nginx exits with exit-code",
      "error.log shows an invalid directive",
    ],
    commands: [
      "journalctl -u nginx",
      "systemctl status nginx",
      "tail -n 20 /var/log/nginx/error.log",
      "journalctl -u nginx -p err",
    ],
    questions: [
      "Which log gives the most specific failure reason?",
      "Is the restart counter a cause or a consequence?",
      "Would journalctl -u nginx alone be enough without the error log?",
    ],
    question: "Which evidence is most useful for explaining the loop?",
    hint: "Unit failures tell you it failed; the error log often tells you why.",
    options: [
      {
        key: "A",
        label:
          "nginx error.log invalid directive plus systemd failed/restart messages — config failure drives the restart loop; the counter is a symptom of repeated failure.",
      },
      {
        key: "B",
        label:
          "Only the hourly cron start message explains the nginx failures.",
      },
      {
        key: "C",
        label:
          "An OOM kill of api-worker is required to explain this scenario.",
      },
      {
        key: "D",
        label: "systemctl status is useless during restart loops.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Unit status/journal show the loop; the nginx error log supplies the config root. Restart counters measure recurrence, not the underlying misconfiguration.",
    feedbackIncorrect:
      "Look for the invalid directive and failed unit state. Cron and OOM are red herrings in this scenario.",
    nextStep:
      "Next: fix the fictional config error, reset the failed unit, and verify journalctl -u nginx stays clean.",
  },
  {
    id: "network",
    title: "Investigation D — Network timeout",
    scenarioId: "network-timeout",
    symptoms:
      "Application requests fail intermittently with connection timeouts to a dependency.",
    metrics: [
      "Retransmits spike near 13:50",
      "eth0 link down/up in kernel logs",
      "App logs upstream connect timeout",
    ],
    commands: [
      "journalctl -k",
      "grep -i eth0 /var/log/kern.log",
      "grep -i timeout /var/log/app/api.log",
      "journalctl -u systemd-networkd",
    ],
    questions: [
      "Do interface resets align with application timeouts?",
      "Is a DHCP timeout a network clue or an application bug?",
      "Could a healthy local CPU still see network-driven errors?",
    ],
    question: "What best explains the intermittent failures?",
    hint: "Stack eth0 link flaps, networkd warnings, and app connect timeouts.",
    options: [
      {
        key: "A",
        label:
          "Interface reset / link flap plus connection timeouts — network path instability explains intermittent app failures.",
      },
      {
        key: "B",
        label:
          "A single info-level nginx start message proves the NIC is fine forever.",
      },
      {
        key: "C",
        label: "Only database slow-query logs can cause eth0 link-down events.",
      },
      {
        key: "D",
        label: "Timeouts always mean the disk is full.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Link flaps and networkd/app timeouts align. Host CPU health does not rule out network instability.",
    feedbackIncorrect:
      "Correlate eth0 down/up with application connect timeouts — that is the strongest pattern here.",
    nextStep:
      "Next: check interface counters and path latency conceptually, then verify whether timeouts stop after the link stabilizes.",
  },
  {
    id: "database",
    title: "Investigation E — Database performance issue",
    scenarioId: "database-slow",
    symptoms:
      "Application response time increases. Users blame the API, but database logs show slow statements.",
    metrics: [
      "App response rises toward ~1800 ms",
      "PostgreSQL logs a ~4.8s statement",
      "App reports query timeout on /api/orders",
    ],
    commands: [
      "tail -n 20 /var/log/postgresql/postgresql.log",
      "grep -i timeout /var/log/app/api.log",
      "journalctl -u postgresql",
      "tail -n 20 /var/log/app/api.log",
    ],
    questions: [
      "Which layer shows the slow query evidence?",
      "Is the app timeout a root cause or a symptom?",
      "Would restarting only the API fix a slow SELECT?",
    ],
    question: "How should you distinguish symptom from cause?",
    hint: "Compare DB duration lines with application timeout errors.",
    options: [
      {
        key: "A",
        label:
          "DB slow-query / connection delay evidence explains rising app latency — app timeouts are symptoms of database delay, not proof the app code alone is broken.",
      },
      {
        key: "B",
        label: "App timeouts always mean the kernel OOM killer ran.",
      },
      {
        key: "C",
        label: "PostgreSQL ready messages prove queries can never be slow.",
      },
      {
        key: "D",
        label: "Ignore database logs when the app is the system users notice.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Users feel the app; the database log supplies the causal evidence for delay. Treat app timeouts as symptoms until DB evidence says otherwise.",
    feedbackIncorrect:
      "Read the PostgreSQL duration line alongside the app timeout — that separates dependency delay from a pure app-only failure.",
    nextStep:
      "Next: identify the slow statement, check locks/indexes conceptually, and re-measure app latency after DB improvement.",
  },
  {
    id: "mixed",
    title: "Investigation F — Mixed incident",
    scenarioId: "mixed",
    symptoms:
      "Multiple warnings appear: latency, memory pressure, a disk error, nginx restarts, and a later DB slow query.",
    metrics: [
      "Memory collapses before 13:23 OOM",
      "Disk await rises later (~13:30)",
      "DB slow query appears around 14:00",
    ],
    commands: [
      "journalctl -p warning",
      "journalctl -k",
      "grep -i oom /var/log/kern.log",
      "journalctl -u nginx",
    ],
    questions: [
      "Which event happens first in the critical window?",
      "Which findings are primary vs secondary noise?",
      "Where does uncertainty remain?",
    ],
    question:
      "What is the most likely primary issue, with uncertainty acknowledged?",
    hint: "Order events: latency → memory pressure → OOM, then later disk/nginx/DB.",
    options: [
      {
        key: "A",
        label:
          "Primary: memory pressure / OOM of api-worker. Disk errors, nginx restarts, and the later DB slow query are additional findings that need separate evaluation — not automatic co-causes of the earlier kill.",
      },
      {
        key: "B",
        label:
          "Every warning is equally the root cause; prioritization is impossible.",
      },
      {
        key: "C",
        label: "The 14:00 slow query caused the 13:22 OOM (time travel).",
      },
      {
        key: "D",
        label: "Ignore the OOM lines because nginx also failed later.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Timeline priority points at memory/OOM first. Other warnings are real observations but not automatically the same root cause — document uncertainty and next checks.",
    feedbackIncorrect:
      "Build the timeline: earlier memory/OOM outweighs later disk, nginx, and DB noise for the primary outage window.",
    nextStep:
      "Next: confirm memory growth path, then triage disk and nginx as separate workstreams if they persist after memory stabilizes.",
  },
];

type AnswerState = {
  selected: string | null;
  submitted: boolean;
  hintShown: boolean;
};

export function LogsPerformancePractice() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerState>>({});

  const scenario = SCENARIOS[index]!;
  const meta = getLogPerfScenarioMeta(scenario.scenarioId);
  const logs = getLogEntriesForScenario(scenario.scenarioId);
  const state = answers[scenario.id] ?? {
    selected: null,
    submitted: false,
    hintShown: false,
  };

  function patch(id: string, partial: Partial<AnswerState>) {
    setAnswers((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] ?? { selected: null, submitted: false, hintShown: false }),
        ...partial,
      },
    }));
  }

  const completed = SCENARIOS.filter((s) => answers[s.id]?.submitted).length;

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
            Guided investigations
          </h3>
          <p className="text-muted-foreground text-sm">
            Six scenarios. Use the evidence and simulated terminal — answers
            stay hidden until you submit.
          </p>
        </div>
        <p className="text-muted-foreground text-xs">
          Progress {completed}/{SCENARIOS.length}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((s, i) => (
          <Button
            key={s.id}
            type="button"
            size="sm"
            variant={i === index ? "default" : "outline"}
            onClick={() => setIndex(i)}
          >
            {String.fromCharCode(65 + i)}
            {answers[s.id]?.submitted ? " ✓" : ""}
          </Button>
        ))}
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-semibold">{scenario.title}</h4>
        <p className="text-sm leading-relaxed">{scenario.symptoms}</p>
        <p className="text-muted-foreground text-xs">
          Scenario pack:{" "}
          <span className="text-foreground font-medium">{meta.label}</span> —{" "}
          {meta.symptom}
        </p>

        <div className="grid gap-3 lg:grid-cols-2">
          <div className="border-border space-y-2 rounded-lg border p-3">
            <p className="text-xs font-semibold tracking-wide uppercase">
              Relevant log excerpts
            </p>
            <ul className="space-y-1.5 font-mono text-[0.7rem] leading-relaxed">
              {logs.slice(0, 8).map((e) => (
                <li key={e.id}>
                  <span className="text-muted-foreground">{e.time}</span>{" "}
                  <span className="uppercase">{e.severity}</span> {e.service}:{" "}
                  {e.message}
                </li>
              ))}
            </ul>
          </div>
          <div className="border-border space-y-2 rounded-lg border p-3">
            <p className="text-xs font-semibold tracking-wide uppercase">
              Performance metrics
            </p>
            <ul className="text-muted-foreground list-disc space-y-1 pl-4 text-sm">
              {scenario.metrics.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
            <p className="pt-2 text-xs font-semibold tracking-wide uppercase">
              Suggested commands
            </p>
            <ul className="font-mono text-[0.7rem]">
              {scenario.commands.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-border space-y-2 rounded-lg border p-3">
          <p className="text-xs font-semibold tracking-wide uppercase">
            Guiding questions
          </p>
          <ul className="text-muted-foreground list-disc space-y-1 pl-4 text-sm">
            {scenario.questions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </div>

        <TerminalSimulator
          title={`${meta.label} terminal`}
          logsAndPerformanceDiagnosis={scenario.scenarioId}
          suggestions={scenario.commands.map((command) => ({ command }))}
          suggestionsLabel="Try a diagnostic command"
        />

        <div className="space-y-2">
          <p className="text-sm font-medium">{scenario.question}</p>
          <div className="space-y-2">
            {scenario.options.map((opt) => (
              <button
                key={opt.key}
                type="button"
                disabled={state.submitted}
                onClick={() => patch(scenario.id, { selected: opt.key })}
                className={cn(
                  "w-full rounded-lg border p-3 text-left text-sm transition-colors",
                  !state.submitted && "hover:bg-muted/60 cursor-pointer",
                  !state.submitted &&
                    state.selected === opt.key &&
                    "border-primary bg-primary/5",
                  !state.submitted &&
                    state.selected !== opt.key &&
                    "border-border",
                  state.submitted &&
                    opt.key === scenario.correct &&
                    "border-primary bg-primary/10",
                  state.submitted &&
                    state.selected === opt.key &&
                    opt.key !== scenario.correct &&
                    "border-destructive bg-destructive/10",
                  state.submitted &&
                    opt.key !== scenario.correct &&
                    state.selected !== opt.key &&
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

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              disabled={!state.selected || state.submitted}
              onClick={() => patch(scenario.id, { submitted: true })}
            >
              Check answer
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => patch(scenario.id, { hintShown: true })}
            >
              Show hint
            </Button>
            {index < SCENARIOS.length - 1 ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setIndex((i) => i + 1)}
              >
                Next investigation
              </Button>
            ) : null}
          </div>

          {state.hintShown && !state.submitted ? (
            <Callout title="Hint">{scenario.hint}</Callout>
          ) : null}

          {state.submitted ? (
            <Callout
              title={
                state.selected === scenario.correct ? "Correct" : "Not quite"
              }
            >
              {state.selected === scenario.correct
                ? scenario.feedbackCorrect
                : scenario.feedbackIncorrect}
              <br />
              <span className="mt-2 inline-block">{scenario.nextStep}</span>
            </Callout>
          ) : null}
        </div>
      </div>
    </div>
  );
}
