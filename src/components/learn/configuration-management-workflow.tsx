"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type StepId =
  | "define"
  | "inventory"
  | "configure"
  | "validate"
  | "preview"
  | "apply"
  | "verify"
  | "correct";

type WorkflowStep = {
  id: StepId;
  label: string;
  purpose: string;
  input: string;
  output: string;
  mistakes: string;
};

const STEPS: readonly WorkflowStep[] = [
  {
    id: "define",
    label: "Define",
    purpose:
      "Write the desired state: packages, services, files, users, and policy that managed systems should have.",
    input: "Operational requirements, security policy, and application needs.",
    output: "A reviewable desired-state description.",
    mistakes:
      "Starting from remembered host edits, or leaving “done” undefined so later checks have nothing to compare against.",
  },
  {
    id: "inventory",
    label: "Inventory",
    purpose:
      "List the fictional systems under management and organize them into groups and environments.",
    input: "Host names, roles, and environment membership.",
    output: "A structured inventory of managed systems.",
    mistakes:
      "Applying production settings to development hosts, or omitting a server so it silently stays unmanaged.",
  },
  {
    id: "configure",
    label: "Configure",
    purpose:
      "Attach reusable variables and templates so the same desired state can render differently per environment.",
    input: "Desired state, group membership, and environment variables.",
    output: "Environment-specific configuration values and templates.",
    mistakes:
      "Hardcoding secrets, copying production ports into development, or duplicating the same file for every host by hand.",
  },
  {
    id: "validate",
    label: "Validate",
    purpose:
      "Check syntax, variable completeness, and scope before any host is changed.",
    input: "The desired-state files, inventory, and variable set.",
    output: "Validation results and a confirmed target list.",
    mistakes:
      "Skipping review, targeting the wrong group, or treating a successful syntax check as proof that production is safe.",
  },
  {
    id: "preview",
    label: "Preview",
    purpose:
      "Show the proposed changes: what would be installed, enabled, rewritten, or left unchanged.",
    input: "Validated desired state and the current actual state.",
    output: "A change plan that operators can review.",
    mistakes:
      "Applying immediately, ignoring unexpected diffs, or previewing one host and assuming the rest match.",
  },
  {
    id: "apply",
    label: "Apply",
    purpose: "Bring actual state toward desired state using the reviewed plan.",
    input:
      "Approved preview, limited scope, and a way to stop if results look wrong.",
    output: "Updated fictional host state and an application log.",
    mistakes:
      "Applying to every environment at once, using excessive privilege, or continuing after a failed change.",
  },
  {
    id: "verify",
    label: "Verify",
    purpose:
      "Inspect actual state after apply and confirm it matches the intended result.",
    input:
      "Desired state plus independent checks of packages, services, files, and policy.",
    output: "Evidence that the host is aligned, or a list of remaining gaps.",
    mistakes:
      "Trusting a success message without checking the service, config version, or monitoring agent.",
  },
  {
    id: "correct",
    label: "Correct drift",
    purpose:
      "Detect later differences, investigate the cause, restore desired state, and prevent the same drift from returning.",
    input: "A fresh comparison of desired and actual state.",
    output: "Corrective changes and a note about why drift appeared.",
    mistakes:
      "Ignoring manual hotfixes, treating every difference as harmless, or correcting production without understanding the cause.",
  },
] as const;

export function ConfigurationManagementWorkflow() {
  const [selectedId, setSelectedId] = useState<StepId>("define");
  const selected = STEPS.find((step) => step.id === selectedId) ?? STEPS[0]!;
  const selectedIndex = STEPS.findIndex((step) => step.id === selectedId);

  function resetLab() {
    setSelectedId("define");
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Configuration management workflow
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Select each step in{" "}
          <span className="text-foreground font-medium">
            Define → Inventory → Configure → Validate → Preview → Apply → Verify
            → Correct drift
          </span>
          . Review proposed changes before applying them.
        </p>
      </div>

      <ol
        className="flex flex-wrap gap-2"
        aria-label="Configuration management lifecycle steps"
      >
        {STEPS.map((step, index) => {
          const isSelected = step.id === selectedId;
          return (
            <li key={step.id} className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant={isSelected ? "default" : "outline"}
                aria-current={isSelected ? "step" : undefined}
                onClick={() => setSelectedId(step.id)}
                className={cn(isSelected && "shadow-sm")}
              >
                <span className="font-mono text-[0.7rem] opacity-80">
                  {index + 1}.
                </span>{" "}
                {step.label}
              </Button>
              {index < STEPS.length - 1 ? (
                <span
                  className="text-muted-foreground hidden sm:inline"
                  aria-hidden="true"
                >
                  →
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="border-border space-y-4 rounded-lg border p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-foreground font-heading text-base font-semibold tracking-tight sm:text-lg">
            Step {selectedIndex + 1}: {selected.label}
          </h4>
          <p className="text-muted-foreground text-xs tracking-wide uppercase">
            Lifecycle stage
          </p>
        </div>

        <dl className="space-y-4 text-sm">
          <div className="space-y-1">
            <dt className="text-foreground font-medium">Purpose</dt>
            <dd className="text-muted-foreground leading-relaxed">
              {selected.purpose}
            </dd>
          </div>
          <div className="space-y-1">
            <dt className="text-foreground font-medium">Expected input</dt>
            <dd className="text-muted-foreground leading-relaxed">
              {selected.input}
            </dd>
          </div>
          <div className="space-y-1">
            <dt className="text-foreground font-medium">Output</dt>
            <dd className="text-muted-foreground leading-relaxed">
              {selected.output}
            </dd>
          </div>
          <div className="space-y-1">
            <dt className="text-foreground font-medium">Common mistakes</dt>
            <dd className="text-muted-foreground leading-relaxed">
              {selected.mistakes}
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={selectedIndex <= 0}
            onClick={() => {
              const prev = STEPS[selectedIndex - 1];
              if (prev) setSelectedId(prev.id);
            }}
          >
            Previous step
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={selectedIndex >= STEPS.length - 1}
            onClick={() => {
              const next = STEPS[selectedIndex + 1];
              if (next) setSelectedId(next.id);
            }}
          >
            Next step
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={resetLab}>
            Reset workflow
          </Button>
        </div>
      </div>

      <Callout title="Preview before apply">
        <p>
          Reviewing proposed changes is part of the workflow. A preview shows
          whether a run would install a missing agent, rewrite a drifted config,
          or leave an already-correct host unchanged.
        </p>
      </Callout>
    </div>
  );
}
