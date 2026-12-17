"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type StepId =
  "define" | "inspect" | "plan" | "validate" | "apply" | "verify" | "report";

type WorkflowStep = {
  id: StepId;
  label: string;
  purpose: string;
  needs: string;
  ifSkipped: string;
  success: string;
};

const STEPS: readonly WorkflowStep[] = [
  {
    id: "define",
    label: "Define",
    purpose:
      "State the goal in concrete terms: which systems, what desired outcome, and what “done” means.",
    needs:
      "A clear objective, scope boundaries, and success criteria (for example “nginx enabled and listening on 443 on the web inventory”).",
    ifSkipped:
      "Automation without a defined goal tends to encode vague habits — success becomes “the script finished,” not “the system is correct.”",
    success:
      "Everyone agrees on the target state, out-of-scope items, and how you will know the work succeeded.",
  },
  {
    id: "inspect",
    label: "Inspect",
    purpose:
      "Observe the current state before changing anything — configuration, service status, versions, and recent changes.",
    needs:
      "Read-only checks, inventory context, and baselines so you can compare before and after.",
    ifSkipped:
      "You may apply unnecessary changes, miss drift that already exists, or break a system that was already in the desired state.",
    success:
      "You can describe how reality differs from the goal — or confirm they already match.",
  },
  {
    id: "plan",
    label: "Plan",
    purpose:
      "Decide the minimal set of changes that move current state toward the goal, including order and dependencies.",
    needs:
      "Inspection results, change notes, and awareness of side effects (restarts, locks, brief downtime).",
    ifSkipped:
      "Ad hoc applies invite surprise restarts, wrong hosts, or incomplete sequences that leave systems half-migrated.",
    success:
      "A written or generated plan lists each change, target, and expected effect — ready for review.",
  },
  {
    id: "validate",
    label: "Validate",
    purpose:
      "Check the plan before apply: dry-run/check mode, peer review, syntax checks, and scope confirmation.",
    needs:
      "A reviewable plan, check-mode output when available, and confirmation that targets and credentials are correct.",
    ifSkipped:
      "A typo, wrong inventory group, or destructive step reaches production without a chance to catch it.",
    success:
      "Reviewers (or check mode) agree the plan is safe enough to apply under the stated scope.",
  },
  {
    id: "apply",
    label: "Apply",
    purpose:
      "Execute the approved changes with least privilege, logging, and the ability to stop if something unexpected appears.",
    needs:
      "Validated plan, correct credentials/secrets handling, and observability during the run.",
    ifSkipped:
      "Skipping apply means the goal stays unmet — but applying without prior steps is how automation causes incidents.",
    success:
      "Changes run as planned; failures surface clearly; nothing silent “mostly worked.”",
  },
  {
    id: "verify",
    label: "Verify",
    purpose:
      "Confirm the final state matches the goal with independent checks — not only “the tool exited zero.”",
    needs:
      "Post-change probes: service health, config values, endpoints, and user-facing signals where relevant.",
    ifSkipped:
      "A green exit code can hide partial failure, wrong host success, or a service that started then crashed.",
    success: "Evidence shows the desired state holds on the intended targets.",
  },
  {
    id: "report",
    label: "Report",
    purpose:
      "Record what changed, what was verified, who approved it, and any follow-ups — for audit and future recovery.",
    needs:
      "Logs, change tickets or notes, timestamps, and links to verification evidence.",
    ifSkipped:
      "The next incident lacks context: nobody knows what automation last touched or how to reverse it.",
    success:
      "A durable record exists that another engineer can replay mentally — and that supports rollback decisions.",
  },
] as const;

export function AutomationFundamentalsWorkflow() {
  const [selectedId, setSelectedId] = useState<StepId>("define");
  const selected = STEPS.find((step) => step.id === selectedId) ?? STEPS[0]!;
  const selectedIndex = STEPS.findIndex((step) => step.id === selectedId);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Automation workflow visualizer
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Select each step in{" "}
          <span className="text-foreground font-medium">
            Define → Inspect → Plan → Validate → Apply → Verify → Report
          </span>
          . Skipping validation or verification is where many automation
          incidents begin.
        </p>
      </div>

      <ol
        className="flex flex-wrap gap-2"
        aria-label="Automation lifecycle steps"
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
            <dt className="text-foreground font-medium">
              What information it needs
            </dt>
            <dd className="text-muted-foreground leading-relaxed">
              {selected.needs}
            </dd>
          </div>
          <div className="space-y-1">
            <dt className="text-foreground font-medium">
              What can go wrong if skipped
            </dt>
            <dd className="text-muted-foreground leading-relaxed">
              {selected.ifSkipped}
            </dd>
          </div>
          <div className="space-y-1">
            <dt className="text-foreground font-medium">
              What success looks like
            </dt>
            <dd className="text-muted-foreground leading-relaxed">
              {selected.success}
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
        </div>
      </div>

      <Callout title="Recovery and rollback">
        <p>
          After Report — or as soon as Verify fails — plan recovery. Rollback
          means restoring a known-good state: previous package version, prior
          config from version control, service re-enablement, or traffic shift.
          Automation that can apply a change should also document how to undo
          it. Prefer backups and reversible steps before risky applies; never
          assume “the script succeeded” means the business outcome is safe.
        </p>
      </Callout>
    </div>
  );
}
