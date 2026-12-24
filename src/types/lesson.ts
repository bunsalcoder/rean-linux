import type { BreadcrumbItem } from "@/components/layout/breadcrumb";

/** TOC entry derived from headed lesson sections. */
export type LessonTocItem = {
  id: string;
  title: string;
};

/** @deprecated Prefer LessonTocItem — kept for gradual migration. */
export type LessonSection = LessonTocItem;

export type LessonNavLink = {
  label: string;
  href: string;
  /** Soft completion styling for finishing a learning stage. */
  emphasis?: "finish";
  /** Shown as disabled — next lesson exists in curriculum but is not published yet. */
  unavailable?: boolean;
};

/**
 * Inline-formatted prose. Supports:
 * - `**bold**`
 * - `` `inline code` ``
 * - `[label](/path)` links
 */
export type RichText = string;

export type LessonTerminalSuggestion =
  | string
  | {
      command: string;
      label?: string;
    };

export type LessonTreeNode = {
  label: string;
  children?: readonly LessonTreeNode[];
};

export type LessonTerminalPreset =
  | "simple"
  | "learner-home"
  | "filesystem-lesson"
  | "users-and-groups"
  | "file-permissions"
  | "ownership-and-sudo"
  | "processes"
  | "package-management"
  | "environment-variables"
  | "pipes-and-redirection"
  | "searching-and-finding-files"
  | "text-processing"
  | "shell-basics"
  | "bash-scripting"
  | "linux-essentials-challenge"
  | "system-services"
  | "logs-and-journald"
  | "disk-usage-and-mounts"
  | "networking-fundamentals"
  | "network-troubleshooting"
  | "ssh-and-remote-access"
  | "firewall-basics"
  | "scheduled-tasks"
  | "system-monitoring"
  | "backups-and-recovery"
  | "linux-administration-challenge"
  | "security-fundamentals"
  | "security-access-control"
  | "security-permissions-acls"
  | "security-privilege-management"
  | "security-ssh-hardening"
  | "security-firewall-hardening"
  | "security-updates"
  | "security-auditing"
  | "security-authentication-pam"
  | "security-mandatory-access-control"
  | "security-incident-response"
  | "performance-fundamentals"
  | "cpu-monitoring"
  | "memory-and-swap"
  | "disk-io-performance"
  | "process-performance"
  | "system-load-and-bottlenecks"
  | "network-performance"
  | "logs-and-performance-diagnosis"
  | "boot-performance"
  | "application-performance"
  | "performance-optimization"
  | "linux-performance-challenge"
  | "automation-fundamentals"
  | "advanced-bash-scripting"
  | "bash-error-handling"
  | "task-scheduling"
  | "configuration-management";

export type LessonBlock =
  | {
      type: "paragraph";
      text: RichText;
    }
  | {
      type: "note";
      text: RichText;
    }
  | {
      type: "list";
      items: readonly RichText[];
      ordered?: boolean;
      /** Default: disc markers with tight spacing. */
      variant?: "disc" | "plain";
    }
  | {
      type: "heading";
      level: 3;
      text: RichText;
    }
  | {
      type: "code";
      code: string;
      language?: string;
      title?: string;
    }
  | {
      type: "callout";
      title?: string;
      text: RichText;
    }
  | {
      type: "table";
      caption: string;
      headers: readonly string[];
      /** First column renders as a row header (primary cell). */
      rows: readonly (readonly RichText[])[];
    }
  | {
      type: "definitions";
      items: readonly {
        term: string;
        description: RichText;
      }[];
    }
  | {
      type: "stack-diagram";
      layers: readonly string[];
      ariaLabel: string;
    }
  | {
      type: "composition-diagram";
      components: readonly string[];
      result: string;
      ariaLabel: string;
    }
  | {
      type: "tree-diagram";
      root: LessonTreeNode;
      ariaLabel: string;
    }
  | {
      type: "terminal";
      preset?: LessonTerminalPreset;
      includeNotes?: boolean;
      cwd?: string;
      suggestions?: readonly LessonTerminalSuggestion[];
      suggestionsLabel?: string;
    }
  | {
      type: "filesystem-explorer";
    }
  | {
      type: "exercise";
      id:
        | "first-commands-practice"
        | "filesystem-practice"
        | "users-and-groups-practice"
        | "file-permissions-practice"
        | "ownership-and-sudo-practice"
        | "processes-practice"
        | "package-management-practice"
        | "environment-variables-practice"
        | "pipes-and-redirection-practice"
        | "searching-and-finding-files-practice"
        | "text-processing-practice"
        | "shell-basics-practice"
        | "bash-scripting-practice"
        | "linux-essentials-challenge-practice"
        | "system-services-practice"
        | "system-services-quiz"
        | "logs-and-journald-practice"
        | "logs-and-journald-quiz"
        | "disk-usage-and-mounts-practice"
        | "disk-usage-and-mounts-quiz"
        | "networking-fundamentals-practice"
        | "networking-fundamentals-quiz"
        | "network-troubleshooting-practice"
        | "network-troubleshooting-quiz"
        | "ssh-and-remote-access-practice"
        | "ssh-and-remote-access-quiz"
        | "firewall-basics-practice"
        | "firewall-basics-quiz"
        | "scheduled-tasks-cron-explainer"
        | "scheduled-tasks-practice"
        | "scheduled-tasks-quiz"
        | "system-monitoring-dashboard"
        | "system-monitoring-practice"
        | "system-monitoring-quiz"
        | "backups-and-recovery-workflow"
        | "backups-and-recovery-practice"
        | "backups-and-recovery-quiz"
        | "linux-administration-challenge-practice"
        | "security-fundamentals-assessment"
        | "security-fundamentals-practice"
        | "security-fundamentals-quiz"
        | "security-access-control-assessment"
        | "security-access-control-practice"
        | "security-access-control-knowledge-check"
        | "security-access-control-quiz"
        | "security-permissions-acls-assessment"
        | "security-permissions-acls-practice"
        | "security-permissions-acls-knowledge-check"
        | "security-permissions-acls-quiz"
        | "security-privilege-management-assessment"
        | "security-privilege-management-practice"
        | "security-privilege-management-knowledge-check"
        | "security-privilege-management-quiz"
        | "security-ssh-hardening-assessment"
        | "security-ssh-hardening-practice"
        | "security-ssh-hardening-knowledge-check"
        | "security-ssh-hardening-quiz"
        | "security-firewall-hardening-assessment"
        | "security-firewall-hardening-practice"
        | "security-firewall-hardening-knowledge-check"
        | "security-firewall-hardening-quiz"
        | "security-updates-dashboard"
        | "security-updates-assessment"
        | "security-updates-practice"
        | "security-updates-knowledge-check"
        | "security-updates-quiz"
        | "security-auditing-workspace"
        | "security-auditing-assessment"
        | "security-auditing-practice"
        | "security-auditing-knowledge-check"
        | "security-auditing-quiz"
        | "security-authentication-pam-explorer"
        | "security-authentication-pam-assessment"
        | "security-authentication-pam-practice"
        | "security-authentication-pam-knowledge-check"
        | "security-authentication-pam-quiz"
        | "security-mandatory-access-control-explorer"
        | "security-mandatory-access-control-assessment"
        | "security-mandatory-access-control-practice"
        | "security-mandatory-access-control-knowledge-check"
        | "security-mandatory-access-control-quiz"
        | "security-incident-response-workspace"
        | "security-incident-response-assessment"
        | "security-incident-response-practice"
        | "security-incident-response-knowledge-check"
        | "security-incident-response-quiz"
        | "linux-security-challenge-practice"
        | "performance-fundamentals-dashboard"
        | "performance-fundamentals-practice"
        | "performance-fundamentals-assessment"
        | "performance-fundamentals-knowledge-check"
        | "performance-fundamentals-quiz"
        | "cpu-monitoring-dashboard"
        | "cpu-monitoring-practice"
        | "cpu-monitoring-process-lab"
        | "cpu-monitoring-assessment"
        | "cpu-monitoring-knowledge-check"
        | "cpu-monitoring-quiz"
        | "memory-and-swap-dashboard"
        | "memory-and-swap-practice"
        | "memory-and-swap-allocation-lab"
        | "memory-and-swap-assessment"
        | "memory-and-swap-knowledge-check"
        | "memory-and-swap-quiz"
        | "disk-io-performance-dashboard"
        | "disk-io-performance-practice"
        | "disk-io-performance-workload-lab"
        | "disk-io-performance-assessment"
        | "disk-io-performance-knowledge-check"
        | "disk-io-performance-quiz"
        | "process-performance-dashboard"
        | "process-performance-practice"
        | "process-performance-tree"
        | "process-performance-scheduling-lab"
        | "process-performance-assessment"
        | "process-performance-knowledge-check"
        | "process-performance-quiz"
        | "system-load-and-bottlenecks-dashboard"
        | "system-load-and-bottlenecks-practice"
        | "system-load-and-bottlenecks-timeline"
        | "system-load-and-bottlenecks-assessment"
        | "system-load-and-bottlenecks-knowledge-check"
        | "system-load-and-bottlenecks-quiz"
        | "network-performance-dashboard"
        | "network-performance-practice"
        | "network-performance-timeline"
        | "network-performance-assessment"
        | "network-performance-knowledge-check"
        | "network-performance-quiz"
        | "logs-and-performance-diagnosis-dashboard"
        | "logs-and-performance-diagnosis-explorer"
        | "logs-and-performance-diagnosis-practice"
        | "logs-and-performance-diagnosis-timeline"
        | "logs-and-performance-diagnosis-report"
        | "logs-and-performance-diagnosis-assessment"
        | "logs-and-performance-diagnosis-knowledge-check"
        | "logs-and-performance-diagnosis-quiz"
        | "boot-performance-dashboard"
        | "boot-performance-sequence"
        | "boot-performance-services"
        | "boot-performance-practice"
        | "boot-performance-optimization"
        | "boot-performance-assessment"
        | "boot-performance-knowledge-check"
        | "boot-performance-quiz"
        | "application-performance-dashboard"
        | "application-performance-lifecycle"
        | "application-performance-practice"
        | "application-performance-optimization"
        | "application-performance-assessment"
        | "application-performance-knowledge-check"
        | "application-performance-quiz"
        | "performance-optimization-dashboard"
        | "performance-optimization-lab"
        | "performance-optimization-practice"
        | "performance-optimization-comparison"
        | "performance-optimization-assessment"
        | "performance-optimization-knowledge-check"
        | "performance-optimization-quiz"
        | "linux-performance-challenge-practice"
        | "automation-fundamentals-decision-lab"
        | "automation-fundamentals-idempotency-lab"
        | "automation-fundamentals-workflow"
        | "automation-fundamentals-quiz"
        | "advanced-bash-structure-explorer"
        | "advanced-bash-argument-inspector"
        | "advanced-bash-function-array-lab"
        | "advanced-bash-control-flow-lab"
        | "advanced-bash-report-builder"
        | "advanced-bash-scripting-quiz"
        | "bash-error-handling-exit-status-explorer"
        | "bash-error-handling-strict-mode-lab"
        | "bash-error-handling-validation-lab"
        | "bash-error-handling-retry-simulator"
        | "bash-error-handling-trap-cleanup-simulator"
        | "bash-error-handling-logging-lab"
        | "bash-error-handling-quiz"
        | "task-scheduling-cron-builder"
        | "task-scheduling-interpretation-quiz"
        | "task-scheduling-decision-lab"
        | "task-scheduling-job-simulator"
        | "task-scheduling-reliability-lab"
        | "task-scheduling-quiz"
        | "configuration-management-desired-state-lab"
        | "configuration-management-drift-investigation"
        | "configuration-management-declarative-builder"
        | "configuration-management-idempotency-simulator"
        | "configuration-management-inventory-lab"
        | "configuration-management-workflow"
        | "configuration-management-quiz";
      /**
       * Which panel to render for the Linux Essentials Challenge exercise.
       * Required when `id` is `linux-essentials-challenge-practice`.
       */
      challengeCategory?:
        | "progress"
        | "summary"
        | "users-and-groups"
        | "file-permissions"
        | "ownership-and-sudo"
        | "processes"
        | "package-management"
        | "environment-variables"
        | "pipes-and-redirection"
        | "searching-and-finding-files"
        | "text-processing"
        | "shell-basics"
        | "bash-scripting";
      /**
       * Which panel to render for the Linux Administration Challenge exercise.
       * Required when `id` is `linux-administration-challenge-practice`.
       */
      adminChallengePanel?:
        | "progress"
        | "summary"
        | "service-outage"
        | "log-investigation"
        | "storage-inspection"
        | "disk-space"
        | "network-route"
        | "dns-investigation"
        | "ssh-access"
        | "firewall-block"
        | "cron-failure"
        | "high-cpu"
        | "file-recovery";
      /**
       * Which panel to render for the Linux Security Challenge exercise.
       * Required when `id` is `linux-security-challenge-practice`.
       */
      securityChallengePanel?:
        | "progress"
        | "summary"
        | "fundamentals"
        | "access-control"
        | "permissions-acls"
        | "privilege-management"
        | "ssh-hardening"
        | "firewall-network"
        | "security-updates"
        | "security-auditing"
        | "authentication-pam"
        | "mandatory-access-control"
        | "incident-response"
        | "final-assessment";
      /**
       * Which panel to render for the Linux Performance Challenge exercise.
       * Required when `id` is `linux-performance-challenge-practice`.
       */
      performanceChallengePanel?:
        | "progress"
        | "summary"
        | "fundamentals"
        | "cpu-monitoring"
        | "memory-and-swap"
        | "disk-io"
        | "process-performance"
        | "system-load"
        | "network-performance"
        | "logs-diagnosis"
        | "boot-performance"
        | "application-performance"
        | "optimization"
        | "integrated-incident";
    }
  | {
      type: "panel";
      title: string;
      blocks: readonly LessonBlock[];
    }
  | {
      type: "compare-grid";
      columns: readonly {
        title: string;
        blocks: readonly LessonBlock[];
      }[];
    };

export type LessonContentSection = {
  id: string;
  title: string;
  blocks: readonly LessonBlock[];
};

export type LessonLevel =
  | "beginner"
  | "essentials"
  | "administration"
  | "security"
  | "performance"
  | "automation";

/** Curriculum availability — no persisted learner progress. */
export type LessonStatus = "available" | "completed" | "coming-soon";

export type Lesson = {
  slug: string;
  level: LessonLevel;
  levelNumber: string;
  /** Display label such as "Beginner". */
  difficulty: string;
  readingTime: string;
  title: string;
  /** Subtitle shown under the title in the lesson header. */
  description: string;
  /** Absolute document title when set (bypasses the site title template). */
  seoTitle?: string;
  /** Meta description when it should differ from `description`. */
  seoDescription?: string;
  breadcrumb: readonly BreadcrumbItem[];
  /** Optional blocks rendered before the first headed section (not in TOC). */
  intro?: readonly LessonBlock[];
  sections: readonly LessonContentSection[];
  navigation: {
    previous?: LessonNavLink;
    next?: LessonNavLink;
  };
};

/** Layout/chrome view of a lesson (TOC derived from sections). */
export type LessonConfig = {
  title: string;
  description: string;
  levelNumber: string;
  level: string;
  readingTime: string;
  sections: readonly LessonTocItem[];
  breadcrumb: readonly BreadcrumbItem[];
  navigation: {
    previous?: LessonNavLink;
    next?: LessonNavLink;
  };
};

export function toLessonConfig(lesson: Lesson): LessonConfig {
  return {
    title: lesson.title,
    description: lesson.description,
    levelNumber: lesson.levelNumber,
    level: lesson.difficulty,
    readingTime: lesson.readingTime,
    sections: lesson.sections.map(({ id, title }) => ({ id, title })),
    breadcrumb: lesson.breadcrumb,
    navigation: lesson.navigation,
  };
}
