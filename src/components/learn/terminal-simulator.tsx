"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { Button } from "@/components/ui/button";
import { simulateTerminalCommand } from "@/lib/simulate-terminal-command";
import {
  createLearnerHomeFs,
  formatTerminalPrompt,
  simulateFsCommand,
  type SimulatedFsState,
} from "@/lib/simulated-filesystem";
import {
  createInitialPermissionsState,
  formatFilePermissionsPrompt,
  simulateFilePermissionsCommand,
  type SimulatedPermissionsState,
} from "@/lib/simulate-file-permissions";
import {
  createInitialOwnershipState,
  formatOwnershipSudoPrompt,
  simulateOwnershipSudoCommand,
  type SimulatedOwnershipState,
} from "@/lib/simulate-ownership-sudo";
import {
  createInitialProcessState,
  formatProcessesPrompt,
  simulateProcessesCommand,
  type SimulatedProcessState,
} from "@/lib/simulate-processes";
import {
  createInitialPackageState,
  formatPackageManagementPrompt,
  simulatePackageManagementCommand,
  type SimulatedPackageState,
} from "@/lib/simulate-package-management";
import {
  createInitialEnvState,
  formatEnvironmentVariablesPrompt,
  simulateEnvironmentVariablesCommand,
  type SimulatedEnvState,
} from "@/lib/simulate-environment-variables";
import {
  createInitialPipesState,
  formatPipesAndRedirectionPrompt,
  simulatePipesAndRedirectionCommand,
  type SimulatedPipesState,
} from "@/lib/simulate-pipes-and-redirection";
import {
  createInitialSearchState,
  formatSearchingAndFindingPrompt,
  simulateSearchingAndFindingCommand,
  type SimulatedSearchState,
} from "@/lib/simulate-searching-and-finding-files";
import {
  createInitialTextProcessingState,
  formatTextProcessingPrompt,
  simulateTextProcessingCommand,
  type SimulatedTextState,
} from "@/lib/simulate-text-processing";
import {
  createInitialShellState,
  formatShellBasicsPrompt,
  simulateShellBasicsCommand,
  type SimulatedShellState,
} from "@/lib/simulate-shell-basics";
import {
  createInitialBashScriptState,
  formatBashScriptingPrompt,
  simulateBashScriptingCommand,
  type SimulatedBashScriptState,
} from "@/lib/simulate-bash-scripting";
import {
  createInitialServicesState,
  formatSystemServicesPrompt,
  simulateSystemServicesCommand,
  type SimulatedServicesState,
} from "@/lib/simulate-system-services";
import {
  createInitialJournalState,
  formatLogsJournaldPrompt,
  simulateLogsJournaldCommand,
  type SimulatedJournalState,
} from "@/lib/simulate-logs-journald";
import {
  createInitialDiskState,
  formatDiskUsagePrompt,
  simulateDiskUsageMountsCommand,
  type SimulatedDiskState,
} from "@/lib/simulate-disk-usage-mounts";
import {
  createInitialNetworkingState,
  formatNetworkingPrompt,
  simulateNetworkingFundamentalsCommand,
  type SimulatedNetworkState,
} from "@/lib/simulate-networking-fundamentals";
import {
  createInitialNetworkTroubleshootState,
  formatNetworkTroubleshootPrompt,
  isNetworkTroubleshootScenarioId,
  simulateNetworkTroubleshootingCommand,
  type NetworkTroubleshootScenarioId,
  type SimulatedNetTroubleshootState,
} from "@/lib/simulate-network-troubleshooting";
import {
  createInitialSshState,
  formatSshPrompt,
  isSshScenarioId,
  simulateSshRemoteAccessCommand,
  type SimulatedSshState,
  type SshScenarioId,
} from "@/lib/simulate-ssh-remote-access";
import {
  createInitialFirewallState,
  formatFirewallPrompt,
  isFirewallScenarioId,
  simulateFirewallBasicsCommand,
  type FirewallScenarioId,
  type SimulatedFirewallState,
} from "@/lib/simulate-firewall-basics";
import {
  createInitialScheduledTasksState,
  formatScheduledTasksPrompt,
  isScheduledTasksScenarioId,
  simulateScheduledTasksCommand,
  type ScheduledTasksScenarioId,
  type SimulatedScheduledTasksState,
} from "@/lib/simulate-scheduled-tasks";
import {
  createInitialSystemMonitoringState,
  formatSystemMonitoringPrompt,
  isSystemMonitoringScenarioId,
  simulateSystemMonitoringCommand,
  type SimulatedSystemMonitoringState,
  type SystemMonitoringScenarioId,
} from "@/lib/simulate-system-monitoring";
import {
  cloneBackupState,
  createInitialBackupState,
  formatBackupPrompt,
  isBackupScenarioId,
  simulateBackupsAndRecoveryCommand,
  type BackupScenarioId,
  type SimulatedBackupState,
} from "@/lib/simulate-backups-and-recovery";
import {
  createInitialSecurityFundamentalsState,
  formatSecurityFundamentalsPrompt,
  isSecurityFundamentalsScenarioId,
  simulateSecurityFundamentalsCommand,
  type SecurityScenarioId,
  type SimulatedSecurityState,
} from "@/lib/simulate-security-fundamentals";
import {
  createInitialAccessControlState,
  formatAccessControlPrompt,
  isAccessControlScenarioId,
  simulateAccessControlCommand,
  type AccessControlScenarioId,
  type SimulatedAccessControlState,
} from "@/lib/simulate-security-access-control";
import {
  createInitialAclState,
  formatAclPrompt,
  isAclScenarioId,
  simulateAclCommand,
  type AclScenarioId,
  type SimulatedAclState,
} from "@/lib/simulate-security-permissions-acls";
import {
  createInitialPrivilegeState,
  formatPrivilegePrompt,
  isPrivilegeScenarioId,
  simulatePrivilegeCommand,
  type PrivilegeScenarioId,
  type SimulatedPrivilegeState,
} from "@/lib/simulate-security-privilege-management";
import {
  createInitialFirewallHardeningState,
  formatFirewallHardeningPrompt,
  isFirewallHardeningScenarioId,
  simulateFirewallHardeningCommand,
  type FirewallHardeningScenarioId,
  type SimulatedFirewallHardeningState,
} from "@/lib/simulate-security-firewall-hardening";
import {
  createInitialSshHardeningState,
  formatSshHardeningPrompt,
  isSshHardeningScenarioId,
  simulateSshHardeningCommand,
  type SimulatedSshHardeningState,
  type SshHardeningScenarioId,
} from "@/lib/simulate-security-ssh-hardening";
import {
  createInitialSecurityUpdatesState,
  formatSecurityUpdatesPrompt,
  isSecurityUpdatesScenarioId,
  simulateSecurityUpdatesCommand,
  type SecurityUpdatesScenarioId,
  type SimulatedSecurityUpdatesState,
} from "@/lib/simulate-security-updates";
import {
  createInitialSecurityAuditingState,
  DEFAULT_SECURITY_AUDITING_SUGGESTIONS,
  formatSecurityAuditingPrompt,
  isSecurityAuditingScenarioId,
  simulateSecurityAuditingCommand,
  type SecurityAuditingScenarioId,
  type SimulatedSecurityAuditingState,
} from "@/lib/simulate-security-auditing";
import {
  createInitialAuthPamState,
  DEFAULT_SECURITY_AUTH_PAM_SUGGESTIONS,
  formatAuthPamPrompt,
  isAuthPamScenarioId,
  simulateAuthPamCommand,
  type AuthPamScenarioId,
  type SimulatedAuthPamState,
} from "@/lib/simulate-security-authentication-pam";
import {
  createInitialMacState,
  DEFAULT_SECURITY_MAC_SUGGESTIONS,
  formatMacPrompt,
  isMacScenarioId,
  simulateMacCommand,
  type MacScenarioId,
  type SimulatedMacState,
} from "@/lib/simulate-security-mandatory-access-control";
import {
  createInitialSecurityIncidentResponseState,
  DEFAULT_SECURITY_INCIDENT_RESPONSE_SUGGESTIONS,
  formatSecurityIncidentResponsePrompt,
  isSecurityIncidentResponseScenarioId,
  simulateSecurityIncidentResponseCommand,
  type SecurityIncidentResponseScenarioId,
  type SimulatedSecurityIncidentResponseState,
} from "@/lib/simulate-security-incident-response";
import {
  createInitialPerformanceState,
  DEFAULT_PERFORMANCE_FUNDAMENTALS_SUGGESTIONS,
  formatPerformanceFundamentalsPrompt,
  isPerformanceScenarioId,
  simulatePerformanceFundamentalsCommand,
  type PerformanceScenarioId,
  type SimulatedPerformanceState,
} from "@/lib/simulate-performance-fundamentals";
import {
  createInitialCpuState,
  DEFAULT_CPU_MONITORING_SUGGESTIONS,
  formatCpuMonitoringPrompt,
  isCpuConditionId,
  simulateCpuMonitoringCommand,
  type CpuConditionId,
  type SimulatedCpuState,
} from "@/lib/simulate-cpu-monitoring";
import {
  createInitialMemoryState,
  DEFAULT_MEMORY_AND_SWAP_SUGGESTIONS,
  formatMemoryAndSwapPrompt,
  isMemoryConditionId,
  simulateMemoryAndSwapCommand,
  type MemoryConditionId,
  type SimulatedMemoryState,
} from "@/lib/simulate-memory-and-swap";
import {
  createInitialDiskIoState,
  DEFAULT_DISK_IO_SUGGESTIONS,
  formatDiskIoPrompt,
  isDiskConditionId,
  simulateDiskIoCommand,
  type DiskConditionId,
  type SimulatedDiskIoState,
} from "@/lib/simulate-disk-io-performance";
import {
  createInitialProcessPerformanceState,
  DEFAULT_PROCESS_PERFORMANCE_SUGGESTIONS,
  formatProcessPerformancePrompt,
  isProcessConditionId,
  simulateProcessPerformanceCommand,
  type ProcessConditionId,
  type SimulatedProcessPerformanceState,
} from "@/lib/simulate-process-performance";
import {
  createInitialLoadState,
  DEFAULT_SYSTEM_LOAD_SUGGESTIONS,
  formatSystemLoadPrompt,
  isLoadConditionId,
  simulateSystemLoadCommand,
  type LoadConditionId,
  type SimulatedLoadState,
} from "@/lib/simulate-system-load-and-bottlenecks";
import {
  createInitialNetPerfState,
  DEFAULT_NETPERF_SUGGESTIONS,
  formatNetPerfPrompt,
  isNetPerfConditionId,
  simulateNetPerfCommand,
  type NetPerfConditionId,
  type SimulatedNetPerfState,
} from "@/lib/simulate-network-performance";
import {
  createInitialLogPerfState,
  DEFAULT_LOGPERF_SUGGESTIONS,
  formatLogPerfPrompt,
  isLogPerfScenarioId,
  simulateLogPerfCommand,
  type LogPerfScenarioId,
  type SimulatedLogPerfState,
} from "@/lib/simulate-logs-and-performance-diagnosis";
import {
  createInitialBootState,
  DEFAULT_BOOT_SUGGESTIONS,
  formatBootPrompt,
  isBootScenarioId,
  simulateBootCommand,
  type BootScenarioId,
  type SimulatedBootState,
} from "@/lib/simulate-boot-performance";
import {
  createInitialAppState,
  DEFAULT_APP_SUGGESTIONS,
  formatAppPrompt,
  isAppScenarioId,
  simulateAppCommand,
  type AppScenarioId,
  type SimulatedAppState,
} from "@/lib/simulate-application-performance";
import {
  createInitialOptState,
  DEFAULT_OPT_SUGGESTIONS,
  formatOptPrompt,
  isOptScenarioId,
  simulateOptCommand,
  type OptScenarioId,
  type SimulatedOptState,
} from "@/lib/simulate-performance-optimization";
import {
  createInitialPerfChallengeState,
  DEFAULT_PERF_CHALLENGE_SUGGESTIONS,
  formatPerfChallengePrompt,
  isPerfChallengeScenarioId,
  simulatePerfChallengeCommand,
  type PerfChallengeScenarioId,
  type SimulatedPerfChallengeState,
} from "@/lib/simulate-performance-challenge";
import {
  AUTOMATION_FUNDAMENTALS_SUGGESTIONS,
  createInitialAutomationFundamentalsState,
  formatAutomationFundamentalsPrompt,
  simulateAutomationFundamentalsCommand,
  type SimulatedAutomationFundamentalsState,
} from "@/lib/simulate-automation-fundamentals";
import {
  ADVANCED_BASH_SUGGESTIONS,
  createInitialAdvancedBashState,
  formatAdvancedBashPrompt,
  simulateAdvancedBashCommand,
  type SimulatedAdvancedBashState,
} from "@/lib/simulate-advanced-bash-scripting";
import {
  BASH_ERROR_HANDLING_SUGGESTIONS,
  createInitialBashErrorState,
  formatBashErrorPrompt,
  simulateBashErrorCommand,
  type SimulatedBashErrorState,
} from "@/lib/simulate-bash-error-handling";
import {
  TASK_SCHEDULING_SUGGESTIONS,
  createInitialTaskSchedulingState,
  formatTaskSchedulingPrompt,
  simulateTaskSchedulingCommand,
  type SimulatedTaskSchedulingState,
} from "@/lib/simulate-task-scheduling";
import {
  CONFIGURATION_MANAGEMENT_SUGGESTIONS,
  createInitialConfigurationManagementState,
  formatConfigurationManagementPrompt,
  simulateConfigurationManagementCommand,
  type SimulatedConfigurationManagementState,
} from "@/lib/simulate-configuration-management";
import {
  formatUsersIdentityPrompt,
  simulateUsersIdentityCommand,
} from "@/lib/simulate-users-identity";
import { cn } from "@/lib/utils";

const DEFAULT_SUGGESTIONS = [
  "pwd",
  "ls",
  "whoami",
  "date",
  'echo "Hello Linux"',
  "help",
] as const;

const DEFAULT_FS_SUGGESTIONS = ["pwd", "ls", "ls -la", "help"] as const;

const DEFAULT_IDENTITY_SUGGESTIONS = [
  "whoami",
  "id",
  "groups",
  "cat /etc/passwd",
  "cat /etc/group",
  "help",
] as const;

const DEFAULT_PERMISSIONS_SUGGESTIONS = [
  "ls -l",
  "chmod 755 script.sh",
  "chmod 644 notes.txt",
  "chmod 600 private.txt",
  "chmod u+x script.sh",
  "help",
] as const;

const DEFAULT_OWNERSHIP_SUGGESTIONS = [
  "ls -l",
  "chown alice report.txt",
  "sudo chown alice report.txt",
  "sudo chown alice:developers report.txt",
  "sudo chgrp engineering report.txt",
  "help",
] as const;

const DEFAULT_PROCESSES_SUGGESTIONS = [
  "ps",
  "ps aux",
  "top",
  "jobs",
  "kill 2345",
  "sudo kill 3100",
  "help",
] as const;

const DEFAULT_PACKAGES_SUGGESTIONS = [
  "apt search curl",
  "apt show curl",
  "sudo apt update",
  "sudo apt install curl",
  "sudo apt remove curl",
  "apt --help",
  "help",
] as const;

const DEFAULT_ENV_SUGGESTIONS = [
  "env",
  "printenv HOME",
  "echo $PATH",
  'export APP_ENV="development"',
  "printenv APP_ENV",
  "unset APP_ENV",
  "help",
] as const;

const DEFAULT_PIPES_SUGGESTIONS = [
  'echo "hello" > notes.txt',
  'echo "another line" >> notes.txt',
  "cat notes.txt",
  "ls | grep txt",
  "ls nonexistent 2> errors.txt",
  "cat errors.txt",
  "help",
] as const;

const DEFAULT_SEARCH_SUGGESTIONS = [
  'find . -name "*.txt"',
  "find . -type d",
  'find . -name "notes.txt"',
  'grep "bunsal" /etc/passwd',
  'grep -i "linux" notes.txt',
  'grep -r "bunsal" .',
  'find . -type f | grep ".txt"',
  "help",
] as const;

const DEFAULT_TEXT_PROCESSING_SUGGESTIONS = [
  "wc -l notes.txt",
  "sort names.txt",
  "sort names.txt | uniq",
  "cut -d: -f1 users.txt",
  "cat users.txt | cut -d: -f3 | sort | uniq",
  "head -n 5 notes.txt",
  "tail -n 5 notes.txt",
  "help",
] as const;

const DEFAULT_SHELL_BASICS_SUGGESTIONS = [
  'NAME="Bunsal"',
  'echo "$NAME"',
  "echo '$HOME'",
  'echo "Today is $(date)"',
  "pwd; echo $?",
  "mkdir projects && cd projects",
  'ls nonexistent || echo "Command failed"',
  "help",
] as const;

const DEFAULT_BASH_SCRIPTING_SUGGESTIONS = [
  {
    command: "cat > hello.sh <<'EOF'\n#!/bin/bash\necho \"Hello, Linux!\"\nEOF",
    label: "cat > hello.sh <<'EOF' …",
  },
  { command: "bash hello.sh", label: "bash hello.sh" },
  { command: 'NAME="Bunsal"', label: 'NAME="Bunsal"' },
  { command: 'echo "Hello, $NAME!"', label: 'echo "Hello, $NAME!"' },
  { command: "chmod +x hello.sh", label: "chmod +x hello.sh" },
  { command: "./hello.sh", label: "./hello.sh" },
  { command: "help", label: "help" },
] as const;

const DEFAULT_SERVICES_SUGGESTIONS = [
  "systemctl status ssh",
  "systemctl status nginx",
  "sudo systemctl start nginx",
  "sudo systemctl stop nginx",
  "sudo systemctl restart nginx",
  "sudo systemctl enable nginx",
  "sudo systemctl disable nginx",
  "systemctl is-active nginx",
  "systemctl is-enabled nginx",
  "help",
] as const;

const DEFAULT_JOURNAL_SUGGESTIONS = [
  "journalctl",
  "journalctl -n 10",
  "journalctl -u nginx",
  "journalctl -p err",
  "journalctl -u nginx -p err",
  "journalctl -b",
  'journalctl --since "today"',
  "journalctl -f",
  "systemctl status nginx",
  "help",
] as const;

const DEFAULT_DISK_USAGE_SUGGESTIONS = [
  "df -h",
  "du -sh /home",
  "du -h --max-depth=1 /var",
  "du -ah /var",
  "mount",
  "findmnt",
  "lsblk",
  "sudo mount /dev/sdb1 /data",
  "sudo umount /data",
  "help",
] as const;

const DEFAULT_NETWORKING_SUGGESTIONS = [
  "ip link",
  "ip addr",
  "ip route",
  "ss -tuln",
  "getent hosts example.com",
  "ping 127.0.0.1",
  "help",
] as const;

const DEFAULT_NETWORK_TROUBLESHOOTING_SUGGESTIONS = [
  "ip link",
  "ip addr",
  "ip route",
  "ping 127.0.0.1",
  "ping 192.168.1.1",
  "ping 8.8.8.8",
  "getent hosts example.com",
  "ss -tuln",
  "help",
] as const;

const DEFAULT_SSH_SUGGESTIONS = [
  "ssh user@server",
  "ssh bunsal@192.168.1.50",
  "ssh -p 2222 user@server",
  "ssh -v user@server",
  "ssh-keygen -t ed25519",
  "ssh-copy-id user@server",
  "systemctl status ssh",
  "ss -tuln",
  "getent hosts server",
  "help",
] as const;

const DEFAULT_FIREWALL_SUGGESTIONS = [
  "sudo ufw status",
  "sudo ufw status verbose",
  "sudo ufw enable",
  "sudo ufw allow 80/tcp",
  "sudo ufw deny 8080/tcp",
  "ss -tuln",
  "check-connect 80/tcp",
  "help",
] as const;

const DEFAULT_SCHEDULED_TASKS_SUGGESTIONS = [
  "crontab -l",
  "crontab -e",
  'crontab-add "0 0 * * * /usr/local/bin/daily-task.sh"',
  "systemctl status cron",
  "journalctl -u cron -n 10",
  "atq",
  "help",
] as const;

const DEFAULT_SYSTEM_MONITORING_SUGGESTIONS = [
  "nproc",
  "uptime",
  "free -h",
  "top",
  "ps aux",
  "vmstat 1 5",
  "df -h",
  "help",
] as const;

const DEFAULT_BACKUPS_SUGGESTIONS = [
  "ls -lh documents",
  "tar -cvf /backups/docs-backup.tar documents/",
  "tar -tvf /backups/docs-backup.tar",
  "tar -czvf /backups/docs-backup.tar.gz documents/",
  "ls -lh /backups",
  "df -h",
  "help",
] as const;

const DEFAULT_SECURITY_FUNDAMENTALS_SUGGESTIONS = [
  "ss -tuln",
  "systemctl status telnet",
  "id contractor",
  "ls -l /opt/app/secrets.env",
  "sudo ufw status",
  "apt list --upgradable",
  "journalctl -u ssh",
  "help",
] as const;

const DEFAULT_SECURITY_ACCESS_CONTROL_SUGGESTIONS = [
  "whoami",
  "id deploy",
  "getent passwd backup",
  "getent group sudo",
  "ls -l /srv/app/config.yml",
  "ls -l /srv/app/deploy.sh",
  "access-review",
  "help",
] as const;

const DEFAULT_SECURITY_PERMISSIONS_ACLS_SUGGESTIONS = [
  "ls -l /srv/projects",
  "getfacl /srv/projects/app.conf",
  "getfacl /srv/reports/quarterly.csv",
  "getfacl /srv/shared",
  "check-access analyst /srv/projects/app.conf",
  "help",
] as const;

const DEFAULT_SECURITY_PRIVILEGE_MANAGEMENT_SUGGESTIONS = [
  "whoami",
  "id",
  "sudo -l",
  "getent group sudo",
  "cat /etc/sudoers",
  "ls /etc/sudoers.d/",
  "visudo -c",
  "help",
] as const;

const DEFAULT_SECURITY_SSH_HARDENING_SUGGESTIONS = [
  "cat /etc/ssh/sshd_config",
  "sshd -T",
  "sshd -t",
  "systemctl status ssh",
  "journalctl -u ssh",
  "ss -tuln",
  "ssh bunsal@host",
  "help",
] as const;

const DEFAULT_SECURITY_FIREWALL_HARDENING_SUGGESTIONS = [
  "ss -tuln",
  "sudo ufw status verbose",
  "ip addr",
  "ip route",
  "check-connect 22/tcp",
  "help",
] as const;

const DEFAULT_SECURITY_UPDATES_SUGGESTIONS = [
  "sudo apt update",
  "apt list --upgradable",
  "apt show nginx",
  "sudo apt upgrade",
  "systemctl status nginx",
  "uname -r",
  "help",
] as const;

const DEFAULT_SECURITY_AUDITING_SUGGESTIONS_LIST =
  DEFAULT_SECURITY_AUDITING_SUGGESTIONS;

const DEFAULT_SECURITY_AUTH_PAM_SUGGESTIONS_LIST =
  DEFAULT_SECURITY_AUTH_PAM_SUGGESTIONS;

const DEFAULT_SECURITY_MAC_SUGGESTIONS_LIST = DEFAULT_SECURITY_MAC_SUGGESTIONS;

const DEFAULT_SECURITY_INCIDENT_RESPONSE_SUGGESTIONS_LIST =
  DEFAULT_SECURITY_INCIDENT_RESPONSE_SUGGESTIONS;

const DEFAULT_PERFORMANCE_FUNDAMENTALS_SUGGESTIONS_LIST =
  DEFAULT_PERFORMANCE_FUNDAMENTALS_SUGGESTIONS;

const DEFAULT_CPU_MONITORING_SUGGESTIONS_LIST =
  DEFAULT_CPU_MONITORING_SUGGESTIONS;

const DEFAULT_MEMORY_AND_SWAP_SUGGESTIONS_LIST =
  DEFAULT_MEMORY_AND_SWAP_SUGGESTIONS;

const DEFAULT_PROCESS_PERFORMANCE_SUGGESTIONS_LIST =
  DEFAULT_PROCESS_PERFORMANCE_SUGGESTIONS;

const DEFAULT_SYSTEM_LOAD_SUGGESTIONS_LIST = DEFAULT_SYSTEM_LOAD_SUGGESTIONS;

const DEFAULT_NETPERF_SUGGESTIONS_LIST = DEFAULT_NETPERF_SUGGESTIONS;

const DEFAULT_LOGPERF_SUGGESTIONS_LIST = DEFAULT_LOGPERF_SUGGESTIONS;

const DEFAULT_BOOT_SUGGESTIONS_LIST = DEFAULT_BOOT_SUGGESTIONS;

const DEFAULT_APP_SUGGESTIONS_LIST = DEFAULT_APP_SUGGESTIONS;

const DEFAULT_OPT_SUGGESTIONS_LIST = DEFAULT_OPT_SUGGESTIONS;
const DEFAULT_AUTOMATION_FUNDAMENTALS_SUGGESTIONS_LIST =
  AUTOMATION_FUNDAMENTALS_SUGGESTIONS;
const DEFAULT_ADVANCED_BASH_SUGGESTIONS_LIST = ADVANCED_BASH_SUGGESTIONS;
const DEFAULT_BASH_ERROR_HANDLING_SUGGESTIONS_LIST =
  BASH_ERROR_HANDLING_SUGGESTIONS;
const DEFAULT_TASK_SCHEDULING_SUGGESTIONS_LIST = TASK_SCHEDULING_SUGGESTIONS;
const DEFAULT_CONFIGURATION_MANAGEMENT_SUGGESTIONS_LIST =
  CONFIGURATION_MANAGEMENT_SUGGESTIONS;
const DEFAULT_PERF_CHALLENGE_SUGGESTIONS_LIST =
  DEFAULT_PERF_CHALLENGE_SUGGESTIONS;

const DEFAULT_DISK_IO_SUGGESTIONS_LIST = DEFAULT_DISK_IO_SUGGESTIONS;

type HistoryEntry = {
  command: string;
  output: readonly string[];
  prompt: string;
};

export type TerminalSuggestion =
  | string
  | {
      command: string;
      label?: string;
    };

type TerminalSimulatorProps = {
  className?: string;
  title?: string;
  suggestions?: readonly TerminalSuggestion[];
  /**
   * Enable the in-memory filesystem command set (pwd/ls/cd/mkdir/...).
   * When omitted, the simpler Lesson 04 command set is used.
   * Ignored when `identity`, `permissions`, `ownership`, `processes`, `packages`, `environment`, `pipes`, `searching`, `textProcessing`, `shellBasics`, `bashScripting`, `services`, `journal`, `diskUsage`, `networking`, `networkTroubleshooting`, `sshRemoteAccess`, `firewallBasics`, `scheduledTasks`, `systemMonitoring`, `backupsAndRecovery`, `securityFundamentals`, `securityAccessControl`, `securityPermissionsAcls`, `securityPrivilegeManagement`, `securitySshHardening`, `securityFirewallHardening`, `securityUpdates`, `securityAuditing`, `securityAuthenticationPam`, `securityMandatoryAccessControl`, `securityIncidentResponse`, `performanceFundamentals`, `cpuMonitoring`, `memoryAndSwap`, `diskIoPerformance`, `processPerformance`, `systemLoadAndBottlenecks`, `networkPerformance`, `logsAndPerformanceDiagnosis`, `bootPerformance`, or `applicationPerformance`, or `performanceOptimization`, or `automationFundamentals`, or `advancedBashScripting`, or `bashErrorHandling`, or `taskScheduling`, or `configurationManagement`, or `performanceChallenge` is true.
   */
  filesystem?: boolean | SimulatedFsState;
  /**
   * Enable the users/groups identity command set (whoami/id/groups/cat...).
   * Frontend-only simulated data — never reads the host system.
   */
  identity?: boolean;
  /**
   * Enable the file-permissions command set (ls -l / chmod...).
   * Frontend-only simulated metadata — never touches the host filesystem.
   */
  permissions?: boolean;
  /**
   * Enable the ownership/sudo command set (ls -l / chown / chgrp / sudo...).
   * Frontend-only simulated metadata — never authenticates or touches the host.
   */
  ownership?: boolean;
  /**
   * Enable the processes command set (ps / top / kill / jobs...).
   * Frontend-only simulated process table — never signals real processes.
   */
  processes?: boolean;
  /**
   * Enable the package-management command set (apt / sudo apt...).
   * Frontend-only simulated packages — never runs real package managers.
   */
  packages?: boolean;
  /**
   * Enable the environment-variables command set (env / printenv / export...).
   * Frontend-only simulated variables — never reads host or browser env.
   */
  environment?: boolean;
  /**
   * Enable the pipes/redirection command set (echo/cat/ls/grep with | > >> < 2> 2>&1).
   * Frontend-only simulated filesystem — never executes a real shell.
   */
  pipes?: boolean;
  /**
   * Enable the searching/finding command set (find / grep with pipes).
   * Frontend-only simulated filesystem — never searches the host filesystem.
   */
  searching?: boolean;
  /**
   * Enable the text-processing command set (wc / sort / uniq / cut / head / tail).
   * Frontend-only simulated filesystem — never executes a real shell.
   */
  textProcessing?: boolean;
  /**
   * Enable the shell-basics command set (quoting / variables / $? / ; && ||).
   * Frontend-only simulated shell — never executes a real shell.
   */
  shellBasics?: boolean;
  /**
   * Enable the bash-scripting command set (scripts / if / for / while).
   * Frontend-only simulated scripts — never executes a real shell.
   */
  bashScripting?: boolean;
  /**
   * Enable the system-services command set (systemctl status/start/stop/...).
   * Frontend-only simulated services — never runs real systemctl or host services.
   */
  services?: boolean;
  /**
   * Enable the logs/journald command set (journalctl / systemctl status...).
   * Frontend-only simulated journal — never runs real journalctl or reads host logs.
   */
  journal?: boolean;
  /**
   * Enable the disk-usage/mounts command set (df / du / mount / umount / findmnt).
   * Frontend-only simulated storage — never inspects host disks or runs real mounts.
   */
  diskUsage?: boolean;
  /**
   * Enable the networking-fundamentals command set (ip / ss / getent / ping).
   * Frontend-only simulated network — never inspects host interfaces or makes network requests.
   */
  networking?: boolean;
  /**
   * Enable the network-troubleshooting command set with selectable scenarios.
   * Pass a scenario id, or `true` for the healthy baseline.
   * Frontend-only simulated network — never inspects host interfaces or makes network requests.
   */
  networkTroubleshooting?: boolean | NetworkTroubleshootScenarioId;
  /**
   * Enable the SSH / remote-access command set with selectable scenarios.
   * Pass a scenario id, or `true` for the healthy baseline.
   * Frontend-only simulated SSH — never opens sockets or touches real keys.
   */
  sshRemoteAccess?: boolean | SshScenarioId;
  /**
   * Enable the firewall-basics command set with selectable scenarios.
   * Pass a scenario id, or `true` for the healthy baseline.
   * Frontend-only simulated firewall — never runs real ufw or opens sockets.
   */
  firewallBasics?: boolean | FirewallScenarioId;
  /**
   * Enable the scheduled-tasks command set with selectable scenarios.
   * Pass a scenario id, or `true` for the healthy baseline.
   * Frontend-only simulated cron/at — never creates real jobs or timers.
   */
  scheduledTasks?: boolean | ScheduledTasksScenarioId;
  /**
   * Enable the system-monitoring command set with selectable scenarios.
   * Pass a scenario id, or `true` for the healthy baseline.
   * Frontend-only simulated metrics — never reads host CPU/memory/processes.
   */
  systemMonitoring?: boolean | SystemMonitoringScenarioId;
  /**
   * Enable the backups-and-recovery command set.
   * Pass a scenario id, `true` for the healthy baseline, or a prepared state.
   * Frontend-only simulated archives — never runs real tar/gzip or writes host files.
   */
  backupsAndRecovery?: boolean | BackupScenarioId | SimulatedBackupState;
  /**
   * Enable the security-fundamentals command set with selectable scenarios.
   * Pass a scenario id, or `true` for the full-assessment baseline.
   * Frontend-only simulated posture review — never scans hosts or runs real security tools.
   */
  securityFundamentals?: boolean | SecurityScenarioId;
  /**
   * Enable the security access-control command set with selectable scenarios.
   * Pass a scenario id, or `true` for the full-review baseline.
   * Frontend-only simulated users/groups/permissions — never reads host identity or files.
   */
  securityAccessControl?: boolean | AccessControlScenarioId;
  /**
   * Enable the security permissions/ACLs command set with selectable scenarios.
   * Pass a scenario id, or `true` for the explore baseline.
   * Frontend-only simulated ACL filesystem — never runs real getfacl/setfacl or touches host files.
   */
  securityPermissionsAcls?: boolean | AclScenarioId;
  /**
   * Enable the security privilege-management command set with selectable scenarios.
   * Pass a scenario id, or `true` for the explore baseline.
   * Frontend-only simulated sudo/policy lab — never runs real sudo or reads host sudoers.
   */
  securityPrivilegeManagement?: boolean | PrivilegeScenarioId;
  /**
   * Enable the security SSH-hardening command set with selectable scenarios.
   * Pass a scenario id, or `true` for the explore baseline.
   * Frontend-only simulated sshd lab — never runs real SSH or reads host sshd_config.
   */
  securitySshHardening?: boolean | SshHardeningScenarioId;
  /**
   * Enable the security firewall-hardening command set with selectable scenarios.
   * Pass a scenario id, or `true` for the explore baseline.
   * Frontend-only simulated UFW lab — never runs real firewall commands or scans networks.
   */
  securityFirewallHardening?: boolean | FirewallHardeningScenarioId;
  /**
   * Enable the security updates / vulnerability-management command set.
   * Pass a scenario id, or `true` for the explore baseline.
   * Frontend-only simulated apt lab — never runs real package managers or reboots.
   */
  securityUpdates?: boolean | SecurityUpdatesScenarioId;
  /**
   * Enable the security auditing command set with selectable scenarios.
   * Pass a scenario id, or `true` for the explore baseline.
   * Frontend-only simulated audit lab — never runs real commands or inspects the host.
   */
  securityAuditing?: boolean | SecurityAuditingScenarioId;
  /**
   * Enable the authentication & PAM command set with selectable scenarios.
   * Pass a scenario id, or `true` for the explore baseline.
   * Frontend-only simulated auth lab — never authenticates real users or reads host PAM.
   */
  securityAuthenticationPam?: boolean | AuthPamScenarioId;
  /**
   * Enable the mandatory access control (AppArmor/SELinux) command set.
   * Pass a scenario id, or `true` for the explore baseline.
   * Frontend-only simulated MAC lab — never runs real AppArmor/SELinux or changes host security.
   */
  securityMandatoryAccessControl?: boolean | MacScenarioId;
  /**
   * Enable the security incident response command set with selectable scenarios.
   * Pass a scenario id, or `true` for the explore baseline.
   * Frontend-only simulated IR lab — never isolates networks, modifies accounts, or restores real backups.
   */
  securityIncidentResponse?: boolean | SecurityIncidentResponseScenarioId;
  /**
   * Enable the performance-fundamentals command set with selectable conditions.
   * Pass a scenario id, or `true` for the healthy baseline.
   * Frontend-only simulated metrics — never reads host CPU, memory, disk, or network.
   */
  performanceFundamentals?: boolean | PerformanceScenarioId;
  /**
   * Enable the CPU-monitoring command set with selectable conditions.
   * Pass a condition id, or `true` for the normal workload baseline.
   * Frontend-only simulated metrics — never reads host CPU or processes.
   */
  cpuMonitoring?: boolean | CpuConditionId;
  /**
   * Enable the memory-and-swap command set with selectable conditions.
   * Pass a condition id, or `true` for the healthy baseline.
   * Frontend-only simulated metrics — never reads host memory, swap, or /proc.
   */
  memoryAndSwap?: boolean | MemoryConditionId;
  /**
   * Enable the disk I/O command set with selectable conditions.
   * Pass a condition id, or `true` for the healthy baseline.
   * Frontend-only simulated metrics — never reads host disks or runs benchmarks.
   */
  diskIoPerformance?: boolean | DiskConditionId;
  /**
   * Enable the process-performance command set with selectable conditions.
   * Pass a condition id, or `true` for the healthy baseline.
   * Frontend-only simulated process table — never inspects host processes or priorities.
   */
  processPerformance?: boolean | ProcessConditionId;
  /**
   * Enable the system load and bottlenecks command set with selectable conditions.
   * Pass a condition id, or `true` for the healthy baseline.
   * Frontend-only simulated metrics — never reads host CPU, memory, disk, or network.
   */
  systemLoadAndBottlenecks?: boolean | LoadConditionId;
  /**
   * Enable the network performance command set with selectable scenarios.
   * Pass a condition id, or `true` for the healthy baseline.
   * Frontend-only simulated metrics — never accesses host interfaces, sockets, or DNS.
   */
  networkPerformance?: boolean | NetPerfConditionId;
  /**
   * Enable the logs and performance diagnosis command set with selectable scenarios.
   * Pass a scenario id, or `true` for the healthy baseline.
   * Frontend-only simulated logs — never reads host journals, /var/log, or dmesg.
   */
  logsAndPerformanceDiagnosis?: boolean | LogPerfScenarioId;
  /**
   * Enable the boot performance command set with selectable scenarios.
   * Pass a scenario id, or `true` for the healthy baseline.
   * Frontend-only simulated boot data — never reads host systemd, firmware, or logs.
   */
  bootPerformance?: boolean | BootScenarioId;
  /**
   * Enable the application performance command set with selectable scenarios.
   * Pass a scenario id, or `true` for the healthy baseline.
   * Frontend-only simulated app metrics — never inspects host processes, DBs, or APIs.
   */
  applicationPerformance?: boolean | AppScenarioId;
  /**
   * Enable the performance optimization command set with selectable scenarios.
   * Pass a scenario id, or `true` for the healthy baseline.
   * Frontend-only simulated metrics — never reads host resources or changes real configs.
   */
  performanceOptimization?: boolean | OptScenarioId;
  /**
   * Enable the automation fundamentals command set (Stage 06).
   * Frontend-only simulation — never runs cron, systemd, Git, or real tooling on the host.
   */
  automationFundamentals?: boolean;
  /**
   * Enable the advanced Bash scripting command set (Stage 06 Lesson 02).
   * Frontend-only simulation — never executes real Bash or interprets arbitrary commands.
   */
  advancedBashScripting?: boolean;
  /**
   * Enable the Bash error-handling command set (Stage 06 Lesson 03).
   * Frontend-only simulation — never executes real Bash or interprets arbitrary commands.
   */
  bashErrorHandling?: boolean;
  /**
   * Enable the task scheduling command set (Stage 06 Lesson 04).
   * Frontend-only simulation — never creates cron jobs, systemd timers, or host commands.
   */
  taskScheduling?: boolean;
  /**
   * Enable the configuration management command set (Stage 06 Lesson 05).
   * Frontend-only simulation — never connects to hosts, runs Ansible, or executes shell commands.
   */
  configurationManagement?: boolean;
  /**
   * Enable the Stage 05 performance challenge command set.
   * Pass a scenario id, or `true` for the healthy baseline.
   * Frontend-only simulated metrics — never reads host resources or runs real shells.
   */
  performanceChallenge?: boolean | PerfChallengeScenarioId;
  onFsChange?: (state: SimulatedFsState) => void;
  onPermissionsChange?: (state: SimulatedPermissionsState) => void;
  onOwnershipChange?: (state: SimulatedOwnershipState) => void;
  onProcessesChange?: (state: SimulatedProcessState) => void;
  onPackagesChange?: (state: SimulatedPackageState) => void;
  onEnvironmentChange?: (state: SimulatedEnvState) => void;
  onPipesChange?: (state: SimulatedPipesState) => void;
  onSearchingChange?: (state: SimulatedSearchState) => void;
  onTextProcessingChange?: (state: SimulatedTextState) => void;
  onShellBasicsChange?: (state: SimulatedShellState) => void;
  onBashScriptingChange?: (state: SimulatedBashScriptState) => void;
  onServicesChange?: (state: SimulatedServicesState) => void;
  onJournalChange?: (state: SimulatedJournalState) => void;
  onDiskUsageChange?: (state: SimulatedDiskState) => void;
  onNetworkingChange?: (state: SimulatedNetworkState) => void;
  onNetworkTroubleshootingChange?: (
    state: SimulatedNetTroubleshootState,
  ) => void;
  onSshRemoteAccessChange?: (state: SimulatedSshState) => void;
  onFirewallBasicsChange?: (state: SimulatedFirewallState) => void;
  onScheduledTasksChange?: (state: SimulatedScheduledTasksState) => void;
  onSystemMonitoringChange?: (state: SimulatedSystemMonitoringState) => void;
  onBackupsAndRecoveryChange?: (state: SimulatedBackupState) => void;
  onSecurityFundamentalsChange?: (state: SimulatedSecurityState) => void;
  onSecurityAccessControlChange?: (state: SimulatedAccessControlState) => void;
  onSecurityPermissionsAclsChange?: (state: SimulatedAclState) => void;
  onSecurityPrivilegeManagementChange?: (
    state: SimulatedPrivilegeState,
  ) => void;
  onSecuritySshHardeningChange?: (state: SimulatedSshHardeningState) => void;
  onSecurityFirewallHardeningChange?: (
    state: SimulatedFirewallHardeningState,
  ) => void;
  onSecurityUpdatesChange?: (state: SimulatedSecurityUpdatesState) => void;
  onSecurityAuditingChange?: (state: SimulatedSecurityAuditingState) => void;
  onSecurityAuthenticationPamChange?: (state: SimulatedAuthPamState) => void;
  onSecurityMandatoryAccessControlChange?: (state: SimulatedMacState) => void;
  onSecurityIncidentResponseChange?: (
    state: SimulatedSecurityIncidentResponseState,
  ) => void;
  onPerformanceFundamentalsChange?: (state: SimulatedPerformanceState) => void;
  onCpuMonitoringChange?: (state: SimulatedCpuState) => void;
  onMemoryAndSwapChange?: (state: SimulatedMemoryState) => void;
  onDiskIoPerformanceChange?: (state: SimulatedDiskIoState) => void;
  onProcessPerformanceChange?: (
    state: SimulatedProcessPerformanceState,
  ) => void;
  onSystemLoadAndBottlenecksChange?: (state: SimulatedLoadState) => void;
  onNetworkPerformanceChange?: (state: SimulatedNetPerfState) => void;
  onLogsAndPerformanceDiagnosisChange?: (state: SimulatedLogPerfState) => void;
  onBootPerformanceChange?: (state: SimulatedBootState) => void;
  onApplicationPerformanceChange?: (state: SimulatedAppState) => void;
  onPerformanceOptimizationChange?: (state: SimulatedOptState) => void;
  onPerformanceChallengeChange?: (state: SimulatedPerfChallengeState) => void;
  onCommand?: (command: string, state: SimulatedFsState) => void;
  /** Fires for every non-empty command in any simulator mode. */
  onCommandRun?: (command: string) => void;
  suggestionsLabel?: string;
};

const emptySubscribe = () => () => {};

function suggestionCommand(suggestion: TerminalSuggestion): string {
  return typeof suggestion === "string" ? suggestion : suggestion.command;
}

function suggestionLabel(suggestion: TerminalSuggestion): string {
  if (typeof suggestion === "string") {
    return suggestion;
  }
  return suggestion.label ?? suggestion.command;
}

function resolveInitialFs(
  filesystem: boolean | SimulatedFsState | undefined,
): SimulatedFsState | null {
  if (!filesystem) {
    return null;
  }
  if (filesystem === true) {
    return createLearnerHomeFs();
  }
  return {
    cwd: filesystem.cwd,
    nodes: { ...filesystem.nodes },
  };
}

function resolveInitialNetworkTroubleshoot(
  networkTroubleshooting: boolean | NetworkTroubleshootScenarioId | undefined,
): SimulatedNetTroubleshootState | null {
  if (!networkTroubleshooting) {
    return null;
  }
  if (networkTroubleshooting === true) {
    return createInitialNetworkTroubleshootState("healthy");
  }
  if (isNetworkTroubleshootScenarioId(networkTroubleshooting)) {
    return createInitialNetworkTroubleshootState(networkTroubleshooting);
  }
  return createInitialNetworkTroubleshootState("healthy");
}

function resolveInitialSsh(
  sshRemoteAccess: boolean | SshScenarioId | undefined,
): SimulatedSshState | null {
  if (!sshRemoteAccess) {
    return null;
  }
  if (sshRemoteAccess === true) {
    return createInitialSshState("healthy");
  }
  if (isSshScenarioId(sshRemoteAccess)) {
    return createInitialSshState(sshRemoteAccess);
  }
  return createInitialSshState("healthy");
}

function resolveInitialFirewall(
  firewallBasics: boolean | FirewallScenarioId | undefined,
): SimulatedFirewallState | null {
  if (!firewallBasics) {
    return null;
  }
  if (firewallBasics === true) {
    return createInitialFirewallState("healthy");
  }
  if (isFirewallScenarioId(firewallBasics)) {
    return createInitialFirewallState(firewallBasics);
  }
  return createInitialFirewallState("healthy");
}

function resolveInitialScheduledTasks(
  scheduledTasks: boolean | ScheduledTasksScenarioId | undefined,
): SimulatedScheduledTasksState | null {
  if (!scheduledTasks) {
    return null;
  }
  if (scheduledTasks === true) {
    return createInitialScheduledTasksState("healthy");
  }
  if (isScheduledTasksScenarioId(scheduledTasks)) {
    return createInitialScheduledTasksState(scheduledTasks);
  }
  return createInitialScheduledTasksState("healthy");
}

function resolveInitialSystemMonitoring(
  systemMonitoring: boolean | SystemMonitoringScenarioId | undefined,
): SimulatedSystemMonitoringState | null {
  if (!systemMonitoring) {
    return null;
  }
  if (systemMonitoring === true) {
    return createInitialSystemMonitoringState("healthy");
  }
  if (isSystemMonitoringScenarioId(systemMonitoring)) {
    return createInitialSystemMonitoringState(systemMonitoring);
  }
  return createInitialSystemMonitoringState("healthy");
}

function resolveInitialBackups(
  backupsAndRecovery:
    boolean | BackupScenarioId | SimulatedBackupState | undefined,
): SimulatedBackupState | null {
  if (!backupsAndRecovery) {
    return null;
  }
  if (backupsAndRecovery === true) {
    return createInitialBackupState("healthy");
  }
  if (typeof backupsAndRecovery === "string") {
    if (isBackupScenarioId(backupsAndRecovery)) {
      return createInitialBackupState(backupsAndRecovery);
    }
    return createInitialBackupState("healthy");
  }
  return cloneBackupState(backupsAndRecovery);
}

function resolveInitialSecurityFundamentals(
  securityFundamentals: boolean | SecurityScenarioId | undefined,
): SimulatedSecurityState | null {
  if (!securityFundamentals) {
    return null;
  }
  if (securityFundamentals === true) {
    return createInitialSecurityFundamentalsState("full-assessment");
  }
  if (isSecurityFundamentalsScenarioId(securityFundamentals)) {
    return createInitialSecurityFundamentalsState(securityFundamentals);
  }
  return createInitialSecurityFundamentalsState("full-assessment");
}

function resolveInitialSecurityAccessControl(
  securityAccessControl: boolean | AccessControlScenarioId | undefined,
): SimulatedAccessControlState | null {
  if (!securityAccessControl) {
    return null;
  }
  if (securityAccessControl === true) {
    return createInitialAccessControlState("full-review");
  }
  if (isAccessControlScenarioId(securityAccessControl)) {
    return createInitialAccessControlState(securityAccessControl);
  }
  return createInitialAccessControlState("full-review");
}

function resolveInitialSecurityPermissionsAcls(
  securityPermissionsAcls: boolean | AclScenarioId | undefined,
): SimulatedAclState | null {
  if (!securityPermissionsAcls) {
    return null;
  }
  if (securityPermissionsAcls === true) {
    return createInitialAclState("explore");
  }
  if (isAclScenarioId(securityPermissionsAcls)) {
    return createInitialAclState(securityPermissionsAcls);
  }
  return createInitialAclState("explore");
}

function resolveInitialSecurityPrivilegeManagement(
  securityPrivilegeManagement: boolean | PrivilegeScenarioId | undefined,
): SimulatedPrivilegeState | null {
  if (!securityPrivilegeManagement) {
    return null;
  }
  if (securityPrivilegeManagement === true) {
    return createInitialPrivilegeState("explore");
  }
  if (isPrivilegeScenarioId(securityPrivilegeManagement)) {
    return createInitialPrivilegeState(securityPrivilegeManagement);
  }
  return createInitialPrivilegeState("explore");
}

function resolveInitialSecuritySshHardening(
  securitySshHardening: boolean | SshHardeningScenarioId | undefined,
): SimulatedSshHardeningState | null {
  if (!securitySshHardening) {
    return null;
  }
  if (securitySshHardening === true) {
    return createInitialSshHardeningState("explore");
  }
  if (isSshHardeningScenarioId(securitySshHardening)) {
    return createInitialSshHardeningState(securitySshHardening);
  }
  return createInitialSshHardeningState("explore");
}

function resolveInitialSecurityFirewallHardening(
  securityFirewallHardening: boolean | FirewallHardeningScenarioId | undefined,
): SimulatedFirewallHardeningState | null {
  if (!securityFirewallHardening) {
    return null;
  }
  if (securityFirewallHardening === true) {
    return createInitialFirewallHardeningState("explore");
  }
  if (isFirewallHardeningScenarioId(securityFirewallHardening)) {
    return createInitialFirewallHardeningState(securityFirewallHardening);
  }
  return createInitialFirewallHardeningState("explore");
}

function resolveInitialSecurityUpdates(
  securityUpdates: boolean | SecurityUpdatesScenarioId | undefined,
): SimulatedSecurityUpdatesState | null {
  if (!securityUpdates) {
    return null;
  }
  if (securityUpdates === true) {
    return createInitialSecurityUpdatesState("explore");
  }
  if (isSecurityUpdatesScenarioId(securityUpdates)) {
    return createInitialSecurityUpdatesState(securityUpdates);
  }
  return createInitialSecurityUpdatesState("explore");
}

function resolveInitialSecurityAuditing(
  securityAuditing: boolean | SecurityAuditingScenarioId | undefined,
): SimulatedSecurityAuditingState | null {
  if (!securityAuditing) {
    return null;
  }
  if (securityAuditing === true) {
    return createInitialSecurityAuditingState("explore");
  }
  if (isSecurityAuditingScenarioId(securityAuditing)) {
    return createInitialSecurityAuditingState(securityAuditing);
  }
  return createInitialSecurityAuditingState("explore");
}

function resolveInitialSecurityAuthenticationPam(
  securityAuthenticationPam: boolean | AuthPamScenarioId | undefined,
): SimulatedAuthPamState | null {
  if (!securityAuthenticationPam) {
    return null;
  }
  if (securityAuthenticationPam === true) {
    return createInitialAuthPamState("explore");
  }
  if (isAuthPamScenarioId(securityAuthenticationPam)) {
    return createInitialAuthPamState(securityAuthenticationPam);
  }
  return createInitialAuthPamState("explore");
}

function resolveInitialSecurityMandatoryAccessControl(
  securityMandatoryAccessControl: boolean | MacScenarioId | undefined,
): SimulatedMacState | null {
  if (!securityMandatoryAccessControl) {
    return null;
  }
  if (securityMandatoryAccessControl === true) {
    return createInitialMacState("explore");
  }
  if (isMacScenarioId(securityMandatoryAccessControl)) {
    return createInitialMacState(securityMandatoryAccessControl);
  }
  return createInitialMacState("explore");
}

function resolveInitialSecurityIncidentResponse(
  securityIncidentResponse:
    boolean | SecurityIncidentResponseScenarioId | undefined,
): SimulatedSecurityIncidentResponseState | null {
  if (!securityIncidentResponse) {
    return null;
  }
  if (securityIncidentResponse === true) {
    return createInitialSecurityIncidentResponseState("explore");
  }
  if (isSecurityIncidentResponseScenarioId(securityIncidentResponse)) {
    return createInitialSecurityIncidentResponseState(securityIncidentResponse);
  }
  return createInitialSecurityIncidentResponseState("explore");
}

function resolveInitialPerformanceFundamentals(
  performanceFundamentals: boolean | PerformanceScenarioId | undefined,
): SimulatedPerformanceState | null {
  if (!performanceFundamentals) {
    return null;
  }
  if (performanceFundamentals === true) {
    return createInitialPerformanceState("healthy");
  }
  if (isPerformanceScenarioId(performanceFundamentals)) {
    return createInitialPerformanceState(performanceFundamentals);
  }
  return createInitialPerformanceState("healthy");
}

function resolveInitialCpuMonitoring(
  cpuMonitoring: boolean | CpuConditionId | undefined,
): SimulatedCpuState | null {
  if (!cpuMonitoring) {
    return null;
  }
  if (cpuMonitoring === true) {
    return createInitialCpuState("normal");
  }
  if (isCpuConditionId(cpuMonitoring)) {
    return createInitialCpuState(cpuMonitoring);
  }
  return createInitialCpuState("normal");
}

function resolveInitialMemoryAndSwap(
  memoryAndSwap: boolean | MemoryConditionId | undefined,
): SimulatedMemoryState | null {
  if (!memoryAndSwap) {
    return null;
  }
  if (memoryAndSwap === true) {
    return createInitialMemoryState("healthy");
  }
  if (isMemoryConditionId(memoryAndSwap)) {
    return createInitialMemoryState(memoryAndSwap);
  }
  return createInitialMemoryState("healthy");
}

function resolveInitialDiskIoPerformance(
  diskIoPerformance: boolean | DiskConditionId | undefined,
): SimulatedDiskIoState | null {
  if (!diskIoPerformance) {
    return null;
  }
  if (diskIoPerformance === true) {
    return createInitialDiskIoState("healthy");
  }
  if (isDiskConditionId(diskIoPerformance)) {
    return createInitialDiskIoState(diskIoPerformance);
  }
  return createInitialDiskIoState("healthy");
}

function resolveInitialProcessPerformance(
  processPerformance: boolean | ProcessConditionId | undefined,
): SimulatedProcessPerformanceState | null {
  if (!processPerformance) {
    return null;
  }
  if (processPerformance === true) {
    return createInitialProcessPerformanceState("healthy");
  }
  if (isProcessConditionId(processPerformance)) {
    return createInitialProcessPerformanceState(processPerformance);
  }
  return createInitialProcessPerformanceState("healthy");
}

function resolveInitialSystemLoadAndBottlenecks(
  systemLoadAndBottlenecks: boolean | LoadConditionId | undefined,
): SimulatedLoadState | null {
  if (!systemLoadAndBottlenecks) {
    return null;
  }
  if (systemLoadAndBottlenecks === true) {
    return createInitialLoadState("healthy");
  }
  if (isLoadConditionId(systemLoadAndBottlenecks)) {
    return createInitialLoadState(systemLoadAndBottlenecks);
  }
  return createInitialLoadState("healthy");
}

function resolveInitialNetworkPerformance(
  networkPerformance: boolean | NetPerfConditionId | undefined,
): SimulatedNetPerfState | null {
  if (!networkPerformance) {
    return null;
  }
  if (networkPerformance === true) {
    return createInitialNetPerfState("healthy");
  }
  if (isNetPerfConditionId(networkPerformance)) {
    return createInitialNetPerfState(networkPerformance);
  }
  return createInitialNetPerfState("healthy");
}

function resolveInitialLogsAndPerformanceDiagnosis(
  logsAndPerformanceDiagnosis: boolean | LogPerfScenarioId | undefined,
): SimulatedLogPerfState | null {
  if (!logsAndPerformanceDiagnosis) {
    return null;
  }
  if (logsAndPerformanceDiagnosis === true) {
    return createInitialLogPerfState("healthy");
  }
  if (isLogPerfScenarioId(logsAndPerformanceDiagnosis)) {
    return createInitialLogPerfState(logsAndPerformanceDiagnosis);
  }
  return createInitialLogPerfState("healthy");
}

function resolveInitialBootPerformance(
  bootPerformance: boolean | BootScenarioId | undefined,
): SimulatedBootState | null {
  if (!bootPerformance) {
    return null;
  }
  if (bootPerformance === true) {
    return createInitialBootState("healthy");
  }
  if (isBootScenarioId(bootPerformance)) {
    return createInitialBootState(bootPerformance);
  }
  return createInitialBootState("healthy");
}

function resolveInitialApplicationPerformance(
  applicationPerformance: boolean | AppScenarioId | undefined,
): SimulatedAppState | null {
  if (!applicationPerformance) {
    return null;
  }
  if (applicationPerformance === true) {
    return createInitialAppState("healthy");
  }
  if (isAppScenarioId(applicationPerformance)) {
    return createInitialAppState(applicationPerformance);
  }
  return createInitialAppState("healthy");
}

function resolveInitialPerformanceOptimization(
  performanceOptimization: boolean | OptScenarioId | undefined,
): SimulatedOptState | null {
  if (!performanceOptimization) {
    return null;
  }
  if (performanceOptimization === true) {
    return createInitialOptState("healthy");
  }
  if (isOptScenarioId(performanceOptimization)) {
    return createInitialOptState(performanceOptimization);
  }
  return createInitialOptState("healthy");
}

function resolveInitialPerformanceChallenge(
  performanceChallenge: boolean | PerfChallengeScenarioId | undefined,
): SimulatedPerfChallengeState | null {
  if (!performanceChallenge) {
    return null;
  }
  if (performanceChallenge === true) {
    return createInitialPerfChallengeState("baseline");
  }
  if (isPerfChallengeScenarioId(performanceChallenge)) {
    return createInitialPerfChallengeState(performanceChallenge);
  }
  return createInitialPerfChallengeState("baseline");
}

function TerminalShellFrame({
  title,
  className,
  headerAction,
  children,
}: {
  title: string;
  className?: string;
  headerAction?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "bg-terminal text-terminal-foreground flex min-w-0 flex-col overflow-hidden rounded-lg border",
        className,
      )}
      role="region"
      aria-label="Learning terminal simulator"
    >
      <div className="flex items-center gap-3 border-b border-white/10 px-3 py-2">
        <span className="flex shrink-0 gap-1" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-red-400/80" />
          <span className="size-2.5 rounded-full bg-amber-400/80" />
          <span className="size-2.5 rounded-full bg-green-400/80" />
        </span>
        <span className="min-w-0 flex-1 truncate font-mono text-xs text-white/50">
          {title}
        </span>
        {headerAction}
      </div>
      {children}
    </div>
  );
}

export function TerminalSimulator({
  className,
  title = "rean-linux",
  suggestions,
  filesystem,
  identity = false,
  permissions = false,
  ownership = false,
  processes = false,
  packages = false,
  environment = false,
  pipes = false,
  searching = false,
  textProcessing = false,
  shellBasics = false,
  bashScripting = false,
  services = false,
  journal = false,
  diskUsage = false,
  networking = false,
  networkTroubleshooting = false,
  sshRemoteAccess = false,
  firewallBasics = false,
  scheduledTasks = false,
  systemMonitoring = false,
  backupsAndRecovery = false,
  securityFundamentals = false,
  securityAccessControl = false,
  securityPermissionsAcls = false,
  securityPrivilegeManagement = false,
  securitySshHardening = false,
  securityFirewallHardening = false,
  securityUpdates = false,
  securityAuditing = false,
  securityAuthenticationPam = false,
  securityMandatoryAccessControl = false,
  securityIncidentResponse = false,
  performanceFundamentals = false,
  cpuMonitoring = false,
  memoryAndSwap = false,
  diskIoPerformance = false,
  processPerformance = false,
  systemLoadAndBottlenecks = false,
  networkPerformance = false,
  logsAndPerformanceDiagnosis = false,
  bootPerformance = false,
  applicationPerformance = false,
  performanceOptimization = false,
  performanceChallenge = false,
  automationFundamentals = false,
  advancedBashScripting = false,
  bashErrorHandling = false,
  taskScheduling = false,
  configurationManagement = false,
  onFsChange,
  onPermissionsChange,
  onOwnershipChange,
  onProcessesChange,
  onPackagesChange,
  onEnvironmentChange,
  onPipesChange,
  onSearchingChange,
  onTextProcessingChange,
  onShellBasicsChange,
  onBashScriptingChange,
  onServicesChange,
  onJournalChange,
  onDiskUsageChange,
  onNetworkingChange,
  onNetworkTroubleshootingChange,
  onSshRemoteAccessChange,
  onFirewallBasicsChange,
  onScheduledTasksChange,
  onSystemMonitoringChange,
  onBackupsAndRecoveryChange,
  onSecurityFundamentalsChange,
  onSecurityAccessControlChange,
  onSecurityPermissionsAclsChange,
  onSecurityPrivilegeManagementChange,
  onSecuritySshHardeningChange,
  onSecurityFirewallHardeningChange,
  onSecurityUpdatesChange,
  onSecurityAuditingChange,
  onSecurityAuthenticationPamChange,
  onSecurityMandatoryAccessControlChange,
  onSecurityIncidentResponseChange,
  onPerformanceFundamentalsChange,
  onCpuMonitoringChange,
  onMemoryAndSwapChange,
  onDiskIoPerformanceChange,
  onProcessPerformanceChange,
  onSystemLoadAndBottlenecksChange,
  onNetworkPerformanceChange,
  onLogsAndPerformanceDiagnosisChange,
  onBootPerformanceChange,
  onApplicationPerformanceChange,
  onPerformanceOptimizationChange,
  onPerformanceChallengeChange,
  onCommand,
  onCommandRun,
  suggestionsLabel = "Try a command",
}: TerminalSimulatorProps) {
  const inputId = useId();
  const outputId = useId();
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const specializedMode =
    identity ||
    permissions ||
    ownership ||
    processes ||
    packages ||
    environment ||
    pipes ||
    searching ||
    textProcessing ||
    shellBasics ||
    bashScripting ||
    services ||
    journal ||
    diskUsage ||
    networking ||
    Boolean(networkTroubleshooting) ||
    Boolean(sshRemoteAccess) ||
    Boolean(firewallBasics) ||
    Boolean(scheduledTasks) ||
    Boolean(systemMonitoring) ||
    Boolean(backupsAndRecovery) ||
    Boolean(securityFundamentals) ||
    Boolean(securityAccessControl) ||
    Boolean(securityPermissionsAcls) ||
    Boolean(securityPrivilegeManagement) ||
    Boolean(securitySshHardening) ||
    Boolean(securityFirewallHardening) ||
    Boolean(securityUpdates) ||
    Boolean(securityAuditing) ||
    Boolean(securityAuthenticationPam) ||
    Boolean(securityMandatoryAccessControl) ||
    Boolean(securityIncidentResponse) ||
    Boolean(performanceFundamentals) ||
    Boolean(cpuMonitoring) ||
    Boolean(memoryAndSwap) ||
    Boolean(diskIoPerformance) ||
    Boolean(processPerformance) ||
    Boolean(systemLoadAndBottlenecks) ||
    Boolean(networkPerformance) ||
    Boolean(logsAndPerformanceDiagnosis) ||
    Boolean(bootPerformance) ||
    Boolean(applicationPerformance) ||
    Boolean(performanceOptimization) ||
    Boolean(automationFundamentals) ||
    Boolean(advancedBashScripting) ||
    Boolean(bashErrorHandling) ||
    Boolean(taskScheduling) ||
    Boolean(configurationManagement) ||
    Boolean(performanceChallenge);

  const [fsState, setFsState] = useState<SimulatedFsState | null>(() =>
    specializedMode ? null : resolveInitialFs(filesystem),
  );
  const [permissionsState, setPermissionsState] =
    useState<SimulatedPermissionsState | null>(() =>
      permissions ? createInitialPermissionsState() : null,
    );
  const [ownershipState, setOwnershipState] =
    useState<SimulatedOwnershipState | null>(() =>
      ownership ? createInitialOwnershipState() : null,
    );
  const [processesState, setProcessesState] =
    useState<SimulatedProcessState | null>(() =>
      processes ? createInitialProcessState() : null,
    );
  const [packagesState, setPackagesState] =
    useState<SimulatedPackageState | null>(() =>
      packages ? createInitialPackageState() : null,
    );
  const [environmentState, setEnvironmentState] =
    useState<SimulatedEnvState | null>(() =>
      environment ? createInitialEnvState() : null,
    );
  const [pipesState, setPipesState] = useState<SimulatedPipesState | null>(
    () => (pipes ? createInitialPipesState() : null),
  );
  const [searchState, setSearchState] = useState<SimulatedSearchState | null>(
    () => (searching ? createInitialSearchState() : null),
  );
  const [textState, setTextState] = useState<SimulatedTextState | null>(() =>
    textProcessing ? createInitialTextProcessingState() : null,
  );
  const [shellState, setShellState] = useState<SimulatedShellState | null>(
    () => (shellBasics ? createInitialShellState() : null),
  );
  const [bashScriptState, setBashScriptState] =
    useState<SimulatedBashScriptState | null>(() =>
      bashScripting ? createInitialBashScriptState() : null,
    );
  const [servicesState, setServicesState] =
    useState<SimulatedServicesState | null>(() =>
      services ? createInitialServicesState() : null,
    );
  const [journalState, setJournalState] =
    useState<SimulatedJournalState | null>(() =>
      journal ? createInitialJournalState() : null,
    );
  const [diskUsageState, setDiskUsageState] =
    useState<SimulatedDiskState | null>(() =>
      diskUsage ? createInitialDiskState() : null,
    );
  const [networkingState, setNetworkingState] =
    useState<SimulatedNetworkState | null>(() =>
      networking ? createInitialNetworkingState() : null,
    );
  const [networkTroubleshootState, setNetworkTroubleshootState] =
    useState<SimulatedNetTroubleshootState | null>(() =>
      resolveInitialNetworkTroubleshoot(networkTroubleshooting),
    );
  const [sshState, setSshState] = useState<SimulatedSshState | null>(() =>
    resolveInitialSsh(sshRemoteAccess),
  );
  const [firewallState, setFirewallState] =
    useState<SimulatedFirewallState | null>(() =>
      resolveInitialFirewall(firewallBasics),
    );
  const [scheduledTasksState, setScheduledTasksState] =
    useState<SimulatedScheduledTasksState | null>(() =>
      resolveInitialScheduledTasks(scheduledTasks),
    );
  const [systemMonitoringState, setSystemMonitoringState] =
    useState<SimulatedSystemMonitoringState | null>(() =>
      resolveInitialSystemMonitoring(systemMonitoring),
    );
  const [backupsState, setBackupsState] = useState<SimulatedBackupState | null>(
    () => resolveInitialBackups(backupsAndRecovery),
  );
  const [securityFundamentalsState, setSecurityFundamentalsState] =
    useState<SimulatedSecurityState | null>(() =>
      resolveInitialSecurityFundamentals(securityFundamentals),
    );
  const [securityAccessControlState, setSecurityAccessControlState] =
    useState<SimulatedAccessControlState | null>(() =>
      resolveInitialSecurityAccessControl(securityAccessControl),
    );
  const [securityPermissionsAclsState, setSecurityPermissionsAclsState] =
    useState<SimulatedAclState | null>(() =>
      resolveInitialSecurityPermissionsAcls(securityPermissionsAcls),
    );
  const [
    securityPrivilegeManagementState,
    setSecurityPrivilegeManagementState,
  ] = useState<SimulatedPrivilegeState | null>(() =>
    resolveInitialSecurityPrivilegeManagement(securityPrivilegeManagement),
  );
  const [securitySshHardeningState, setSecuritySshHardeningState] =
    useState<SimulatedSshHardeningState | null>(() =>
      resolveInitialSecuritySshHardening(securitySshHardening),
    );
  const [securityFirewallHardeningState, setSecurityFirewallHardeningState] =
    useState<SimulatedFirewallHardeningState | null>(() =>
      resolveInitialSecurityFirewallHardening(securityFirewallHardening),
    );
  const [securityUpdatesState, setSecurityUpdatesState] =
    useState<SimulatedSecurityUpdatesState | null>(() =>
      resolveInitialSecurityUpdates(securityUpdates),
    );
  const [securityAuditingState, setSecurityAuditingState] =
    useState<SimulatedSecurityAuditingState | null>(() =>
      resolveInitialSecurityAuditing(securityAuditing),
    );
  const [securityAuthenticationPamState, setSecurityAuthenticationPamState] =
    useState<SimulatedAuthPamState | null>(() =>
      resolveInitialSecurityAuthenticationPam(securityAuthenticationPam),
    );
  const [
    securityMandatoryAccessControlState,
    setSecurityMandatoryAccessControlState,
  ] = useState<SimulatedMacState | null>(() =>
    resolveInitialSecurityMandatoryAccessControl(
      securityMandatoryAccessControl,
    ),
  );
  const [securityIncidentResponseState, setSecurityIncidentResponseState] =
    useState<SimulatedSecurityIncidentResponseState | null>(() =>
      resolveInitialSecurityIncidentResponse(securityIncidentResponse),
    );
  const [performanceFundamentalsState, setPerformanceFundamentalsState] =
    useState<SimulatedPerformanceState | null>(() =>
      resolveInitialPerformanceFundamentals(performanceFundamentals),
    );
  const [cpuMonitoringState, setCpuMonitoringState] =
    useState<SimulatedCpuState | null>(() =>
      resolveInitialCpuMonitoring(cpuMonitoring),
    );
  const [memoryAndSwapState, setMemoryAndSwapState] =
    useState<SimulatedMemoryState | null>(() =>
      resolveInitialMemoryAndSwap(memoryAndSwap),
    );
  const [diskIoPerformanceState, setDiskIoPerformanceState] =
    useState<SimulatedDiskIoState | null>(() =>
      resolveInitialDiskIoPerformance(diskIoPerformance),
    );
  const [processPerformanceState, setProcessPerformanceState] =
    useState<SimulatedProcessPerformanceState | null>(() =>
      resolveInitialProcessPerformance(processPerformance),
    );
  const [systemLoadAndBottlenecksState, setSystemLoadAndBottlenecksState] =
    useState<SimulatedLoadState | null>(() =>
      resolveInitialSystemLoadAndBottlenecks(systemLoadAndBottlenecks),
    );
  const [networkPerformanceState, setNetworkPerformanceState] =
    useState<SimulatedNetPerfState | null>(() =>
      resolveInitialNetworkPerformance(networkPerformance),
    );
  const [
    logsAndPerformanceDiagnosisState,
    setLogsAndPerformanceDiagnosisState,
  ] = useState<SimulatedLogPerfState | null>(() =>
    resolveInitialLogsAndPerformanceDiagnosis(logsAndPerformanceDiagnosis),
  );
  const [bootPerformanceState, setBootPerformanceState] =
    useState<SimulatedBootState | null>(() =>
      resolveInitialBootPerformance(bootPerformance),
    );
  const [applicationPerformanceState, setApplicationPerformanceState] =
    useState<SimulatedAppState | null>(() =>
      resolveInitialApplicationPerformance(applicationPerformance),
    );
  const [performanceOptimizationState, setPerformanceOptimizationState] =
    useState<SimulatedOptState | null>(() =>
      resolveInitialPerformanceOptimization(performanceOptimization),
    );
  const [automationFundamentalsState, setAutomationFundamentalsState] =
    useState<SimulatedAutomationFundamentalsState | null>(() =>
      automationFundamentals
        ? createInitialAutomationFundamentalsState()
        : null,
    );
  const [advancedBashState, setAdvancedBashState] =
    useState<SimulatedAdvancedBashState | null>(() =>
      advancedBashScripting ? createInitialAdvancedBashState() : null,
    );
  const [bashErrorState, setBashErrorState] =
    useState<SimulatedBashErrorState | null>(() =>
      bashErrorHandling ? createInitialBashErrorState() : null,
    );
  const [taskSchedulingState, setTaskSchedulingState] =
    useState<SimulatedTaskSchedulingState | null>(() =>
      taskScheduling ? createInitialTaskSchedulingState() : null,
    );
  const [configurationManagementState, setConfigurationManagementState] =
    useState<SimulatedConfigurationManagementState | null>(() =>
      configurationManagement
        ? createInitialConfigurationManagementState()
        : null,
    );
  const [performanceChallengeState, setPerformanceChallengeState] =
    useState<SimulatedPerfChallengeState | null>(() =>
      resolveInitialPerformanceChallenge(performanceChallenge),
    );
  const fsRef = useRef(fsState);
  const permissionsRef = useRef(permissionsState);
  const ownershipRef = useRef(ownershipState);
  const processesRef = useRef(processesState);
  const packagesRef = useRef(packagesState);
  const environmentRef = useRef(environmentState);
  const pipesRef = useRef(pipesState);
  const searchRef = useRef(searchState);
  const textRef = useRef(textState);
  const shellRef = useRef(shellState);
  const bashScriptRef = useRef(bashScriptState);
  const servicesRef = useRef(servicesState);
  const journalRef = useRef(journalState);
  const diskUsageRef = useRef(diskUsageState);
  const networkingRef = useRef(networkingState);
  const networkTroubleshootRef = useRef(networkTroubleshootState);
  const sshRef = useRef(sshState);
  const firewallRef = useRef(firewallState);
  const scheduledTasksRef = useRef(scheduledTasksState);
  const systemMonitoringRef = useRef(systemMonitoringState);
  const backupsRef = useRef(backupsState);
  const securityFundamentalsRef = useRef(securityFundamentalsState);
  const securityAccessControlRef = useRef(securityAccessControlState);
  const securityPermissionsAclsRef = useRef(securityPermissionsAclsState);
  const securityPrivilegeManagementRef = useRef(
    securityPrivilegeManagementState,
  );
  const securitySshHardeningRef = useRef(securitySshHardeningState);
  const securityFirewallHardeningRef = useRef(securityFirewallHardeningState);
  const securityUpdatesRef = useRef(securityUpdatesState);
  const securityAuditingRef = useRef(securityAuditingState);
  const securityAuthenticationPamRef = useRef(securityAuthenticationPamState);
  const securityMandatoryAccessControlRef = useRef(
    securityMandatoryAccessControlState,
  );
  const securityIncidentResponseRef = useRef(securityIncidentResponseState);
  const performanceFundamentalsRef = useRef(performanceFundamentalsState);
  const cpuMonitoringRef = useRef(cpuMonitoringState);
  const memoryAndSwapRef = useRef(memoryAndSwapState);
  const diskIoPerformanceRef = useRef(diskIoPerformanceState);
  const processPerformanceRef = useRef(processPerformanceState);
  const systemLoadAndBottlenecksRef = useRef(systemLoadAndBottlenecksState);
  const networkPerformanceRef = useRef(networkPerformanceState);
  const logsAndPerformanceDiagnosisRef = useRef(
    logsAndPerformanceDiagnosisState,
  );
  const bootPerformanceRef = useRef(bootPerformanceState);
  const applicationPerformanceRef = useRef(applicationPerformanceState);
  const performanceOptimizationRef = useRef(performanceOptimizationState);
  const automationFundamentalsRef = useRef(automationFundamentalsState);
  const advancedBashRef = useRef(advancedBashState);
  const bashErrorRef = useRef(bashErrorState);
  const taskSchedulingRef = useRef(taskSchedulingState);
  const configurationManagementRef = useRef(configurationManagementState);
  const performanceChallengeRef = useRef(performanceChallengeState);
  const onFsChangeRef = useRef(onFsChange);
  const onPermissionsChangeRef = useRef(onPermissionsChange);
  const onOwnershipChangeRef = useRef(onOwnershipChange);
  const onProcessesChangeRef = useRef(onProcessesChange);
  const onPackagesChangeRef = useRef(onPackagesChange);
  const onEnvironmentChangeRef = useRef(onEnvironmentChange);
  const onPipesChangeRef = useRef(onPipesChange);
  const onSearchingChangeRef = useRef(onSearchingChange);
  const onTextProcessingChangeRef = useRef(onTextProcessingChange);
  const onShellBasicsChangeRef = useRef(onShellBasicsChange);
  const onBashScriptingChangeRef = useRef(onBashScriptingChange);
  const onServicesChangeRef = useRef(onServicesChange);
  const onJournalChangeRef = useRef(onJournalChange);
  const onDiskUsageChangeRef = useRef(onDiskUsageChange);
  const onNetworkingChangeRef = useRef(onNetworkingChange);
  const onNetworkTroubleshootingChangeRef = useRef(
    onNetworkTroubleshootingChange,
  );
  const onSshRemoteAccessChangeRef = useRef(onSshRemoteAccessChange);
  const onFirewallBasicsChangeRef = useRef(onFirewallBasicsChange);
  const onScheduledTasksChangeRef = useRef(onScheduledTasksChange);
  const onSystemMonitoringChangeRef = useRef(onSystemMonitoringChange);
  const onBackupsAndRecoveryChangeRef = useRef(onBackupsAndRecoveryChange);
  const onSecurityFundamentalsChangeRef = useRef(onSecurityFundamentalsChange);
  const onSecurityAccessControlChangeRef = useRef(
    onSecurityAccessControlChange,
  );
  const onSecurityPermissionsAclsChangeRef = useRef(
    onSecurityPermissionsAclsChange,
  );
  const onSecurityPrivilegeManagementChangeRef = useRef(
    onSecurityPrivilegeManagementChange,
  );
  const onSecuritySshHardeningChangeRef = useRef(onSecuritySshHardeningChange);
  const onSecurityFirewallHardeningChangeRef = useRef(
    onSecurityFirewallHardeningChange,
  );
  const onSecurityUpdatesChangeRef = useRef(onSecurityUpdatesChange);
  const onSecurityAuditingChangeRef = useRef(onSecurityAuditingChange);
  const onSecurityAuthenticationPamChangeRef = useRef(
    onSecurityAuthenticationPamChange,
  );
  const onSecurityMandatoryAccessControlChangeRef = useRef(
    onSecurityMandatoryAccessControlChange,
  );
  const onSecurityIncidentResponseChangeRef = useRef(
    onSecurityIncidentResponseChange,
  );
  const onPerformanceFundamentalsChangeRef = useRef(
    onPerformanceFundamentalsChange,
  );
  const onCpuMonitoringChangeRef = useRef(onCpuMonitoringChange);
  const onMemoryAndSwapChangeRef = useRef(onMemoryAndSwapChange);
  const onDiskIoPerformanceChangeRef = useRef(onDiskIoPerformanceChange);
  const onProcessPerformanceChangeRef = useRef(onProcessPerformanceChange);
  const onSystemLoadAndBottlenecksChangeRef = useRef(
    onSystemLoadAndBottlenecksChange,
  );
  const onNetworkPerformanceChangeRef = useRef(onNetworkPerformanceChange);
  const onLogsAndPerformanceDiagnosisChangeRef = useRef(
    onLogsAndPerformanceDiagnosisChange,
  );
  const onBootPerformanceChangeRef = useRef(onBootPerformanceChange);
  const onApplicationPerformanceChangeRef = useRef(
    onApplicationPerformanceChange,
  );
  const onPerformanceOptimizationChangeRef = useRef(
    onPerformanceOptimizationChange,
  );
  const onPerformanceChallengeChangeRef = useRef(onPerformanceChallengeChange);
  const onCommandRef = useRef(onCommand);
  const onCommandRunRef = useRef(onCommandRun);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [currentInput, setCurrentInput] = useState("");
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);

  const useFilesystem = !specializedMode && fsState !== null;
  const resolvedSuggestions =
    suggestions ??
    (identity
      ? DEFAULT_IDENTITY_SUGGESTIONS
      : bashErrorHandling
        ? DEFAULT_BASH_ERROR_HANDLING_SUGGESTIONS_LIST
        : configurationManagement
          ? DEFAULT_CONFIGURATION_MANAGEMENT_SUGGESTIONS_LIST
          : taskScheduling
            ? DEFAULT_TASK_SCHEDULING_SUGGESTIONS_LIST
            : advancedBashScripting
              ? DEFAULT_ADVANCED_BASH_SUGGESTIONS_LIST
              : automationFundamentals
                ? DEFAULT_AUTOMATION_FUNDAMENTALS_SUGGESTIONS_LIST
                : performanceChallenge
                  ? DEFAULT_PERF_CHALLENGE_SUGGESTIONS_LIST
                  : performanceOptimization
                    ? DEFAULT_OPT_SUGGESTIONS_LIST
                    : applicationPerformance
                      ? DEFAULT_APP_SUGGESTIONS_LIST
                      : bootPerformance
                        ? DEFAULT_BOOT_SUGGESTIONS_LIST
                        : logsAndPerformanceDiagnosis
                          ? DEFAULT_LOGPERF_SUGGESTIONS_LIST
                          : networkPerformance
                            ? DEFAULT_NETPERF_SUGGESTIONS_LIST
                            : systemLoadAndBottlenecks
                              ? DEFAULT_SYSTEM_LOAD_SUGGESTIONS_LIST
                              : processPerformance
                                ? DEFAULT_PROCESS_PERFORMANCE_SUGGESTIONS_LIST
                                : diskIoPerformance
                                  ? DEFAULT_DISK_IO_SUGGESTIONS_LIST
                                  : memoryAndSwap
                                    ? DEFAULT_MEMORY_AND_SWAP_SUGGESTIONS_LIST
                                    : cpuMonitoring
                                      ? DEFAULT_CPU_MONITORING_SUGGESTIONS_LIST
                                      : performanceFundamentals
                                        ? DEFAULT_PERFORMANCE_FUNDAMENTALS_SUGGESTIONS_LIST
                                        : securityIncidentResponse
                                          ? DEFAULT_SECURITY_INCIDENT_RESPONSE_SUGGESTIONS_LIST
                                          : securityMandatoryAccessControl
                                            ? DEFAULT_SECURITY_MAC_SUGGESTIONS_LIST
                                            : securityAuthenticationPam
                                              ? DEFAULT_SECURITY_AUTH_PAM_SUGGESTIONS_LIST
                                              : securityAuditing
                                                ? DEFAULT_SECURITY_AUDITING_SUGGESTIONS_LIST
                                                : securityUpdates
                                                  ? DEFAULT_SECURITY_UPDATES_SUGGESTIONS
                                                  : securityFirewallHardening
                                                    ? DEFAULT_SECURITY_FIREWALL_HARDENING_SUGGESTIONS
                                                    : securitySshHardening
                                                      ? DEFAULT_SECURITY_SSH_HARDENING_SUGGESTIONS
                                                      : securityPrivilegeManagement
                                                        ? DEFAULT_SECURITY_PRIVILEGE_MANAGEMENT_SUGGESTIONS
                                                        : securityPermissionsAcls
                                                          ? DEFAULT_SECURITY_PERMISSIONS_ACLS_SUGGESTIONS
                                                          : securityAccessControl
                                                            ? DEFAULT_SECURITY_ACCESS_CONTROL_SUGGESTIONS
                                                            : securityFundamentals
                                                              ? DEFAULT_SECURITY_FUNDAMENTALS_SUGGESTIONS
                                                              : backupsAndRecovery
                                                                ? DEFAULT_BACKUPS_SUGGESTIONS
                                                                : systemMonitoring
                                                                  ? DEFAULT_SYSTEM_MONITORING_SUGGESTIONS
                                                                  : scheduledTasks
                                                                    ? DEFAULT_SCHEDULED_TASKS_SUGGESTIONS
                                                                    : firewallBasics
                                                                      ? DEFAULT_FIREWALL_SUGGESTIONS
                                                                      : sshRemoteAccess
                                                                        ? DEFAULT_SSH_SUGGESTIONS
                                                                        : networkTroubleshooting
                                                                          ? DEFAULT_NETWORK_TROUBLESHOOTING_SUGGESTIONS
                                                                          : networking
                                                                            ? DEFAULT_NETWORKING_SUGGESTIONS
                                                                            : diskUsage
                                                                              ? DEFAULT_DISK_USAGE_SUGGESTIONS
                                                                              : journal
                                                                                ? DEFAULT_JOURNAL_SUGGESTIONS
                                                                                : services
                                                                                  ? DEFAULT_SERVICES_SUGGESTIONS
                                                                                  : bashScripting
                                                                                    ? DEFAULT_BASH_SCRIPTING_SUGGESTIONS
                                                                                    : shellBasics
                                                                                      ? DEFAULT_SHELL_BASICS_SUGGESTIONS
                                                                                      : textProcessing
                                                                                        ? DEFAULT_TEXT_PROCESSING_SUGGESTIONS
                                                                                        : searching
                                                                                          ? DEFAULT_SEARCH_SUGGESTIONS
                                                                                          : pipes
                                                                                            ? DEFAULT_PIPES_SUGGESTIONS
                                                                                            : environment
                                                                                              ? DEFAULT_ENV_SUGGESTIONS
                                                                                              : packages
                                                                                                ? DEFAULT_PACKAGES_SUGGESTIONS
                                                                                                : processes
                                                                                                  ? DEFAULT_PROCESSES_SUGGESTIONS
                                                                                                  : ownership
                                                                                                    ? DEFAULT_OWNERSHIP_SUGGESTIONS
                                                                                                    : permissions
                                                                                                      ? DEFAULT_PERMISSIONS_SUGGESTIONS
                                                                                                      : useFilesystem
                                                                                                        ? DEFAULT_FS_SUGGESTIONS
                                                                                                        : DEFAULT_SUGGESTIONS);
  const prompt = identity
    ? formatUsersIdentityPrompt()
    : bashErrorHandling
      ? formatBashErrorPrompt()
      : configurationManagement
        ? formatConfigurationManagementPrompt()
        : taskScheduling
          ? formatTaskSchedulingPrompt()
          : advancedBashScripting
            ? formatAdvancedBashPrompt()
            : automationFundamentals
              ? formatAutomationFundamentalsPrompt()
              : performanceChallenge
                ? formatPerfChallengePrompt()
                : performanceOptimization
                  ? formatOptPrompt()
                  : applicationPerformance
                    ? formatAppPrompt()
                    : bootPerformance
                      ? formatBootPrompt()
                      : logsAndPerformanceDiagnosis
                        ? formatLogPerfPrompt()
                        : networkPerformance
                          ? formatNetPerfPrompt()
                          : systemLoadAndBottlenecks
                            ? formatSystemLoadPrompt()
                            : processPerformance
                              ? formatProcessPerformancePrompt()
                              : diskIoPerformance
                                ? formatDiskIoPrompt()
                                : memoryAndSwap
                                  ? formatMemoryAndSwapPrompt()
                                  : cpuMonitoring
                                    ? formatCpuMonitoringPrompt()
                                    : performanceFundamentals
                                      ? formatPerformanceFundamentalsPrompt()
                                      : securityIncidentResponse
                                        ? formatSecurityIncidentResponsePrompt()
                                        : securityMandatoryAccessControl
                                          ? formatMacPrompt(
                                              securityMandatoryAccessControlState?.currentUser,
                                            )
                                          : securityAuthenticationPam
                                            ? formatAuthPamPrompt(
                                                securityAuthenticationPamState?.currentUser,
                                              )
                                            : securityAuditing
                                              ? formatSecurityAuditingPrompt()
                                              : securityUpdates
                                                ? formatSecurityUpdatesPrompt()
                                                : securityFirewallHardening
                                                  ? formatFirewallHardeningPrompt()
                                                  : securitySshHardening
                                                    ? formatSshHardeningPrompt(
                                                        securitySshHardeningState?.currentUser,
                                                      )
                                                    : securityPrivilegeManagement
                                                      ? formatPrivilegePrompt(
                                                          securityPrivilegeManagementState?.currentUser,
                                                        )
                                                      : securityPermissionsAcls
                                                        ? formatAclPrompt(
                                                            securityPermissionsAclsState?.cwd,
                                                          )
                                                        : securityAccessControl
                                                          ? formatAccessControlPrompt()
                                                          : securityFundamentals
                                                            ? formatSecurityFundamentalsPrompt()
                                                            : backupsAndRecovery
                                                              ? formatBackupPrompt(
                                                                  backupsState?.cwd,
                                                                )
                                                              : systemMonitoring
                                                                ? formatSystemMonitoringPrompt()
                                                                : scheduledTasks
                                                                  ? formatScheduledTasksPrompt()
                                                                  : firewallBasics
                                                                    ? formatFirewallPrompt()
                                                                    : sshRemoteAccess
                                                                      ? formatSshPrompt(
                                                                          sshState,
                                                                        )
                                                                      : networkTroubleshooting
                                                                        ? formatNetworkTroubleshootPrompt()
                                                                        : networking
                                                                          ? formatNetworkingPrompt()
                                                                          : diskUsage
                                                                            ? formatDiskUsagePrompt()
                                                                            : journal
                                                                              ? formatLogsJournaldPrompt()
                                                                              : services
                                                                                ? formatSystemServicesPrompt()
                                                                                : bashScripting
                                                                                  ? formatBashScriptingPrompt(
                                                                                      bashScriptState,
                                                                                    )
                                                                                  : shellBasics
                                                                                    ? formatShellBasicsPrompt(
                                                                                        shellState?.cwd,
                                                                                      )
                                                                                    : textProcessing
                                                                                      ? formatTextProcessingPrompt(
                                                                                          textState?.cwd,
                                                                                        )
                                                                                      : searching
                                                                                        ? formatSearchingAndFindingPrompt(
                                                                                            searchState?.cwd,
                                                                                          )
                                                                                        : pipes
                                                                                          ? formatPipesAndRedirectionPrompt(
                                                                                              pipesState?.cwd,
                                                                                            )
                                                                                          : environment
                                                                                            ? formatEnvironmentVariablesPrompt()
                                                                                            : packages
                                                                                              ? formatPackageManagementPrompt()
                                                                                              : processes
                                                                                                ? formatProcessesPrompt()
                                                                                                : ownership
                                                                                                  ? formatOwnershipSudoPrompt()
                                                                                                  : permissions
                                                                                                    ? formatFilePermissionsPrompt()
                                                                                                    : formatTerminalPrompt(
                                                                                                        fsState?.cwd ??
                                                                                                          "/home/learner",
                                                                                                      );

  useEffect(() => {
    onFsChangeRef.current = onFsChange;
  }, [onFsChange]);

  useEffect(() => {
    onPermissionsChangeRef.current = onPermissionsChange;
  }, [onPermissionsChange]);

  useEffect(() => {
    onOwnershipChangeRef.current = onOwnershipChange;
  }, [onOwnershipChange]);

  useEffect(() => {
    onProcessesChangeRef.current = onProcessesChange;
  }, [onProcessesChange]);

  useEffect(() => {
    onPackagesChangeRef.current = onPackagesChange;
  }, [onPackagesChange]);

  useEffect(() => {
    onEnvironmentChangeRef.current = onEnvironmentChange;
  }, [onEnvironmentChange]);

  useEffect(() => {
    onPipesChangeRef.current = onPipesChange;
  }, [onPipesChange]);

  useEffect(() => {
    onSearchingChangeRef.current = onSearchingChange;
  }, [onSearchingChange]);

  useEffect(() => {
    onTextProcessingChangeRef.current = onTextProcessingChange;
  }, [onTextProcessingChange]);

  useEffect(() => {
    onShellBasicsChangeRef.current = onShellBasicsChange;
  }, [onShellBasicsChange]);

  useEffect(() => {
    onBashScriptingChangeRef.current = onBashScriptingChange;
  }, [onBashScriptingChange]);

  useEffect(() => {
    onServicesChangeRef.current = onServicesChange;
  }, [onServicesChange]);

  useEffect(() => {
    onJournalChangeRef.current = onJournalChange;
  }, [onJournalChange]);

  useEffect(() => {
    onDiskUsageChangeRef.current = onDiskUsageChange;
  }, [onDiskUsageChange]);

  useEffect(() => {
    onNetworkingChangeRef.current = onNetworkingChange;
  }, [onNetworkingChange]);

  useEffect(() => {
    onNetworkTroubleshootingChangeRef.current = onNetworkTroubleshootingChange;
  }, [onNetworkTroubleshootingChange]);

  useEffect(() => {
    onSshRemoteAccessChangeRef.current = onSshRemoteAccessChange;
  }, [onSshRemoteAccessChange]);

  useEffect(() => {
    onFirewallBasicsChangeRef.current = onFirewallBasicsChange;
  }, [onFirewallBasicsChange]);

  useEffect(() => {
    onScheduledTasksChangeRef.current = onScheduledTasksChange;
  }, [onScheduledTasksChange]);

  useEffect(() => {
    onSystemMonitoringChangeRef.current = onSystemMonitoringChange;
  }, [onSystemMonitoringChange]);

  useEffect(() => {
    onBackupsAndRecoveryChangeRef.current = onBackupsAndRecoveryChange;
  }, [onBackupsAndRecoveryChange]);

  useEffect(() => {
    onSecurityFundamentalsChangeRef.current = onSecurityFundamentalsChange;
  }, [onSecurityFundamentalsChange]);

  useEffect(() => {
    onSecurityAccessControlChangeRef.current = onSecurityAccessControlChange;
  }, [onSecurityAccessControlChange]);

  useEffect(() => {
    onSecurityPermissionsAclsChangeRef.current =
      onSecurityPermissionsAclsChange;
  }, [onSecurityPermissionsAclsChange]);

  useEffect(() => {
    onSecurityPrivilegeManagementChangeRef.current =
      onSecurityPrivilegeManagementChange;
  }, [onSecurityPrivilegeManagementChange]);

  useEffect(() => {
    onSecuritySshHardeningChangeRef.current = onSecuritySshHardeningChange;
  }, [onSecuritySshHardeningChange]);

  useEffect(() => {
    onSecurityFirewallHardeningChangeRef.current =
      onSecurityFirewallHardeningChange;
  }, [onSecurityFirewallHardeningChange]);

  useEffect(() => {
    onSecurityUpdatesChangeRef.current = onSecurityUpdatesChange;
  }, [onSecurityUpdatesChange]);

  useEffect(() => {
    onSecurityAuditingChangeRef.current = onSecurityAuditingChange;
  }, [onSecurityAuditingChange]);

  useEffect(() => {
    onSecurityAuthenticationPamChangeRef.current =
      onSecurityAuthenticationPamChange;
  }, [onSecurityAuthenticationPamChange]);

  useEffect(() => {
    onSecurityMandatoryAccessControlChangeRef.current =
      onSecurityMandatoryAccessControlChange;
  }, [onSecurityMandatoryAccessControlChange]);

  useEffect(() => {
    onSecurityIncidentResponseChangeRef.current =
      onSecurityIncidentResponseChange;
  }, [onSecurityIncidentResponseChange]);

  useEffect(() => {
    onPerformanceFundamentalsChangeRef.current =
      onPerformanceFundamentalsChange;
  }, [onPerformanceFundamentalsChange]);

  useEffect(() => {
    onCpuMonitoringChangeRef.current = onCpuMonitoringChange;
  }, [onCpuMonitoringChange]);

  useEffect(() => {
    onMemoryAndSwapChangeRef.current = onMemoryAndSwapChange;
  }, [onMemoryAndSwapChange]);

  useEffect(() => {
    onDiskIoPerformanceChangeRef.current = onDiskIoPerformanceChange;
  }, [onDiskIoPerformanceChange]);

  useEffect(() => {
    onProcessPerformanceChangeRef.current = onProcessPerformanceChange;
  }, [onProcessPerformanceChange]);

  useEffect(() => {
    onSystemLoadAndBottlenecksChangeRef.current =
      onSystemLoadAndBottlenecksChange;
  }, [onSystemLoadAndBottlenecksChange]);

  useEffect(() => {
    onNetworkPerformanceChangeRef.current = onNetworkPerformanceChange;
  }, [onNetworkPerformanceChange]);

  useEffect(() => {
    onLogsAndPerformanceDiagnosisChangeRef.current =
      onLogsAndPerformanceDiagnosisChange;
  }, [onLogsAndPerformanceDiagnosisChange]);

  useEffect(() => {
    onBootPerformanceChangeRef.current = onBootPerformanceChange;
  }, [onBootPerformanceChange]);

  useEffect(() => {
    onApplicationPerformanceChangeRef.current = onApplicationPerformanceChange;
  }, [onApplicationPerformanceChange]);

  useEffect(() => {
    onPerformanceOptimizationChangeRef.current =
      onPerformanceOptimizationChange;
  }, [onPerformanceOptimizationChange]);

  useEffect(() => {
    onPerformanceChallengeChangeRef.current = onPerformanceChallengeChange;
  }, [onPerformanceChallengeChange]);

  useEffect(() => {
    onCommandRef.current = onCommand;
  }, [onCommand]);

  useEffect(() => {
    onCommandRunRef.current = onCommandRun;
  }, [onCommandRun]);

  useEffect(() => {
    if (!mounted) {
      return;
    }
    bottomRef.current?.scrollIntoView({ block: "nearest" });
  }, [history, currentInput, mounted]);

  if (!mounted) {
    return (
      <div className={cn("min-w-0 space-y-3", className)}>
        <TerminalShellFrame title={title}>
          <div className="max-h-[min(22rem,55vh)] min-h-[12rem] p-3 font-mono text-sm leading-relaxed sm:max-h-[min(26rem,60vh)] sm:p-4">
            <span className="text-prompt select-none" aria-hidden="true">
              {identity
                ? formatUsersIdentityPrompt()
                : bashErrorHandling
                  ? formatBashErrorPrompt()
                  : configurationManagement
                    ? formatConfigurationManagementPrompt()
                    : taskScheduling
                      ? formatTaskSchedulingPrompt()
                      : advancedBashScripting
                        ? formatAdvancedBashPrompt()
                        : automationFundamentals
                          ? formatAutomationFundamentalsPrompt()
                          : performanceChallenge
                            ? formatPerfChallengePrompt()
                            : performanceOptimization
                              ? formatOptPrompt()
                              : applicationPerformance
                                ? formatAppPrompt()
                                : bootPerformance
                                  ? formatBootPrompt()
                                  : logsAndPerformanceDiagnosis
                                    ? formatLogPerfPrompt()
                                    : networkPerformance
                                      ? formatNetPerfPrompt()
                                      : systemLoadAndBottlenecks
                                        ? formatSystemLoadPrompt()
                                        : processPerformance
                                          ? formatProcessPerformancePrompt()
                                          : diskIoPerformance
                                            ? formatDiskIoPrompt()
                                            : memoryAndSwap
                                              ? formatMemoryAndSwapPrompt()
                                              : cpuMonitoring
                                                ? formatCpuMonitoringPrompt()
                                                : performanceFundamentals
                                                  ? formatPerformanceFundamentalsPrompt()
                                                  : securityIncidentResponse
                                                    ? formatSecurityIncidentResponsePrompt()
                                                    : securityMandatoryAccessControl
                                                      ? formatMacPrompt()
                                                      : securityAuthenticationPam
                                                        ? formatAuthPamPrompt()
                                                        : securityAuditing
                                                          ? formatSecurityAuditingPrompt()
                                                          : securityUpdates
                                                            ? formatSecurityUpdatesPrompt()
                                                            : securityFirewallHardening
                                                              ? formatFirewallHardeningPrompt()
                                                              : securitySshHardening
                                                                ? formatSshHardeningPrompt()
                                                                : securityPrivilegeManagement
                                                                  ? formatPrivilegePrompt()
                                                                  : securityPermissionsAcls
                                                                    ? formatAclPrompt()
                                                                    : securityAccessControl
                                                                      ? formatAccessControlPrompt()
                                                                      : securityFundamentals
                                                                        ? formatSecurityFundamentalsPrompt()
                                                                        : backupsAndRecovery
                                                                          ? formatBackupPrompt()
                                                                          : systemMonitoring
                                                                            ? formatSystemMonitoringPrompt()
                                                                            : scheduledTasks
                                                                              ? formatScheduledTasksPrompt()
                                                                              : firewallBasics
                                                                                ? formatFirewallPrompt()
                                                                                : sshRemoteAccess
                                                                                  ? formatSshPrompt()
                                                                                  : networkTroubleshooting
                                                                                    ? formatNetworkTroubleshootPrompt()
                                                                                    : networking
                                                                                      ? formatNetworkingPrompt()
                                                                                      : diskUsage
                                                                                        ? formatDiskUsagePrompt()
                                                                                        : journal
                                                                                          ? formatLogsJournaldPrompt()
                                                                                          : services
                                                                                            ? formatSystemServicesPrompt()
                                                                                            : bashScripting
                                                                                              ? formatBashScriptingPrompt()
                                                                                              : shellBasics
                                                                                                ? formatShellBasicsPrompt()
                                                                                                : textProcessing
                                                                                                  ? formatTextProcessingPrompt()
                                                                                                  : searching
                                                                                                    ? formatSearchingAndFindingPrompt()
                                                                                                    : pipes
                                                                                                      ? formatPipesAndRedirectionPrompt()
                                                                                                      : environment
                                                                                                        ? formatEnvironmentVariablesPrompt()
                                                                                                        : packages
                                                                                                          ? formatPackageManagementPrompt()
                                                                                                          : processes
                                                                                                            ? formatProcessesPrompt()
                                                                                                            : ownership
                                                                                                              ? formatOwnershipSudoPrompt()
                                                                                                              : permissions
                                                                                                                ? formatFilePermissionsPrompt()
                                                                                                                : formatTerminalPrompt(
                                                                                                                    "/home/learner",
                                                                                                                  )}
            </span>
            <span className="sr-only">Loading interactive terminal</span>
          </div>
        </TerminalShellFrame>
      </div>
    );
  }

  function runCommand(raw: string) {
    const trimmed = raw.trim();
    const currentFs = fsRef.current;
    const currentPermissions = permissionsRef.current;
    const currentOwnership = ownershipRef.current;
    const currentProcesses = processesRef.current;
    const currentPackages = packagesRef.current;
    const currentEnvironment = environmentRef.current;
    const currentPipes = pipesRef.current;
    const currentSearch = searchRef.current;
    const currentText = textRef.current;
    const currentShell = shellRef.current;
    const currentBashScript = bashScriptRef.current;
    const currentServices = servicesRef.current;
    const currentJournal = journalRef.current;
    const currentDiskUsage = diskUsageRef.current;
    const currentNetworking = networkingRef.current;
    const currentNetworkTroubleshoot = networkTroubleshootRef.current;
    const currentSsh = sshRef.current;
    const currentFirewall = firewallRef.current;
    const currentScheduledTasks = scheduledTasksRef.current;
    const currentSystemMonitoring = systemMonitoringRef.current;
    const currentBackups = backupsRef.current;
    const currentSecurity = securityFundamentalsRef.current;
    const currentAccessControl = securityAccessControlRef.current;
    const currentPermissionsAcls = securityPermissionsAclsRef.current;
    const currentPrivilegeManagement = securityPrivilegeManagementRef.current;
    const currentSshHardening = securitySshHardeningRef.current;
    const currentFirewallHardening = securityFirewallHardeningRef.current;
    const currentSecurityUpdates = securityUpdatesRef.current;
    const currentSecurityAuditing = securityAuditingRef.current;
    const currentAuthenticationPam = securityAuthenticationPamRef.current;
    const currentMandatoryAccessControl =
      securityMandatoryAccessControlRef.current;
    const currentIncidentResponse = securityIncidentResponseRef.current;
    const currentPerformance = performanceFundamentalsRef.current;
    const currentCpuMonitoring = cpuMonitoringRef.current;
    const currentMemoryAndSwap = memoryAndSwapRef.current;
    const currentDiskIo = diskIoPerformanceRef.current;
    const currentProcessPerformance = processPerformanceRef.current;
    const currentSystemLoad = systemLoadAndBottlenecksRef.current;
    const currentNetworkPerformance = networkPerformanceRef.current;
    const currentLogsAndPerformanceDiagnosis =
      logsAndPerformanceDiagnosisRef.current;
    const currentBootPerformance = bootPerformanceRef.current;
    const currentApplicationPerformance = applicationPerformanceRef.current;
    const currentPerformanceOptimization = performanceOptimizationRef.current;
    const currentAutomationFundamentals = automationFundamentalsRef.current;
    const currentAdvancedBash = advancedBashRef.current;
    const currentBashError = bashErrorRef.current;
    const currentTaskScheduling = taskSchedulingRef.current;
    const currentConfigurationManagement = configurationManagementRef.current;
    const currentPerformanceChallenge = performanceChallengeRef.current;
    const currentPrompt = identity
      ? formatUsersIdentityPrompt()
      : bashErrorHandling
        ? formatBashErrorPrompt()
        : configurationManagement
          ? formatConfigurationManagementPrompt()
          : taskScheduling
            ? formatTaskSchedulingPrompt()
            : advancedBashScripting
              ? formatAdvancedBashPrompt()
              : automationFundamentals
                ? formatAutomationFundamentalsPrompt()
                : performanceChallenge
                  ? formatPerfChallengePrompt()
                  : performanceOptimization
                    ? formatOptPrompt()
                    : applicationPerformance
                      ? formatAppPrompt()
                      : bootPerformance
                        ? formatBootPrompt()
                        : logsAndPerformanceDiagnosis
                          ? formatLogPerfPrompt()
                          : networkPerformance
                            ? formatNetPerfPrompt()
                            : systemLoadAndBottlenecks
                              ? formatSystemLoadPrompt()
                              : processPerformance
                                ? formatProcessPerformancePrompt()
                                : diskIoPerformance
                                  ? formatDiskIoPrompt()
                                  : memoryAndSwap
                                    ? formatMemoryAndSwapPrompt()
                                    : cpuMonitoring
                                      ? formatCpuMonitoringPrompt()
                                      : performanceFundamentals
                                        ? formatPerformanceFundamentalsPrompt()
                                        : securityIncidentResponse
                                          ? formatSecurityIncidentResponsePrompt()
                                          : securityMandatoryAccessControl
                                            ? formatMacPrompt(
                                                currentMandatoryAccessControl?.currentUser,
                                              )
                                            : securityAuthenticationPam
                                              ? formatAuthPamPrompt(
                                                  currentAuthenticationPam?.currentUser,
                                                )
                                              : securityAuditing
                                                ? formatSecurityAuditingPrompt()
                                                : securityUpdates
                                                  ? formatSecurityUpdatesPrompt()
                                                  : securityFirewallHardening
                                                    ? formatFirewallHardeningPrompt()
                                                    : securitySshHardening
                                                      ? formatSshHardeningPrompt(
                                                          currentSshHardening?.currentUser,
                                                        )
                                                      : securityPrivilegeManagement
                                                        ? formatPrivilegePrompt(
                                                            currentPrivilegeManagement?.currentUser,
                                                          )
                                                        : securityPermissionsAcls
                                                          ? formatAclPrompt(
                                                              currentPermissionsAcls?.cwd,
                                                            )
                                                          : securityAccessControl
                                                            ? formatAccessControlPrompt()
                                                            : securityFundamentals
                                                              ? formatSecurityFundamentalsPrompt()
                                                              : backupsAndRecovery
                                                                ? formatBackupPrompt(
                                                                    currentBackups?.cwd,
                                                                  )
                                                                : systemMonitoring
                                                                  ? formatSystemMonitoringPrompt()
                                                                  : scheduledTasks
                                                                    ? formatScheduledTasksPrompt()
                                                                    : firewallBasics
                                                                      ? formatFirewallPrompt()
                                                                      : sshRemoteAccess
                                                                        ? formatSshPrompt(
                                                                            currentSsh,
                                                                          )
                                                                        : networkTroubleshooting
                                                                          ? formatNetworkTroubleshootPrompt()
                                                                          : networking
                                                                            ? formatNetworkingPrompt()
                                                                            : diskUsage
                                                                              ? formatDiskUsagePrompt()
                                                                              : journal
                                                                                ? formatLogsJournaldPrompt()
                                                                                : services
                                                                                  ? formatSystemServicesPrompt()
                                                                                  : bashScripting
                                                                                    ? formatBashScriptingPrompt(
                                                                                        currentBashScript,
                                                                                      )
                                                                                    : shellBasics
                                                                                      ? formatShellBasicsPrompt(
                                                                                          currentShell?.cwd,
                                                                                        )
                                                                                      : textProcessing
                                                                                        ? formatTextProcessingPrompt(
                                                                                            currentText?.cwd,
                                                                                          )
                                                                                        : searching
                                                                                          ? formatSearchingAndFindingPrompt(
                                                                                              currentSearch?.cwd,
                                                                                            )
                                                                                          : pipes
                                                                                            ? formatPipesAndRedirectionPrompt(
                                                                                                currentPipes?.cwd,
                                                                                              )
                                                                                            : environment
                                                                                              ? formatEnvironmentVariablesPrompt()
                                                                                              : packages
                                                                                                ? formatPackageManagementPrompt()
                                                                                                : processes
                                                                                                  ? formatProcessesPrompt()
                                                                                                  : ownership
                                                                                                    ? formatOwnershipSudoPrompt()
                                                                                                    : permissions
                                                                                                      ? formatFilePermissionsPrompt()
                                                                                                      : formatTerminalPrompt(
                                                                                                          currentFs?.cwd ??
                                                                                                            "/home/learner",
                                                                                                        );

    if (trimmed) {
      setCommandHistory((prev) =>
        prev[prev.length - 1] === trimmed ? prev : [...prev, trimmed],
      );
    }
    setHistoryIndex(null);
    setCurrentInput("");

    const notifyCommandRun = () => {
      if (trimmed) {
        onCommandRunRef.current?.(trimmed);
      }
    };

    if (identity) {
      const result = simulateUsersIdentityCommand(raw);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (securityAuditing && currentSecurityAuditing) {
      const { result, state } = simulateSecurityAuditingCommand(
        raw,
        currentSecurityAuditing,
      );
      securityAuditingRef.current = state;
      setSecurityAuditingState(state);
      onSecurityAuditingChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (securityMandatoryAccessControl && currentMandatoryAccessControl) {
      const { result, state } = simulateMacCommand(
        raw,
        currentMandatoryAccessControl,
      );
      securityMandatoryAccessControlRef.current = state;
      setSecurityMandatoryAccessControlState(state);
      onSecurityMandatoryAccessControlChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (securityIncidentResponse && currentIncidentResponse) {
      const { result, state } = simulateSecurityIncidentResponseCommand(
        raw,
        currentIncidentResponse,
      );
      securityIncidentResponseRef.current = state;
      setSecurityIncidentResponseState(state);
      onSecurityIncidentResponseChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (performanceFundamentals && currentPerformance) {
      const { result, state } = simulatePerformanceFundamentalsCommand(
        raw,
        currentPerformance,
      );
      performanceFundamentalsRef.current = state;
      setPerformanceFundamentalsState(state);
      onPerformanceFundamentalsChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (cpuMonitoring && currentCpuMonitoring) {
      const { result, state } = simulateCpuMonitoringCommand(
        raw,
        currentCpuMonitoring,
      );
      cpuMonitoringRef.current = state;
      setCpuMonitoringState(state);
      onCpuMonitoringChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (processPerformance && currentProcessPerformance) {
      const { result, state } = simulateProcessPerformanceCommand(
        raw,
        currentProcessPerformance,
      );
      processPerformanceRef.current = state;
      setProcessPerformanceState(state);
      onProcessPerformanceChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (systemLoadAndBottlenecks && currentSystemLoad) {
      const { result, state } = simulateSystemLoadCommand(
        raw,
        currentSystemLoad,
      );
      systemLoadAndBottlenecksRef.current = state;
      setSystemLoadAndBottlenecksState(state);
      onSystemLoadAndBottlenecksChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (networkPerformance && currentNetworkPerformance) {
      const { result, state } = simulateNetPerfCommand(
        raw,
        currentNetworkPerformance,
      );
      networkPerformanceRef.current = state;
      setNetworkPerformanceState(state);
      onNetworkPerformanceChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (configurationManagement && currentConfigurationManagement) {
      const { result, state } = simulateConfigurationManagementCommand(
        raw,
        currentConfigurationManagement,
      );
      configurationManagementRef.current = state;
      setConfigurationManagementState(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (bashErrorHandling && currentBashError) {
      const { result, state } = simulateBashErrorCommand(raw, currentBashError);
      bashErrorRef.current = state;
      setBashErrorState(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (taskScheduling && currentTaskScheduling) {
      const { result, state } = simulateTaskSchedulingCommand(
        raw,
        currentTaskScheduling,
      );
      taskSchedulingRef.current = state;
      setTaskSchedulingState(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (advancedBashScripting && currentAdvancedBash) {
      const { result, state } = simulateAdvancedBashCommand(
        raw,
        currentAdvancedBash,
      );
      advancedBashRef.current = state;
      setAdvancedBashState(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (automationFundamentals && currentAutomationFundamentals) {
      const { result, state } = simulateAutomationFundamentalsCommand(
        raw,
        currentAutomationFundamentals,
      );
      automationFundamentalsRef.current = state;
      setAutomationFundamentalsState(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (performanceChallenge && currentPerformanceChallenge) {
      const { result, state } = simulatePerfChallengeCommand(
        raw,
        currentPerformanceChallenge,
      );
      performanceChallengeRef.current = state;
      setPerformanceChallengeState(state);
      onPerformanceChallengeChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (performanceOptimization && currentPerformanceOptimization) {
      const { result, state } = simulateOptCommand(
        raw,
        currentPerformanceOptimization,
      );
      performanceOptimizationRef.current = state;
      setPerformanceOptimizationState(state);
      onPerformanceOptimizationChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (applicationPerformance && currentApplicationPerformance) {
      const { result, state } = simulateAppCommand(
        raw,
        currentApplicationPerformance,
      );
      applicationPerformanceRef.current = state;
      setApplicationPerformanceState(state);
      onApplicationPerformanceChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (bootPerformance && currentBootPerformance) {
      const { result, state } = simulateBootCommand(
        raw,
        currentBootPerformance,
      );
      bootPerformanceRef.current = state;
      setBootPerformanceState(state);
      onBootPerformanceChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (logsAndPerformanceDiagnosis && currentLogsAndPerformanceDiagnosis) {
      const { result, state } = simulateLogPerfCommand(
        raw,
        currentLogsAndPerformanceDiagnosis,
      );
      logsAndPerformanceDiagnosisRef.current = state;
      setLogsAndPerformanceDiagnosisState(state);
      onLogsAndPerformanceDiagnosisChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (diskIoPerformance && currentDiskIo) {
      const { result, state } = simulateDiskIoCommand(raw, currentDiskIo);
      diskIoPerformanceRef.current = state;
      setDiskIoPerformanceState(state);
      onDiskIoPerformanceChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (memoryAndSwap && currentMemoryAndSwap) {
      const { result, state } = simulateMemoryAndSwapCommand(
        raw,
        currentMemoryAndSwap,
      );
      memoryAndSwapRef.current = state;
      setMemoryAndSwapState(state);
      onMemoryAndSwapChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (securityAuthenticationPam && currentAuthenticationPam) {
      const { result, state } = simulateAuthPamCommand(
        raw,
        currentAuthenticationPam,
      );
      securityAuthenticationPamRef.current = state;
      setSecurityAuthenticationPamState(state);
      onSecurityAuthenticationPamChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (securityFundamentals && currentSecurity) {
      const { result, state } = simulateSecurityFundamentalsCommand(
        raw,
        currentSecurity,
      );
      securityFundamentalsRef.current = state;
      setSecurityFundamentalsState(state);
      onSecurityFundamentalsChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (securityPermissionsAcls && currentPermissionsAcls) {
      const { result, state } = simulateAclCommand(raw, currentPermissionsAcls);
      securityPermissionsAclsRef.current = state;
      setSecurityPermissionsAclsState(state);
      onSecurityPermissionsAclsChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (securityFirewallHardening && currentFirewallHardening) {
      const { result, state } = simulateFirewallHardeningCommand(
        raw,
        currentFirewallHardening,
      );
      securityFirewallHardeningRef.current = state;
      setSecurityFirewallHardeningState(state);
      onSecurityFirewallHardeningChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (securityUpdates && currentSecurityUpdates) {
      const { result, state } = simulateSecurityUpdatesCommand(
        raw,
        currentSecurityUpdates,
      );
      securityUpdatesRef.current = state;
      setSecurityUpdatesState(state);
      onSecurityUpdatesChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (securitySshHardening && currentSshHardening) {
      const { result, state } = simulateSshHardeningCommand(
        raw,
        currentSshHardening,
      );
      securitySshHardeningRef.current = state;
      setSecuritySshHardeningState(state);
      onSecuritySshHardeningChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (securityPrivilegeManagement && currentPrivilegeManagement) {
      const { result, state } = simulatePrivilegeCommand(
        raw,
        currentPrivilegeManagement,
      );
      securityPrivilegeManagementRef.current = state;
      setSecurityPrivilegeManagementState(state);
      onSecurityPrivilegeManagementChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (securityAccessControl && currentAccessControl) {
      const { result, state } = simulateAccessControlCommand(
        raw,
        currentAccessControl,
      );
      securityAccessControlRef.current = state;
      setSecurityAccessControlState(state);
      onSecurityAccessControlChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (services && currentServices) {
      const { result, state } = simulateSystemServicesCommand(
        raw,
        currentServices,
      );
      servicesRef.current = state;
      setServicesState(state);
      onServicesChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (journal && currentJournal) {
      const { result, state } = simulateLogsJournaldCommand(
        raw,
        currentJournal,
      );
      journalRef.current = state;
      setJournalState(state);
      onJournalChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (diskUsage && currentDiskUsage) {
      const { result, state } = simulateDiskUsageMountsCommand(
        raw,
        currentDiskUsage,
      );
      diskUsageRef.current = state;
      setDiskUsageState(state);
      onDiskUsageChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (systemMonitoring && currentSystemMonitoring) {
      const { result, state } = simulateSystemMonitoringCommand(
        raw,
        currentSystemMonitoring,
      );
      systemMonitoringRef.current = state;
      setSystemMonitoringState(state);
      onSystemMonitoringChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (backupsAndRecovery && currentBackups) {
      const { result, state } = simulateBackupsAndRecoveryCommand(
        raw,
        currentBackups,
      );
      backupsRef.current = state;
      setBackupsState(state);
      onBackupsAndRecoveryChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (scheduledTasks && currentScheduledTasks) {
      const { result, state } = simulateScheduledTasksCommand(
        raw,
        currentScheduledTasks,
      );
      scheduledTasksRef.current = state;
      setScheduledTasksState(state);
      onScheduledTasksChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (firewallBasics && currentFirewall) {
      const { result, state } = simulateFirewallBasicsCommand(
        raw,
        currentFirewall,
      );
      firewallRef.current = state;
      setFirewallState(state);
      onFirewallBasicsChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (sshRemoteAccess && currentSsh) {
      const { result, state } = simulateSshRemoteAccessCommand(raw, currentSsh);
      sshRef.current = state;
      setSshState(state);
      onSshRemoteAccessChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (networkTroubleshooting && currentNetworkTroubleshoot) {
      const { result, state } = simulateNetworkTroubleshootingCommand(
        raw,
        currentNetworkTroubleshoot,
      );
      networkTroubleshootRef.current = state;
      setNetworkTroubleshootState(state);
      onNetworkTroubleshootingChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (networking && currentNetworking) {
      const { result, state } = simulateNetworkingFundamentalsCommand(
        raw,
        currentNetworking,
      );
      networkingRef.current = state;
      setNetworkingState(state);
      onNetworkingChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (bashScripting && currentBashScript) {
      const { result, state } = simulateBashScriptingCommand(
        raw,
        currentBashScript,
      );
      bashScriptRef.current = state;
      setBashScriptState(state);
      onBashScriptingChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (shellBasics && currentShell) {
      const { result, state } = simulateShellBasicsCommand(raw, currentShell);
      shellRef.current = state;
      setShellState(state);
      onShellBasicsChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (textProcessing && currentText) {
      const { result, state } = simulateTextProcessingCommand(raw, currentText);
      textRef.current = state;
      setTextState(state);
      onTextProcessingChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (searching && currentSearch) {
      const { result, state } = simulateSearchingAndFindingCommand(
        raw,
        currentSearch,
      );
      searchRef.current = state;
      setSearchState(state);
      onSearchingChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (pipes && currentPipes) {
      const { result, state } = simulatePipesAndRedirectionCommand(
        raw,
        currentPipes,
      );
      pipesRef.current = state;
      setPipesState(state);
      onPipesChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (environment && currentEnvironment) {
      const { result, state } = simulateEnvironmentVariablesCommand(
        raw,
        currentEnvironment,
      );
      environmentRef.current = state;
      setEnvironmentState(state);
      onEnvironmentChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (packages && currentPackages) {
      const { result, state } = simulatePackageManagementCommand(
        raw,
        currentPackages,
      );
      packagesRef.current = state;
      setPackagesState(state);
      onPackagesChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (processes && currentProcesses) {
      const { result, state } = simulateProcessesCommand(raw, currentProcesses);
      processesRef.current = state;
      setProcessesState(state);
      onProcessesChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (ownership && currentOwnership) {
      const { result, state } = simulateOwnershipSudoCommand(
        raw,
        currentOwnership,
      );
      ownershipRef.current = state;
      setOwnershipState(state);
      onOwnershipChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (permissions && currentPermissions) {
      const { result, state } = simulateFilePermissionsCommand(
        raw,
        currentPermissions,
      );
      permissionsRef.current = state;
      setPermissionsState(state);
      onPermissionsChangeRef.current?.(state);

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    if (currentFs) {
      const { result, state } = simulateFsCommand(raw, currentFs);
      fsRef.current = state;
      setFsState(state);
      onFsChangeRef.current?.(state);
      if (trimmed) {
        onCommandRef.current?.(trimmed, state);
      }

      if (result.kind === "clear") {
        setHistory([]);
        notifyCommandRun();
        return;
      }

      if (result.kind === "empty") {
        setHistory((prev) => [
          ...prev,
          { command: "", output: [], prompt: currentPrompt },
        ]);
        notifyCommandRun();
        return;
      }

      setHistory((prev) => [
        ...prev,
        { command: raw, output: result.lines, prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    const result = simulateTerminalCommand(raw);

    if (result.kind === "clear") {
      setHistory([]);
      notifyCommandRun();
      return;
    }

    if (result.kind === "empty") {
      setHistory((prev) => [
        ...prev,
        { command: "", output: [], prompt: currentPrompt },
      ]);
      notifyCommandRun();
      return;
    }

    setHistory((prev) => [
      ...prev,
      { command: raw, output: result.lines, prompt: currentPrompt },
    ]);
    notifyCommandRun();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runCommand(currentInput);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      runCommand(currentInput);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (commandHistory.length === 0) {
        return;
      }

      const nextIndex =
        historyIndex === null
          ? commandHistory.length - 1
          : Math.max(0, historyIndex - 1);

      setHistoryIndex(nextIndex);
      setCurrentInput(commandHistory[nextIndex] ?? "");
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (historyIndex === null) {
        return;
      }

      if (historyIndex >= commandHistory.length - 1) {
        setHistoryIndex(null);
        setCurrentInput("");
        return;
      }

      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setCurrentInput(commandHistory[nextIndex] ?? "");
    }
  }

  function handleClear() {
    setHistory([]);
    setCurrentInput("");
    setHistoryIndex(null);
    inputRef.current?.focus();
  }

  function handleSuggestion(command: string) {
    runCommand(command);
    inputRef.current?.focus();
  }

  return (
    <div className={cn("min-w-0 space-y-3", className)}>
      <TerminalShellFrame
        title={title}
        headerAction={
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={handleClear}
            className="text-terminal-foreground/80 hover:text-terminal-foreground h-7 shrink-0 px-2 font-mono text-xs hover:bg-white/10"
          >
            Clear
          </Button>
        }
      >
        <div
          id={outputId}
          className="max-h-[min(22rem,55vh)] min-h-[12rem] overflow-x-auto overflow-y-auto p-3 font-mono text-sm leading-relaxed sm:max-h-[min(26rem,60vh)] sm:p-4"
          aria-live="polite"
          aria-relevant="additions"
        >
          {history.map((entry, index) => (
            <div key={`${entry.command}-${index}`} className="mb-3 last:mb-0">
              <div className="break-all whitespace-pre-wrap">
                <span className="text-prompt select-none" aria-hidden="true">
                  {entry.prompt}{" "}
                </span>
                <span className="sr-only">
                  Prompt: {entry.prompt}. Command:{" "}
                </span>
                <span>{entry.command}</span>
              </div>
              {entry.output.length > 0 ? (
                <div className="text-terminal-foreground/75 mt-0.5 break-all whitespace-pre-wrap">
                  {entry.output.join("\n")}
                </div>
              ) : null}
            </div>
          ))}

          <form
            onSubmit={handleSubmit}
            className="flex min-w-0 items-start gap-2"
          >
            <label htmlFor={inputId} className="sr-only">
              Terminal command
            </label>
            <span
              className="text-prompt shrink-0 select-none"
              aria-hidden="true"
            >
              {prompt}
            </span>
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              value={currentInput}
              onChange={(event) => {
                setCurrentInput(event.target.value);
                setHistoryIndex(null);
              }}
              onKeyDown={handleKeyDown}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-describedby={outputId}
              className="text-terminal-foreground caret-prompt min-w-0 flex-1 bg-transparent font-mono text-sm outline-none focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
            />
          </form>
          <div ref={bottomRef} aria-hidden="true" />
        </div>
      </TerminalShellFrame>

      {resolvedSuggestions.length > 0 ? (
        <div>
          <p className="text-muted-foreground font-mono text-xs tracking-[0.08em] uppercase">
            {suggestionsLabel}
          </p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {resolvedSuggestions.map((suggestion) => {
              const command = suggestionCommand(suggestion);
              const label = suggestionLabel(suggestion);
              return (
                <li key={`${command}-${label}`}>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleSuggestion(command)}
                    className="min-h-10 font-mono sm:min-h-8"
                    aria-label={`Run simulated command: ${command}`}
                  >
                    {label}
                  </Button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
