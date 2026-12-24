/**
 * Frontend-only advanced Bash scripting simulation for Stage 06 Lesson 02.
 * Does not execute real Bash, spawn processes, read host files, or interpret
 * arbitrary user commands — all output is fictional and generated in memory.
 */

import type { SimulateResult } from "@/lib/simulate-terminal-command";

export const SIMULATED_ADVANCED_BASH_USER = "learner";
export const SIMULATED_ADVANCED_BASH_HOST = "rean-automation";

export type SimulatedAdvancedBashState = {
  /** Last predefined command shown, for educational context only. */
  lastCommand: string | null;
};

export type SimulateAdvancedBashResult = {
  result: SimulateResult;
  state: SimulatedAdvancedBashState;
};

const HELP_OUTPUT = [
  "Advanced Bash scripting lab — simulated commands only.",
  "Nothing runs on your host. Predefined examples:",
  "",
  "  help                      Show this help",
  "  bash --version            Show a fictional Bash version banner",
  "  ./report.sh production    Run a fictional report for production",
  "  ./inventory.sh            Show a fictional server inventory",
  "  ./health-check.sh         Show fictional service health results",
  "  clear                     Clear the terminal screen",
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

const REPORT_PRODUCTION = [
  "Report: daily-report",
  "Environment: production",
  "Servers inspected: 3",
  "  web-01  role=web       status=running",
  "  web-02  role=web       status=running",
  "  db-01   role=database  status=stopped",
  "Summary: 2 running, 1 needs attention",
  "",
  "(simulated output — ./report.sh was not executed)",
] as const;

const INVENTORY = [
  "Inventory source: fictional lab list",
  "servers[0]=web-01",
  "servers[1]=web-02",
  "servers[2]=db-01",
  "Array length: 3",
  "",
  "(simulated — no real inventory file was read)",
] as const;

const HEALTH_CHECK = [
  "Checking fictional services...",
  "nginx: running",
  "report-agent: running",
  "backup-agent: stopped",
  "Result: 2 healthy, 1 stopped",
  "",
  "(simulated — no real services were queried)",
] as const;

export function createInitialAdvancedBashState(): SimulatedAdvancedBashState {
  return { lastCommand: null };
}

export function formatAdvancedBashPrompt(): string {
  return `${SIMULATED_ADVANCED_BASH_USER}@${SIMULATED_ADVANCED_BASH_HOST}:~$`;
}

export const ADVANCED_BASH_SUGGESTIONS = [
  "bash --version",
  "./report.sh production",
  "./inventory.sh",
  "./health-check.sh",
  "help",
] as const;

function normalizeCommand(raw: string): string {
  return raw.trim().replace(/\s+/g, " ").toLowerCase();
}

/**
 * Resolve a typed command to fictional educational output.
 * Unknown or extra arguments are rejected — this never runs a shell.
 */
export function simulateAdvancedBashCommand(
  rawInput: string,
  state: SimulatedAdvancedBashState,
): SimulateAdvancedBashResult {
  const input = rawInput.trim();
  if (!input) {
    return { result: { kind: "empty" }, state };
  }

  const cmd = normalizeCommand(input);
  const nextState = { lastCommand: cmd };

  if (cmd === "clear") {
    return { result: { kind: "clear" }, state: nextState };
  }

  if (cmd === "help" || cmd === "?") {
    return { result: { kind: "output", lines: HELP_OUTPUT }, state: nextState };
  }

  if (cmd === "bash --version" || cmd === "bash -version") {
    return {
      result: { kind: "output", lines: BASH_VERSION },
      state: nextState,
    };
  }

  if (cmd === "./report.sh production" || cmd === "bash report.sh production") {
    return {
      result: { kind: "output", lines: REPORT_PRODUCTION },
      state: nextState,
    };
  }

  if (cmd === "./inventory.sh" || cmd === "bash inventory.sh") {
    return { result: { kind: "output", lines: INVENTORY }, state: nextState };
  }

  if (cmd === "./health-check.sh" || cmd === "bash health-check.sh") {
    return {
      result: { kind: "output", lines: HEALTH_CHECK },
      state: nextState,
    };
  }

  if (
    cmd.startsWith("./report.sh") ||
    cmd.startsWith("bash report.sh") ||
    cmd.startsWith("./inventory.sh") ||
    cmd.startsWith("bash inventory.sh") ||
    cmd.startsWith("./health-check.sh") ||
    cmd.startsWith("bash health-check.sh") ||
    cmd.startsWith("bash ")
  ) {
    return {
      result: {
        kind: "output",
        lines: [
          "Only predefined fictional examples are available in this lab.",
          'Try "./report.sh production", "./inventory.sh", or "./health-check.sh".',
          "Arbitrary scripts and arguments are not interpreted.",
        ],
      },
      state: nextState,
    };
  }

  return {
    result: {
      kind: "output",
      lines: [
        "Command not available in this learning terminal.",
        'Try "help" to see the predefined examples.',
      ],
    },
    state: nextState,
  };
}
