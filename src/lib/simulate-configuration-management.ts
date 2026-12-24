/**
 * Frontend-only configuration-management simulation for Stage 06 Lesson 05.
 * Never connects to hosts, never runs Ansible, never executes shell commands,
 * and never reads or writes real configuration. All servers, inventories,
 * desired states, actual states, and terminal output are fictional in-memory data.
 */

import type { SimulateResult } from "@/lib/simulate-terminal-command";

export const SIMULATED_CM_USER = "learner";
export const SIMULATED_CM_HOST = "rean-cm-lab";

export type PackagePresence = "installed" | "missing";
export type ServiceEnablement = "enabled" | "disabled";
export type ConfigVersionLabel = "Version 1" | "Version 2" | "Version 3";
export type FirewallPolicy = "enabled" | "disabled";
export type MonitoringPresence = "installed" | "missing";

export type SettingKey =
  "package" | "service" | "configVersion" | "firewall" | "monitoring";

export type ServerDesiredState = {
  package: PackagePresence;
  service: ServiceEnablement;
  configVersion: ConfigVersionLabel;
  firewall: FirewallPolicy;
  monitoring: MonitoringPresence;
};

export type ComparisonStatus = "correct" | "missing" | "incorrect" | "drift";

export type SettingComparison = {
  key: SettingKey;
  label: string;
  desired: string;
  actual: string;
  status: ComparisonStatus;
  explanation: string;
};

export type FictionalServer = {
  id: string;
  hostname: string;
  role: string;
  environment: string;
  desired: ServerDesiredState;
  actual: ServerDesiredState;
};

export const SETTING_LABELS: Record<SettingKey, string> = {
  package: "Web server package",
  service: "Web service",
  configVersion: "Application config",
  firewall: "Firewall policy",
  monitoring: "Monitoring agent",
};

const SETTING_ORDER: readonly SettingKey[] = [
  "package",
  "service",
  "configVersion",
  "firewall",
  "monitoring",
];

function isMissingValue(key: SettingKey, actual: string): boolean {
  if (key === "package" || key === "monitoring") {
    return actual === "missing";
  }
  return false;
}

export function classifySetting(
  key: SettingKey,
  desired: string,
  actual: string,
): ComparisonStatus {
  if (desired === actual) {
    return "correct";
  }
  if (isMissingValue(key, actual) && desired !== "missing") {
    return "missing";
  }
  return "incorrect";
}

export function compareServerStates(
  desired: ServerDesiredState,
  actual: ServerDesiredState,
): readonly SettingComparison[] {
  return SETTING_ORDER.map((key) => {
    const desiredValue = desired[key];
    const actualValue = actual[key];
    const status = classifySetting(key, desiredValue, actualValue);
    let explanation = "Desired and actual values match.";
    if (status === "missing") {
      explanation =
        "A required item is absent. Configuration management should restore it.";
    } else if (status === "incorrect") {
      explanation =
        "The setting exists, but the actual value does not match the intended value.";
    }
    return {
      key,
      label: SETTING_LABELS[key],
      desired: desiredValue,
      actual: actualValue,
      status,
      explanation,
    };
  });
}

export function serverHasDrift(
  comparisons: readonly SettingComparison[],
): boolean {
  return comparisons.some((item) => item.status !== "correct");
}

export function cloneServerState(
  state: ServerDesiredState,
): ServerDesiredState {
  return { ...state };
}

export const DESIRED_STATE_SERVERS: readonly FictionalServer[] = [
  {
    id: "web-01",
    hostname: "web-01",
    role: "Web server",
    environment: "production",
    desired: {
      package: "installed",
      service: "enabled",
      configVersion: "Version 3",
      firewall: "enabled",
      monitoring: "installed",
    },
    actual: {
      package: "installed",
      service: "enabled",
      configVersion: "Version 3",
      firewall: "enabled",
      monitoring: "installed",
    },
  },
  {
    id: "web-02",
    hostname: "web-02",
    role: "Web server",
    environment: "production",
    desired: {
      package: "installed",
      service: "enabled",
      configVersion: "Version 3",
      firewall: "enabled",
      monitoring: "installed",
    },
    actual: {
      package: "installed",
      service: "disabled",
      configVersion: "Version 3",
      firewall: "enabled",
      monitoring: "installed",
    },
  },
  {
    id: "db-01",
    hostname: "db-01",
    role: "Database server",
    environment: "production",
    desired: {
      package: "installed",
      service: "enabled",
      configVersion: "Version 3",
      firewall: "enabled",
      monitoring: "installed",
    },
    actual: {
      package: "installed",
      service: "enabled",
      configVersion: "Version 3",
      firewall: "enabled",
      monitoring: "missing",
    },
  },
  {
    id: "app-01",
    hostname: "app-01",
    role: "Application server",
    environment: "staging",
    desired: {
      package: "installed",
      service: "enabled",
      configVersion: "Version 3",
      firewall: "enabled",
      monitoring: "installed",
    },
    actual: {
      package: "installed",
      service: "enabled",
      configVersion: "Version 2",
      firewall: "enabled",
      monitoring: "installed",
    },
  },
  {
    id: "dev-01",
    hostname: "dev-01",
    role: "Development server",
    environment: "development",
    desired: {
      package: "installed",
      service: "enabled",
      configVersion: "Version 3",
      firewall: "enabled",
      monitoring: "installed",
    },
    actual: {
      package: "missing",
      service: "disabled",
      configVersion: "Version 1",
      firewall: "disabled",
      monitoring: "missing",
    },
  },
] as const;

export const IDEMPOTENCY_DESIRED: ServerDesiredState = {
  package: "installed",
  service: "enabled",
  configVersion: "Version 3",
  firewall: "enabled",
  monitoring: "installed",
};

export const IDEMPOTENCY_INITIAL_ACTUAL: ServerDesiredState = {
  package: "installed",
  service: "disabled",
  configVersion: "Version 2",
  firewall: "enabled",
  monitoring: "missing",
};

export type DriftKind = "service" | "config" | "monitoring" | "firewall";

export function applyDesiredState(
  actual: ServerDesiredState,
  desired: ServerDesiredState,
): { next: ServerDesiredState; changes: readonly string[] } {
  const comparisons = compareServerStates(desired, actual);
  const changes = comparisons
    .filter((item) => item.status !== "correct")
    .map(
      (item) =>
        `${item.label}: ${item.actual} → ${item.desired} (corrective change)`,
    );

  return {
    next: cloneServerState(desired),
    changes,
  };
}

export function introduceDrift(
  actual: ServerDesiredState,
  kind: DriftKind,
): ServerDesiredState {
  const next = cloneServerState(actual);
  if (kind === "service") {
    next.service = "disabled";
  } else if (kind === "config") {
    next.configVersion = "Version 2";
  } else if (kind === "monitoring") {
    next.monitoring = "missing";
  } else {
    next.firewall = "disabled";
  }
  return next;
}

export type DeclarativeDesiredInput = {
  packageState: "present" | "absent";
  serviceEnabled: boolean;
  serviceState: "running" | "stopped";
  configVersion: ConfigVersionLabel;
  firewall: FirewallPolicy;
  monitoring: "present" | "absent";
};

export const DEFAULT_DECLARATIVE_INPUT: DeclarativeDesiredInput = {
  packageState: "present",
  serviceEnabled: true,
  serviceState: "running",
  configVersion: "Version 3",
  firewall: "enabled",
  monitoring: "present",
};

/** Builds illustrative YAML as text only. Never parsed or executed. */
export function buildIllustrativeYaml(input: DeclarativeDesiredInput): string {
  const packageState = input.packageState;
  const monitoringState = input.monitoring;
  return [
    "# Illustrative configuration — not an executable playbook",
    "# Generated in the browser from controlled inputs. Nothing is applied.",
    "",
    "package:",
    "  name: fictional-web-server",
    `  state: ${packageState}`,
    "",
    "service:",
    "  name: fictional-web-service",
    `  enabled: ${input.serviceEnabled}`,
    `  state: ${input.serviceState}`,
    "",
    "config:",
    "  path: /etc/fictional-app/app.conf",
    `  version: "${input.configVersion}"`,
    "",
    "firewall:",
    `  policy: ${input.firewall}`,
    "",
    "monitoring:",
    "  agent: fictional-monitor",
    `  state: ${monitoringState}`,
  ].join("\n");
}

export type InventoryEnvironmentId = "development" | "staging" | "production";

export type EnvironmentVariableSet = {
  environmentName: string;
  appPort: string;
  packageVersion: string;
  serviceName: string;
  configPath: string;
  logLevel: string;
  debug: string;
};

export type InventoryHost = {
  hostname: string;
  role: string;
  groups: readonly string[];
  /** Host-level overrides used only to surface inconsistency in this lab. */
  overrides?: Partial<EnvironmentVariableSet>;
};

export type InventoryGroup = {
  id: InventoryEnvironmentId;
  label: string;
  hosts: readonly InventoryHost[];
  variables: EnvironmentVariableSet;
};

export const INVENTORY_GROUPS: readonly InventoryGroup[] = [
  {
    id: "development",
    label: "Development",
    variables: {
      environmentName: "development",
      appPort: "8080",
      packageVersion: "3.1.0-dev",
      serviceName: "fictional-web-service",
      configPath: "/etc/fictional-app/app.dev.conf",
      logLevel: "debug",
      debug: "true",
    },
    hosts: [
      {
        hostname: "dev-web-01",
        role: "Web server",
        groups: ["development", "web"],
      },
      {
        hostname: "dev-app-01",
        role: "Application server",
        groups: ["development", "application"],
      },
    ],
  },
  {
    id: "staging",
    label: "Staging",
    variables: {
      environmentName: "staging",
      appPort: "8081",
      packageVersion: "3.1.0-rc1",
      serviceName: "fictional-web-service",
      configPath: "/etc/fictional-app/app.staging.conf",
      logLevel: "info",
      debug: "false",
    },
    hosts: [
      {
        hostname: "stg-web-01",
        role: "Web server",
        groups: ["staging", "web"],
      },
      {
        hostname: "stg-web-02",
        role: "Web server",
        groups: ["staging", "web"],
        overrides: {
          appPort: "8080",
          logLevel: "debug",
        },
      },
      {
        hostname: "stg-db-01",
        role: "Database server",
        groups: ["staging", "database"],
      },
    ],
  },
  {
    id: "production",
    label: "Production",
    variables: {
      environmentName: "production",
      appPort: "443",
      packageVersion: "3.1.0",
      serviceName: "fictional-web-service",
      configPath: "/etc/fictional-app/app.conf",
      logLevel: "warn",
      debug: "false",
    },
    hosts: [
      {
        hostname: "web-01",
        role: "Web server",
        groups: ["production", "web"],
      },
      {
        hostname: "web-02",
        role: "Web server",
        groups: ["production", "web"],
      },
      {
        hostname: "db-01",
        role: "Database server",
        groups: ["production", "database"],
      },
    ],
  },
] as const;

export const INVENTORY_VARIABLE_LABELS: Record<
  keyof EnvironmentVariableSet,
  string
> = {
  environmentName: "Environment name",
  appPort: "Application port",
  packageVersion: "Package version",
  serviceName: "Service name",
  configPath: "Configuration path",
  logLevel: "Log level",
  debug: "Debug mode",
};

export function resolveHostVariables(
  group: InventoryGroup,
  host: InventoryHost,
): EnvironmentVariableSet {
  return { ...group.variables, ...host.overrides };
}

export function hostHasInconsistentConfig(
  group: InventoryGroup,
  host: InventoryHost,
): boolean {
  if (!host.overrides) {
    return false;
  }
  return (
    Object.entries(host.overrides) as [
      keyof EnvironmentVariableSet,
      string | undefined,
    ][]
  ).some(
    ([key, value]) => value !== undefined && value !== group.variables[key],
  );
}

export function renderFictionalTemplate(
  variables: EnvironmentVariableSet,
): string {
  return [
    "# Fictional rendered configuration — not written to disk",
    `environment = ${variables.environmentName}`,
    `listen_port = ${variables.appPort}`,
    `package_version = ${variables.packageVersion}`,
    `service_name = ${variables.serviceName}`,
    `config_path = ${variables.configPath}`,
    `log_level = ${variables.logLevel}`,
    `debug = ${variables.debug}`,
    "db_password = {{ vault_db_password }}  # secret placeholder, never hardcoded",
  ].join("\n");
}

export function formatInventoryIni(groups: readonly InventoryGroup[]): string {
  const lines: string[] = ["# Fictional inventory — no real hosts", ""];
  for (const group of groups) {
    lines.push(`[${group.id}]`);
    for (const host of group.hosts) {
      lines.push(host.hostname);
    }
    lines.push("");
  }
  lines.push("[web]");
  lines.push("dev-web-01");
  lines.push("stg-web-01");
  lines.push("stg-web-02");
  lines.push("web-01");
  lines.push("web-02");
  lines.push("");
  lines.push("[database]");
  lines.push("stg-db-01");
  lines.push("db-01");
  return lines.join("\n");
}

export type SimulatedConfigurationManagementState = {
  lastCommand: string | null;
};

export type SimulateConfigurationManagementResult = {
  result: SimulateResult;
  state: SimulatedConfigurationManagementState;
};

const HELP_OUTPUT = [
  "Configuration management lab — simulated commands only.",
  "Nothing runs on your host. Predefined examples:",
  "",
  "  help                              Show this help",
  "  hostname                          Show the fictional lab hostname",
  "  cat /etc/os-release               Show fictional OS identity",
  "  systemctl status fictional-service  Show a fictional service status",
  "  apt list --installed              List fictional installed packages",
  "  clear                             Clear the terminal screen",
  "",
  "This terminal is a learning simulator. It never inspects your machine,",
  "never starts services, and never installs packages.",
] as const;

const OS_RELEASE = [
  'PRETTY_NAME="Rean Linux Lab 24.04 (fictional)"',
  'NAME="Rean Linux Lab"',
  'VERSION_ID="24.04"',
  'VERSION="24.04 (Fictional CM Lab)"',
  "ID=rean-lab",
  "",
  "(simulated — host files were not read)",
] as const;

const SERVICE_STATUS = [
  "● fictional-service.service - Fictional web service",
  "     Loaded: loaded (/etc/systemd/system/fictional-service.service; disabled; preset: enabled)",
  "     Active: inactive (dead)",
  "       Docs: man:fictional-service(8)",
  "",
  "Note: this fictional host currently shows drift — the service is disabled.",
  "(simulated — no real service was queried)",
] as const;

const APT_LIST = [
  "Listing... Done",
  "fictional-base/now 1.0.0 amd64 [installed,local]",
  "fictional-web-server/now 3.1.0 amd64 [installed,local]",
  "",
  "Note: fictional-monitor is not listed. Desired state expects the monitoring agent.",
  "(simulated — no real package database was read)",
] as const;

export function createInitialConfigurationManagementState(): SimulatedConfigurationManagementState {
  return { lastCommand: null };
}

export function formatConfigurationManagementPrompt(): string {
  return `${SIMULATED_CM_USER}@${SIMULATED_CM_HOST}:~$`;
}

export const CONFIGURATION_MANAGEMENT_SUGGESTIONS = [
  "hostname",
  "cat /etc/os-release",
  "systemctl status fictional-service",
  "apt list --installed",
  "help",
] as const;

function normalizeCommand(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

function output(
  lines: readonly string[],
  state: SimulatedConfigurationManagementState,
  lastCommand: string,
): SimulateConfigurationManagementResult {
  return {
    result: { kind: "output", lines },
    state: { ...state, lastCommand },
  };
}

/**
 * Resolve a typed command to fictional educational output.
 * Unknown commands are rejected — this never runs a shell or inspects a host.
 */
export function simulateConfigurationManagementCommand(
  rawInput: string,
  state: SimulatedConfigurationManagementState,
): SimulateConfigurationManagementResult {
  const input = rawInput.trim();
  if (!input) {
    return { result: { kind: "empty" }, state };
  }

  const cmd = normalizeCommand(input);
  const lower = cmd.toLowerCase();

  if (lower === "clear") {
    return {
      result: { kind: "clear" },
      state: { ...state, lastCommand: "clear" },
    };
  }

  if (lower === "help" || lower === "?") {
    return output(HELP_OUTPUT, state, "help");
  }

  if (lower === "hostname") {
    return output(
      [
        SIMULATED_CM_HOST,
        "(simulated hostname — your machine was not queried)",
      ],
      state,
      "hostname",
    );
  }

  if (lower === "cat /etc/os-release") {
    return output(OS_RELEASE, state, "cat /etc/os-release");
  }

  if (
    lower === "systemctl status fictional-service" ||
    lower === "systemctl status fictional-service.service"
  ) {
    return output(SERVICE_STATUS, state, cmd);
  }

  if (lower === "apt list --installed") {
    return output(APT_LIST, state, "apt list --installed");
  }

  if (
    lower.startsWith("systemctl") ||
    lower.startsWith("apt") ||
    lower.startsWith("ansible") ||
    lower.startsWith("ssh") ||
    lower.startsWith("cat ")
  ) {
    return output(
      [
        "Only predefined fictional examples are available in this lab.",
        'Try "hostname", "cat /etc/os-release", "systemctl status fictional-service", or "apt list --installed".',
        "Real services, packages, Ansible, and SSH are not used.",
      ],
      state,
      cmd,
    );
  }

  return output(
    [
      "Command not available in this learning terminal.",
      'Try "help" to see the predefined examples.',
    ],
    state,
    cmd,
  );
}
