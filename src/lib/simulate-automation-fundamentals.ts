/**
 * Frontend-only automation fundamentals simulation for Stage 06 Lesson 01.
 * Does not execute real shell commands, cron, systemd, Git, Ansible, Docker,
 * or CI/CD — all output is fictional and generated in memory.
 */

import type { SimulateResult } from "@/lib/simulate-terminal-command";

export const SIMULATED_AUTOMATION_USER = "learner";
export const SIMULATED_AUTOMATION_HOST = "rean-automation";

export type SimulatedAutomationFundamentalsState = {
  /** Fictional wall-clock used for date/uptime display. */
  simulatedNow: string;
};

export type SimulateAutomationFundamentalsResult = {
  result: SimulateResult;
  state: SimulatedAutomationFundamentalsState;
};

const HELP_OUTPUT = [
  "Automation fundamentals lab — simulated commands only.",
  "Nothing runs on your host. Try:",
  "",
  "  help              Show this help",
  "  whoami            Show the simulated user",
  "  id                Show simulated identity",
  "  date              Show a fictional date",
  "  uptime            Show fictional uptime",
  "  systemctl status  Show a fictional service status",
  "  crontab -l        List a fictional crontab",
  "  git status        Show a fictional Git status",
  "  ansible --version Show a fictional Ansible version",
  "  clear             Clear the terminal screen",
  "",
  "This lab introduces automation concepts — not real tooling.",
] as const;

const SYSTEMCTL_STATUS = [
  "● report-agent.service - Fictional daily report agent",
  "     Loaded: loaded (/etc/systemd/system/report-agent.service; enabled; preset: enabled)",
  "     Active: active (running) since Wed 2026-03-11 08:00:01 UTC; 4h 12min ago",
  "   Main PID: 1842 (report-agent)",
  "      Tasks: 2 (limit: 19123)",
  "     Memory: 18.4M (peak: 22.1M)",
  "        CPU: 1.204s",
  "     CGroup: /system.slice/report-agent.service",
  "             └─1842 /usr/local/bin/report-agent --config /etc/report-agent.conf",
  "",
  "Simulated output only — no real services were queried.",
] as const;

const CRONTAB_LIST = [
  "# Simulated crontab for learner (educational)",
  "0 6 * * * /usr/local/bin/daily-report.sh",
  "*/15 * * * * /usr/local/bin/health-check.sh",
  "",
  "(simulated — host crontab was not read)",
] as const;

const GIT_STATUS = [
  "On branch main",
  "Your branch is up to date with 'origin/main'.",
  "",
  "Changes not staged for commit:",
  '  (use "git add <file>..." to update what will be committed)',
  '  (use "git restore <file>..." to discard changes in working directory)',
  "	modified:   inventory/hosts.yml",
  "	modified:   playbooks/web.yml",
  "",
  "Untracked files:",
  '  (use "git add <file>..." to include in what will be committed)',
  "	scripts/daily-report.sh",
  "",
  'no changes added to commit (use "git add" and/or "git commit -a")',
  "",
  "(simulated — no real Git repository was accessed)",
] as const;

const ANSIBLE_VERSION = [
  "ansible [core 2.16.3]",
  "  config file = /home/learner/.ansible.cfg",
  "  configured module search path = ['/home/learner/.ansible/plugins/modules']",
  "  ansible python module location = /usr/lib/python3/dist-packages/ansible",
  "  ansible collection location = /home/learner/.ansible/collections",
  "  executable location = /usr/bin/ansible",
  "  python version = 3.12.3 (main, Nov  6 2025, 13:00:00) [GCC 13.2.0]",
  "  jinja version = 3.1.2",
  "  libyaml = True",
  "",
  "(simulated — Ansible was not executed)",
] as const;

export function createInitialAutomationFundamentalsState(): SimulatedAutomationFundamentalsState {
  return {
    simulatedNow: "Wed Mar 11 12:14:22 UTC 2026",
  };
}

export function formatAutomationFundamentalsPrompt(): string {
  return `${SIMULATED_AUTOMATION_USER}@${SIMULATED_AUTOMATION_HOST}:~$`;
}

export const AUTOMATION_FUNDAMENTALS_SUGGESTIONS = [
  "whoami",
  "id",
  "date",
  "uptime",
  "systemctl status",
  "crontab -l",
  "git status",
  "ansible --version",
  "help",
] as const;

function normalizeCommand(raw: string): string {
  return raw.trim().replace(/\s+/g, " ").toLowerCase();
}

/**
 * Resolve a typed command to fictional educational output.
 * Never spawns a process or touches the host.
 */
export function simulateAutomationFundamentalsCommand(
  rawInput: string,
  state: SimulatedAutomationFundamentalsState,
): SimulateAutomationFundamentalsResult {
  const input = rawInput.trim();
  if (!input) {
    return { result: { kind: "empty" }, state };
  }

  const cmd = normalizeCommand(input);

  if (cmd === "clear") {
    return { result: { kind: "clear" }, state };
  }

  if (cmd === "help" || cmd === "?") {
    return { result: { kind: "output", lines: HELP_OUTPUT }, state };
  }

  if (cmd === "whoami") {
    return {
      result: { kind: "output", lines: [SIMULATED_AUTOMATION_USER] },
      state,
    };
  }

  if (cmd === "id") {
    return {
      result: {
        kind: "output",
        lines: [
          "uid=1000(learner) gid=1000(learner) groups=1000(learner),27(sudo)",
          "(simulated identity — not your host account)",
        ],
      },
      state,
    };
  }

  if (cmd === "date") {
    return {
      result: { kind: "output", lines: [state.simulatedNow] },
      state,
    };
  }

  if (cmd === "uptime") {
    return {
      result: {
        kind: "output",
        lines: [
          " 12:14:22 up 4 days,  3:41,  2 users,  load average: 0.18, 0.22, 0.15",
          "(simulated — host uptime was not read)",
        ],
      },
      state,
    };
  }

  if (
    cmd === "systemctl status" ||
    cmd === "systemctl status report-agent" ||
    cmd === "systemctl status report-agent.service"
  ) {
    return { result: { kind: "output", lines: SYSTEMCTL_STATUS }, state };
  }

  if (cmd.startsWith("systemctl ")) {
    return {
      result: {
        kind: "output",
        lines: [
          'Try "systemctl status" (or systemctl status report-agent) in this lab.',
          "Only a fictional service status is available here.",
        ],
      },
      state,
    };
  }

  if (cmd === "crontab -l" || cmd === "crontab --list") {
    return { result: { kind: "output", lines: CRONTAB_LIST }, state };
  }

  if (cmd.startsWith("crontab")) {
    return {
      result: {
        kind: "output",
        lines: [
          'Try "crontab -l" in this lab.',
          "Editing or installing crontabs is not available here.",
        ],
      },
      state,
    };
  }

  if (cmd === "git status" || cmd === "git status --short") {
    return { result: { kind: "output", lines: GIT_STATUS }, state };
  }

  if (cmd.startsWith("git ")) {
    return {
      result: {
        kind: "output",
        lines: [
          'Try "git status" in this lab.',
          "Other Git operations are not available here — and never touch a real repository.",
        ],
      },
      state,
    };
  }

  if (
    cmd === "ansible --version" ||
    cmd === "ansible -v" ||
    cmd === "ansible --version --"
  ) {
    return { result: { kind: "output", lines: ANSIBLE_VERSION }, state };
  }

  if (cmd.startsWith("ansible")) {
    return {
      result: {
        kind: "output",
        lines: [
          'Try "ansible --version" in this lab.',
          "Playbooks and ad hoc commands are covered in later lessons — and never run against real hosts.",
        ],
      },
      state,
    };
  }

  return {
    result: {
      kind: "output",
      lines: [
        "Command not available in this learning terminal.",
        'Try "help" to see available commands.',
      ],
    },
    state,
  };
}
