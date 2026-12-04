import type { Lesson } from "@/types/lesson";

export const logsAndPerformanceDiagnosisLesson = {
  slug: "logs-and-performance-diagnosis",
  level: "performance",
  levelNumber: "05",
  difficulty: "Advanced",
  readingTime: "25–30 min read",
  title: "System Logs and Performance Diagnosis",
  description:
    "Identify Linux log sources, filter journal evidence, correlate warnings with resource metrics, and build incident timelines for performance diagnosis.",
  seoTitle:
    "System Logs and Performance Diagnosis — Linux Performance | Rean Linux",
  seoDescription:
    "Learn Linux performance diagnosis with logs: journalctl filtering, severity levels, OOM and disk patterns, timeline correlation, and evidence-based next steps — in safe simulations only.",
  breadcrumb: [
    { label: "Learn", href: "/learn" },
    {
      label: "Linux Performance and Troubleshooting",
      href: "/learn/performance",
    },
    { label: "System Logs and Performance Diagnosis" },
  ],
  intro: [
    {
      type: "paragraph",
      text: "After [Network Performance Troubleshooting](/learn/performance/network-performance), this lesson connects **performance symptoms** to **log evidence**. You will learn where Linux stores logs, how to filter the systemd journal, how to recognize performance-related patterns, and how to build a careful incident timeline — without treating every warning as a root cause.",
    },
    {
      type: "callout",
      title: "Learning safety",
      text: "Everything here is **simulated**. The app never executes real shell commands, never reads `/var/log`, never accesses the host systemd journal or kernel ring buffer, and never modifies system configuration. All log lines, metrics, and reports are fictional in-memory data for education only.",
    },
  ],
  sections: [
    {
      id: "logging-fundamentals",
      title: "Linux Logging Fundamentals",
      blocks: [
        {
          type: "paragraph",
          text: "Linux systems generate logs so operators can answer *what happened, when, and which component said so*. Performance incidents rarely announce themselves with a single metric spike — journals and log files preserve the narrative around CPU, memory, disk, network, and application pain.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "System logs",
              description:
                "Messages from the kernel, init/systemd, and core OS services about boot, devices, authentication, and unit lifecycle.",
            },
            {
              term: "Application logs",
              description:
                "Messages from your workloads (API workers, web servers, databases) about requests, timeouts, and internal errors.",
            },
            {
              term: "Kernel messages",
              description:
                "Low-level events: drivers, memory management (including OOM), block I/O errors, and interface state changes — often via `dmesg` / `journalctl -k`.",
            },
            {
              term: "Service messages",
              description:
                "Unit-scoped events from daemons such as nginx, sshd, or postgresql, frequently collected by journald.",
            },
            {
              term: "Traditional logging",
              description:
                "Text files under `/var/log` (syslog, auth, kern, app directories), often rotated by logrotate.",
            },
            {
              term: "systemd journal",
              description:
                "Structured, indexed logs collected by journald and queried with `journalctl` — including metadata for unit, priority, and boot.",
            },
          ],
        },
        {
          type: "table",
          caption: "Log severity levels (syslog / journal priorities)",
          headers: ["Level", "Meaning", "Performance investigation tip"],
          rows: [
            [
              "emergency / alert / critical",
              "System or service in severe trouble",
              "Treat as high priority; verify blast radius",
            ],
            [
              "error",
              "Failure that needs attention",
              "Often marks failed starts, kills, or I/O faults",
            ],
            [
              "warning",
              "Abnormal but not necessarily fatal",
              "Early pressure, retries, degraded modes",
            ],
            [
              "notice / info",
              "Significant or routine operational events",
              "Useful for timeline context",
            ],
            [
              "debug",
              "Verbose diagnostic detail",
              "Helpful locally; noisy in production filters",
            ],
          ],
        },
        {
          type: "callout",
          title: "Timestamps, sync, rotation, and evidence",
          text: "Skewed clocks break multi-host timelines. Prefer synchronized time (NTP/chrony conceptually). Log rotation and retention matter: if evidence rolls away, the incident story disappears. During an investigation, **preserve relevant log excerpts** before aggressive cleanup or reboot.",
        },
      ],
    },
    {
      id: "log-sources",
      title: "Important Linux Log Sources",
      blocks: [
        {
          type: "paragraph",
          text: "Exact file names differ by distribution. Learn the common map, then confirm what exists on the system you are investigating.",
        },
        {
          type: "table",
          caption: "Common locations (fictional lab mirrors these paths)",
          headers: ["Path / source", "Typical content", "Notes"],
          rows: [
            [
              "`/var/log/syslog`",
              "General system messages (Debian/Ubuntu-style)",
              "May be absent on RHEL-like systems",
            ],
            [
              "`/var/log/messages`",
              "General system messages (RHEL-like)",
              "Similar role to syslog elsewhere",
            ],
            [
              "`/var/log/auth.log`",
              "Authentication / sshd (Debian-style)",
              "Privilege and login context",
            ],
            [
              "`/var/log/secure`",
              "Authentication (RHEL-like)",
              "Same idea as auth.log",
            ],
            [
              "`/var/log/kern.log`",
              "Kernel messages persisted to file",
              "Complements `dmesg`",
            ],
            [
              "`/var/log/dmesg`",
              "Boot / ring-buffer snapshot",
              "Also query via `dmesg` / `journalctl -k`",
            ],
            [
              "Application logs",
              "nginx, API, database directories under `/var/log/…`",
              "Often the best symptom detail",
            ],
            [
              "systemd journal",
              "Unit + kernel + stdout of services",
              "Query with `journalctl`",
            ],
          ],
        },
        {
          type: "callout",
          title: "Distribution differences",
          text: "Do not memorize one path as universal. Confirm whether the host uses syslog vs messages, auth.log vs secure, and whether journald is persistent. This lesson’s simulator exposes several paths for practice even though a real single distro might not ship all of them.",
        },
      ],
    },
    {
      id: "journalctl",
      title: "systemd Journal and journalctl",
      blocks: [
        {
          type: "paragraph",
          text: "journald collects messages from the kernel, systemd units, and many services. Each entry carries time, priority, syslog facility concepts, and identifiers such as `_SYSTEMD_UNIT` / unit name and process metadata.",
        },
        {
          type: "table",
          caption: "Essential journalctl filters",
          headers: ["Command", "Purpose"],
          rows: [
            ["`journalctl`", "Show recent journal entries"],
            ["`journalctl -b`", "Limit to the current boot"],
            ["`journalctl -p warning`", "Priority warning and more severe"],
            ["`journalctl -u nginx`", "Messages for the nginx unit"],
            ['`journalctl --since "1 hour ago"`', "Time-range filter"],
            ["`journalctl -f`", "Follow new entries"],
            ["`journalctl -k`", "Kernel messages"],
          ],
        },
        {
          type: "list",
          ordered: false,
          items: [
            'Combine filters: `journalctl -u nginx -p err --since "1 hour ago"`.',
            "Boot-specific views help separate last night’s crash from today’s boot.",
            "Following (`-f`) is for live watches; historical incidents need `--since` / boot filters.",
            "Kernel view (`-k`) is where OOM and many disk/network driver messages appear.",
          ],
        },
        {
          type: "callout",
          title: "Practice in the simulator",
          text: "The lab terminal accepts these `journalctl` forms against fictional data. Unsupported options return a friendly simulated error — never a real journal query.",
        },
      ],
    },
    {
      id: "performance-patterns",
      title: "Performance-Related Log Patterns",
      blocks: [
        {
          type: "paragraph",
          text: "Train your eye to recognize **observations** (what the log literally says) versus **interpretations** (what you think it means). The table below pairs common patterns with careful wording.",
        },
        {
          type: "table",
          caption: "Patterns to recognize",
          headers: ["Pattern", "Example observation", "Careful interpretation"],
          rows: [
            [
              "Out-of-memory",
              "`Memory pressure detected` / free pages critically low",
              "Host or cgroup may be under memory stress",
            ],
            [
              "OOM killer",
              "`Out of memory: Killed process … (api-worker)`",
              "Kernel terminated a process to reclaim memory",
            ],
            [
              "Disk I/O errors",
              "`blk_update_request: I/O error, dev sda`",
              "Storage path reported failure — investigate disk/FS",
            ],
            [
              "Filesystem warnings",
              "`EXT4-fs warning … I/O error`",
              "Filesystem noticed bad I/O; may accompany await spikes",
            ],
            [
              "Interface resets",
              "`eth0: Link is Down` then `Link is Up`",
              "NIC/link flapped — correlate with timeouts",
            ],
            [
              "TCP / connect failures",
              "`Upstream connect timeout` / connection timed out",
              "Client could not complete a connection in time",
            ],
            [
              "Restart loops",
              "`Scheduled restart job, restart counter is at N`",
              "Unit keeps failing; find the underlying exit reason",
            ],
            [
              "App timeouts",
              "`query exceeded 5s timeout`",
              "App gave up waiting — cause may be elsewhere",
            ],
            [
              "DB delays",
              "`duration: 4821 ms statement: …`",
              "Database spent seconds on a statement",
            ],
            [
              "Resource warnings",
              "`Thread pool saturation: 48/48 workers busy`",
              "App concurrency exhausted — symptom or contributor",
            ],
          ],
        },
        {
          type: "callout",
          title: "Observation ≠ diagnosis",
          text: "A warning is evidence. Calling it the root cause requires timing, corroborating metrics, and ruling out alternatives. Do not auto-label every alert as the culprit.",
        },
      ],
    },
    {
      id: "correlation",
      title: "Correlating Logs with Performance Metrics",
      blocks: [
        {
          type: "paragraph",
          text: "Logs explain *events*; metrics explain *magnitude over time*. Strong investigations put both on one timeline.",
        },
        {
          type: "list",
          ordered: false,
          items: [
            "**CPU spikes with application errors** — look for worker crashes, busy loops, or thrash around the same minutes.",
            "**Memory pressure with OOM events** — falling available memory / rising swap before kill lines.",
            "**Disk latency with storage errors** — await and queue depth beside I/O or filesystem warnings.",
            "**Network problems with connection timeouts** — retransmits, link flaps, and app connect errors.",
            "**Service restarts with downtime** — unit failed/restart counters aligned with user outage windows.",
            "**Database delays with app response growth** — slow-query logs preceding API timeouts.",
          ],
        },
        {
          type: "callout",
          title: "Order and causation",
          text: "Ask which event occurred first. If latency and memory collapse precede an OOM kill, pressure explains the kill better than a slow query logged an hour later. **Temporal correlation alone does not prove causation** — always test alternative explanations.",
        },
      ],
    },
    {
      id: "workflow",
      title: "Performance Diagnosis Workflow",
      blocks: [
        {
          type: "list",
          ordered: true,
          items: [
            "Define the observed performance problem (who, what, when).",
            "Establish the affected time range.",
            "Inspect system and application logs.",
            "Filter by priority and service (`-p`, `-u`, `--since`).",
            "Identify relevant warning and error events.",
            "Compare log timestamps with resource metrics.",
            "Build an incident timeline.",
            "Identify the most likely explanation.",
            "Check alternative explanations.",
            "Recommend the next diagnostic action — and preserve evidence.",
          ],
        },
        {
          type: "callout",
          title: "Preserve evidence",
          text: "Copy or export the relevant journal window and application excerpts before remediation that might rotate logs or reboot the host. This lesson’s incident report workspace practices that discipline in memory only.",
        },
      ],
    },
    {
      id: "knowledge-check-mid",
      title: "Knowledge Check",
      blocks: [
        {
          type: "paragraph",
          text: "Confirm logging fundamentals, common sources, journalctl filters, severity, and kernel versus application messages before the interactive labs.",
        },
        {
          type: "exercise",
          id: "logs-and-performance-diagnosis-knowledge-check",
        },
      ],
    },
    {
      id: "commands-reference",
      title: "Commands Reference",
      blocks: [
        {
          type: "table",
          caption: "Commands in this lesson’s terminal lab",
          headers: ["Command", "What it shows", "Key signals"],
          rows: [
            ["`journalctl`", "Journal stream", "time, unit, message"],
            [
              "`journalctl -p warning`",
              "Severity filter",
              "warnings and worse",
            ],
            ["`journalctl -u nginx`", "Unit filter", "service-specific events"],
            ["`journalctl -k`", "Kernel messages", "OOM, disk, link flaps"],
            ["`journalctl -b`", "Current boot", "since last start"],
            ['`journalctl --since "…"`', "Time window", "incident slice"],
            ["`journalctl -f`", "Follow (simulated)", "latest sample"],
            ["`dmesg`", "Kernel ring buffer", "same family as `-k`"],
            [
              "`tail` / `head`",
              "File ends / starts",
              "recent traditional logs",
            ],
            ["`grep`", "Keyword search", "oom, timeout, error"],
            ["`less` / `cat`", "Read a log file", "full fictional file"],
            [
              "`wc` / `sort` / `uniq`",
              "Count and collapse",
              "volume / duplicates",
            ],
            [
              "`systemctl status`",
              "Unit state + recent lines",
              "failed / restarting",
            ],
          ],
        },
      ],
    },
    {
      id: "log-explorer",
      title: "Interactive Log Explorer",
      blocks: [
        {
          type: "paragraph",
          text: "Filter fictional entries by severity, service, category, time range, and keyword. Select a row to inspect details — practice separating observation from interpretation.",
        },
        {
          type: "exercise",
          id: "logs-and-performance-diagnosis-explorer",
        },
      ],
    },
    {
      id: "scenario-lab",
      title: "Scenario Terminal Lab",
      blocks: [
        {
          type: "paragraph",
          text: "Switch among healthy, memory, disk, restart-loop, network, database, and mixed conditions. Terminal output matches the selected fictional scenario.",
        },
        {
          type: "exercise",
          id: "logs-and-performance-diagnosis-dashboard",
        },
      ],
    },
    {
      id: "terminal-lab",
      title: "Terminal Practice",
      blocks: [
        {
          type: "paragraph",
          text: "Practice journal and traditional log commands on the healthy baseline. Use the scenario lab above for abnormal packs.",
        },
        {
          type: "terminal",
          preset: "logs-and-performance-diagnosis",
          suggestions: [
            {
              command: "journalctl -p warning",
              label: "journalctl -p warning",
            },
            { command: "journalctl -u nginx", label: "journalctl -u nginx" },
            { command: "journalctl -k", label: "journalctl -k" },
            { command: "dmesg", label: "dmesg" },
            {
              command: "tail -n 20 /var/log/syslog",
              label: "tail syslog",
            },
            {
              command: "grep -i oom /var/log/kern.log",
              label: "grep oom",
            },
            { command: "systemctl status nginx", label: "systemctl status" },
            { command: "help", label: "help" },
          ],
          suggestionsLabel: "Try a command",
        },
      ],
    },
    {
      id: "timeline",
      title: "Performance Incident Timeline",
      blocks: [
        {
          type: "paragraph",
          text: "Inspect related events from journal, kernel, application, database, and metrics. Distinguish observed events, symptoms, suspected causes, and confirmed findings.",
        },
        {
          type: "exercise",
          id: "logs-and-performance-diagnosis-timeline",
        },
      ],
    },
    {
      id: "investigations",
      title: "Investigation Scenarios",
      blocks: [
        {
          type: "paragraph",
          text: "Work through six guided investigations: memory exhaustion, disk I/O errors, service restart loop, network timeout, database performance, and a mixed incident.",
        },
        {
          type: "exercise",
          id: "logs-and-performance-diagnosis-practice",
        },
      ],
    },
    {
      id: "incident-report",
      title: "Incident Report Exercise",
      blocks: [
        {
          type: "paragraph",
          text: "Select evidence, arrange a timeline, mark symptoms, choose a suspected cause, explain your reasoning, recommend a next step, and generate a session-only report.",
        },
        {
          type: "exercise",
          id: "logs-and-performance-diagnosis-report",
        },
      ],
    },
    {
      id: "final-investigation",
      title: "Final Investigation",
      blocks: [
        {
          type: "paragraph",
          text: "Inspect mixed logs, correlate metrics, build a timeline, and produce an evidence-based diagnosis with a recommended next action.",
        },
        {
          type: "exercise",
          id: "logs-and-performance-diagnosis-assessment",
        },
      ],
    },
    {
      id: "knowledge-check",
      title: "Quiz",
      blocks: [
        {
          type: "paragraph",
          text: "Test log locations, journalctl filtering, severity, performance patterns, correlation, symptom versus cause, and evidence-based diagnosis.",
        },
        {
          type: "exercise",
          id: "logs-and-performance-diagnosis-quiz",
        },
      ],
    },
    {
      id: "summary",
      title: "Summary",
      blocks: [
        {
          type: "list",
          ordered: false,
          items: [
            "**Logs preserve the story** around performance symptoms — system, kernel, and application layers.",
            "**journalctl filters** (`-p`, `-u`, `--since`, `-b`, `-k`, `-f`) focus the search.",
            "**Distros differ** in traditional `/var/log` filenames; confirm what exists.",
            "**Recognize patterns** (OOM, disk I/O, restarts, timeouts, slow queries) as observations first.",
            "**Correlate with metrics** and build timelines; correlation ≠ automatic causation.",
            "**Separate symptoms from causes** and recommend a concrete next diagnostic step.",
            "**Preserve evidence** before remediation that might rotate or erase logs.",
          ],
        },
        {
          type: "callout",
          title: "What comes next",
          text: "The next lesson, **Boot Performance and Startup Troubleshooting**, is coming soon at `/learn/performance/boot-performance`. It focuses on boot timing, startup services, and startup diagnostics.",
        },
      ],
    },
  ],
  navigation: {
    previous: {
      label: "Network Performance Troubleshooting",
      href: "/learn/performance/network-performance",
    },
    next: {
      label: "Boot Performance and Startup Troubleshooting",
      href: "/learn/performance/boot-performance",
      unavailable: true,
    },
  },
} as const satisfies Lesson;
