"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import {
  LessonTable,
  LessonTableBody,
  LessonTableCell,
  LessonTableCellPrimary,
  LessonTableHead,
  LessonTableHeaderCell,
  LessonTableRow,
} from "@/components/learn/lesson-table";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import {
  formatInventoryIni,
  hostHasInconsistentConfig,
  INVENTORY_GROUPS,
  INVENTORY_VARIABLE_LABELS,
  renderFictionalTemplate,
  resolveHostVariables,
  type EnvironmentVariableSet,
  type InventoryEnvironmentId,
} from "@/lib/simulate-configuration-management";
import { cn } from "@/lib/utils";

const VARIABLE_KEYS = Object.keys(
  INVENTORY_VARIABLE_LABELS,
) as (keyof EnvironmentVariableSet)[];

export function ConfigurationManagementInventoryLab() {
  const [environmentId, setEnvironmentId] =
    useState<InventoryEnvironmentId>("development");
  const [selectedHost, setSelectedHost] = useState<string | null>(null);
  const [compareId, setCompareId] =
    useState<InventoryEnvironmentId>("production");

  const group =
    INVENTORY_GROUPS.find((item) => item.id === environmentId) ??
    INVENTORY_GROUPS[0]!;
  const compareGroup =
    INVENTORY_GROUPS.find((item) => item.id === compareId) ??
    INVENTORY_GROUPS[2]!;

  const host =
    group.hosts.find((item) => item.hostname === selectedHost) ??
    group.hosts[0]!;
  const hostVariables = resolveHostVariables(group, host);
  const inconsistentHosts = group.hosts.filter((item) =>
    hostHasInconsistentConfig(group, item),
  );

  const inventoryText = useMemo(() => formatInventoryIni(INVENTORY_GROUPS), []);

  function selectEnvironment(id: InventoryEnvironmentId) {
    setEnvironmentId(id);
    const nextGroup = INVENTORY_GROUPS.find((item) => item.id === id);
    setSelectedHost(nextGroup?.hosts[0]?.hostname ?? null);
  }

  function resetLab() {
    setEnvironmentId("development");
    setSelectedHost(null);
    setCompareId("production");
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Inventory and environment lab
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          All servers in this inventory are fictional. Selecting a group never
          opens a network connection.
        </p>
      </div>

      <CodeBlock
        title="Fictional inventory"
        language="ini"
        code={inventoryText}
      />

      <div className="flex flex-wrap gap-2" aria-label="Select environment">
        {INVENTORY_GROUPS.map((item) => (
          <Button
            key={item.id}
            type="button"
            size="sm"
            variant={item.id === environmentId ? "default" : "outline"}
            aria-pressed={item.id === environmentId}
            onClick={() => selectEnvironment(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <div className="space-y-2">
        <h4 className="text-foreground text-sm font-medium">
          Servers in {group.label}
        </h4>
        <div className="flex flex-wrap gap-2">
          {group.hosts.map((item) => (
            <Button
              key={item.hostname}
              type="button"
              size="sm"
              variant={item.hostname === host.hostname ? "default" : "outline"}
              aria-pressed={item.hostname === host.hostname}
              onClick={() => setSelectedHost(item.hostname)}
            >
              {item.hostname}
            </Button>
          ))}
        </div>
        <p className="text-muted-foreground text-sm">
          {host.hostname} is a fictional {host.role.toLowerCase()} in groups{" "}
          {host.groups.join(", ")}.
        </p>
      </div>

      <div className="space-y-2">
        <h4 className="text-foreground text-sm font-medium">
          Group-level configuration for {group.label}
        </h4>
        <LessonTable caption={`Group variables for ${group.label}`}>
          <LessonTableHead>
            <LessonTableHeaderCell>Variable</LessonTableHeaderCell>
            <LessonTableHeaderCell>Group value</LessonTableHeaderCell>
            <LessonTableHeaderCell>Selected host value</LessonTableHeaderCell>
          </LessonTableHead>
          <LessonTableBody>
            {VARIABLE_KEYS.map((key) => {
              const mismatch = hostVariables[key] !== group.variables[key];
              return (
                <LessonTableRow key={key}>
                  <LessonTableCellPrimary>
                    {INVENTORY_VARIABLE_LABELS[key]}
                  </LessonTableCellPrimary>
                  <LessonTableCell>{group.variables[key]}</LessonTableCell>
                  <LessonTableCell>
                    <span
                      className={cn(
                        mismatch &&
                          "text-foreground rounded-md border border-amber-600/40 bg-amber-500/10 px-2 py-0.5",
                      )}
                    >
                      {hostVariables[key]}
                      {mismatch ? " · inconsistent" : ""}
                    </span>
                  </LessonTableCell>
                </LessonTableRow>
              );
            })}
          </LessonTableBody>
        </LessonTable>
      </div>

      <CodeBlock
        title={`Rendered template for ${host.hostname}`}
        language="text"
        code={renderFictionalTemplate(hostVariables)}
      />

      <div className="space-y-2">
        <label htmlFor="cm-compare-env" className="block space-y-1.5 text-sm">
          <span className="text-foreground font-medium">
            Compare environment variables with
          </span>
          <select
            id="cm-compare-env"
            value={compareId}
            onChange={(event) =>
              setCompareId(event.target.value as InventoryEnvironmentId)
            }
            className={cn(
              "border-border bg-background text-foreground h-9 w-full max-w-xs rounded-lg border px-3 text-sm",
              "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
            )}
          >
            {INVENTORY_GROUPS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <LessonTable
          caption={`Compare ${group.label} with ${compareGroup.label}`}
        >
          <LessonTableHead>
            <LessonTableHeaderCell>Variable</LessonTableHeaderCell>
            <LessonTableHeaderCell>{group.label}</LessonTableHeaderCell>
            <LessonTableHeaderCell>{compareGroup.label}</LessonTableHeaderCell>
          </LessonTableHead>
          <LessonTableBody>
            {VARIABLE_KEYS.map((key) => (
              <LessonTableRow key={key}>
                <LessonTableCellPrimary>
                  {INVENTORY_VARIABLE_LABELS[key]}
                </LessonTableCellPrimary>
                <LessonTableCell>{group.variables[key]}</LessonTableCell>
                <LessonTableCell>{compareGroup.variables[key]}</LessonTableCell>
              </LessonTableRow>
            ))}
          </LessonTableBody>
        </LessonTable>
      </div>

      {inconsistentHosts.length > 0 ? (
        <Callout title="Inconsistent configuration in this group">
          <p>
            {inconsistentHosts.map((item) => item.hostname).join(", ")}{" "}
            {inconsistentHosts.length === 1 ? "does" : "do"} not match the{" "}
            {group.label} group variables. That is a fictional example of host
            drift inside an environment.
          </p>
        </Callout>
      ) : (
        <Callout title="Group consistency">
          <p>
            Every fictional host in {group.label} currently matches the group
            variables. Environment differences versus other groups are expected
            when they are defined on purpose.
          </p>
        </Callout>
      )}

      <Callout title="Secrets stay out of templates">
        <p>
          The rendered file uses a placeholder such as{" "}
          <code className="bg-muted rounded px-1.5 py-0.5 font-mono text-[0.875em]">
            {"{{ vault_db_password }}"}
          </code>
          . Real passwords should come from a secret store, not from a committed
          configuration file.
        </p>
      </Callout>

      <Button type="button" variant="outline" onClick={resetLab}>
        Reset inventory
      </Button>
    </div>
  );
}
