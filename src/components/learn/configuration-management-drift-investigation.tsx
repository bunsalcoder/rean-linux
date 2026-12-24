"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DriftId = string;
type ActionId = string;

type DriftScenario = {
  id: string;
  title: string;
  evidence: string;
  desired: string;
  actual: string;
  driftPrompt: string;
  drifts: readonly { id: DriftId; label: string }[];
  correctDrift: DriftId;
  actions: readonly { id: ActionId; label: string }[];
  correctAction: ActionId;
  explanation: string;
};

const SCENARIOS: readonly DriftScenario[] = [
  {
    id: "manual-disable",
    title: "Scenario 1 — A service was manually disabled",
    evidence:
      "Fictional host web-02 shows fictional-web-service as disabled. Desired state requires the service to be enabled. An operator note says the service was stopped during a late-night check and never restored.",
    desired: "Web service: enabled",
    actual: "Web service: disabled",
    driftPrompt: "What drifted?",
    drifts: [
      { id: "service-disabled", label: "The web service is no longer enabled" },
      { id: "package-missing", label: "The web server package is missing" },
      { id: "firewall-off", label: "The firewall policy was turned off" },
      { id: "no-drift", label: "Nothing drifted; the host is aligned" },
    ],
    correctDrift: "service-disabled",
    actions: [
      {
        id: "enable-service",
        label: "Restore the desired enabled service state and verify it",
      },
      { id: "reboot-only", label: "Reboot the host and skip verification" },
      { id: "leave-disabled", label: "Leave the service disabled to be safe" },
      {
        id: "remove-package",
        label: "Remove the web package so the service cannot start",
      },
    ],
    correctAction: "enable-service",
    explanation:
      "A manual change created drift. The corrective action is to restore the intended enabled state and confirm the service matches desired configuration.",
  },
  {
    id: "unexpected-upgrade",
    title: "Scenario 2 — A package was upgraded unexpectedly",
    evidence:
      "Fictional host app-01 now reports fictional-web-server 3.2.0. The approved desired version is 3.1.0. No reviewed change record exists for the upgrade.",
    desired: "Package version: 3.1.0",
    actual: "Package version: 3.2.0",
    driftPrompt: "What drifted?",
    drifts: [
      {
        id: "unapproved-version",
        label: "The installed package version is not the approved version",
      },
      { id: "monitoring-missing", label: "The monitoring agent was removed" },
      { id: "service-stopped", label: "The service was disabled" },
      { id: "no-drift", label: "A newer version is always the desired state" },
    ],
    correctDrift: "unapproved-version",
    actions: [
      {
        id: "investigate-then-align",
        label:
          "Investigate why the upgrade happened, then restore or formally approve the version",
      },
      {
        id: "upgrade-everyone",
        label: "Upgrade every environment immediately without review",
      },
      { id: "ignore-version", label: "Ignore package versions during audits" },
      {
        id: "delete-inventory",
        label: "Remove the host from inventory so it is no longer compared",
      },
    ],
    correctAction: "investigate-then-align",
    explanation:
      "An unplanned upgrade is drift. Investigate first, then either roll back to the approved version or update desired state through a reviewed change.",
  },
  {
    id: "config-modified",
    title: "Scenario 3 — A configuration file was modified",
    evidence:
      "Fictional host web-01 should run application config Version 3. The actual file reports Version 2 contents after an emergency edit that was never merged back into the intended configuration.",
    desired: "Application config: Version 3",
    actual: "Application config: Version 2",
    driftPrompt: "What drifted?",
    drifts: [
      {
        id: "config-version",
        label: "The application configuration is an older version",
      },
      { id: "hostname", label: "The hostname changed" },
      { id: "timezone", label: "The system clock drifted by one second" },
      { id: "no-drift", label: "Emergency edits never count as drift" },
    ],
    correctDrift: "config-version",
    actions: [
      {
        id: "restore-config",
        label:
          "Restore the intended Version 3 config, then capture any needed fix in desired state",
      },
      {
        id: "keep-emergency",
        label: "Keep the emergency file forever without recording the change",
      },
      {
        id: "copy-to-prod",
        label: "Copy the drifted file to every production host",
      },
      {
        id: "disable-monitoring",
        label: "Disable monitoring so the drift is quiet",
      },
    ],
    correctAction: "restore-config",
    explanation:
      "An unrecorded emergency edit leaves the host different from intended configuration. Restore the desired file, then promote any real fix through a reviewed update.",
  },
  {
    id: "agent-removed",
    title: "Scenario 4 — A monitoring agent was removed",
    evidence:
      "Fictional host db-01 no longer has fictional-monitor installed. Desired state requires the agent. Disk cleanup removed packages that an operator thought were unused.",
    desired: "Monitoring agent: installed",
    actual: "Monitoring agent: missing",
    driftPrompt: "What drifted?",
    drifts: [
      {
        id: "agent-missing",
        label: "The required monitoring agent is missing",
      },
      { id: "firewall-on", label: "The firewall is enabled, which is drift" },
      { id: "package-present", label: "The database package is installed" },
      { id: "no-drift", label: "Monitoring is optional on database hosts" },
    ],
    correctDrift: "agent-missing",
    actions: [
      {
        id: "reinstall-agent",
        label: "Reinstall the monitoring agent and verify it reports again",
      },
      {
        id: "remove-from-desired",
        label: "Delete monitoring from desired state without discussion",
      },
      { id: "wait", label: "Wait until the next outage to notice the gap" },
      {
        id: "install-on-laptop",
        label: "Install the agent on a personal laptop instead",
      },
    ],
    correctAction: "reinstall-agent",
    explanation:
      "Removing a required agent is missing configuration and operational risk. Restore the intended monitoring state and confirm the host is visible again.",
  },
  {
    id: "firewall-env",
    title: "Scenario 5 — A firewall setting differs between environments",
    evidence:
      "Production desired state requires the firewall to be enabled. Fictional staging host stg-web-02 currently has the firewall disabled, matching an old development habit. Production web-01 still has the firewall enabled.",
    desired: "Firewall policy: enabled on managed web hosts",
    actual: "stg-web-02 firewall: disabled; web-01 firewall: enabled",
    driftPrompt: "What drifted?",
    drifts: [
      {
        id: "firewall-mismatch",
        label:
          "stg-web-02 firewall state does not match the intended policy for that host",
      },
      {
        id: "prod-correct-is-drift",
        label: "web-01 drifted because its firewall is enabled",
      },
      { id: "role-names", label: "The hosts use different role names" },
      {
        id: "no-drift",
        label: "Environments may silently ignore firewall policy",
      },
    ],
    correctDrift: "firewall-mismatch",
    actions: [
      {
        id: "align-staging-policy",
        label:
          "Align stg-web-02 with its intended firewall policy and keep environment differences explicit",
      },
      {
        id: "disable-prod",
        label: "Disable the production firewall so both hosts match",
      },
      {
        id: "copy-dev-habit",
        label: "Apply the development habit to every environment",
      },
      {
        id: "ignore-staging",
        label: "Ignore staging because it is not production",
      },
    ],
    correctAction: "align-staging-policy",
    explanation:
      "Environment differences should be intentional group variables, not accidental drift. Correct the staging host to its intended policy and keep production policy explicit.",
  },
] as const;

export function ConfigurationManagementDriftInvestigation() {
  const [index, setIndex] = useState(0);
  const [driftChoice, setDriftChoice] = useState<DriftId | null>(null);
  const [actionChoice, setActionChoice] = useState<ActionId | null>(null);

  const scenario = SCENARIOS[index]!;
  const driftCorrect = driftChoice === scenario.correctDrift;
  const actionCorrect = actionChoice === scenario.correctAction;
  const completed = Boolean(driftChoice && actionChoice);

  function goTo(nextIndex: number) {
    setIndex(nextIndex);
    setDriftChoice(null);
    setActionChoice(null);
  }

  function resetLab() {
    goTo(0);
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Configuration drift investigation
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Review fictional evidence, identify the drift, then choose a
          corrective action. Nothing here inspects a real system.
        </p>
      </div>

      <p className="text-muted-foreground text-xs tracking-wide uppercase">
        Scenario {index + 1} of {SCENARIOS.length}
      </p>

      <div className="border-border space-y-3 rounded-lg border p-4 sm:p-5">
        <h4 className="text-foreground font-medium">{scenario.title}</h4>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {scenario.evidence}
        </p>
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div className="border-border bg-muted/30 rounded-md border px-3 py-2">
            <dt className="text-muted-foreground text-xs tracking-wide uppercase">
              Desired
            </dt>
            <dd className="text-foreground mt-1">{scenario.desired}</dd>
          </div>
          <div className="border-border bg-muted/30 rounded-md border px-3 py-2">
            <dt className="text-muted-foreground text-xs tracking-wide uppercase">
              Actual
            </dt>
            <dd className="text-foreground mt-1">{scenario.actual}</dd>
          </div>
        </dl>
      </div>

      <ChoiceGroup
        legend={scenario.driftPrompt}
        options={scenario.drifts}
        selected={driftChoice}
        correct={scenario.correctDrift}
        onSelect={setDriftChoice}
      />

      {driftChoice ? (
        <ChoiceGroup
          legend="Choose the appropriate corrective action"
          options={scenario.actions}
          selected={actionChoice}
          correct={scenario.correctAction}
          onSelect={setActionChoice}
        />
      ) : null}

      {completed ? (
        <Callout
          title={
            driftCorrect && actionCorrect
              ? "Drift identified and corrected"
              : "Review this scenario"
          }
        >
          <p>{scenario.explanation}</p>
        </Callout>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={index === 0}
          onClick={() => goTo(index - 1)}
        >
          Previous scenario
        </Button>
        <Button
          type="button"
          disabled={index >= SCENARIOS.length - 1 || !completed}
          onClick={() => goTo(index + 1)}
        >
          Next scenario
        </Button>
        <Button type="button" variant="outline" onClick={resetLab}>
          Reset investigation
        </Button>
      </div>
    </div>
  );
}

function ChoiceGroup({
  legend,
  options,
  selected,
  correct,
  onSelect,
}: {
  legend: string;
  options: readonly { id: string; label: string }[];
  selected: string | null;
  correct: string;
  onSelect: (id: string) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-foreground text-sm font-medium">{legend}</legend>
      <ul className="space-y-2">
        {options.map((option) => {
          const isSelected = selected === option.id;
          const showResult = Boolean(selected) && isSelected;
          const isCorrect = option.id === correct;
          return (
            <li key={option.id}>
              <button
                type="button"
                disabled={Boolean(selected)}
                onClick={() => onSelect(option.id)}
                className={cn(
                  "border-border bg-background hover:bg-muted/40 flex w-full items-start rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                  "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                  showResult &&
                    isCorrect &&
                    "border-green-600/40 bg-green-500/10",
                  showResult &&
                    !isCorrect &&
                    "border-destructive/40 bg-destructive/10",
                  selected && "cursor-default",
                )}
              >
                {option.label}
              </button>
            </li>
          );
        })}
      </ul>
      {selected && selected !== correct ? (
        <p className="text-muted-foreground text-sm">
          The matching choice is highlighted after you continue reviewing the
          explanation below.
        </p>
      ) : null}
    </fieldset>
  );
}
