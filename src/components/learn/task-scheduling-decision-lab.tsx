"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Approach = "cron" | "systemd" | "manual" | "event";

type Scenario = {
  id: string;
  title: string;
  situation: string;
  considerations: readonly string[];
  correct: Approach;
  acceptable?: readonly Approach[];
  feedbackCorrect: string;
  feedbackIncorrect: string;
  nuance: string;
};

const APPROACH_LABELS: Record<Approach, string> = {
  cron: "cron",
  systemd: "systemd timer",
  manual: "Manual execution",
  event: "Event-driven execution",
};

const OPTIONS: readonly Approach[] = ["cron", "systemd", "manual", "event"];

const SCENARIOS: readonly Scenario[] = [
  {
    id: "daily-report",
    title: "Scenario 1 — Generate a daily report",
    situation:
      "A fictional reporting script should run every morning at 06:00 and write a summary. The host already uses cron for similar calendar jobs, and the script has no systemd dependencies.",
    considerations: [
      "The work repeats on a calendar schedule.",
      "No service ordering or unit dependencies are required.",
      "The same command should run unattended.",
    ],
    correct: "cron",
    acceptable: ["systemd"],
    feedbackCorrect:
      "A daily calendar job with no service dependencies fits cron well. A systemd timer could also run it, but cron is the simpler match for this environment.",
    feedbackIncorrect:
      "Manual execution depends on someone remembering. Event-driven execution waits for an application event, not a clock time.",
    nuance:
      "If the environment standardizes on systemd timers, a timer plus service unit is also reasonable.",
  },
  {
    id: "service-deps",
    title: "Scenario 2 — Service-related task with dependencies",
    situation:
      "A maintenance command must run only after a fictional `report-agent.service` is active, and its logs should appear with that service in the journal.",
    considerations: [
      "The task is tied to a systemd service.",
      "Ordering and dependency handling matter.",
      "Operators already inspect this work with journald.",
    ],
    correct: "systemd",
    feedbackCorrect:
      "systemd timers natively activate a service unit, can declare dependencies, and log through journald.",
    feedbackIncorrect:
      "cron can start a command on a schedule, but it does not natively understand systemd unit dependencies. Manual or event-driven runs do not match this recurring service task.",
    nuance:
      "You could wrap the command in a careful cron script, but the timer and service pair is the clearer design here.",
  },
  {
    id: "one-time-diagnostic",
    title: "Scenario 3 — One-time diagnostic",
    situation:
      "An operator needs to collect a one-time diagnostic bundle from a fictional staging host after a user report. The command should run now, while the operator is watching.",
    considerations: [
      "This is not a recurring job.",
      "A person needs to inspect the result immediately.",
      "Scheduling it for later adds delay without benefit.",
    ],
    correct: "manual",
    feedbackCorrect:
      "A one-time diagnostic with a human waiting is a manual execution. Scheduling is for repeated or deferred unattended work.",
    feedbackIncorrect:
      "cron and systemd timers are for recurring or calendar-based activation. An application event did not trigger this request; an operator did.",
    nuance:
      "If the diagnostic must run later unattended, a one-shot timer could help — but this scenario asks for an immediate, observed run.",
  },
  {
    id: "backup-verify",
    title: "Scenario 4 — Periodic backup verification",
    situation:
      "Every night, a script should verify that the previous fictional backup snapshot exists and is recent enough. The check is independent of any particular service unit.",
    considerations: [
      "The check repeats on a nightly schedule.",
      "The result must be logged and reviewed.",
      "The host already runs similar jobs from cron.",
    ],
    correct: "cron",
    acceptable: ["systemd"],
    feedbackCorrect:
      "Periodic verification is a classic recurring schedule. cron is a good fit when the job is a standalone script with logging.",
    feedbackIncorrect:
      "Manual checks are easy to skip. Event-driven execution would need a backup-complete event, which this scenario does not provide as the trigger.",
    nuance:
      "A persistent systemd timer is also valid if you want catch-up after downtime. The important part is a reliable recurring schedule plus result monitoring.",
  },
  {
    id: "app-event",
    title: "Scenario 5 — Trigger work from an application event",
    situation:
      "When a fictional order is marked paid, the application should enqueue an invoice job immediately. Waiting until the next hourly cron window is too slow.",
    considerations: [
      "The trigger is an application state change, not a clock time.",
      "Latency matters.",
      "The work should start because something happened.",
    ],
    correct: "event",
    feedbackCorrect:
      "This is event-driven execution. A queue, webhook, or application hook should start the work when the order becomes paid.",
    feedbackIncorrect:
      "A clock-based cron job or timer would delay the invoice until the next schedule. Manual execution would require a person to notice each payment.",
    nuance:
      "A later scheduled reconciliation job can still catch missed events, but the primary trigger is the payment event.",
  },
  {
    id: "catch-up",
    title: "Scenario 6 — Catch up after a missed scheduled run",
    situation:
      "A daily cleanup must still run after a fictional host was powered off at the scheduled time. When the host boots later, the missed run should be recovered.",
    considerations: [
      "Missing the original clock time should not skip the work forever.",
      "The host uses systemd.",
      "Catch-up behavior is part of the requirement.",
    ],
    correct: "systemd",
    feedbackCorrect:
      "A persistent systemd timer (`Persistent=true`) can run a missed calendar job after the host comes back.",
    feedbackIncorrect:
      "Classic cron typically skips a run that occurred while the host was down unless extra design is added. Manual recovery depends on someone noticing. An application event is not the trigger here.",
    nuance:
      "cron can be paired with a wrapper that records last-success time, but the native catch-up feature described here belongs to persistent timers.",
  },
] as const;

export function TaskSchedulingDecisionLab() {
  const [answers, setAnswers] = useState<Record<string, Approach>>({});
  const answeredCount = SCENARIOS.filter((s) => answers[s.id]).length;
  const score = SCENARIOS.filter((scenario) => {
    const selected = answers[scenario.id];
    return (
      selected === scenario.correct ||
      Boolean(selected && scenario.acceptable?.includes(selected))
    );
  }).length;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Scheduling decision lab
        </h3>
        <p className="text-muted-foreground text-sm">
          Choose cron, a systemd timer, manual execution, or event-driven
          execution for each fictional requirement. Feedback appears
          immediately.
        </p>
      </div>

      <ol className="space-y-6">
        {SCENARIOS.map((scenario) => {
          const selected = answers[scenario.id];
          const accepted =
            selected === scenario.correct ||
            Boolean(selected && scenario.acceptable?.includes(selected));

          return (
            <li
              key={scenario.id}
              className="border-border bg-muted/20 space-y-3 rounded-lg border p-4"
            >
              <p className="text-foreground font-medium">{scenario.title}</p>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {scenario.situation}
              </p>
              <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
                {scenario.considerations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div className="grid gap-2 sm:grid-cols-2">
                {OPTIONS.map((option) => {
                  const isSelected = selected === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={Boolean(selected)}
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [scenario.id]: option,
                        }))
                      }
                      className={cn(
                        "border-border bg-background hover:bg-muted/40 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                        "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                        isSelected &&
                          accepted &&
                          "border-green-600/40 bg-green-500/10",
                        isSelected &&
                          !accepted &&
                          "border-destructive/40 bg-destructive/10",
                        selected && "cursor-default",
                      )}
                    >
                      {APPROACH_LABELS[option]}
                    </button>
                  );
                })}
              </div>
              {selected ? (
                <div className="space-y-2 text-sm">
                  <p className="text-muted-foreground">
                    {accepted
                      ? scenario.feedbackCorrect
                      : scenario.feedbackIncorrect}
                  </p>
                  <p className="text-muted-foreground">{scenario.nuance}</p>
                  {!accepted ? (
                    <p className="text-muted-foreground">
                      Strongest fit:{" "}
                      <span className="text-foreground font-medium">
                        {APPROACH_LABELS[scenario.correct]}
                      </span>
                    </p>
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      <Button
        type="button"
        variant="outline"
        disabled={answeredCount === 0}
        onClick={() => setAnswers({})}
      >
        Reset decision lab
      </Button>

      {answeredCount === SCENARIOS.length ? (
        <Callout title={`Score: ${score} / ${SCENARIOS.length}`}>
          <p>
            Match the trigger to the requirement: calendar repeats, service
            dependencies, one-time observation, application events, or catch-up
            after downtime.
          </p>
        </Callout>
      ) : null}
    </div>
  );
}
