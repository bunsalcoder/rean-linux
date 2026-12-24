import type { Lesson } from "@/types/lesson";

export const configurationManagementLesson = {
  slug: "configuration-management",
  level: "automation",
  levelNumber: "06",
  difficulty: "Advanced",
  readingTime: "25–30 min read",
  title: "Configuration Management Fundamentals",
  description:
    "Learn desired state, configuration drift, declarative configuration, inventory, and safe configuration-management workflows — in a frontend-only lab.",
  seoTitle:
    "Configuration Management Fundamentals — Linux Automation | Rean Linux",
  seoDescription:
    "Learn configuration management fundamentals: desired versus actual state, drift, declarative configuration, idempotency, inventory, variables, and workflows — all simulated.",
  breadcrumb: [
    { label: "Learn", href: "/learn" },
    {
      label: "Linux Automation and DevOps Fundamentals",
      href: "/learn/automation",
    },
    { label: "Configuration Management Fundamentals" },
  ],
  navigation: {
    previous: {
      label: "Task Scheduling and Automation",
      href: "/learn/automation/task-scheduling",
    },
    next: {
      label: "Ansible Fundamentals",
      href: "/learn/automation/ansible-fundamentals",
      unavailable: true,
    },
  },
  intro: [
    {
      type: "paragraph",
      text: "In [Task Scheduling and Automation](/learn/automation/task-scheduling) you learned how Linux starts recurring work. This lesson shows how teams keep **many systems configured the same way** — by describing the intended result, comparing it with reality, and correcting drift.",
    },
    {
      type: "callout",
      title: "Learning safety",
      text: "Everything here is **simulated**. The app never connects to servers, never runs Ansible or other configuration tools, never executes shell commands, and never reads or changes real packages, services, firewalls, or files.",
    },
  ],
  sections: [
    {
      id: "what-is-configuration-management",
      title: "What is configuration management?",
      blocks: [
        {
          type: "paragraph",
          text: "**Configuration management** is the practice of defining, maintaining, and enforcing consistent system configurations. Instead of treating each host as a unique snowflake, you describe how systems should look and keep checking that they still match.",
        },
        {
          type: "paragraph",
          text: "On Linux systems, that work commonly includes:",
        },
        {
          type: "list",
          items: [
            "Ensuring required packages are installed.",
            "Ensuring services are enabled and in the intended running state.",
            "Managing configuration files and their versions.",
            "Creating required users and groups.",
            "Applying security policies such as firewall rules.",
            "Maintaining consistent environments across servers.",
          ],
        },
        {
          type: "compare-grid",
          columns: [
            {
              title: "A few servers",
              blocks: [
                {
                  type: "paragraph",
                  text: "An operator can log in, install a package, edit a file, and remember the change. The risk is still real, but the number of hosts is small enough to inspect by hand.",
                },
              ],
            },
            {
              title: "A growing fleet",
              blocks: [
                {
                  type: "paragraph",
                  text: "The same manual steps must be repeated on every web, database, and application host. One forgotten service, one emergency edit, or one different install procedure creates inconsistency that is hard to see.",
                },
              ],
            },
          ],
        },
        {
          type: "callout",
          title: "Scale exposes inconsistency",
          text: "Manually configuring every server becomes difficult because people forget steps, environments diverge, and nobody can easily answer “what should this host look like right now?”",
        },
      ],
    },
    {
      id: "desired-versus-actual-state",
      title: "Desired state vs actual state",
      blocks: [
        {
          type: "paragraph",
          text: "Two ideas sit at the center of configuration management:",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Desired state",
              description:
                "How the system **should** be configured: packages present, services enabled, files at the intended version, policy applied.",
            },
            {
              term: "Actual state",
              description:
                "How the system **is** configured right now, including any manual edits, missing agents, or unfinished updates.",
            },
          ],
        },
        {
          type: "paragraph",
          text: "A configuration management process compares those two views and identifies the required changes. The goal is to bring actual state into alignment with desired state.",
        },
        {
          type: "table",
          caption: "Fictional server comparison",
          headers: ["Setting", "Desired state", "Actual state"],
          rows: [
            ["Web server package", "Installed", "Installed"],
            ["Web service", "Enabled", "Disabled"],
            ["Firewall policy", "Enabled", "Enabled"],
            ["Application config", "Version 3", "Version 2"],
            ["Monitoring agent", "Installed", "Missing"],
          ],
        },
        {
          type: "paragraph",
          text: "In this fictional example, the package and firewall already match. The service, config version, and monitoring agent do not. Those three differences are the work that still needs to happen.",
        },
        {
          type: "exercise",
          id: "configuration-management-desired-state-lab",
        },
      ],
    },
    {
      id: "configuration-drift",
      title: "Configuration drift",
      blocks: [
        {
          type: "paragraph",
          text: "**Configuration drift** is the gradual difference between intended configuration and actual system configuration. A host can start aligned and later diverge without anyone updating the intended design.",
        },
        {
          type: "paragraph",
          text: "Common causes include:",
        },
        {
          type: "list",
          items: [
            "Manual changes made during troubleshooting.",
            "Inconsistent deployments across hosts.",
            "Forgotten updates after a package or config release.",
            "Different installation procedures used by different people.",
            "Emergency fixes that never return to the intended configuration.",
            "Environment-specific modifications that were never recorded.",
          ],
        },
        {
          type: "paragraph",
          text: "Drift creates operational and security risks. A disabled service can cause an outage. A missing monitoring agent hides failures. A weakened firewall or outdated config can leave a host exposed. Two supposedly identical servers can behave differently during an incident.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Detect** drift by comparing desired and actual state.",
            "**Investigate** why the difference appeared.",
            "**Correct** the host, or update desired state through a reviewed change.",
            "**Prevent** repeat drift with fewer unmanaged edits and regular comparison.",
          ],
        },
        {
          type: "exercise",
          id: "configuration-management-drift-investigation",
        },
      ],
    },
    {
      id: "declarative-configuration",
      title: "Declarative configuration",
      blocks: [
        {
          type: "paragraph",
          text: "Automation can describe work in two styles.",
        },
        {
          type: "heading",
          level: 3,
          text: "Imperative approach",
        },
        {
          type: "paragraph",
          text: "An imperative procedure lists the operations to perform:",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Install a package.",
            "Enable a service.",
            "Start a service.",
            "Update a configuration file.",
          ],
        },
        {
          type: "paragraph",
          text: "That sequence is useful when you must control order. It also requires the author to remember every step and to decide what to do if some steps are already complete.",
        },
        {
          type: "heading",
          level: 3,
          text: "Declarative approach",
        },
        {
          type: "paragraph",
          text: "A declarative description expresses the **desired result**. The following YAML is **illustrative configuration, not an executable playbook**:",
        },
        {
          type: "code",
          language: "yaml",
          title: "Illustrative desired state — not an executable playbook",
          code: `package:
  name: fictional-web-server
  state: present

service:
  name: fictional-web-service
  enabled: true
  state: running`,
        },
        {
          type: "paragraph",
          text: "The learner does not have to spell out every operation. A configuration management tool can compare this result with actual state and decide whether install, enable, start, or no action is required.",
        },
        {
          type: "exercise",
          id: "configuration-management-declarative-builder",
        },
      ],
    },
    {
      id: "idempotency-and-repeatability",
      title: "Idempotency and repeatability",
      blocks: [
        {
          type: "paragraph",
          text: "[Automation Fundamentals](/learn/automation/fundamentals) introduced **idempotency**: repeating a safe operation should not keep changing a system that is already correct. Configuration management depends on that property.",
        },
        {
          type: "list",
          items: [
            "**First application** — compare states and make the required corrective changes.",
            "**Subsequent application** — compare again after the host is aligned.",
            "**Already-correct state** — a repeated apply should report no unnecessary changes.",
            "**Drift detection** — if someone later disables a service or edits a file, the comparison fails again.",
            "**Corrective changes** — the next apply restores desired state, then later repeats become no-ops.",
          ],
        },
        {
          type: "paragraph",
          text: "Idempotency makes configuration management safer and more predictable. Retries, scheduled enforcement, and recovery runs can re-apply the same description without stacking duplicate edits.",
        },
        {
          type: "exercise",
          id: "configuration-management-idempotency-simulator",
        },
      ],
    },
    {
      id: "inventory-and-grouping",
      title: "Inventory and grouping",
      blocks: [
        {
          type: "paragraph",
          text: "Configuration management needs a structured list of the systems it manages. That list is an **inventory**.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Host inventory",
              description:
                "The set of managed systems, each with a stable fictional name such as `web-01` or `db-01`.",
            },
            {
              term: "Groups",
              description:
                "Collections of hosts that share a role, such as web servers, database servers, or application servers.",
            },
            {
              term: "Group variables",
              description:
                "Settings that apply to every member of a group, such as a shared service name or package set.",
            },
            {
              term: "Environment separation",
              description:
                "Development, staging, and production stay distinct so a test value cannot silently become a production value.",
            },
            {
              term: "Naming conventions",
              description:
                "Predictable names make targeting and review easier: role plus number, or environment plus role.",
            },
          ],
        },
        {
          type: "paragraph",
          text: "A small fictional inventory might look like this. These names are examples only — this lesson never connects to real hosts:",
        },
        {
          type: "code",
          language: "ini",
          title: "Fictional inventory example",
          code: `[web]
web-01
web-02

[database]
db-01

[development]
dev-01

[production]
web-01
web-02
db-01`,
        },
        {
          type: "paragraph",
          text: "Inventory is a structured representation of managed systems. Groups let you apply web settings to web servers and production settings to production servers without listing every combination by hand.",
        },
        {
          type: "exercise",
          id: "configuration-management-inventory-lab",
        },
      ],
    },
    {
      id: "variables-and-templates",
      title: "Variables and templates",
      blocks: [
        {
          type: "paragraph",
          text: "Reusable **variables** and **templates** keep one configuration shape while allowing environment-specific values.",
        },
        {
          type: "list",
          items: [
            "Application port",
            "Environment name",
            "Package version",
            "Service name",
            "Configuration paths",
          ],
        },
        {
          type: "paragraph",
          text: "The same template can produce different fictional files:",
        },
        {
          type: "compare-grid",
          columns: [
            {
              title: "Development",
              blocks: [
                {
                  type: "code",
                  language: "text",
                  title: "Rendered development config",
                  code: `environment = development
listen_port = 8080
log_level = debug
debug = true`,
                },
              ],
            },
            {
              title: "Production",
              blocks: [
                {
                  type: "code",
                  language: "text",
                  title: "Rendered production config",
                  code: `environment = production
listen_port = 443
log_level = warn
debug = false`,
                },
              ],
            },
          ],
        },
        {
          type: "callout",
          title: "Do not hardcode secrets",
          text: "Passwords, API keys, and tokens should not be written into configuration files or templates. Use a placeholder and a secret store. This lesson never reads real credentials.",
        },
      ],
    },
    {
      id: "configuration-management-workflow",
      title: "Configuration management workflow",
      blocks: [
        {
          type: "paragraph",
          text: "A careful configuration-management lifecycle looks like this:",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Define desired state.",
            "Organize inventory.",
            "Define reusable variables.",
            "Validate configuration.",
            "Preview proposed changes.",
            "Apply configuration.",
            "Verify actual state.",
            "Detect and correct drift.",
          ],
        },
        {
          type: "callout",
          title: "Review before apply",
          text: "Preview is the chance to notice an unexpected package removal, a wrong environment, or a host that would change when it should already be correct. Applying without review turns a small description error into a fleet-wide incident.",
        },
        {
          type: "exercise",
          id: "configuration-management-workflow",
        },
      ],
    },
    {
      id: "versus-other-automation",
      title: "Configuration management vs other automation",
      blocks: [
        {
          type: "paragraph",
          text: "Configuration management is one automation style. Other tools remain useful, and they often work together.",
        },
        {
          type: "table",
          caption: "When each automation style is appropriate",
          headers: ["Approach", "Best fit", "How it can work with CM"],
          rows: [
            [
              "Bash scripting",
              "A custom procedure, report, or glue task on a known host",
              "A script can prepare data; CM still enforces the lasting host configuration",
            ],
            [
              "Task scheduling",
              "Starting a known job at a calendar time",
              "A schedule can trigger a later comparison or report; it does not itself define desired state",
            ],
            [
              "Configuration management",
              "Keeping packages, services, files, and policy aligned across hosts",
              "This is the tool for desired state, inventory, and drift correction",
            ],
            [
              "Orchestration",
              "Coordinating multi-step work across systems, such as rolling restarts",
              "Orchestration can sequence a CM apply with health checks and traffic shifts",
            ],
            [
              "CI/CD",
              "Building, testing, and delivering application changes",
              "A pipeline can validate configuration and then hand a reviewed apply to CM",
            ],
          ],
        },
        {
          type: "paragraph",
          text: "Use a script when the work is a procedure. Use a schedule when the work must start on time. Use configuration management when many hosts must remain in a described state. Use orchestration when several systems must change in order. Use CI/CD when application delivery needs tests and promotion. Later lessons introduce Ansible as one configuration-management tool — this lesson stays at the conceptual level.",
        },
      ],
    },
    {
      id: "simulator",
      title: "Simulated terminal",
      blocks: [
        {
          type: "paragraph",
          text: "Try a few **predefined** fictional commands. Every response is generated in browser memory. This terminal is a learning simulator — it does not inspect your machine, start services, or install packages.",
        },
        {
          type: "table",
          caption: "Suggested commands in this lab",
          headers: ["Command", "What you will see (simulated)"],
          rows: [
            ["`hostname`", "The fictional lab hostname"],
            ["`cat /etc/os-release`", "Fictional OS identity"],
            [
              "`systemctl status fictional-service`",
              "A fictional service that currently shows drift",
            ],
            [
              "`apt list --installed`",
              "Fictional installed packages, with a missing monitoring agent",
            ],
          ],
        },
        {
          type: "terminal",
          preset: "configuration-management",
          suggestions: [
            { command: "hostname", label: "hostname" },
            { command: "cat /etc/os-release", label: "cat /etc/os-release" },
            {
              command: "systemctl status fictional-service",
              label: "systemctl status fictional-service",
            },
            { command: "apt list --installed", label: "apt list --installed" },
            { command: "help", label: "help" },
          ],
          suggestionsLabel: "Configuration management lab commands",
        },
      ],
    },
    {
      id: "knowledge-check",
      title: "Knowledge check",
      blocks: [
        {
          type: "paragraph",
          text: "Check your understanding of configuration management, desired versus actual state, drift, declarative configuration, idempotency, inventory, grouping, variables, templates, secrets, and workflows.",
        },
        {
          type: "exercise",
          id: "configuration-management-quiz",
        },
      ],
    },
    {
      id: "summary",
      title: "Summary",
      blocks: [
        {
          type: "paragraph",
          text: "You should now be able to reason about configuration management before using a specific tool:",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Explain configuration management as defining and enforcing consistent system configuration",
            "Compare desired state with actual state and identify required changes",
            "Describe configuration drift, its causes, and how to detect, investigate, correct, and prevent it",
            "Contrast imperative procedures with declarative desired-state descriptions",
            "Explain why repeated applies should be idempotent",
            "Organize fictional hosts with inventory, groups, and environment separation",
            "Use variables and templates without hardcoding secrets",
            "Follow a workflow that validates and previews changes before apply",
            "Choose when scripting, scheduling, configuration management, orchestration, or CI/CD is the better fit",
          ],
        },
        {
          type: "callout",
          title: "Next up",
          text: "Next: **Ansible Fundamentals** (coming soon) — architecture, inventory, modules, and playbook basics, all simulated.",
        },
      ],
    },
  ],
} as const satisfies Lesson;
