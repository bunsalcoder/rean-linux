import type { Lesson } from "@/types/lesson";

export const automationFundamentalsLesson = {
  slug: "fundamentals",
  level: "automation",
  levelNumber: "06",
  difficulty: "Advanced",
  readingTime: "25–30 min read",
  title: "Automation Fundamentals",
  description:
    "Understand what automation means in Linux administration, when to automate, how tools differ, and how to design safe, idempotent, repeatable workflows — in a frontend-only lab.",
  seoTitle: "Automation Fundamentals — Linux Automation | Rean Linux",
  seoDescription:
    "Learn Linux automation fundamentals: when to automate, scripts vs scheduling vs configuration management vs CI/CD, idempotency, lifecycle, and safety — all simulated.",
  breadcrumb: [
    { label: "Learn", href: "/learn" },
    {
      label: "Linux Automation and DevOps Fundamentals",
      href: "/learn/automation",
    },
    { label: "Automation Fundamentals" },
  ],
  navigation: {
    previous: {
      label: "Linux Performance and Troubleshooting",
      href: "/learn/performance",
    },
    next: {
      label: "Advanced Bash Scripting",
      href: "/learn/automation/advanced-bash-scripting",
    },
  },
  intro: [
    {
      type: "paragraph",
      text: "Welcome to **Stage 06 — Linux Automation and DevOps Fundamentals**. After [Linux Performance and Troubleshooting](/learn/performance), you can investigate systems under load. This lesson builds an **automation mindset**: when to encode repetitive work, which tool families fit which jobs, and how to keep automation safe, repeatable, and recoverable.",
    },
    {
      type: "callout",
      title: "Learning safety",
      text: "Everything here is **simulated**. The app never runs real shell scripts, never touches cron or systemd on your host, never executes Ansible, Git, Docker, or CI/CD against real systems, and never accesses credentials or networks.",
    },
  ],
  sections: [
    {
      id: "what-is-automation",
      title: "What is automation?",
      blocks: [
        {
          type: "paragraph",
          text: "In Linux administration, **automation** means defining a **repeatable process** that a computer can execute consistently — instead of relying on people to remember and retype the same steps each time.",
        },
        {
          type: "paragraph",
          text: "Manual work is flexible but fragile: steps get skipped, options vary by operator, and knowledge lives in someone’s head. Automation captures the procedure so the same inputs tend to produce the same outcomes.",
        },
        {
          type: "heading",
          level: 3,
          text: "Everyday automation opportunities",
        },
        {
          type: "list",
          items: [
            "Generating a **daily system report** from metrics and logs",
            "Checking whether **important services** are running",
            "Verifying that **backups** completed and are restorable",
            "Creating **consistent user environments** for new accounts",
            "Deploying the **same application configuration** across multiple servers",
            "Running **scheduled maintenance** (cleanup, certificate checks, health probes)",
          ],
        },
        {
          type: "compare-grid",
          columns: [
            {
              title: "Manual repetition",
              blocks: [
                {
                  type: "list",
                  items: [
                    "Operator remembers the steps",
                    "Easy to skip a check under pressure",
                    "Hard to audit what changed",
                    "Does not scale to many hosts",
                  ],
                },
              ],
            },
            {
              title: "Defined process",
              blocks: [
                {
                  type: "list",
                  items: [
                    "Steps live in a script, playbook, or pipeline",
                    "Same sequence every run",
                    "Logs and version history support review",
                    "Can target inventories and schedules",
                  ],
                },
              ],
            },
          ],
        },
        {
          type: "callout",
          title: "Process first, tools second",
          text: "Good automation starts with a clear procedure. A fancy tool cannot fix an undefined task — it can only run confusion faster.",
        },
      ],
    },
    {
      id: "why-automate",
      title: "Why automate?",
      blocks: [
        {
          type: "paragraph",
          text: "Teams automate because humans are expensive at repetition — and inconsistent under fatigue. Well-designed automation pays off in several ways:",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Consistency",
              description:
                "The same procedure runs the same way on each target, reducing “works on my server” drift.",
            },
            {
              term: "Repeatability",
              description:
                "You can re-run the process after failures, retries, or new hosts without reinventing steps.",
            },
            {
              term: "Reduced human error",
              description:
                "Typos, missed flags, and forgotten verification steps are less likely when encoded carefully.",
            },
            {
              term: "Time savings",
              description:
                "Minutes saved per host become hours across fleets and weeks of operations.",
            },
            {
              term: "Scalability",
              description:
                "One well-scoped run can touch many systems — something manual SSH cannot match safely.",
            },
            {
              term: "Easier auditing",
              description:
                "Scripts, playbooks, pipelines, and logs show what was intended and what ran.",
            },
            {
              term: "Faster recovery",
              description:
                "Known-good automation (plus backups) shortens rebuild and rollback paths.",
            },
          ],
        },
        {
          type: "callout",
          title: "Automation amplifies mistakes",
          text: "A wrong `rm`, a bad inventory group, or a non-idempotent append can hit **every** host at once. Speed without validation is not an improvement — it is a larger blast radius.",
        },
      ],
    },
    {
      id: "when-to-automate",
      title: "When should you automate?",
      blocks: [
        {
          type: "paragraph",
          text: "Not every task deserves automation on day one. Evaluate the work before you encode it.",
        },
        {
          type: "heading",
          level: 3,
          text: "Good candidates",
        },
        {
          type: "list",
          items: [
            "**Repetitive** tasks you already perform the same way",
            "**Clearly defined** procedures with known steps",
            "Tasks with **predictable inputs and outputs**",
            "Work that must stay **consistent across multiple machines**",
            "Tasks that need **scheduled** execution",
          ],
        },
        {
          type: "heading",
          level: 3,
          text: "Poor candidates without safeguards",
        },
        {
          type: "list",
          items: [
            "**Unclear** procedures you have not performed successfully by hand",
            "Tasks requiring **subjective judgment** mid-flight",
            "**Destructive** actions without verification or backups",
            "Tasks with **unknown targets** (wrong host = wrong outcome)",
            "Actions involving **sensitive credentials** without proper secret controls",
          ],
        },
        {
          type: "table",
          caption: "Practical examples",
          headers: ["Situation", "Automate?", "Why"],
          rows: [
            [
              "Daily disk-usage report from a fixed command set",
              "Yes — script + schedule",
              "Repetitive, clear, predictable",
            ],
            [
              "One-off investigation of a novel outage",
              "Not yet",
              "Judgment and discovery come first",
            ],
            [
              "Ensure nginx config on ten app servers",
              "Yes — configuration management",
              "Consistency across an inventory",
            ],
            [
              "Delete “old” files when “old” is undefined",
              "No without rules",
              "Destructive + ambiguous scope",
            ],
          ],
        },
        {
          type: "exercise",
          id: "automation-fundamentals-decision-lab",
        },
      ],
    },
    {
      id: "types-of-tools",
      title: "Types of automation tools",
      blocks: [
        {
          type: "paragraph",
          text: "Stage 06 introduces several tool families. This lesson only sketches their roles — later lessons go deep on each one.",
        },
        {
          type: "table",
          caption: "Tool overview",
          headers: ["Tool", "Main purpose"],
          rows: [
            ["Bash", "Automate command sequences and scripts"],
            ["cron", "Schedule recurring tasks"],
            ["systemd timers", "Schedule tasks through systemd"],
            ["Ansible", "Manage configuration across systems"],
            ["Git", "Track and review configuration and code changes"],
            ["CI/CD", "Automate build, test, and deployment workflows"],
            ["Docker", "Package applications into containers"],
          ],
        },
        {
          type: "definitions",
          items: [
            {
              term: "Scripts (Bash)",
              description:
                "Encode a sequence of commands with logic, arguments, and exit handling — great for local or single-host procedures.",
            },
            {
              term: "Scheduling (cron / timers)",
              description:
                "Run trusted jobs on a clock or calendar without waiting for a human to remember.",
            },
            {
              term: "Configuration management",
              description:
                "Describe and enforce desired host state across an inventory (packages, files, services).",
            },
            {
              term: "Orchestration",
              description:
                "Coordinate multi-step workflows across systems — order, dependencies, and rollouts.",
            },
            {
              term: "CI/CD",
              description:
                "Automate software delivery: build, test, and promote artifacts through environments.",
            },
          ],
        },
        {
          type: "note",
          text: "You will practice Bash, scheduling, Ansible, Git, CI/CD, and Docker in later Stage 06 lessons — always in safe frontend simulations.",
        },
      ],
    },
    {
      id: "imperative-vs-declarative",
      title: "Imperative vs declarative automation",
      blocks: [
        {
          type: "paragraph",
          text: "Two complementary styles show up everywhere in automation:",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Imperative",
              description:
                "Describe the **steps** required: enable the service, then start it, then reload the proxy.",
            },
            {
              term: "Declarative",
              description:
                "Describe the **desired final state**: the service should be enabled and running — the tool figures out what to change.",
            },
          ],
        },
        {
          type: "heading",
          level: 3,
          text: "Example: ensure a fictional service is enabled",
        },
        {
          type: "compare-grid",
          columns: [
            {
              title: "Imperative (steps)",
              blocks: [
                {
                  type: "code",
                  title: "Bash-style thinking",
                  code: "systemctl enable report-agent\nsystemctl start report-agent\nsystemctl is-enabled report-agent",
                },
                {
                  type: "paragraph",
                  text: "You spell out **what to run**. Re-running may repeat work or fail if state already matches — unless you add checks.",
                },
              ],
            },
            {
              title: "Declarative (desired state)",
              blocks: [
                {
                  type: "code",
                  title: "Desired-state thinking",
                  language: "yaml",
                  code: "# Conceptual — not real Ansible execution\n- name: report agent enabled\n  service:\n    name: report-agent\n    enabled: true\n    state: started",
                },
                {
                  type: "paragraph",
                  text: "You declare **what should be true**. A mature tool converges toward that state and reports whether anything changed.",
                },
              ],
            },
          ],
        },
        {
          type: "callout",
          title: "Both styles matter",
          text: "Bash scripts are often imperative. Configuration management and many cloud APIs lean declarative. Pipelines mix both: declarative stage graphs with imperative build scripts inside.",
        },
      ],
    },
    {
      id: "idempotency",
      title: "Idempotency",
      blocks: [
        {
          type: "paragraph",
          text: "An **idempotent** operation can be applied **multiple times** while preserving the same intended result. Retries, re-runs, and schedule overlaps become safer when automation is idempotent.",
        },
        {
          type: "heading",
          level: 3,
          text: "Idempotent patterns",
        },
        {
          type: "list",
          items: [
            "**Ensure a directory exists** (`mkdir -p` style) — already present is success, not an error",
            "**Ensure a service is enabled** — enabling an already-enabled unit should not break anything",
            "**Ensure a configuration value** — set key=`required` after checking current state",
          ],
        },
        {
          type: "heading",
          level: 3,
          text: "Non-idempotent traps",
        },
        {
          type: "list",
          items: [
            "**Appending** the same line on every run → duplicates accumulate",
            "**Creating** a record every time without an existence check → duplicates",
            "**Incrementing** a counter or version blindly → values drift upward unintentionally",
          ],
        },
        {
          type: "callout",
          title: "Why idempotency matters",
          text: "Schedulers retry. Operators re-run. Networks flap mid-apply. Idempotent automation treats “already correct” as success — so a second execution does not invent new damage.",
        },
        {
          type: "exercise",
          id: "automation-fundamentals-idempotency-lab",
        },
      ],
    },
    {
      id: "automation-lifecycle",
      title: "The automation lifecycle",
      blocks: [
        {
          type: "paragraph",
          text: "Treat every automation run as a small change-management workflow — even in a lab:",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Define** the goal and success criteria",
            "**Inspect** the current state",
            "**Plan** the required changes",
            "**Validate** the plan (dry-run, review, scope check)",
            "**Apply** the changes",
            "**Verify** the final state with independent checks",
            "**Record** the result for audit and learning",
            "**Recover or roll back** if verification fails",
          ],
        },
        {
          type: "callout",
          title: "Skipping Validate or Verify is risky",
          text: "Validate catches wrong hosts and destructive steps **before** Apply. Verify catches “exit code 0 but service still down” **after** Apply. Skipping either turns automation into hope.",
        },
        {
          type: "exercise",
          id: "automation-fundamentals-workflow",
        },
      ],
    },
    {
      id: "automation-safety",
      title: "Automation safety",
      blocks: [
        {
          type: "paragraph",
          text: "Automation should **never** be trusted simply because it runs without a human watching. Design for least harm:",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Least privilege",
              description:
                "Grant only the permissions the job needs — not blanket root everywhere.",
            },
            {
              term: "Dry-run / check mode",
              description:
                "Preview what would change before applying, when the tool supports it.",
            },
            {
              term: "Scope limitations",
              description:
                "Limit inventories, hosts, and paths so a mistake cannot sweep the whole estate.",
            },
            {
              term: "Backups before risky changes",
              description:
                "Capture a restore point before destructive or hard-to-reverse edits.",
            },
            {
              term: "Input validation",
              description:
                "Reject empty hosts, unexpected paths, and malformed arguments early.",
            },
            {
              term: "Secret protection",
              description:
                "Keep credentials out of repos and logs; use proper secret stores and rotation.",
            },
            {
              term: "Logging and auditability",
              description: "Record who/what/when so incidents are explainable.",
            },
            {
              term: "Human approval",
              description:
                "Require review for sensitive production changes and high-blast-radius jobs.",
            },
            {
              term: "Rollback planning",
              description:
                "Know how to undo before you apply — previous version, prior config, traffic shift.",
            },
          ],
        },
        {
          type: "callout",
          title: "Unattended ≠ safe",
          text: "A silent cron job can fail every night for a month. Pair schedules with logging, monitoring, and alerts — observability is part of automation design.",
        },
      ],
    },
    {
      id: "simulator",
      title: "Introductory command simulator",
      blocks: [
        {
          type: "paragraph",
          text: "Explore a few **fictional** command outputs that hint at the tooling you will study later. Every response is generated in browser memory — nothing runs on your machine.",
        },
        {
          type: "table",
          caption: "Suggested commands in this lab",
          headers: ["Command", "What you will see (simulated)"],
          rows: [
            ["`whoami` / `id`", "Fictional learner identity"],
            ["`date` / `uptime`", "Fictional clock and uptime"],
            ["`systemctl status`", "Fictional report-agent service"],
            ["`crontab -l`", "Fictional scheduled jobs"],
            ["`git status`", "Fictional automation repo status"],
            ["`ansible --version`", "Fictional Ansible version banner"],
          ],
        },
        {
          type: "terminal",
          preset: "automation-fundamentals",
          suggestions: [
            { command: "whoami", label: "whoami" },
            { command: "id", label: "id" },
            { command: "date", label: "date" },
            { command: "uptime", label: "uptime" },
            { command: "systemctl status", label: "systemctl status" },
            { command: "crontab -l", label: "crontab -l" },
            { command: "git status", label: "git status" },
            { command: "ansible --version", label: "ansible --version" },
            { command: "help", label: "help" },
          ],
          suggestionsLabel: "Automation intro commands",
        },
      ],
    },
    {
      id: "knowledge-check",
      title: "Knowledge check",
      blocks: [
        {
          type: "paragraph",
          text: "Check your understanding of automation fundamentals, tool selection, idempotency, lifecycle, and safety.",
        },
        {
          type: "exercise",
          id: "automation-fundamentals-quiz",
        },
      ],
    },
    {
      id: "summary",
      title: "Summary",
      blocks: [
        {
          type: "paragraph",
          text: "You should now have a foundation for Linux automation and DevOps thinking:",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Explain automation as a **defined, repeatable process**",
            "Weigh benefits (consistency, scale, auditability) against **amplified mistakes**",
            "Decide **when** a task is ready to automate — and when judgment must come first",
            "Distinguish scripts, scheduling, configuration management, orchestration, and CI/CD",
            "Contrast **imperative** steps with **declarative** desired state",
            "Recognize **idempotent** ensure-style operations versus duplicate-creating ones",
            "Follow Define → Inspect → Plan → Validate → Apply → Verify → Report (+ recover)",
            "Apply safety practices: least privilege, dry-run, scope, backups, secrets, logging, approval, rollback",
          ],
        },
        {
          type: "callout",
          title: "Next up",
          text: "Next: [Advanced Bash Scripting](/learn/automation/advanced-bash-scripting) — structure, functions, arguments, and reusable scripts that become the building blocks of later automation.",
        },
      ],
    },
  ],
} as const satisfies Lesson;
