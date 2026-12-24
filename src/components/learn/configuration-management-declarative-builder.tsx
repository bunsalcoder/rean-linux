"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import {
  buildIllustrativeYaml,
  DEFAULT_DECLARATIVE_INPUT,
  type ConfigVersionLabel,
  type DeclarativeDesiredInput,
} from "@/lib/simulate-configuration-management";
import { cn } from "@/lib/utils";

export function ConfigurationManagementDeclarativeBuilder() {
  const [input, setInput] = useState<DeclarativeDesiredInput>(
    DEFAULT_DECLARATIVE_INPUT,
  );

  const yaml = useMemo(() => buildIllustrativeYaml(input), [input]);

  function update<K extends keyof DeclarativeDesiredInput>(
    key: K,
    value: DeclarativeDesiredInput[K],
  ) {
    setInput((prev) => ({ ...prev, [key]: value }));
  }

  function resetLab() {
    setInput(DEFAULT_DECLARATIVE_INPUT);
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Declarative configuration builder
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Choose the desired result for a fictional server. The lab writes
          illustrative YAML as text only. It does not parse or execute the
          configuration.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          id="cm-package-state"
          label="Package state"
          value={input.packageState}
          onChange={(value) =>
            update(
              "packageState",
              value as DeclarativeDesiredInput["packageState"],
            )
          }
          options={[
            {
              value: "present",
              label: "present — package should be installed",
            },
            { value: "absent", label: "absent — package should be removed" },
          ]}
        />
        <SelectField
          id="cm-service-enabled"
          label="Service enabled"
          value={input.serviceEnabled ? "true" : "false"}
          onChange={(value) => update("serviceEnabled", value === "true")}
          options={[
            { value: "true", label: "true — start at boot" },
            { value: "false", label: "false — do not start at boot" },
          ]}
        />
        <SelectField
          id="cm-service-state"
          label="Service state"
          value={input.serviceState}
          onChange={(value) =>
            update(
              "serviceState",
              value as DeclarativeDesiredInput["serviceState"],
            )
          }
          options={[
            { value: "running", label: "running" },
            { value: "stopped", label: "stopped" },
          ]}
        />
        <SelectField
          id="cm-config-version"
          label="Configuration version"
          value={input.configVersion}
          onChange={(value) =>
            update("configVersion", value as ConfigVersionLabel)
          }
          options={[
            { value: "Version 1", label: "Version 1" },
            { value: "Version 2", label: "Version 2" },
            { value: "Version 3", label: "Version 3" },
          ]}
        />
        <SelectField
          id="cm-firewall"
          label="Firewall state"
          value={input.firewall}
          onChange={(value) =>
            update("firewall", value as DeclarativeDesiredInput["firewall"])
          }
          options={[
            { value: "enabled", label: "enabled" },
            { value: "disabled", label: "disabled" },
          ]}
        />
        <SelectField
          id="cm-monitoring"
          label="Monitoring agent state"
          value={input.monitoring}
          onChange={(value) =>
            update("monitoring", value as DeclarativeDesiredInput["monitoring"])
          }
          options={[
            { value: "present", label: "present — agent should be installed" },
            { value: "absent", label: "absent — agent should be removed" },
          ]}
        />
      </div>

      <CodeBlock
        title="Illustrative YAML — not an executable playbook"
        language="yaml"
        code={yaml}
      />

      <Callout title="Desired result, not a procedure">
        <p>
          This description says what the fictional server should look like. A
          configuration management tool would compare that result with actual
          state and decide which operations are still required.
        </p>
      </Callout>

      <Button type="button" variant="outline" onClick={resetLab}>
        Reset builder
      </Button>
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { value: string; label: string }[];
}) {
  return (
    <label htmlFor={id} className="block space-y-1.5 text-sm">
      <span className="text-foreground font-medium">{label}</span>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "border-border bg-background text-foreground h-9 w-full rounded-lg border px-3 text-sm",
          "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
        )}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
