import type { LessonStatus } from "@/types/lesson";

export const AUTOMATION_LESSON_SLUGS = [
  "fundamentals",
  "advanced-bash-scripting",
  "bash-error-handling",
  "task-scheduling",
  "configuration-management",
  "ansible-fundamentals",
  "ansible-playbooks",
  "git-workflows",
  "cicd-fundamentals",
  "docker-automation",
  "deployment-automation",
  "challenge",
] as const;

export type AutomationLessonSlug = (typeof AUTOMATION_LESSON_SLUGS)[number];

export type AutomationLesson = {
  number: number;
  slug: AutomationLessonSlug;
  title: string;
  description: string;
  duration: string;
  difficulty: string;
  status: LessonStatus;
  topics: readonly string[];
  /** Planned learning outcomes — shown when the lesson is implemented. */
  objectives: readonly string[];
  /** Planned lesson route — omitted from links while status is coming-soon. */
  href?: `/learn/automation/${AutomationLessonSlug}`;
};

export const automationPath = {
  slug: "automation",
  number: 6,
  eyebrow: "STAGE 06",
  title: "Linux Automation and DevOps Fundamentals",
  badge: "ADVANCED",
  description:
    "Learn how to automate Linux administration tasks and understand the tools and workflows commonly used in DevOps environments — through practical exercises and safe frontend simulations.",
  level: "Advanced",
  lessonCount: 12,
  estimatedTime: "About 5–8 hours",
  status: "available" as const satisfies LessonStatus,
  seoTitle: "Linux Automation and DevOps Fundamentals — Rean Linux",
  seoDescription:
    "Learn Linux automation and DevOps fundamentals: Bash scripting, scheduling, configuration management, Ansible, Git workflows, CI/CD, Docker, and deployment — in safe frontend simulations.",
} as const;

export const automationLessons: readonly AutomationLesson[] = [
  {
    number: 1,
    slug: "fundamentals",
    title: "Automation Fundamentals",
    description:
      "Understand what automation means in Linux administration, when to automate, and how to choose safe, reliable approaches.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "available",
    // href omitted until lesson content is implemented — Available badge only.
    topics: [
      "Automation opportunities",
      "Manual vs automated",
      "Idempotency",
      "Reliability",
      "Repeatability",
      "Automation risks",
      "Tool selection",
    ],
    objectives: [
      "Explain what automation means for Linux administration",
      "Identify repetitive tasks that are good automation candidates",
      "Describe idempotency, reliability, and repeatability",
      "Recognize automation risks and choose appropriate safeguards",
    ],
  },
  {
    number: 2,
    slug: "advanced-bash-scripting",
    title: "Advanced Bash Scripting",
    description:
      "Build reusable Bash scripts with solid structure, functions, arguments, and control flow.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "coming-soon",
    href: "/learn/automation/advanced-bash-scripting",
    topics: [
      "Script structure",
      "Variables and arrays",
      "Functions",
      "Arguments",
      "Exit codes",
      "Conditionals",
      "Loops",
      "Input handling",
      "Reusable scripts",
    ],
    objectives: [
      "Structure Bash scripts with clear sections and reusable functions",
      "Handle arguments, exit codes, conditionals, and loops correctly",
      "Write scripts that can be reused across common admin tasks",
    ],
  },
  {
    number: 3,
    slug: "bash-error-handling",
    title: "Bash Error Handling and Reliability",
    description:
      "Make scripts safer with validation, logging, traps, debugging, and defensive patterns.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "coming-soon",
    href: "/learn/automation/bash-error-handling",
    topics: [
      "Exit status",
      "Error handling",
      "Input validation",
      "Defensive scripting",
      "Logging",
      "Debugging",
      "Traps and cleanup",
      "Reliable patterns",
    ],
    objectives: [
      "Use exit status and error handling to fail safely",
      "Validate inputs and clean up with traps",
      "Apply logging and debugging patterns for reliable automation",
    ],
  },
  {
    number: 4,
    slug: "task-scheduling",
    title: "Task Scheduling and Automation",
    description:
      "Automate recurring work with cron and systemd timers, including logging and failure detection.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "coming-soon",
    href: "/learn/automation/task-scheduling",
    topics: [
      "Cron",
      "Systemd timers",
      "Scheduled scripts",
      "Job environments",
      "Logging",
      "Failure detection",
      "Cron vs timers",
    ],
    objectives: [
      "Schedule scripts with cron and systemd timers",
      "Account for job environments, logging, and failure detection",
      "Choose between cron and systemd timers for a given task",
    ],
  },
  {
    number: 5,
    slug: "configuration-management",
    title: "Configuration Management Fundamentals",
    description:
      "Learn desired state, idempotency, drift, and declarative versus imperative approaches.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "coming-soon",
    href: "/learn/automation/configuration-management",
    topics: [
      "Desired state",
      "Idempotent operations",
      "Declarative vs imperative",
      "Configuration drift",
      "Inventory",
      "Environments",
      "CM workflows",
    ],
    objectives: [
      "Explain desired state and configuration drift",
      "Compare declarative and imperative automation styles",
      "Describe inventory, environments, and CM workflows",
    ],
  },
  {
    number: 6,
    slug: "ansible-fundamentals",
    title: "Ansible Fundamentals",
    description:
      "Explore Ansible architecture, inventory, modules, ad hoc commands, and playbook basics — all simulated.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "coming-soon",
    href: "/learn/automation/ansible-fundamentals",
    topics: [
      "Ansible architecture",
      "Control and managed nodes",
      "Inventory",
      "Modules",
      "Ad hoc commands",
      "Playbooks",
      "YAML",
      "Execution concepts",
    ],
    objectives: [
      "Describe Ansible control nodes, managed nodes, and inventory",
      "Explain modules, ad hoc commands, and playbook execution",
      "Read YAML playbook structure in a simulated lab",
    ],
  },
  {
    number: 7,
    slug: "ansible-playbooks",
    title: "Ansible Playbooks and Roles",
    description:
      "Build reusable automation with tasks, handlers, variables, facts, templates, and roles.",
    duration: "30–40 min",
    difficulty: "Advanced",
    status: "coming-soon",
    href: "/learn/automation/ansible-playbooks",
    topics: [
      "Playbook structure",
      "Tasks and handlers",
      "Variables",
      "Facts",
      "Templates",
      "Conditionals and loops",
      "Roles",
      "Reusable automation",
    ],
    objectives: [
      "Structure playbooks with tasks, handlers, and variables",
      "Use facts, templates, conditionals, and loops effectively",
      "Organize reusable automation with roles",
    ],
  },
  {
    number: 8,
    slug: "git-workflows",
    title: "Git for Linux and DevOps Workflows",
    description:
      "Use Git for configuration versioning, infrastructure-as-code, and operational collaboration.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "coming-soon",
    href: "/learn/automation/git-workflows",
    topics: [
      "Git fundamentals",
      "Repository structure",
      "Commits and branches",
      "Merge workflows",
      "Configuration versioning",
      "IaC version control",
      "Change review",
      "Operational collaboration",
    ],
    objectives: [
      "Apply Git fundamentals to operational repositories",
      "Version configuration and infrastructure-as-code safely",
      "Describe change review and collaboration workflows",
    ],
  },
  {
    number: 9,
    slug: "cicd-fundamentals",
    title: "CI/CD Fundamentals",
    description:
      "Understand continuous integration and delivery: pipelines, artifacts, environments, secrets, and rollback.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "coming-soon",
    href: "/learn/automation/cicd-fundamentals",
    topics: [
      "Continuous integration",
      "Continuous delivery",
      "Pipeline stages",
      "Build test deploy",
      "Artifacts",
      "Environment separation",
      "Secrets concepts",
      "Validation and rollback",
    ],
    objectives: [
      "Explain CI, CD, and common pipeline stages",
      "Describe artifacts, environment separation, and secrets concepts",
      "Outline deployment validation and rollback practices",
    ],
  },
  {
    number: 10,
    slug: "docker-automation",
    title: "Docker and Container Automation",
    description:
      "Learn container fundamentals, Dockerfiles, lifecycle, volumes, networking concepts, and automation workflows — simulated only.",
    duration: "30–40 min",
    difficulty: "Advanced",
    status: "coming-soon",
    href: "/learn/automation/docker-automation",
    topics: [
      "Container fundamentals",
      "Images and containers",
      "Dockerfiles",
      "Container lifecycle",
      "Environment variables",
      "Volumes and networking",
      "Container logs",
      "Automation workflows",
    ],
    objectives: [
      "Explain images, containers, and Dockerfile basics",
      "Describe lifecycle, env vars, volumes, and networking concepts",
      "Outline container automation workflows in simulation",
    ],
  },
  {
    number: 11,
    slug: "deployment-automation",
    title: "Deployment Automation and Operations",
    description:
      "Manage releases with rolling and blue-green strategies, health checks, rollback, and post-deploy verification.",
    duration: "30–40 min",
    difficulty: "Advanced",
    status: "coming-soon",
    href: "/learn/automation/deployment-automation",
    topics: [
      "Deployment strategies",
      "Release automation",
      "Environment configuration",
      "Rolling deployments",
      "Blue-green deployments",
      "Health checks",
      "Rollback",
      "Post-deploy verification",
      "Operational safety",
    ],
    objectives: [
      "Compare rolling and blue-green deployment strategies",
      "Describe health checks, rollback, and verification steps",
      "Apply operational safety practices to automated releases",
    ],
  },
  {
    number: 12,
    slug: "challenge",
    title: "Linux Automation and DevOps Challenge",
    description:
      "Demonstrate integrated automation skills across scripting, scheduling, Ansible, Git, CI/CD, containers, and safe deployment.",
    duration: "40–50 min",
    difficulty: "Advanced",
    status: "coming-soon",
    href: "/learn/automation/challenge",
    topics: [
      "Integrated scenarios",
      "Bash scripting",
      "Scheduling",
      "Configuration management",
      "Ansible",
      "Git workflows",
      "CI/CD",
      "Docker automation",
      "Deployment and rollback",
      "Automation safety",
    ],
    objectives: [
      "Complete integrated automation scenarios end to end",
      "Combine Bash, scheduling, Ansible, Git, CI/CD, and containers",
      "Demonstrate safe deployment, rollback, and reliability practices",
    ],
  },
];
