"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CodeBlock } from "@/components/ui/code-block";

const ALLOWED = ["development", "staging", "production"] as const;
const MAX_LENGTH = 48;

type PresetId =
  "development" | "staging" | "production" | "empty" | "unsupported" | "extra";

type Preset = {
  id: PresetId;
  label: string;
  environment: string;
  extra: string;
};

type ValidationResult = {
  accepted: boolean;
  reason: string;
  usage: string;
};

const PRESETS: readonly Preset[] = [
  {
    id: "development",
    label: "development",
    environment: "development",
    extra: "",
  },
  { id: "staging", label: "staging", environment: "staging", extra: "" },
  {
    id: "production",
    label: "production",
    environment: "production",
    extra: "",
  },
  { id: "empty", label: "Empty input", environment: "", extra: "" },
  {
    id: "unsupported",
    label: "Unsupported environment",
    environment: "lab-sandbox",
    extra: "",
  },
  {
    id: "extra",
    label: "Invalid extra arguments",
    environment: "production",
    extra: "--force",
  },
] as const;

const USAGE = "Usage: ./deploy.sh <development|staging|production>";

function asPlainText(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, "").slice(0, MAX_LENGTH);
}

function validate(environment: string, extra: string): ValidationResult {
  const env = environment.trim();
  const extraArg = extra.trim();

  if (!env) {
    return {
      accepted: false,
      reason:
        "Required argument missing. The script needs one environment name before it can plan any change.",
      usage: USAGE,
    };
  }

  if (extraArg) {
    return {
      accepted: false,
      reason: `Unexpected extra argument "${extraArg}". This fictional deploy script accepts exactly one environment name.`,
      usage: USAGE,
    };
  }

  if (!ALLOWED.includes(env as (typeof ALLOWED)[number])) {
    return {
      accepted: false,
      reason: `Unsupported environment "${env}". Allowed values are development, staging, and production.`,
      usage: USAGE,
    };
  }

  return {
    accepted: true,
    reason: `Validation accepted "${env}". The fictional deploy plan can continue. No real deployment occurs in this lab.`,
    usage: USAGE,
  };
}

export function BashErrorHandlingValidationLab() {
  const [environment, setEnvironment] = useState("production");
  const [extra, setExtra] = useState("");
  const result = useMemo(
    () => validate(environment, extra),
    [environment, extra],
  );

  function applyPreset(preset: Preset) {
    setEnvironment(preset.environment);
    setExtra(preset.extra);
  }

  function resetLab() {
    setEnvironment("production");
    setExtra("");
  }

  const commandPreview = ["./deploy.sh", environment.trim(), extra.trim()]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Input validation lab
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Test a fictional deploy script that accepts one environment name.
          Validation happens in this page — no deploy, file, or host access
          occurs.
        </p>
      </div>

      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Validation presets"
      >
        {PRESETS.map((preset) => (
          <Button
            key={preset.id}
            type="button"
            size="sm"
            variant="outline"
            onClick={() => applyPreset(preset)}
          >
            {preset.label}
          </Button>
        ))}
      </div>

      <div className="border-border space-y-4 rounded-lg border p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="bash-error-environment"
              className="text-foreground text-sm font-medium"
            >
              Environment name
            </label>
            <Input
              id="bash-error-environment"
              value={environment}
              maxLength={MAX_LENGTH}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) =>
                setEnvironment(asPlainText(event.target.value))
              }
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="bash-error-extra-argument"
              className="text-foreground text-sm font-medium"
            >
              Optional extra argument
            </label>
            <Input
              id="bash-error-extra-argument"
              value={extra}
              maxLength={MAX_LENGTH}
              autoComplete="off"
              spellCheck={false}
              placeholder="Leave empty for a single argument"
              onChange={(event) => setExtra(asPlainText(event.target.value))}
            />
          </div>
        </div>

        <CodeBlock
          code={commandPreview || "./deploy.sh"}
          language="bash"
          title="Simulated invocation"
        />

        <div
          className={
            result.accepted
              ? "rounded-lg border border-green-600/40 bg-green-500/10 px-3 py-2.5"
              : "border-destructive/40 bg-destructive/10 rounded-lg border px-3 py-2.5"
          }
        >
          <p className="text-foreground text-sm font-medium">
            {result.accepted ? "Accepted" : "Rejected"}
          </p>
          <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
            {result.reason}
          </p>
          <p className="text-muted-foreground mt-2 font-mono text-xs">
            {result.usage}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={resetLab}>
            Reset lab
          </Button>
        </div>
      </div>

      <Callout title="Reject before you change anything">
        <p>
          Invalid or unexpected input should fail before the script touches
          configuration, services, or data. A clear usage message is part of
          that safety check.
        </p>
      </Callout>
    </div>
  );
}
