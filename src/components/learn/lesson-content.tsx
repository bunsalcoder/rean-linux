import { Callout } from "@/components/learn/callout";
import { FilesystemExplorer } from "@/components/learn/filesystem-explorer";
import { FirstCommandsPractice } from "@/components/learn/first-commands-practice";
import { FilesystemPractice } from "@/components/learn/filesystem-practice";
import { LessonSection } from "@/components/learn/lesson-section";
import {
  LessonTable,
  LessonTableBody,
  LessonTableCell,
  LessonTableCellPrimary,
  LessonTableHead,
  LessonTableHeaderCell,
  LessonTableRow,
} from "@/components/learn/lesson-table";
import {
  listItemClassName,
  RichTextParagraph,
  RichTextSpan,
} from "@/components/learn/rich-text";
import {
  CompositionDiagram,
  StackDiagram,
  TreeDiagram,
} from "@/components/learn/stack-diagram";
import { FilePermissionsPractice } from "@/components/learn/file-permissions-practice";
import { OwnershipAndSudoPractice } from "@/components/learn/ownership-and-sudo-practice";
import { ProcessesPractice } from "@/components/learn/processes-practice";
import { PackageManagementPractice } from "@/components/learn/package-management-practice";
import { EnvironmentVariablesPractice } from "@/components/learn/environment-variables-practice";
import { PipesAndRedirectionPractice } from "@/components/learn/pipes-and-redirection-practice";
import { SearchingAndFindingFilesPractice } from "@/components/learn/searching-and-finding-files-practice";
import { TextProcessingPractice } from "@/components/learn/text-processing-practice";
import { ShellBasicsPractice } from "@/components/learn/shell-basics-practice";
import { BashScriptingPractice } from "@/components/learn/bash-scripting-practice";
import {
  LinuxEssentialsChallengeCategory,
  LinuxEssentialsChallengeProgress,
  LinuxEssentialsChallengeProvider,
  LinuxEssentialsChallengeSummary,
} from "@/components/learn/linux-essentials-challenge-practice";
import {
  LinuxAdministrationChallengeIncident,
  LinuxAdministrationChallengeProgress,
  LinuxAdministrationChallengeProvider,
  LinuxAdministrationChallengeSummary,
} from "@/components/learn/linux-administration-challenge-practice";
import {
  LinuxSecurityChallengeCategory,
  LinuxSecurityChallengeProgress,
  LinuxSecurityChallengeProvider,
  LinuxSecurityChallengeSummary,
} from "@/components/learn/linux-security-challenge-practice";
import {
  LinuxPerformanceChallengeCategory,
  LinuxPerformanceChallengeProgress,
  LinuxPerformanceChallengeProvider,
  LinuxPerformanceChallengeSummary,
} from "@/components/learn/linux-performance-challenge-practice";
import { AutomationFundamentalsDecisionLab } from "@/components/learn/automation-fundamentals-decision-lab";
import { AutomationFundamentalsIdempotencyLab } from "@/components/learn/automation-fundamentals-idempotency-lab";
import { AutomationFundamentalsWorkflow } from "@/components/learn/automation-fundamentals-workflow";
import { AutomationFundamentalsQuiz } from "@/components/learn/automation-fundamentals-quiz";
import { AdvancedBashStructureExplorer } from "@/components/learn/advanced-bash-structure-explorer";
import { AdvancedBashArgumentInspector } from "@/components/learn/advanced-bash-argument-inspector";
import { AdvancedBashFunctionArrayLab } from "@/components/learn/advanced-bash-function-array-lab";
import { AdvancedBashControlFlowLab } from "@/components/learn/advanced-bash-control-flow-lab";
import { AdvancedBashReportBuilder } from "@/components/learn/advanced-bash-report-builder";
import { AdvancedBashScriptingQuiz } from "@/components/learn/advanced-bash-scripting-quiz";
import { BashErrorHandlingExitStatusExplorer } from "@/components/learn/bash-error-handling-exit-status-explorer";
import { BashErrorHandlingStrictModeLab } from "@/components/learn/bash-error-handling-strict-mode-lab";
import { BashErrorHandlingValidationLab } from "@/components/learn/bash-error-handling-validation-lab";
import { BashErrorHandlingRetrySimulator } from "@/components/learn/bash-error-handling-retry-simulator";
import { BashErrorHandlingTrapCleanupSimulator } from "@/components/learn/bash-error-handling-trap-cleanup-simulator";
import { BashErrorHandlingLoggingLab } from "@/components/learn/bash-error-handling-logging-lab";
import { BashErrorHandlingQuiz } from "@/components/learn/bash-error-handling-quiz";
import { TaskSchedulingCronBuilder } from "@/components/learn/task-scheduling-cron-builder";
import { TaskSchedulingInterpretationQuiz } from "@/components/learn/task-scheduling-interpretation-quiz";
import { TaskSchedulingDecisionLab } from "@/components/learn/task-scheduling-decision-lab";
import { TaskSchedulingJobSimulator } from "@/components/learn/task-scheduling-job-simulator";
import { TaskSchedulingReliabilityLab } from "@/components/learn/task-scheduling-reliability-lab";
import { TaskSchedulingQuiz } from "@/components/learn/task-scheduling-quiz";
import { ConfigurationManagementDesiredStateLab } from "@/components/learn/configuration-management-desired-state-lab";
import { ConfigurationManagementDriftInvestigation } from "@/components/learn/configuration-management-drift-investigation";
import { ConfigurationManagementDeclarativeBuilder } from "@/components/learn/configuration-management-declarative-builder";
import { ConfigurationManagementIdempotencySimulator } from "@/components/learn/configuration-management-idempotency-simulator";
import { ConfigurationManagementInventoryLab } from "@/components/learn/configuration-management-inventory-lab";
import { ConfigurationManagementWorkflow } from "@/components/learn/configuration-management-workflow";
import { ConfigurationManagementQuiz } from "@/components/learn/configuration-management-quiz";
import { SystemServicesPractice } from "@/components/learn/system-services-practice";
import { SystemServicesQuiz } from "@/components/learn/system-services-quiz";
import { LogsAndJournaldPractice } from "@/components/learn/logs-and-journald-practice";
import { LogsAndJournaldQuiz } from "@/components/learn/logs-and-journald-quiz";
import { DiskUsageAndMountsPractice } from "@/components/learn/disk-usage-and-mounts-practice";
import { DiskUsageAndMountsQuiz } from "@/components/learn/disk-usage-and-mounts-quiz";
import { NetworkingFundamentalsPractice } from "@/components/learn/networking-fundamentals-practice";
import { NetworkingFundamentalsQuiz } from "@/components/learn/networking-fundamentals-quiz";
import { NetworkTroubleshootingPractice } from "@/components/learn/network-troubleshooting-practice";
import { NetworkTroubleshootingQuiz } from "@/components/learn/network-troubleshooting-quiz";
import { SshAndRemoteAccessPractice } from "@/components/learn/ssh-and-remote-access-practice";
import { SshAndRemoteAccessQuiz } from "@/components/learn/ssh-and-remote-access-quiz";
import { FirewallBasicsPractice } from "@/components/learn/firewall-basics-practice";
import { FirewallBasicsQuiz } from "@/components/learn/firewall-basics-quiz";
import { CronExpressionExplainer } from "@/components/learn/cron-expression-explainer";
import { ScheduledTasksPractice } from "@/components/learn/scheduled-tasks-practice";
import { ScheduledTasksQuiz } from "@/components/learn/scheduled-tasks-quiz";
import { SystemMonitoringDashboard } from "@/components/learn/system-monitoring-dashboard";
import { SystemMonitoringPractice } from "@/components/learn/system-monitoring-practice";
import { SystemMonitoringQuiz } from "@/components/learn/system-monitoring-quiz";
import { BackupsAndRecoveryWorkflow } from "@/components/learn/backups-and-recovery-workflow";
import { BackupsAndRecoveryPractice } from "@/components/learn/backups-and-recovery-practice";
import { BackupsAndRecoveryQuiz } from "@/components/learn/backups-and-recovery-quiz";
import { SecurityAccessControlAssessment } from "@/components/learn/security-access-control-assessment";
import { SecurityAccessControlPractice } from "@/components/learn/security-access-control-practice";
import {
  SecurityAccessControlKnowledgeCheck,
  SecurityAccessControlQuiz,
} from "@/components/learn/security-access-control-quiz";
import { SecurityFundamentalsAssessment } from "@/components/learn/security-fundamentals-assessment";
import { SecurityFundamentalsPractice } from "@/components/learn/security-fundamentals-practice";
import { SecurityFundamentalsQuiz } from "@/components/learn/security-fundamentals-quiz";
import { SecurityPermissionsAclsAssessment } from "@/components/learn/security-permissions-acls-assessment";
import { SecurityPermissionsAclsPractice } from "@/components/learn/security-permissions-acls-practice";
import {
  SecurityPermissionsAclsKnowledgeCheck,
  SecurityPermissionsAclsQuiz,
} from "@/components/learn/security-permissions-acls-quiz";
import { SecurityPrivilegeManagementAssessment } from "@/components/learn/security-privilege-management-assessment";
import { SecurityPrivilegeManagementPractice } from "@/components/learn/security-privilege-management-practice";
import {
  SecurityPrivilegeManagementKnowledgeCheck,
  SecurityPrivilegeManagementQuiz,
} from "@/components/learn/security-privilege-management-quiz";
import { SecurityFirewallHardeningAssessment } from "@/components/learn/security-firewall-hardening-assessment";
import { SecurityFirewallHardeningPractice } from "@/components/learn/security-firewall-hardening-practice";
import {
  SecurityFirewallHardeningKnowledgeCheck,
  SecurityFirewallHardeningQuiz,
} from "@/components/learn/security-firewall-hardening-quiz";
import { SecuritySshHardeningAssessment } from "@/components/learn/security-ssh-hardening-assessment";
import { SecuritySshHardeningPractice } from "@/components/learn/security-ssh-hardening-practice";
import {
  SecuritySshHardeningKnowledgeCheck,
  SecuritySshHardeningQuiz,
} from "@/components/learn/security-ssh-hardening-quiz";
import { SecurityUpdatesAssessment } from "@/components/learn/security-updates-assessment";
import { SecurityUpdatesDashboard } from "@/components/learn/security-updates-dashboard";
import { SecurityUpdatesPractice } from "@/components/learn/security-updates-practice";
import {
  SecurityUpdatesKnowledgeCheck,
  SecurityUpdatesQuiz,
} from "@/components/learn/security-updates-quiz";
import { SecurityAuditingWorkspace } from "@/components/learn/security-auditing-workspace";
import { SecurityAuditingAssessment } from "@/components/learn/security-auditing-assessment";
import { SecurityAuditingPractice } from "@/components/learn/security-auditing-practice";
import {
  SecurityAuditingKnowledgeCheck,
  SecurityAuditingQuiz,
} from "@/components/learn/security-auditing-quiz";
import { SecurityAuthenticationPamAssessment } from "@/components/learn/security-authentication-pam-assessment";
import { SecurityAuthenticationPamExplorer } from "@/components/learn/security-authentication-pam-explorer";
import { SecurityAuthenticationPamPractice } from "@/components/learn/security-authentication-pam-practice";
import {
  SecurityAuthenticationPamKnowledgeCheck,
  SecurityAuthenticationPamQuiz,
} from "@/components/learn/security-authentication-pam-quiz";
import { SecurityMandatoryAccessControlAssessment } from "@/components/learn/security-mandatory-access-control-assessment";
import { SecurityMandatoryAccessControlExplorer } from "@/components/learn/security-mandatory-access-control-explorer";
import { SecurityMandatoryAccessControlPractice } from "@/components/learn/security-mandatory-access-control-practice";
import {
  SecurityMandatoryAccessControlKnowledgeCheck,
  SecurityMandatoryAccessControlQuiz,
} from "@/components/learn/security-mandatory-access-control-quiz";
import { SecurityIncidentResponseAssessment } from "@/components/learn/security-incident-response-assessment";
import { SecurityIncidentResponsePractice } from "@/components/learn/security-incident-response-practice";
import {
  SecurityIncidentResponseKnowledgeCheck,
  SecurityIncidentResponseQuiz,
} from "@/components/learn/security-incident-response-quiz";
import { SecurityIncidentResponseWorkspace } from "@/components/learn/security-incident-response-workspace";
import { PerformanceFundamentalsAssessment } from "@/components/learn/performance-fundamentals-assessment";
import { PerformanceFundamentalsDashboard } from "@/components/learn/performance-fundamentals-dashboard";
import { PerformanceFundamentalsPractice } from "@/components/learn/performance-fundamentals-practice";
import {
  PerformanceFundamentalsKnowledgeCheck,
  PerformanceFundamentalsQuiz,
} from "@/components/learn/performance-fundamentals-quiz";
import { CpuMonitoringAssessment } from "@/components/learn/cpu-monitoring-assessment";
import { CpuMonitoringDashboard } from "@/components/learn/cpu-monitoring-dashboard";
import { CpuMonitoringPractice } from "@/components/learn/cpu-monitoring-practice";
import { CpuMonitoringProcessLab } from "@/components/learn/cpu-monitoring-process-lab";
import {
  CpuMonitoringKnowledgeCheck,
  CpuMonitoringQuiz,
} from "@/components/learn/cpu-monitoring-quiz";
import { MemoryAndSwapAllocationLab } from "@/components/learn/memory-and-swap-allocation-lab";
import { MemoryAndSwapAssessment } from "@/components/learn/memory-and-swap-assessment";
import { MemoryAndSwapDashboard } from "@/components/learn/memory-and-swap-dashboard";
import { MemoryAndSwapPractice } from "@/components/learn/memory-and-swap-practice";
import {
  MemoryAndSwapKnowledgeCheck,
  MemoryAndSwapQuiz,
} from "@/components/learn/memory-and-swap-quiz";
import { DiskIoPerformanceAssessment } from "@/components/learn/disk-io-performance-assessment";
import { DiskIoPerformanceDashboard } from "@/components/learn/disk-io-performance-dashboard";
import { DiskIoPerformancePractice } from "@/components/learn/disk-io-performance-practice";
import { DiskIoPerformanceWorkloadLab } from "@/components/learn/disk-io-performance-workload-lab";
import {
  DiskIoPerformanceKnowledgeCheck,
  DiskIoPerformanceQuiz,
} from "@/components/learn/disk-io-performance-quiz";
import { ProcessPerformanceAssessment } from "@/components/learn/process-performance-assessment";
import { ProcessPerformanceDashboard } from "@/components/learn/process-performance-dashboard";
import { ProcessPerformancePractice } from "@/components/learn/process-performance-practice";
import {
  ProcessPerformanceKnowledgeCheck,
  ProcessPerformanceQuiz,
} from "@/components/learn/process-performance-quiz";
import { ProcessPerformanceSchedulingLab } from "@/components/learn/process-performance-scheduling-lab";
import { ProcessPerformanceTree } from "@/components/learn/process-performance-tree";
import { SystemLoadAndBottlenecksAssessment } from "@/components/learn/system-load-and-bottlenecks-assessment";
import { SystemLoadAndBottlenecksDashboard } from "@/components/learn/system-load-and-bottlenecks-dashboard";
import { SystemLoadAndBottlenecksPractice } from "@/components/learn/system-load-and-bottlenecks-practice";
import {
  SystemLoadAndBottlenecksKnowledgeCheck,
  SystemLoadAndBottlenecksQuiz,
} from "@/components/learn/system-load-and-bottlenecks-quiz";
import { SystemLoadAndBottlenecksTimeline } from "@/components/learn/system-load-and-bottlenecks-timeline";
import { NetworkPerformanceAssessment } from "@/components/learn/network-performance-assessment";
import { NetworkPerformanceDashboard } from "@/components/learn/network-performance-dashboard";
import { NetworkPerformancePractice } from "@/components/learn/network-performance-practice";
import {
  NetworkPerformanceKnowledgeCheck,
  NetworkPerformanceQuiz,
} from "@/components/learn/network-performance-quiz";
import { NetworkPerformanceTimeline } from "@/components/learn/network-performance-timeline";
import { LogsPerformanceAssessment } from "@/components/learn/logs-performance-assessment";
import { LogsPerformanceDashboard } from "@/components/learn/logs-performance-dashboard";
import { LogsPerformanceExplorer } from "@/components/learn/logs-performance-explorer";
import { LogsPerformancePractice } from "@/components/learn/logs-performance-practice";
import {
  LogsPerformanceKnowledgeCheck,
  LogsPerformanceQuiz,
} from "@/components/learn/logs-performance-quiz";
import { LogsPerformanceReport } from "@/components/learn/logs-performance-report";
import { LogsPerformanceTimeline } from "@/components/learn/logs-performance-timeline";
import { BootPerformanceAssessment } from "@/components/learn/boot-performance-assessment";
import { BootPerformanceDashboard } from "@/components/learn/boot-performance-dashboard";
import { BootPerformanceOptimization } from "@/components/learn/boot-performance-optimization";
import { BootPerformancePractice } from "@/components/learn/boot-performance-practice";
import {
  BootPerformanceKnowledgeCheck,
  BootPerformanceQuiz,
} from "@/components/learn/boot-performance-quiz";
import { BootPerformanceSequence } from "@/components/learn/boot-performance-sequence";
import { BootPerformanceServices } from "@/components/learn/boot-performance-services";
import { ApplicationPerformanceAssessment } from "@/components/learn/application-performance-assessment";
import { ApplicationPerformanceDashboard } from "@/components/learn/application-performance-dashboard";
import { ApplicationPerformanceLifecycle } from "@/components/learn/application-performance-lifecycle";
import { ApplicationPerformanceOptimization } from "@/components/learn/application-performance-optimization";
import { ApplicationPerformancePractice } from "@/components/learn/application-performance-practice";
import {
  ApplicationPerformanceKnowledgeCheck,
  ApplicationPerformanceQuiz,
} from "@/components/learn/application-performance-quiz";
import { PerformanceOptimizationAssessment } from "@/components/learn/performance-optimization-assessment";
import { PerformanceOptimizationComparison } from "@/components/learn/performance-optimization-comparison";
import { PerformanceOptimizationDashboard } from "@/components/learn/performance-optimization-dashboard";
import { PerformanceOptimizationLab } from "@/components/learn/performance-optimization-lab";
import { PerformanceOptimizationPractice } from "@/components/learn/performance-optimization-practice";
import {
  PerformanceOptimizationKnowledgeCheck,
  PerformanceOptimizationQuiz,
} from "@/components/learn/performance-optimization-quiz";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { UsersAndGroupsPractice } from "@/components/learn/users-and-groups-practice";
import { CodeBlock } from "@/components/ui/code-block";
import {
  createFilesystemLessonFs,
  createLearnerHomeFs,
} from "@/lib/simulated-filesystem";
import type { ChallengeCategoryId } from "@/lib/linux-essentials-challenge";
import type { AdminIncidentId } from "@/lib/linux-administration-challenge";
import type { SecurityChallengeCategoryId } from "@/lib/linux-security-challenge";
import type { PerformanceChallengeCategoryId } from "@/lib/linux-performance-challenge";
import type {
  Lesson,
  LessonBlock,
  LessonContentSection,
  LessonTerminalPreset,
} from "@/types/lesson";

function resolveTerminalFilesystem(
  preset: LessonTerminalPreset | undefined,
  includeNotes: boolean | undefined,
  cwd: string | undefined,
) {
  if (
    !preset ||
    preset === "simple" ||
    preset === "users-and-groups" ||
    preset === "file-permissions" ||
    preset === "ownership-and-sudo" ||
    preset === "processes" ||
    preset === "package-management" ||
    preset === "environment-variables" ||
    preset === "pipes-and-redirection" ||
    preset === "searching-and-finding-files" ||
    preset === "text-processing" ||
    preset === "shell-basics" ||
    preset === "bash-scripting" ||
    preset === "linux-essentials-challenge" ||
    preset === "system-services" ||
    preset === "logs-and-journald" ||
    preset === "disk-usage-and-mounts" ||
    preset === "networking-fundamentals" ||
    preset === "network-troubleshooting" ||
    preset === "ssh-and-remote-access" ||
    preset === "firewall-basics" ||
    preset === "scheduled-tasks" ||
    preset === "system-monitoring" ||
    preset === "backups-and-recovery" ||
    preset === "linux-administration-challenge" ||
    preset === "security-fundamentals" ||
    preset === "security-access-control" ||
    preset === "security-permissions-acls" ||
    preset === "security-privilege-management" ||
    preset === "security-ssh-hardening" ||
    preset === "security-firewall-hardening" ||
    preset === "security-updates" ||
    preset === "security-auditing" ||
    preset === "security-authentication-pam" ||
    preset === "security-mandatory-access-control" ||
    preset === "security-incident-response" ||
    preset === "performance-fundamentals" ||
    preset === "cpu-monitoring" ||
    preset === "memory-and-swap" ||
    preset === "disk-io-performance" ||
    preset === "process-performance" ||
    preset === "system-load-and-bottlenecks" ||
    preset === "network-performance" ||
    preset === "logs-and-performance-diagnosis" ||
    preset === "boot-performance" ||
    preset === "application-performance" ||
    preset === "performance-optimization" ||
    preset === "linux-performance-challenge" ||
    preset === "automation-fundamentals" ||
    preset === "advanced-bash-scripting" ||
    preset === "bash-error-handling" ||
    preset === "task-scheduling" ||
    preset === "configuration-management"
  ) {
    return undefined;
  }

  const base =
    preset === "filesystem-lesson"
      ? createFilesystemLessonFs()
      : createLearnerHomeFs({ includeNotes });

  if (cwd) {
    return { ...base, cwd };
  }

  return base;
}

function LessonBlockView({ block }: { block: LessonBlock }) {
  switch (block.type) {
    case "paragraph":
      return <RichTextParagraph text={block.text} />;
    case "note":
      return (
        <RichTextParagraph
          text={block.text}
          className="text-muted-foreground text-sm"
        />
      );
    case "list": {
      const ListTag = block.ordered ? "ol" : "ul";
      const variant = block.variant ?? "disc";
      return (
        <ListTag
          className={
            block.ordered
              ? "list-decimal space-y-2 pl-5"
              : listItemClassName(variant)
          }
        >
          {block.items.map((item) => (
            <li key={item}>
              <RichTextSpan text={item} />
            </li>
          ))}
        </ListTag>
      );
    }
    case "heading":
      return (
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          <RichTextSpan text={block.text} codeStyle="plain" />
        </h3>
      );
    case "code":
      return (
        <CodeBlock
          code={block.code}
          language={block.language}
          title={block.title}
        />
      );
    case "callout":
      return (
        <Callout title={block.title}>
          <RichTextParagraph text={block.text} />
        </Callout>
      );
    case "table":
      return (
        <LessonTable caption={block.caption}>
          <LessonTableHead>
            {block.headers.map((header) => (
              <LessonTableHeaderCell key={header}>
                {header}
              </LessonTableHeaderCell>
            ))}
          </LessonTableHead>
          <LessonTableBody>
            {block.rows.map((row) => (
              <LessonTableRow key={row.join("|")}>
                {row.map((cell, cellIndex) =>
                  cellIndex === 0 ? (
                    <LessonTableCellPrimary key={`${cell}-primary`}>
                      <RichTextSpan text={cell} codeStyle="plain" />
                    </LessonTableCellPrimary>
                  ) : (
                    <LessonTableCell key={`${cell}-${cellIndex}`}>
                      <RichTextSpan text={cell} />
                    </LessonTableCell>
                  ),
                )}
              </LessonTableRow>
            ))}
          </LessonTableBody>
        </LessonTable>
      );
    case "definitions":
      return (
        <dl className="space-y-5">
          {block.items.map((item) => (
            <div key={item.term}>
              <dt className="text-foreground font-medium">{item.term}</dt>
              <dd className="mt-1">
                <RichTextSpan text={item.description} />
              </dd>
            </div>
          ))}
        </dl>
      );
    case "stack-diagram":
      return <StackDiagram layers={block.layers} ariaLabel={block.ariaLabel} />;
    case "composition-diagram":
      return (
        <CompositionDiagram
          components={block.components}
          result={block.result}
          ariaLabel={block.ariaLabel}
        />
      );
    case "tree-diagram":
      return <TreeDiagram root={block.root} ariaLabel={block.ariaLabel} />;
    case "terminal":
      return (
        <TerminalSimulator
          identity={block.preset === "users-and-groups"}
          permissions={block.preset === "file-permissions"}
          ownership={block.preset === "ownership-and-sudo"}
          processes={block.preset === "processes"}
          packages={block.preset === "package-management"}
          environment={block.preset === "environment-variables"}
          pipes={block.preset === "pipes-and-redirection"}
          searching={block.preset === "searching-and-finding-files"}
          textProcessing={block.preset === "text-processing"}
          shellBasics={block.preset === "shell-basics"}
          bashScripting={block.preset === "bash-scripting"}
          services={block.preset === "system-services"}
          journal={block.preset === "logs-and-journald"}
          diskUsage={block.preset === "disk-usage-and-mounts"}
          networking={block.preset === "networking-fundamentals"}
          networkTroubleshooting={block.preset === "network-troubleshooting"}
          sshRemoteAccess={block.preset === "ssh-and-remote-access"}
          firewallBasics={block.preset === "firewall-basics"}
          scheduledTasks={block.preset === "scheduled-tasks"}
          systemMonitoring={block.preset === "system-monitoring"}
          backupsAndRecovery={block.preset === "backups-and-recovery"}
          securityFundamentals={block.preset === "security-fundamentals"}
          securityAccessControl={block.preset === "security-access-control"}
          securityPermissionsAcls={block.preset === "security-permissions-acls"}
          securityPrivilegeManagement={
            block.preset === "security-privilege-management"
          }
          securitySshHardening={block.preset === "security-ssh-hardening"}
          securityFirewallHardening={
            block.preset === "security-firewall-hardening"
          }
          securityUpdates={block.preset === "security-updates"}
          securityAuditing={block.preset === "security-auditing"}
          securityAuthenticationPam={
            block.preset === "security-authentication-pam"
          }
          securityMandatoryAccessControl={
            block.preset === "security-mandatory-access-control"
          }
          securityIncidentResponse={
            block.preset === "security-incident-response"
          }
          performanceFundamentals={block.preset === "performance-fundamentals"}
          cpuMonitoring={block.preset === "cpu-monitoring"}
          memoryAndSwap={block.preset === "memory-and-swap"}
          diskIoPerformance={block.preset === "disk-io-performance"}
          processPerformance={block.preset === "process-performance"}
          systemLoadAndBottlenecks={
            block.preset === "system-load-and-bottlenecks"
          }
          networkPerformance={block.preset === "network-performance"}
          logsAndPerformanceDiagnosis={
            block.preset === "logs-and-performance-diagnosis"
          }
          bootPerformance={block.preset === "boot-performance"}
          applicationPerformance={block.preset === "application-performance"}
          performanceOptimization={block.preset === "performance-optimization"}
          performanceChallenge={block.preset === "linux-performance-challenge"}
          automationFundamentals={block.preset === "automation-fundamentals"}
          advancedBashScripting={block.preset === "advanced-bash-scripting"}
          bashErrorHandling={block.preset === "bash-error-handling"}
          taskScheduling={block.preset === "task-scheduling"}
          configurationManagement={block.preset === "configuration-management"}
          filesystem={resolveTerminalFilesystem(
            block.preset,
            block.includeNotes,
            block.cwd,
          )}
          suggestions={block.suggestions}
          suggestionsLabel={block.suggestionsLabel}
        />
      );
    case "filesystem-explorer":
      return <FilesystemExplorer filesystem={createFilesystemLessonFs()} />;
    case "exercise":
      if (block.id === "first-commands-practice") {
        return <FirstCommandsPractice />;
      }
      if (block.id === "users-and-groups-practice") {
        return <UsersAndGroupsPractice />;
      }
      if (block.id === "file-permissions-practice") {
        return <FilePermissionsPractice />;
      }
      if (block.id === "ownership-and-sudo-practice") {
        return <OwnershipAndSudoPractice />;
      }
      if (block.id === "processes-practice") {
        return <ProcessesPractice />;
      }
      if (block.id === "package-management-practice") {
        return <PackageManagementPractice />;
      }
      if (block.id === "environment-variables-practice") {
        return <EnvironmentVariablesPractice />;
      }
      if (block.id === "pipes-and-redirection-practice") {
        return <PipesAndRedirectionPractice />;
      }
      if (block.id === "searching-and-finding-files-practice") {
        return <SearchingAndFindingFilesPractice />;
      }
      if (block.id === "text-processing-practice") {
        return <TextProcessingPractice />;
      }
      if (block.id === "shell-basics-practice") {
        return <ShellBasicsPractice />;
      }
      if (block.id === "bash-scripting-practice") {
        return <BashScriptingPractice />;
      }
      if (block.id === "system-services-practice") {
        return <SystemServicesPractice />;
      }
      if (block.id === "system-services-quiz") {
        return <SystemServicesQuiz />;
      }
      if (block.id === "logs-and-journald-practice") {
        return <LogsAndJournaldPractice />;
      }
      if (block.id === "logs-and-journald-quiz") {
        return <LogsAndJournaldQuiz />;
      }
      if (block.id === "disk-usage-and-mounts-practice") {
        return <DiskUsageAndMountsPractice />;
      }
      if (block.id === "disk-usage-and-mounts-quiz") {
        return <DiskUsageAndMountsQuiz />;
      }
      if (block.id === "networking-fundamentals-practice") {
        return <NetworkingFundamentalsPractice />;
      }
      if (block.id === "networking-fundamentals-quiz") {
        return <NetworkingFundamentalsQuiz />;
      }
      if (block.id === "network-troubleshooting-practice") {
        return <NetworkTroubleshootingPractice />;
      }
      if (block.id === "network-troubleshooting-quiz") {
        return <NetworkTroubleshootingQuiz />;
      }
      if (block.id === "ssh-and-remote-access-practice") {
        return <SshAndRemoteAccessPractice />;
      }
      if (block.id === "ssh-and-remote-access-quiz") {
        return <SshAndRemoteAccessQuiz />;
      }
      if (block.id === "firewall-basics-practice") {
        return <FirewallBasicsPractice />;
      }
      if (block.id === "firewall-basics-quiz") {
        return <FirewallBasicsQuiz />;
      }
      if (block.id === "scheduled-tasks-cron-explainer") {
        return <CronExpressionExplainer />;
      }
      if (block.id === "scheduled-tasks-practice") {
        return <ScheduledTasksPractice />;
      }
      if (block.id === "scheduled-tasks-quiz") {
        return <ScheduledTasksQuiz />;
      }
      if (block.id === "system-monitoring-dashboard") {
        return <SystemMonitoringDashboard />;
      }
      if (block.id === "system-monitoring-practice") {
        return <SystemMonitoringPractice />;
      }
      if (block.id === "system-monitoring-quiz") {
        return <SystemMonitoringQuiz />;
      }
      if (block.id === "backups-and-recovery-workflow") {
        return <BackupsAndRecoveryWorkflow />;
      }
      if (block.id === "backups-and-recovery-practice") {
        return <BackupsAndRecoveryPractice />;
      }
      if (block.id === "backups-and-recovery-quiz") {
        return <BackupsAndRecoveryQuiz />;
      }
      if (block.id === "security-fundamentals-assessment") {
        return <SecurityFundamentalsAssessment />;
      }
      if (block.id === "security-fundamentals-practice") {
        return <SecurityFundamentalsPractice />;
      }
      if (block.id === "security-fundamentals-quiz") {
        return <SecurityFundamentalsQuiz />;
      }
      if (block.id === "security-access-control-assessment") {
        return <SecurityAccessControlAssessment />;
      }
      if (block.id === "security-access-control-practice") {
        return <SecurityAccessControlPractice />;
      }
      if (block.id === "security-access-control-knowledge-check") {
        return <SecurityAccessControlKnowledgeCheck />;
      }
      if (block.id === "security-access-control-quiz") {
        return <SecurityAccessControlQuiz />;
      }
      if (block.id === "security-permissions-acls-assessment") {
        return <SecurityPermissionsAclsAssessment />;
      }
      if (block.id === "security-permissions-acls-practice") {
        return <SecurityPermissionsAclsPractice />;
      }
      if (block.id === "security-permissions-acls-knowledge-check") {
        return <SecurityPermissionsAclsKnowledgeCheck />;
      }
      if (block.id === "security-permissions-acls-quiz") {
        return <SecurityPermissionsAclsQuiz />;
      }
      if (block.id === "security-privilege-management-assessment") {
        return <SecurityPrivilegeManagementAssessment />;
      }
      if (block.id === "security-privilege-management-practice") {
        return <SecurityPrivilegeManagementPractice />;
      }
      if (block.id === "security-privilege-management-knowledge-check") {
        return <SecurityPrivilegeManagementKnowledgeCheck />;
      }
      if (block.id === "security-privilege-management-quiz") {
        return <SecurityPrivilegeManagementQuiz />;
      }
      if (block.id === "security-ssh-hardening-assessment") {
        return <SecuritySshHardeningAssessment />;
      }
      if (block.id === "security-ssh-hardening-practice") {
        return <SecuritySshHardeningPractice />;
      }
      if (block.id === "security-ssh-hardening-knowledge-check") {
        return <SecuritySshHardeningKnowledgeCheck />;
      }
      if (block.id === "security-ssh-hardening-quiz") {
        return <SecuritySshHardeningQuiz />;
      }
      if (block.id === "security-firewall-hardening-assessment") {
        return <SecurityFirewallHardeningAssessment />;
      }
      if (block.id === "security-firewall-hardening-practice") {
        return <SecurityFirewallHardeningPractice />;
      }
      if (block.id === "security-firewall-hardening-knowledge-check") {
        return <SecurityFirewallHardeningKnowledgeCheck />;
      }
      if (block.id === "security-firewall-hardening-quiz") {
        return <SecurityFirewallHardeningQuiz />;
      }
      if (block.id === "security-updates-dashboard") {
        return <SecurityUpdatesDashboard />;
      }
      if (block.id === "security-updates-assessment") {
        return <SecurityUpdatesAssessment />;
      }
      if (block.id === "security-updates-practice") {
        return <SecurityUpdatesPractice />;
      }
      if (block.id === "security-updates-knowledge-check") {
        return <SecurityUpdatesKnowledgeCheck />;
      }
      if (block.id === "security-updates-quiz") {
        return <SecurityUpdatesQuiz />;
      }
      if (block.id === "security-auditing-workspace") {
        return <SecurityAuditingWorkspace />;
      }
      if (block.id === "security-auditing-assessment") {
        return <SecurityAuditingAssessment />;
      }
      if (block.id === "security-auditing-practice") {
        return <SecurityAuditingPractice />;
      }
      if (block.id === "security-auditing-knowledge-check") {
        return <SecurityAuditingKnowledgeCheck />;
      }
      if (block.id === "security-auditing-quiz") {
        return <SecurityAuditingQuiz />;
      }
      if (block.id === "security-authentication-pam-explorer") {
        return <SecurityAuthenticationPamExplorer />;
      }
      if (block.id === "security-authentication-pam-assessment") {
        return <SecurityAuthenticationPamAssessment />;
      }
      if (block.id === "security-authentication-pam-practice") {
        return <SecurityAuthenticationPamPractice />;
      }
      if (block.id === "security-authentication-pam-knowledge-check") {
        return <SecurityAuthenticationPamKnowledgeCheck />;
      }
      if (block.id === "security-authentication-pam-quiz") {
        return <SecurityAuthenticationPamQuiz />;
      }
      if (block.id === "security-mandatory-access-control-explorer") {
        return <SecurityMandatoryAccessControlExplorer />;
      }
      if (block.id === "security-mandatory-access-control-assessment") {
        return <SecurityMandatoryAccessControlAssessment />;
      }
      if (block.id === "security-mandatory-access-control-practice") {
        return <SecurityMandatoryAccessControlPractice />;
      }
      if (block.id === "security-mandatory-access-control-knowledge-check") {
        return <SecurityMandatoryAccessControlKnowledgeCheck />;
      }
      if (block.id === "security-mandatory-access-control-quiz") {
        return <SecurityMandatoryAccessControlQuiz />;
      }
      if (block.id === "security-incident-response-workspace") {
        return <SecurityIncidentResponseWorkspace />;
      }
      if (block.id === "security-incident-response-assessment") {
        return <SecurityIncidentResponseAssessment />;
      }
      if (block.id === "security-incident-response-practice") {
        return <SecurityIncidentResponsePractice />;
      }
      if (block.id === "security-incident-response-knowledge-check") {
        return <SecurityIncidentResponseKnowledgeCheck />;
      }
      if (block.id === "security-incident-response-quiz") {
        return <SecurityIncidentResponseQuiz />;
      }
      if (block.id === "performance-fundamentals-dashboard") {
        return <PerformanceFundamentalsDashboard />;
      }
      if (block.id === "performance-fundamentals-practice") {
        return <PerformanceFundamentalsPractice />;
      }
      if (block.id === "performance-fundamentals-assessment") {
        return <PerformanceFundamentalsAssessment />;
      }
      if (block.id === "performance-fundamentals-knowledge-check") {
        return <PerformanceFundamentalsKnowledgeCheck />;
      }
      if (block.id === "performance-fundamentals-quiz") {
        return <PerformanceFundamentalsQuiz />;
      }
      if (block.id === "cpu-monitoring-dashboard") {
        return <CpuMonitoringDashboard />;
      }
      if (block.id === "cpu-monitoring-practice") {
        return <CpuMonitoringPractice />;
      }
      if (block.id === "cpu-monitoring-process-lab") {
        return <CpuMonitoringProcessLab />;
      }
      if (block.id === "cpu-monitoring-assessment") {
        return <CpuMonitoringAssessment />;
      }
      if (block.id === "cpu-monitoring-knowledge-check") {
        return <CpuMonitoringKnowledgeCheck />;
      }
      if (block.id === "cpu-monitoring-quiz") {
        return <CpuMonitoringQuiz />;
      }
      if (block.id === "memory-and-swap-dashboard") {
        return <MemoryAndSwapDashboard />;
      }
      if (block.id === "memory-and-swap-practice") {
        return <MemoryAndSwapPractice />;
      }
      if (block.id === "memory-and-swap-allocation-lab") {
        return <MemoryAndSwapAllocationLab />;
      }
      if (block.id === "memory-and-swap-assessment") {
        return <MemoryAndSwapAssessment />;
      }
      if (block.id === "memory-and-swap-knowledge-check") {
        return <MemoryAndSwapKnowledgeCheck />;
      }
      if (block.id === "memory-and-swap-quiz") {
        return <MemoryAndSwapQuiz />;
      }
      if (block.id === "disk-io-performance-dashboard") {
        return <DiskIoPerformanceDashboard />;
      }
      if (block.id === "disk-io-performance-practice") {
        return <DiskIoPerformancePractice />;
      }
      if (block.id === "disk-io-performance-workload-lab") {
        return <DiskIoPerformanceWorkloadLab />;
      }
      if (block.id === "disk-io-performance-assessment") {
        return <DiskIoPerformanceAssessment />;
      }
      if (block.id === "disk-io-performance-knowledge-check") {
        return <DiskIoPerformanceKnowledgeCheck />;
      }
      if (block.id === "disk-io-performance-quiz") {
        return <DiskIoPerformanceQuiz />;
      }
      if (block.id === "process-performance-dashboard") {
        return <ProcessPerformanceDashboard />;
      }
      if (block.id === "process-performance-practice") {
        return <ProcessPerformancePractice />;
      }
      if (block.id === "process-performance-tree") {
        return <ProcessPerformanceTree />;
      }
      if (block.id === "process-performance-scheduling-lab") {
        return <ProcessPerformanceSchedulingLab />;
      }
      if (block.id === "process-performance-assessment") {
        return <ProcessPerformanceAssessment />;
      }
      if (block.id === "process-performance-knowledge-check") {
        return <ProcessPerformanceKnowledgeCheck />;
      }
      if (block.id === "process-performance-quiz") {
        return <ProcessPerformanceQuiz />;
      }
      if (block.id === "system-load-and-bottlenecks-dashboard") {
        return <SystemLoadAndBottlenecksDashboard />;
      }
      if (block.id === "system-load-and-bottlenecks-practice") {
        return <SystemLoadAndBottlenecksPractice />;
      }
      if (block.id === "system-load-and-bottlenecks-timeline") {
        return <SystemLoadAndBottlenecksTimeline />;
      }
      if (block.id === "system-load-and-bottlenecks-assessment") {
        return <SystemLoadAndBottlenecksAssessment />;
      }
      if (block.id === "system-load-and-bottlenecks-knowledge-check") {
        return <SystemLoadAndBottlenecksKnowledgeCheck />;
      }
      if (block.id === "system-load-and-bottlenecks-quiz") {
        return <SystemLoadAndBottlenecksQuiz />;
      }
      if (block.id === "network-performance-dashboard") {
        return <NetworkPerformanceDashboard />;
      }
      if (block.id === "network-performance-practice") {
        return <NetworkPerformancePractice />;
      }
      if (block.id === "network-performance-timeline") {
        return <NetworkPerformanceTimeline />;
      }
      if (block.id === "network-performance-assessment") {
        return <NetworkPerformanceAssessment />;
      }
      if (block.id === "network-performance-knowledge-check") {
        return <NetworkPerformanceKnowledgeCheck />;
      }
      if (block.id === "network-performance-quiz") {
        return <NetworkPerformanceQuiz />;
      }
      if (block.id === "logs-and-performance-diagnosis-dashboard") {
        return <LogsPerformanceDashboard />;
      }
      if (block.id === "logs-and-performance-diagnosis-explorer") {
        return <LogsPerformanceExplorer />;
      }
      if (block.id === "logs-and-performance-diagnosis-practice") {
        return <LogsPerformancePractice />;
      }
      if (block.id === "logs-and-performance-diagnosis-timeline") {
        return <LogsPerformanceTimeline />;
      }
      if (block.id === "logs-and-performance-diagnosis-report") {
        return <LogsPerformanceReport />;
      }
      if (block.id === "logs-and-performance-diagnosis-assessment") {
        return <LogsPerformanceAssessment />;
      }
      if (block.id === "logs-and-performance-diagnosis-knowledge-check") {
        return <LogsPerformanceKnowledgeCheck />;
      }
      if (block.id === "logs-and-performance-diagnosis-quiz") {
        return <LogsPerformanceQuiz />;
      }
      if (block.id === "boot-performance-dashboard") {
        return <BootPerformanceDashboard />;
      }
      if (block.id === "boot-performance-sequence") {
        return <BootPerformanceSequence />;
      }
      if (block.id === "boot-performance-services") {
        return <BootPerformanceServices />;
      }
      if (block.id === "boot-performance-practice") {
        return <BootPerformancePractice />;
      }
      if (block.id === "boot-performance-optimization") {
        return <BootPerformanceOptimization />;
      }
      if (block.id === "boot-performance-assessment") {
        return <BootPerformanceAssessment />;
      }
      if (block.id === "boot-performance-knowledge-check") {
        return <BootPerformanceKnowledgeCheck />;
      }
      if (block.id === "boot-performance-quiz") {
        return <BootPerformanceQuiz />;
      }
      if (block.id === "application-performance-dashboard") {
        return <ApplicationPerformanceDashboard />;
      }
      if (block.id === "application-performance-lifecycle") {
        return <ApplicationPerformanceLifecycle />;
      }
      if (block.id === "application-performance-practice") {
        return <ApplicationPerformancePractice />;
      }
      if (block.id === "application-performance-optimization") {
        return <ApplicationPerformanceOptimization />;
      }
      if (block.id === "application-performance-assessment") {
        return <ApplicationPerformanceAssessment />;
      }
      if (block.id === "application-performance-knowledge-check") {
        return <ApplicationPerformanceKnowledgeCheck />;
      }
      if (block.id === "application-performance-quiz") {
        return <ApplicationPerformanceQuiz />;
      }
      if (block.id === "performance-optimization-dashboard") {
        return <PerformanceOptimizationDashboard />;
      }
      if (block.id === "performance-optimization-lab") {
        return <PerformanceOptimizationLab />;
      }
      if (block.id === "performance-optimization-practice") {
        return <PerformanceOptimizationPractice />;
      }
      if (block.id === "performance-optimization-comparison") {
        return <PerformanceOptimizationComparison />;
      }
      if (block.id === "performance-optimization-assessment") {
        return <PerformanceOptimizationAssessment />;
      }
      if (block.id === "performance-optimization-knowledge-check") {
        return <PerformanceOptimizationKnowledgeCheck />;
      }
      if (block.id === "performance-optimization-quiz") {
        return <PerformanceOptimizationQuiz />;
      }
      if (block.id === "linux-essentials-challenge-practice") {
        const category = block.challengeCategory;
        if (category === "progress") {
          return <LinuxEssentialsChallengeProgress />;
        }
        if (category === "summary") {
          return <LinuxEssentialsChallengeSummary />;
        }
        if (category) {
          return (
            <LinuxEssentialsChallengeCategory
              categoryId={category as ChallengeCategoryId}
            />
          );
        }
        return null;
      }
      if (block.id === "linux-administration-challenge-practice") {
        const panel = block.adminChallengePanel;
        if (panel === "progress") {
          return <LinuxAdministrationChallengeProgress />;
        }
        if (panel === "summary") {
          return <LinuxAdministrationChallengeSummary />;
        }
        if (panel) {
          return (
            <LinuxAdministrationChallengeIncident
              incidentId={panel as AdminIncidentId}
            />
          );
        }
        return null;
      }
      if (block.id === "linux-security-challenge-practice") {
        const panel = block.securityChallengePanel;
        if (panel === "progress") {
          return <LinuxSecurityChallengeProgress />;
        }
        if (panel === "summary") {
          return <LinuxSecurityChallengeSummary />;
        }
        if (panel) {
          return (
            <LinuxSecurityChallengeCategory
              categoryId={panel as SecurityChallengeCategoryId}
            />
          );
        }
        return null;
      }
      if (block.id === "linux-performance-challenge-practice") {
        const panel = block.performanceChallengePanel;
        if (panel === "progress") {
          return <LinuxPerformanceChallengeProgress />;
        }
        if (panel === "summary") {
          return <LinuxPerformanceChallengeSummary />;
        }
        if (panel) {
          return (
            <LinuxPerformanceChallengeCategory
              categoryId={panel as PerformanceChallengeCategoryId}
            />
          );
        }
        return null;
      }
      if (block.id === "automation-fundamentals-decision-lab") {
        return <AutomationFundamentalsDecisionLab />;
      }
      if (block.id === "automation-fundamentals-idempotency-lab") {
        return <AutomationFundamentalsIdempotencyLab />;
      }
      if (block.id === "automation-fundamentals-workflow") {
        return <AutomationFundamentalsWorkflow />;
      }
      if (block.id === "automation-fundamentals-quiz") {
        return <AutomationFundamentalsQuiz />;
      }
      if (block.id === "advanced-bash-structure-explorer") {
        return <AdvancedBashStructureExplorer />;
      }
      if (block.id === "advanced-bash-argument-inspector") {
        return <AdvancedBashArgumentInspector />;
      }
      if (block.id === "advanced-bash-function-array-lab") {
        return <AdvancedBashFunctionArrayLab />;
      }
      if (block.id === "advanced-bash-control-flow-lab") {
        return <AdvancedBashControlFlowLab />;
      }
      if (block.id === "advanced-bash-report-builder") {
        return <AdvancedBashReportBuilder />;
      }
      if (block.id === "advanced-bash-scripting-quiz") {
        return <AdvancedBashScriptingQuiz />;
      }
      if (block.id === "bash-error-handling-exit-status-explorer") {
        return <BashErrorHandlingExitStatusExplorer />;
      }
      if (block.id === "bash-error-handling-strict-mode-lab") {
        return <BashErrorHandlingStrictModeLab />;
      }
      if (block.id === "bash-error-handling-validation-lab") {
        return <BashErrorHandlingValidationLab />;
      }
      if (block.id === "bash-error-handling-retry-simulator") {
        return <BashErrorHandlingRetrySimulator />;
      }
      if (block.id === "bash-error-handling-trap-cleanup-simulator") {
        return <BashErrorHandlingTrapCleanupSimulator />;
      }
      if (block.id === "bash-error-handling-logging-lab") {
        return <BashErrorHandlingLoggingLab />;
      }
      if (block.id === "bash-error-handling-quiz") {
        return <BashErrorHandlingQuiz />;
      }
      if (block.id === "task-scheduling-cron-builder") {
        return <TaskSchedulingCronBuilder />;
      }
      if (block.id === "task-scheduling-interpretation-quiz") {
        return <TaskSchedulingInterpretationQuiz />;
      }
      if (block.id === "task-scheduling-decision-lab") {
        return <TaskSchedulingDecisionLab />;
      }
      if (block.id === "task-scheduling-job-simulator") {
        return <TaskSchedulingJobSimulator />;
      }
      if (block.id === "task-scheduling-reliability-lab") {
        return <TaskSchedulingReliabilityLab />;
      }
      if (block.id === "task-scheduling-quiz") {
        return <TaskSchedulingQuiz />;
      }
      if (block.id === "configuration-management-desired-state-lab") {
        return <ConfigurationManagementDesiredStateLab />;
      }
      if (block.id === "configuration-management-drift-investigation") {
        return <ConfigurationManagementDriftInvestigation />;
      }
      if (block.id === "configuration-management-declarative-builder") {
        return <ConfigurationManagementDeclarativeBuilder />;
      }
      if (block.id === "configuration-management-idempotency-simulator") {
        return <ConfigurationManagementIdempotencySimulator />;
      }
      if (block.id === "configuration-management-inventory-lab") {
        return <ConfigurationManagementInventoryLab />;
      }
      if (block.id === "configuration-management-workflow") {
        return <ConfigurationManagementWorkflow />;
      }
      if (block.id === "configuration-management-quiz") {
        return <ConfigurationManagementQuiz />;
      }
      return <FilesystemPractice />;
    case "panel":
      return (
        <div className="border-border bg-muted/30 space-y-4 rounded-lg border p-5 sm:p-6">
          <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight">
            {block.title}
          </h3>
          {block.blocks.map((child, index) => (
            <LessonBlockView key={`${child.type}-${index}`} block={child} />
          ))}
        </div>
      );
    case "compare-grid":
      return (
        <div className="grid gap-4 sm:grid-cols-2">
          {block.columns.map((column) => (
            <div key={column.title} className="space-y-2">
              <p className="text-foreground text-sm font-medium">
                {column.title}
              </p>
              {column.blocks.map((child, index) =>
                child.type === "tree-diagram" ? (
                  <TreeDiagram
                    key={`${child.type}-${index}`}
                    root={child.root}
                    ariaLabel={child.ariaLabel}
                    className="my-0"
                  />
                ) : (
                  <LessonBlockView
                    key={`${child.type}-${index}`}
                    block={child}
                  />
                ),
              )}
            </div>
          ))}
        </div>
      );
    default: {
      const _exhaustive: never = block;
      return _exhaustive;
    }
  }
}

function ContentSectionView({ section }: { section: LessonContentSection }) {
  return (
    <LessonSection id={section.id} title={section.title}>
      {section.blocks.map((block, index) => (
        <LessonBlockView
          key={`${section.id}-${block.type}-${index}`}
          block={block}
        />
      ))}
    </LessonSection>
  );
}

type LessonContentProps = {
  lesson: Lesson;
};

export function LessonContent({ lesson }: LessonContentProps) {
  const content = (
    <>
      {lesson.intro && lesson.intro.length > 0 ? (
        <section className="space-y-4" aria-label="Lesson introduction">
          {lesson.intro.map((block, index) => (
            <LessonBlockView
              key={`intro-${block.type}-${index}`}
              block={block}
            />
          ))}
        </section>
      ) : null}
      {lesson.sections.map((section) => (
        <ContentSectionView key={section.id} section={section} />
      ))}
    </>
  );

  if (lesson.slug === "linux-essentials-challenge") {
    return (
      <LinuxEssentialsChallengeProvider>
        {content}
      </LinuxEssentialsChallengeProvider>
    );
  }

  if (lesson.slug === "challenge" && lesson.level === "administration") {
    return (
      <LinuxAdministrationChallengeProvider>
        {content}
      </LinuxAdministrationChallengeProvider>
    );
  }

  if (lesson.slug === "challenge" && lesson.level === "security") {
    return (
      <LinuxSecurityChallengeProvider>{content}</LinuxSecurityChallengeProvider>
    );
  }

  if (lesson.slug === "challenge" && lesson.level === "performance") {
    return (
      <LinuxPerformanceChallengeProvider>
        {content}
      </LinuxPerformanceChallengeProvider>
    );
  }

  return content;
}
