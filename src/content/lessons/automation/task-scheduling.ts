import type { Lesson } from "@/types/lesson";

export const taskSchedulingLesson = {
  slug: "task-scheduling",
  level: "automation",
  levelNumber: "06",
  difficulty: "Advanced",
  readingTime: "30–40 min read",
  title: "Task Scheduling and Automation",
  description:
    "Learn how Linux schedules recurring work with cron and systemd timers, how to read cron expressions, and how to monitor jobs safely — in a frontend-only lab.",
  seoTitle: "Task Scheduling and Automation — Linux Automation | Rean Linux",
  seoDescription:
    "Learn Linux task scheduling: cron, crontab syntax, systemd timers, job reliability, and monitoring — all simulated, with no real scheduled tasks.",
  breadcrumb: [
    { label: "Learn", href: "/learn" },
    {
      label: "Linux Automation and DevOps Fundamentals",
      href: "/learn/automation",
    },
    { label: "Task Scheduling and Automation" },
  ],
  navigation: {
    previous: {
      label: "Bash Error Handling and Reliability",
      href: "/learn/automation/bash-error-handling",
    },
    next: {
      label: "Configuration Management Fundamentals",
      href: "/learn/automation/configuration-management",
    },
  },
  intro: [
    {
      type: "paragraph",
      text: "In [Bash Error Handling and Reliability](/learn/automation/bash-error-handling) you designed scripts that fail clearly. This lesson shows how Linux **starts those scripts on a schedule**, how to read the schedule, and how to tell whether the job actually succeeded.",
    },
    {
      type: "callout",
      title: "Learning safety",
      text: "Everything here is **simulated**. The app never creates cron jobs, never edits a real crontab, never starts systemd timers, never reads host logs, and never uses your system clock as a scheduling engine.",
    },
  ],
  sections: [
    {
      id: "why-schedule-tasks",
      title: "Why schedule tasks?",
      blocks: [
        {
          type: "paragraph",
          text: "Scheduled tasks support **routine administration**. The work is predictable, it repeats, and it should not depend on someone remembering to type the same command every morning.",
        },
        {
          type: "list",
          items: [
            "Generate daily system reports.",
            "Verify backup results.",
            "Check service health.",
            "Clean up fictional temporary application data.",
            "Generate weekly usage summaries.",
            "Run routine maintenance checks.",
          ],
        },
        {
          type: "compare-grid",
          columns: [
            {
              title: "Manual run",
              blocks: [
                {
                  type: "paragraph",
                  text: "An operator starts the task, watches the output, and decides what to do next. This is useful for one-time diagnostics and for work that needs judgment.",
                },
              ],
            },
            {
              title: "Scheduled trigger",
              blocks: [
                {
                  type: "paragraph",
                  text: "A scheduler starts the same task at a planned time. The operator reviews logs and status later. The schedule does **not** replace monitoring.",
                },
              ],
            },
          ],
        },
        {
          type: "callout",
          title: "Schedule is not success",
          text: "Creating a schedule only plans a start time. You still need to confirm that the job ran, how long it took, and whether it exited successfully.",
        },
      ],
    },
    {
      id: "introduction-to-cron",
      title: "Introduction to cron",
      blocks: [
        {
          type: "paragraph",
          text: "**cron** is a time-based job scheduler. A background **cron daemon** wakes regularly, reads schedule tables, and starts matching commands.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Cron daemon",
              description:
                "The service that evaluates schedules and launches jobs. If it is stopped, entries can exist and still never run.",
            },
            {
              term: "User crontab",
              description:
                "A per-user table of scheduled commands. Each user can have a personal schedule.",
            },
            {
              term: "System-wide scheduling",
              description:
                "Administrators can also define jobs in system locations such as `/etc/crontab` or drop-in directories. Those entries often include an extra user field.",
            },
            {
              term: "Evaluation",
              description:
                "At each matching minute, cron compares the current time with every entry and starts the commands whose five fields match.",
            },
          ],
        },
        {
          type: "paragraph",
          text: "These commands are common on real systems. In this lesson they appear only as educational examples:",
        },
        {
          type: "code",
          language: "bash",
          title: "Common crontab commands",
          code: `crontab -l
crontab -e
crontab -r`,
        },
        {
          type: "table",
          caption: "What each crontab command represents",
          headers: ["Command", "Meaning"],
          rows: [
            ["`crontab -l`", "List the current user's crontab"],
            ["`crontab -e`", "Edit the current user's crontab"],
            [
              "`crontab -r`",
              "Remove the current user's crontab — a destructive action on a real system",
            ],
          ],
        },
        {
          type: "callout",
          title: "Environment differences",
          text: "Cron usually starts jobs with a **minimal environment**. PATH, HOME, and variables from an interactive login shell may be missing. A command that works when you type it can fail when cron starts it. Prefer absolute paths and explicit settings.",
        },
        {
          type: "note",
          text: "This lesson never executes `crontab` or any other scheduling command on your machine.",
        },
      ],
    },
    {
      id: "cron-syntax",
      title: "Understanding cron syntax",
      blocks: [
        {
          type: "paragraph",
          text: "A classic user crontab schedule uses **five fields**, then the command:",
        },
        {
          type: "code",
          language: "text",
          title: "Five-field cron expression",
          code: `* * * * *
│ │ │ │ │
│ │ │ │ └── Day of week
│ │ │ └──── Month
│ │ └────── Day of month
│ └──────── Hour
└────────── Minute`,
        },
        {
          type: "definitions",
          items: [
            {
              term: "Minute",
              description: "0–59. `0` is the top of the hour.",
            },
            { term: "Hour", description: "0–23, using a 24-hour clock." },
            {
              term: "Day of month",
              description: "1–31, the calendar day.",
            },
            {
              term: "Month",
              description:
                "1–12, or names such as `jan` in some implementations.",
            },
            {
              term: "Day of week",
              description:
                "Usually 0–7, where both 0 and 7 mean Sunday. Some systems also accept names such as `mon`.",
            },
          ],
        },
        {
          type: "table",
          caption: "Common cron field syntax",
          headers: ["Syntax", "Meaning", "Example"],
          rows: [
            [
              "`*`",
              "Every value in that field",
              "`*` in hour means every hour",
            ],
            ["`,` ", "A list of values", "`1,15,30` in minute"],
            ["`-`", "An inclusive range", "`1-5` in day of week"],
            ["`/`", "A step", "`*/15` in minute means every 15 minutes"],
          ],
        },
        {
          type: "code",
          language: "cron",
          title: "Example expressions",
          code: `0 2 * * *       # Every day at 02:00
*/15 * * * *    # Every 15 minutes
0 8 * * 1       # Every Monday at 08:00
30 6 1 * *      # First day of each month at 06:30
0 9-17 * * 1-5  # Every hour from 09:00 through 17:00, weekdays`,
        },
        {
          type: "callout",
          title: "Implementations differ",
          text: "Cron implementations may differ in some details, particularly around **day-of-month and day-of-week matching** when both fields are restricted. Some systems treat that pair as OR; others may differ. Read the documentation for the cron you actually use. This lab states its matching rule in the builder.",
        },
        {
          type: "exercise",
          id: "task-scheduling-cron-builder",
        },
      ],
    },
    {
      id: "interpreting-schedules",
      title: "Interpreting cron expressions",
      blocks: [
        {
          type: "paragraph",
          text: "Read an expression from left to right. First decide the time of day, then decide which days match. Practice with the quiz below before you design your own schedules.",
        },
        {
          type: "exercise",
          id: "task-scheduling-interpretation-quiz",
        },
      ],
    },
    {
      id: "scheduling-strategies",
      title: "Scheduling strategies",
      blocks: [
        {
          type: "paragraph",
          text: "Choose the interval from the **task**, not from habit. A health check and a monthly summary do not need the same frequency.",
        },
        {
          type: "table",
          caption: "Common schedule shapes",
          headers: ["Shape", "Typical use", "Example"],
          rows: [
            ["Every minute", "Rare, high-churn checks", "`* * * * *`"],
            ["Every hour", "Hourly summaries or queue drains", "`0 * * * *`"],
            ["Daily", "Reports, backups, cleanup", "`0 2 * * *`"],
            ["Weekly", "Usage summaries", "`0 8 * * 1`"],
            ["Monthly", "Billing-style rollups", "`30 6 1 * *`"],
            [
              "Custom interval",
              "Every 15 minutes, weekday hours",
              "`*/15 * * * *`",
            ],
          ],
        },
        {
          type: "list",
          items: [
            "**Time zone** — know whether the scheduler uses UTC or the host local zone, and whether daylight-saving changes affect the job.",
            "**Missed executions** — if the host is down at the scheduled minute, classic cron usually skips that run unless you add catch-up design.",
            "**Frequency versus resources** — a job that takes 10 minutes should not start every 5 minutes unless overlap is safe.",
          ],
        },
        {
          type: "callout",
          title: "Too frequent is expensive",
          text: "Scheduling a task too often can waste CPU and I/O, fill logs, and create overlapping jobs that fight over the same files.",
        },
        {
          type: "exercise",
          id: "task-scheduling-decision-lab",
        },
      ],
    },
    {
      id: "cron-reliability",
      title: "Cron job reliability",
      blocks: [
        {
          type: "paragraph",
          text: "A scheduled job fails in familiar ways. The command may be correct and still break because the **runtime context** is different from your terminal.",
        },
        {
          type: "table",
          caption: "Common scheduled-job problems",
          headers: ["Problem", "What happens"],
          rows: [
            [
              "Missing environment variables",
              "The script cannot find a tool or setting that exists in an interactive shell",
            ],
            [
              "Incorrect executable paths",
              "cron cannot locate `backup.sh` because PATH or the working directory differs",
            ],
            [
              "Permission problems",
              "The job user cannot read inputs or write outputs",
            ],
            [
              "Working directory assumptions",
              "Relative files resolve somewhere unexpected",
            ],
            ["Output discarded", "Failures leave no useful log"],
            [
              "Long-running tasks",
              "The next start time arrives before the previous run finishes",
            ],
            ["Duplicate executions", "Two copies of the same job overlap"],
            [
              "Time-zone misunderstandings",
              "The job runs at the wrong local hour",
            ],
          ],
        },
        {
          type: "list",
          items: [
            "Use predictable absolute paths.",
            "Validate inputs before changing anything.",
            "Record logs, including standard error.",
            "Check exit statuses.",
            "Use locks or concurrency controls where overlap is possible.",
            "Keep jobs idempotent.",
            "Monitor execution results.",
          ],
        },
        {
          type: "code",
          language: "cron",
          title: "Safer fictional entry",
          code: `PATH=/usr/local/bin:/usr/bin:/bin
0 2 * * * /usr/local/bin/backup-verify.sh >> /var/log/rean/backup-verify.log 2>&1`,
        },
      ],
    },
    {
      id: "systemd-timers",
      title: "Introduction to systemd timers",
      blocks: [
        {
          type: "paragraph",
          text: "On many modern Linux systems, **systemd timers** are another way to start work on a schedule. A timer does not usually contain the command itself. It **activates an associated service unit**.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Service unit",
              description:
                "Describes the program to run, such as `fictional-report.service`.",
            },
            {
              term: "Timer unit",
              description:
                "Describes when that service should be activated, such as `fictional-report.timer`.",
            },
            {
              term: "Timer activation",
              description:
                "When the timer elapses, systemd starts the matching service.",
            },
            {
              term: "Scheduled service execution",
              description:
                "The service then runs, records status, and writes journald logs like other units.",
            },
          ],
        },
        {
          type: "table",
          caption: "Useful timer concepts",
          headers: ["Setting", "Role"],
          rows: [
            [
              "`OnCalendar=`",
              "A calendar schedule, such as `daily` or a more specific time",
            ],
            ["`OnBootSec=`", "Start a delay after boot"],
            [
              "`OnUnitActiveSec=`",
              "Start again a delay after the associated unit last became active",
            ],
            [
              "`Persistent=`",
              "If true, a missed calendar run can be triggered after the host returns",
            ],
            [
              "`AccuracySec=`",
              "Allows systemd to coalesce wake-ups within a window to save resources",
            ],
          ],
        },
        {
          type: "code",
          language: "ini",
          title: "Conceptual timer unit",
          code: `[Unit]
Description=Daily fictional report timer

[Timer]
OnCalendar=daily
Persistent=true

[Install]
WantedBy=timers.target`,
        },
        {
          type: "paragraph",
          text: "The timer activates an associated service unit. This lesson does **not** create real unit files or run `systemctl` against your host.",
        },
      ],
    },
    {
      id: "cron-vs-timers",
      title: "Cron vs systemd timers",
      blocks: [
        {
          type: "paragraph",
          text: "Both tools can start recurring work. The better choice depends on the environment and the requirements.",
        },
        {
          type: "table",
          caption: "Cron compared with systemd timers",
          headers: ["Capability", "cron", "systemd timers"],
          rows: [
            ["Recurring schedules", "Yes", "Yes"],
            ["Calendar schedules", "Yes", "Yes"],
            ["Service integration", "Limited", "Native"],
            ["Dependency handling", "Limited", "Supported"],
            [
              "Missed execution handling",
              "Requires additional design",
              "Persistent timers can support catch-up behavior",
            ],
            [
              "Logging integration",
              "Depends on configuration",
              "Integrates with journald",
            ],
            ["Configuration style", "Crontab entries", "Unit files"],
          ],
        },
        {
          type: "paragraph",
          text: "Use cron when the host already standardizes on crontabs and the job is a simple calendar command. Prefer a timer when the work belongs to a systemd service, needs dependencies, or should catch up after downtime.",
        },
      ],
    },
    {
      id: "monitoring-scheduled-tasks",
      title: "Monitoring scheduled tasks",
      blocks: [
        {
          type: "paragraph",
          text: "After a job is scheduled, evaluate the **work**, not only the table entry.",
        },
        {
          type: "list",
          items: [
            "**Last execution** — did a run actually happen?",
            "**Next scheduled execution** — when should the next start occur?",
            "**Execution duration** — did the job take much longer than usual?",
            "**Exit status** — did the command succeed?",
            "**Failure reason** — what do the logs say?",
            "**Retry behavior** — was a failed run retried, and was retry safe?",
            "**Missed runs** — are expected slots missing from history?",
            "**Overlapping executions** — did a new run start before the previous one finished?",
          ],
        },
        {
          type: "callout",
          title: "A schedule is not a guarantee",
          text: "Creating a schedule does not guarantee that a task completed successfully. Always inspect results.",
        },
        {
          type: "exercise",
          id: "task-scheduling-job-simulator",
        },
      ],
    },
    {
      id: "reliability-lab",
      title: "Job reliability lab",
      blocks: [
        {
          type: "paragraph",
          text: "The next lab shows a fictional crontab entry with several reliability problems. Identify the problems, then choose improvements.",
        },
        {
          type: "exercise",
          id: "task-scheduling-reliability-lab",
        },
      ],
    },
    {
      id: "simulator",
      title: "Simulated terminal",
      blocks: [
        {
          type: "paragraph",
          text: "Try a few **predefined** fictional commands. Every response is generated in browser memory. This terminal is a learning simulator — it does not run cron, systemd, or journalctl, and it does not interpret arbitrary input.",
        },
        {
          type: "table",
          caption: "Suggested commands in this lab",
          headers: ["Command", "What you will see (simulated)"],
          rows: [
            ["`crontab -l`", "A fictional user crontab"],
            ["`crontab -e`", "Editor guidance, without opening a real editor"],
            ["`crontab -r`", "A simulated removal of the fictional crontab"],
            ["`systemctl list-timers`", "Fictional systemd timers"],
            [
              "`systemctl status fictional-report.service`",
              "A fictional service status",
            ],
            [
              "`journalctl -u fictional-report.service`",
              "Fictional journal lines for the report service",
            ],
          ],
        },
        {
          type: "terminal",
          preset: "task-scheduling",
          suggestions: [
            { command: "crontab -l", label: "crontab -l" },
            { command: "crontab -e", label: "crontab -e" },
            { command: "crontab -r", label: "crontab -r" },
            {
              command: "systemctl list-timers",
              label: "systemctl list-timers",
            },
            {
              command: "systemctl status fictional-report.service",
              label: "systemctl status fictional-report.service",
            },
            {
              command: "journalctl -u fictional-report.service",
              label: "journalctl -u fictional-report.service",
            },
            { command: "help", label: "help" },
          ],
          suggestionsLabel: "Task scheduling lab commands",
        },
      ],
    },
    {
      id: "knowledge-check",
      title: "Knowledge check",
      blocks: [
        {
          type: "paragraph",
          text: "Check your understanding of cron fundamentals, crontab commands, syntax, frequency, environments, reliability, systemd timers, and monitoring.",
        },
        {
          type: "exercise",
          id: "task-scheduling-quiz",
        },
      ],
    },
    {
      id: "summary",
      title: "Summary",
      blocks: [
        {
          type: "paragraph",
          text: "You should now be able to design and review scheduled automation:",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Explain why routine tasks benefit from a schedule",
            "Describe the cron daemon, user crontabs, and common crontab commands",
            "Read and build five-field cron expressions",
            "Choose a frequency that matches the task and its resource cost",
            "Harden jobs against environment, path, logging, overlap, and status problems",
            "Describe how systemd timers activate service units",
            "Compare cron and systemd timers for a given requirement",
            "Monitor last run, next run, duration, exit status, missed runs, and overlap",
          ],
        },
        {
          type: "callout",
          title: "Next up",
          text: "Next: [Configuration Management Fundamentals](/learn/automation/configuration-management) — desired state, drift, and declarative versus imperative automation.",
        },
      ],
    },
  ],
} as const satisfies Lesson;
