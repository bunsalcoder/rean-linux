/**
 * Frontend-only Bash error-handling simulation for Stage 06 Lesson 03.
 * Does not execute real Bash, spawn processes, read host files, or interpret
 * arbitrary user commands — all output is fictional and generated in memory.
 */

import type { SimulateResult } from "@/lib/simulate-terminal-command";

export const SIMULATED_BASH_ERROR_USER = "learner";
export const SIMULATED_BASH_ERROR_HOST = "rean-automation";

export type SimulatedBashErrorState = {
  /** Last predefined command shown, for educational context only. */
  lastCommand: string | null;
  /** Simulated exit status of the most recent predefined command. */
  lastExitStatus: number;
};

export type SimulateBashErrorResult = {
  result: SimulateResult;
  state: SimulatedBashErrorState;
};

const HELP_OUTPUT = [
  "Bash error-handling lab — simulated commands only.",
  "Nothing runs on your host. Predefined examples:",
  "",
  "  help                            Show this help",
  "  bash --version                  Show a fictional Bash version banner",
  "  ./deploy.sh production          Simulate a successful fictional deploy",
  "  ./deploy.sh invalid-environment Simulate a validation failure",
  "  ./health-check.sh               Show a fictional service health result",
  "  ./backup-check.sh               Show a fictional backup verification result",
  "  echo $?                         Show the last simulated exit status",
  "  clear                           Clear the terminal screen",
  "",
  "This terminal is a learning simulator. It never executes real scripts.",
] as const;

const BASH_VERSION = [
  "GNU bash, version 5.2.21(1)-release (x86_64-pc-linux-gnu)",
  "Copyright (C) 2022 Free Software Foundation, Inc.",
  "License GPLv3+: GNU GPL version 3 or later <http://gnu.org/licenses/gpl.html>",
  "",
  "(simulated — Bash was not executed on your machine)",
] as const;

const DEPLOY_PRODUCTION = [
  "Validating environment: production",
  "Fictional checks passed",
  "Deploy plan recorded for production (no real change was made)",
  "Result: success",
  "",
  "(simulated output — ./deploy.sh was not executed)",
] as const;

const DEPLOY_INVALID = [
  "[ERROR] Unsupported environment: invalid-environment",
  "Allowed values: development, staging, production",
  "No fictional changes were attempted.",
  "",
  "(simulated validation failure — no real deployment occurred)",
] as const;

const HEALTH_CHECK = [
  "Checking fictional services...",
  "nginx: running",
  "report-agent: running",
  "backup-agent: running",
  "Result: all fictional services healthy",
  "",
  "(simulated — no real services were queried)",
] as const;

const BACKUP_CHECK = [
  "[WARN] Last fictional backup snapshot is older than the policy window",
  "[ERROR] Backup verification failed: snapshot missing from lab inventory",
  "Result: backup check failed",
  "",
  "(simulated — no real backup files were read)",
] as const;

export function createInitialBashErrorState(): SimulatedBashErrorState {
  return { lastCommand: null, lastExitStatus: 0 };
}

export function formatBashErrorPrompt(): string {
  return `${SIMULATED_BASH_ERROR_USER}@${SIMULATED_BASH_ERROR_HOST}:~$`;
}

export const BASH_ERROR_HANDLING_SUGGESTIONS = [
  "bash --version",
  "./deploy.sh production",
  "./deploy.sh invalid-environment",
  "./health-check.sh",
  "./backup-check.sh",
  "echo $?",
  "help",
] as const;

function normalizeCommand(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

function output(
  lines: readonly string[],
  lastExitStatus: number,
  lastCommand: string,
): SimulateBashErrorResult {
  return {
    result: { kind: "output", lines },
    state: { lastCommand, lastExitStatus },
  };
}

/**
 * Resolve a typed command to fictional educational output.
 * Unknown or extra arguments are rejected — this never runs a shell.
 */
export function simulateBashErrorCommand(
  rawInput: string,
  state: SimulatedBashErrorState,
): SimulateBashErrorResult {
  const input = rawInput.trim();
  if (!input) {
    return { result: { kind: "empty" }, state };
  }

  const cmd = normalizeCommand(input);
  const lower = cmd.toLowerCase();

  if (lower === "clear") {
    return {
      result: { kind: "clear" },
      state: { lastCommand: "clear", lastExitStatus: 0 },
    };
  }

  if (lower === "help" || lower === "?") {
    return output(HELP_OUTPUT, 0, "help");
  }

  if (lower === "bash --version" || lower === "bash -version") {
    return output(BASH_VERSION, 0, "bash --version");
  }

  if (
    lower === "./deploy.sh production" ||
    lower === "bash deploy.sh production"
  ) {
    return output(DEPLOY_PRODUCTION, 0, "./deploy.sh production");
  }

  if (
    lower === "./deploy.sh invalid-environment" ||
    lower === "bash deploy.sh invalid-environment"
  ) {
    return output(DEPLOY_INVALID, 2, "./deploy.sh invalid-environment");
  }

  if (lower === "./health-check.sh" || lower === "bash health-check.sh") {
    return output(HEALTH_CHECK, 0, "./health-check.sh");
  }

  if (lower === "./backup-check.sh" || lower === "bash backup-check.sh") {
    return output(BACKUP_CHECK, 1, "./backup-check.sh");
  }

  if (lower === "echo $?" || lower === "echo ${?}") {
    return output([String(state.lastExitStatus)], 0, "echo $?");
  }

  if (
    lower.startsWith("./deploy.sh") ||
    lower.startsWith("bash deploy.sh") ||
    lower.startsWith("./health-check.sh") ||
    lower.startsWith("bash health-check.sh") ||
    lower.startsWith("./backup-check.sh") ||
    lower.startsWith("bash backup-check.sh") ||
    lower.startsWith("echo ") ||
    lower.startsWith("bash ")
  ) {
    return output(
      [
        "Only predefined fictional examples are available in this lab.",
        'Try "./deploy.sh production", "./deploy.sh invalid-environment", "./health-check.sh", "./backup-check.sh", or "echo $?".',
        "Arbitrary scripts, arguments, and shell expansions are not interpreted.",
      ],
      127,
      cmd,
    );
  }

  return output(
    [
      "Command not available in this learning terminal.",
      'Try "help" to see the predefined examples.',
    ],
    127,
    cmd,
  );
}
