import { filesystemLesson } from "@/content/lessons/beginner/filesystem";
import { firstCommandsLesson } from "@/content/lessons/beginner/first-commands";
import { installingLinuxLesson } from "@/content/lessons/beginner/installing-linux";
import { linuxDistributionsLesson } from "@/content/lessons/beginner/linux-distributions";
import { terminalLesson } from "@/content/lessons/beginner/terminal";
import { whatIsLinuxLesson } from "@/content/lessons/beginner/what-is-linux";
import { filePermissionsLesson } from "@/content/lessons/essentials/file-permissions";
import { ownershipAndSudoLesson } from "@/content/lessons/essentials/ownership-and-sudo";
import { packageManagementLesson } from "@/content/lessons/essentials/package-management";
import { environmentVariablesLesson } from "@/content/lessons/essentials/environment-variables";
import { pipesAndRedirectionLesson } from "@/content/lessons/essentials/pipes-and-redirection";
import { searchingAndFindingFilesLesson } from "@/content/lessons/essentials/searching-and-finding-files";
import { textProcessingLesson } from "@/content/lessons/essentials/text-processing";
import { shellBasicsLesson } from "@/content/lessons/essentials/shell-basics";
import { bashScriptingLesson } from "@/content/lessons/essentials/bash-scripting";
import { linuxEssentialsChallengeLesson } from "@/content/lessons/essentials/linux-essentials-challenge";
import { processesLesson } from "@/content/lessons/essentials/processes";
import { usersAndGroupsLesson } from "@/content/lessons/essentials/users-and-groups";
import { systemServicesLesson } from "@/content/lessons/administration/system-services";
import { logsAndJournaldLesson } from "@/content/lessons/administration/logs-and-journald";
import { diskUsageAndMountsLesson } from "@/content/lessons/administration/disk-usage-and-mounts";
import { networkingFundamentalsLesson } from "@/content/lessons/administration/networking-fundamentals";
import { networkTroubleshootingLesson } from "@/content/lessons/administration/network-troubleshooting";
import { sshAndRemoteAccessLesson } from "@/content/lessons/administration/ssh-and-remote-access";
import { firewallBasicsLesson } from "@/content/lessons/administration/firewall-basics";
import { scheduledTasksLesson } from "@/content/lessons/administration/scheduled-tasks";
import { systemMonitoringLesson } from "@/content/lessons/administration/system-monitoring";
import { backupsAndRecoveryLesson } from "@/content/lessons/administration/backups-and-recovery";
import { linuxAdministrationChallengeLesson } from "@/content/lessons/administration/challenge";
import { securityAccessControlLesson } from "@/content/lessons/security/access-control";
import { securityFundamentalsLesson } from "@/content/lessons/security/fundamentals";
import { securityPermissionsAndAclsLesson } from "@/content/lessons/security/permissions-and-acls";
import { securityPrivilegeManagementLesson } from "@/content/lessons/security/privilege-management";
import { securityFirewallHardeningLesson } from "@/content/lessons/security/firewall-hardening";
import { securitySshHardeningLesson } from "@/content/lessons/security/ssh-hardening";
import { securityUpdatesLesson } from "@/content/lessons/security/security-updates";
import { securityAuditingLesson } from "@/content/lessons/security/security-auditing";
import { securityAuthenticationAndPamLesson } from "@/content/lessons/security/authentication-and-pam";
import { securityMandatoryAccessControlLesson } from "@/content/lessons/security/mandatory-access-control";
import { securityIncidentResponseLesson } from "@/content/lessons/security/incident-response";
import { securityChallengeLesson } from "@/content/lessons/security/challenge";
import { performanceFundamentalsLesson } from "@/content/lessons/performance/fundamentals";
import { cpuMonitoringLesson } from "@/content/lessons/performance/cpu-monitoring";
import { memoryAndSwapLesson } from "@/content/lessons/performance/memory-and-swap";
import { diskIoPerformanceLesson } from "@/content/lessons/performance/disk-io-performance";
import { processPerformanceLesson } from "@/content/lessons/performance/process-performance";
import { systemLoadAndBottlenecksLesson } from "@/content/lessons/performance/system-load-and-bottlenecks";
import { networkPerformanceLesson } from "@/content/lessons/performance/network-performance";
import { logsAndPerformanceDiagnosisLesson } from "@/content/lessons/performance/logs-and-performance-diagnosis";
import { bootPerformanceLesson } from "@/content/lessons/performance/boot-performance";
import { applicationPerformanceLesson } from "@/content/lessons/performance/application-performance";
import { performanceOptimizationLesson } from "@/content/lessons/performance/optimization";
import { performanceChallengeLesson } from "@/content/lessons/performance/challenge";
import { automationFundamentalsLesson } from "@/content/lessons/automation/fundamentals";
import { advancedBashScriptingLesson } from "@/content/lessons/automation/advanced-bash-scripting";
import { bashErrorHandlingLesson } from "@/content/lessons/automation/bash-error-handling";
import { taskSchedulingLesson } from "@/content/lessons/automation/task-scheduling";
import { configurationManagementLesson } from "@/content/lessons/automation/configuration-management";
import type { Lesson, LessonLevel } from "@/types/lesson";

export const lessons = [
  whatIsLinuxLesson,
  linuxDistributionsLesson,
  installingLinuxLesson,
  terminalLesson,
  firstCommandsLesson,
  filesystemLesson,
  usersAndGroupsLesson,
  filePermissionsLesson,
  ownershipAndSudoLesson,
  processesLesson,
  packageManagementLesson,
  environmentVariablesLesson,
  pipesAndRedirectionLesson,
  searchingAndFindingFilesLesson,
  textProcessingLesson,
  shellBasicsLesson,
  bashScriptingLesson,
  linuxEssentialsChallengeLesson,
  systemServicesLesson,
  logsAndJournaldLesson,
  diskUsageAndMountsLesson,
  networkingFundamentalsLesson,
  networkTroubleshootingLesson,
  sshAndRemoteAccessLesson,
  firewallBasicsLesson,
  scheduledTasksLesson,
  systemMonitoringLesson,
  backupsAndRecoveryLesson,
  linuxAdministrationChallengeLesson,
  securityFundamentalsLesson,
  securityAccessControlLesson,
  securityPermissionsAndAclsLesson,
  securityPrivilegeManagementLesson,
  securitySshHardeningLesson,
  securityFirewallHardeningLesson,
  securityUpdatesLesson,
  securityAuditingLesson,
  securityAuthenticationAndPamLesson,
  securityMandatoryAccessControlLesson,
  securityIncidentResponseLesson,
  securityChallengeLesson,
  performanceFundamentalsLesson,
  cpuMonitoringLesson,
  memoryAndSwapLesson,
  diskIoPerformanceLesson,
  processPerformanceLesson,
  systemLoadAndBottlenecksLesson,
  networkPerformanceLesson,
  logsAndPerformanceDiagnosisLesson,
  bootPerformanceLesson,
  applicationPerformanceLesson,
  performanceOptimizationLesson,
  performanceChallengeLesson,
  automationFundamentalsLesson,
  advancedBashScriptingLesson,
  bashErrorHandlingLesson,
  taskSchedulingLesson,
  configurationManagementLesson,
] as const satisfies readonly Lesson[];

export type LessonSlug = (typeof lessons)[number]["slug"];

const lessonsByLevelAndSlug = new Map<string, Lesson>(
  lessons.map((lesson) => [`${lesson.level}:${lesson.slug}`, lesson]),
);

/** Prefer `level` when the same slug exists in more than one stage (e.g. `challenge`). */
export function getLessonBySlug(
  slug: string,
  level?: LessonLevel,
): Lesson | undefined {
  if (level) {
    return lessonsByLevelAndSlug.get(`${level}:${slug}`);
  }
  const matches = lessons.filter((lesson) => lesson.slug === slug);
  return matches.length === 1 ? matches[0] : undefined;
}

export function getLessonsByLevel(level: LessonLevel): readonly Lesson[] {
  return lessons.filter((lesson) => lesson.level === level);
}

export function getAllLessonSlugs(): readonly LessonSlug[] {
  return lessons.map((lesson) => lesson.slug);
}

export function getLessonSlugsByLevel(
  level: LessonLevel,
): readonly LessonSlug[] {
  return getLessonsByLevel(level).map((lesson) => lesson.slug as LessonSlug);
}
