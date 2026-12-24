"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PatternId = "success-first" | "fail-once" | "fail-twice" | "always-fail";
type FailureKind = "transient" | "permanent";
type DelayId = "1s" | "2s" | "exponential";

type Attempt = {
  number: number;
  outcome: "success" | "failure";
  detail: string;
  retryAppropriate: boolean;
};

const MAX_ATTEMPT_OPTIONS = [1, 2, 3, 4, 5] as const;
const HARD_LIMIT = 5;

const PATTERNS: readonly { id: PatternId; label: string }[] = [
  { id: "success-first", label: "Succeeds on the first attempt" },
  { id: "fail-once", label: "Fails once, then recovers" },
  { id: "fail-twice", label: "Fails twice, then recovers" },
  { id: "always-fail", label: "Fails on every attempt" },
] as const;

const DELAYS: readonly { id: DelayId; label: string }[] = [
  { id: "1s", label: "Fixed 1s delay (shown only)" },
  { id: "2s", label: "Fixed 2s delay (shown only)" },
  { id: "exponential", label: "Exponential backoff (shown only)" },
] as const;

function delayLabel(delay: DelayId, attempt: number): string {
  if (delay === "1s") return "1s";
  if (delay === "2s") return "2s";
  return `${2 ** (attempt - 1)}s`;
}

function succeedsOnAttempt(pattern: PatternId, attempt: number): boolean {
  if (pattern === "success-first") return true;
  if (pattern === "fail-once") return attempt >= 2;
  if (pattern === "fail-twice") return attempt >= 3;
  return false;
}

function buildAttempts(
  maxAttempts: number,
  pattern: PatternId,
  kind: FailureKind,
  delay: DelayId,
): { attempts: Attempt[]; final: string; succeeded: boolean } {
  const limit = Math.min(Math.max(maxAttempts, 1), HARD_LIMIT);
  const attempts: Attempt[] = [];

  for (let number = 1; number <= limit; number += 1) {
    const success =
      kind === "permanent" ? false : succeedsOnAttempt(pattern, number);
    if (success) {
      attempts.push({
        number,
        outcome: "success",
        detail: `Fictional health check succeeded on attempt ${number}.`,
        retryAppropriate: false,
      });
      return {
        attempts,
        succeeded: true,
        final: `Terminal success after ${number} attempt${number === 1 ? "" : "s"}.`,
      };
    }

    const remaining = number < limit;
    const retryAppropriate = kind === "transient" && remaining;
    const wait = remaining ? delayLabel(delay, number) : null;

    attempts.push({
      number,
      outcome: "failure",
      detail:
        kind === "permanent"
          ? "Permanent failure: the fictional service is misconfigured. Retrying will not help."
          : `Transient failure on attempt ${number}. The fictional probe did not get a healthy response.`,
      retryAppropriate,
    });

    if (!retryAppropriate) {
      const reason =
        kind === "permanent"
          ? "Stopped because the failure is permanent, not because the attempt budget ran out."
          : `Reached the fixed retry limit of ${limit}.`;
      return {
        attempts,
        succeeded: false,
        final: `Terminal failure. ${reason} No further retries are scheduled.`,
      };
    }

    attempts[attempts.length - 1] = {
      ...attempts[attempts.length - 1]!,
      detail: `${attempts[attempts.length - 1]!.detail} Next simulated wait: ${wait}.`,
    };
  }

  return {
    attempts,
    succeeded: false,
    final: `Terminal failure after ${limit} attempts.`,
  };
}

export function BashErrorHandlingRetrySimulator() {
  const [maxAttempts, setMaxAttempts] = useState(3);
  const [delay, setDelay] = useState<DelayId>("1s");
  const [pattern, setPattern] = useState<PatternId>("fail-once");
  const [kind, setKind] = useState<FailureKind>("transient");
  const [ran, setRan] = useState(false);

  const simulation = useMemo(
    () => buildAttempts(maxAttempts, pattern, kind, delay),
    [maxAttempts, pattern, kind, delay],
  );

  function resetSimulator() {
    setMaxAttempts(3);
    setDelay("1s");
    setPattern("fail-once");
    setKind("transient");
    setRan(false);
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Retry simulator
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Run a fictional service health check with a bounded retry plan. Delays
          are labels only — this lab never waits, never contacts a network, and
          never retries a real command.
        </p>
      </div>

      <div className="space-y-3">
        <fieldset className="space-y-2">
          <legend className="text-foreground text-sm font-medium">
            Maximum attempts (hard limit {HARD_LIMIT})
          </legend>
          <div className="flex flex-wrap gap-2">
            {MAX_ATTEMPT_OPTIONS.map((value) => (
              <Button
                key={value}
                type="button"
                size="sm"
                variant={maxAttempts === value ? "default" : "outline"}
                aria-pressed={maxAttempts === value}
                onClick={() => {
                  setMaxAttempts(value);
                  setRan(false);
                }}
              >
                {value}
              </Button>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-foreground text-sm font-medium">
            Retry delay
          </legend>
          <div className="flex flex-wrap gap-2">
            {DELAYS.map((item) => (
              <Button
                key={item.id}
                type="button"
                size="sm"
                variant={delay === item.id ? "default" : "outline"}
                aria-pressed={delay === item.id}
                onClick={() => {
                  setDelay(item.id);
                  setRan(false);
                }}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-foreground text-sm font-medium">
            Failure pattern
          </legend>
          <div className="flex flex-wrap gap-2">
            {PATTERNS.map((item) => (
              <Button
                key={item.id}
                type="button"
                size="sm"
                variant={pattern === item.id ? "default" : "outline"}
                aria-pressed={pattern === item.id}
                onClick={() => {
                  setPattern(item.id);
                  setRan(false);
                }}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-foreground text-sm font-medium">
            Failure type
          </legend>
          {kind === "permanent" ? (
            <p className="text-muted-foreground text-sm">
              Permanent failures stop after the first unsuccessful attempt. The
              recovery pattern is ignored.
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            {(["transient", "permanent"] as const).map((value) => (
              <Button
                key={value}
                type="button"
                size="sm"
                variant={kind === value ? "default" : "outline"}
                aria-pressed={kind === value}
                onClick={() => {
                  setKind(value);
                  setRan(false);
                }}
              >
                {value === "transient" ? "Transient" : "Permanent"}
              </Button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => setRan(true)}>
          Run simulated retries
        </Button>
        <Button type="button" variant="outline" onClick={resetSimulator}>
          Reset simulator
        </Button>
      </div>

      {ran ? (
        <div className="border-border space-y-3 rounded-lg border p-4 sm:p-5">
          <ol className="space-y-2">
            {simulation.attempts.map((attempt) => (
              <li
                key={attempt.number}
                className={cn(
                  "rounded-lg border px-3 py-2.5 text-sm",
                  attempt.outcome === "success"
                    ? "border-green-600/40 bg-green-500/10"
                    : "border-destructive/40 bg-destructive/10",
                )}
              >
                <p className="text-foreground font-medium">
                  Attempt {attempt.number}: {attempt.outcome}
                </p>
                <p className="text-muted-foreground mt-1 leading-relaxed">
                  {attempt.detail}
                </p>
                <p className="text-muted-foreground mt-1">
                  Another retry appropriate:{" "}
                  {attempt.retryAppropriate ? "yes" : "no"}
                </p>
              </li>
            ))}
          </ol>
          <p className="text-sm leading-relaxed font-medium">
            {simulation.final}
          </p>
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">
          Choose the retry settings, then run the simulated check.
        </p>
      )}

      <Callout title="Retry only when another attempt can help">
        <p>
          Transient timeouts may justify a few delayed retries. Permanent
          errors, validation failures, and destructive or non-idempotent
          operations should not be repeated blindly. Always keep a maximum
          attempt count so a loop cannot run forever.
        </p>
      </Callout>
    </div>
  );
}
