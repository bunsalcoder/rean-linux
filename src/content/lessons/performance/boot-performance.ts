import type { Lesson } from "@/types/lesson";

export const bootPerformanceLesson = {
  slug: "boot-performance",
  level: "performance",
  levelNumber: "05",
  difficulty: "Advanced",
  readingTime: "25–30 min read",
  title: "Boot Performance and Startup Troubleshooting",
  description:
    "Understand the Linux boot sequence, systemd startup, service timing, and safe diagnostics for slow or failed boots.",
  seoTitle:
    "Boot Performance and Startup Troubleshooting — Linux Performance | Rean Linux",
  seoDescription:
    "Learn Linux boot performance: firmware to systemd targets, systemd-analyze blame and critical-chain, failed units, and safe startup optimization — in safe simulations only.",
  breadcrumb: [
    { label: "Learn", href: "/learn" },
    {
      label: "Linux Performance and Troubleshooting",
      href: "/learn/performance",
    },
    { label: "Boot Performance and Startup Troubleshooting" },
  ],
  intro: [
    {
      type: "paragraph",
      text: "After [System Logs and Performance Diagnosis](/learn/performance/logs-and-performance-diagnosis), this lesson focuses on **how long the system takes to become ready** and **why startup stalls**. You will walk the boot sequence from firmware to target, measure userspace with `systemd-analyze`, inspect dependencies, and practice safe optimization — without touching the host’s real boot configuration.",
    },
    {
      type: "callout",
      title: "Learning safety",
      text: "Everything here is **simulated**. The app never executes real shell commands, never reads host systemd units, boot logs, kernel messages, or firmware timing, and never enables or disables services on your machine. All stages, timings, and journal lines are fictional in-memory training data.",
    },
  ],
  sections: [
    {
      id: "boot-process",
      title: "Understanding the Linux Boot Process",
      blocks: [
        {
          type: "paragraph",
          text: "A Linux boot is a **handoff chain**. Each stage prepares the next. A stall or failure early in the chain often looks like “the server never came up,” while a late userspace failure may leave the host reachable but an application down.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**BIOS/UEFI firmware** — hardware initialization and handoff to the bootloader.",
            "**Bootloader** — loads the kernel image and initramfs (for example GRUB).",
            "**Linux kernel** — decompresses, initializes core subsystems, probes devices.",
            "**Initramfs** — temporary early userspace; loads modules and finds the real root.",
            "**Root filesystem mounting** — real root becomes available for PID 1.",
            "**PID 1 initialization** — systemd takes over as the init system.",
            "**systemd service startup** — the unit graph activates toward the default target.",
            "**Target reached / login** — `multi-user.target` or `graphical.target` (via `default.target`).",
          ],
        },
        {
          type: "callout",
          title: "Failure propagation",
          text: "If firmware never hands off, nothing Linux-side runs. If initramfs cannot find root, systemd never starts normally. If a mount blocks `local-fs.target`, dependents wait. If an app unit fails after the target, the host can still look “booted” while the service is down.",
        },
        {
          type: "stack-diagram",
          ariaLabel: "Linux boot sequence from firmware to target",
          layers: [
            "Firmware (BIOS/UEFI)",
            "Bootloader",
            "Kernel",
            "Initramfs",
            "Root filesystem",
            "systemd (PID 1)",
            "Services (parallel + dependencies)",
            "Target reached / login",
          ],
        },
      ],
    },
    {
      id: "systemd-startup",
      title: "Understanding systemd Startup",
      blocks: [
        {
          type: "paragraph",
          text: "On most modern distributions, **systemd is PID 1**. It mounts API filesystems, applies the unit graph, and drives the system toward `default.target`.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Targets",
              description:
                "Boot milestones such as `local-fs.target`, `network-online.target`, `multi-user.target`, and `graphical.target`.",
            },
            {
              term: "default.target",
              description:
                "Usually an alias to `multi-user.target` (server) or `graphical.target` (desktop).",
            },
            {
              term: "Service units",
              description:
                "`.service` files describing how daemons start, stop, and depend on others.",
            },
            {
              term: "After= / Before=",
              description:
                "Ordering relationships — when units start relative to each other.",
            },
            {
              term: "Requires= / Wants=",
              description:
                "Dependency relationships — what else is pulled in (hard vs weak).",
            },
            {
              term: "Enabled vs active",
              description:
                "Enabled: start at boot. Active: running now. A unit can be enabled yet failed after a bad start.",
            },
            {
              term: "Failed units",
              description:
                "Units that did not succeed (exit-code, timeout, dependency). The target may still be reached.",
            },
            {
              term: "Parallel startup",
              description:
                "systemd starts many units concurrently, constrained by ordering and dependencies.",
            },
          ],
        },
        {
          type: "callout",
          title: "Ordering ≠ dependency",
          text: "`After=` does not imply `Requires=`. A service can start after the network without hard-requiring it — or can `Require` a database and wait on the critical path. Treat these directives as related but not interchangeable.",
        },
      ],
    },
    {
      id: "boot-measurements",
      title: "Boot Performance Measurements",
      blocks: [
        {
          type: "paragraph",
          text: "Useful measurements separate **where** time went from **which unit** looked slow in isolation.",
        },
        {
          type: "table",
          caption: "Boot timing concepts",
          headers: ["Concept", "What it answers", "Typical tool"],
          rows: [
            [
              "Total boot duration",
              "Wall-clock from power-on to ready",
              "`systemd-analyze`",
            ],
            [
              "Firmware vs OS",
              "Was delay before Linux userspace?",
              "`systemd-analyze time`",
            ],
            [
              "Kernel init time",
              "Early kernel / device probe cost",
              "`systemd-analyze time` / `dmesg`",
            ],
            [
              "Userspace init",
              "PID 1 until default target",
              "`systemd-analyze time`",
            ],
            [
              "Per-service duration",
              "How long each unit took to start",
              "`systemd-analyze blame`",
            ],
            [
              "Critical path",
              "Which dependency chain delayed the target",
              "`systemd-analyze critical-chain`",
            ],
            [
              "Service timeout",
              "Did a unit hit TimeoutStartUSec?",
              "`systemctl status` / journal",
            ],
            [
              "Dependency delay",
              "Waiting on Requires=/After= chains",
              "critical-chain + status",
            ],
          ],
        },
        {
          type: "callout",
          title: "Parallelism caveat",
          text: "The slowest individual service on `blame` does **not** always determine total boot time. A long unit that is not on the critical path can finish while another dependency chain still blocks the target.",
        },
      ],
    },
    {
      id: "diagnosing",
      title: "Diagnosing Startup Problems",
      blocks: [
        {
          type: "paragraph",
          text: "Recognize patterns without treating every warning as a root cause.",
        },
        {
          type: "list",
          ordered: false,
          items: [
            "**Failed services** — `systemctl list-units --failed`, `status`, journal exit-code lines.",
            "**Waiting on dependencies** — activating units, critical-chain waits, `network-online` / mount holds.",
            "**Slow network initialization** — DHCP retries, wait-online delaying dependents.",
            "**Mount delays** — missing devices, fsck, `local-fs.target` held by a mount unit.",
            "**Filesystem checks** — long fsck before filesystems become ready.",
            "**Service timeout** — start operation timed out; investigate hangs before raising timeouts.",
            "**Restart loops** — repeated failed starts (often clearer in unit journals).",
            "**Missing devices** — by-label/by-uuid waits in mount or initramfs.",
            "**Kernel warnings** — probe stalls and driver errors in `dmesg` / early journal.",
          ],
        },
        {
          type: "compare-grid",
          columns: [
            {
              title: "Warning",
              blocks: [
                {
                  type: "paragraph",
                  text: "Abnormal but not necessarily fatal — for example a DHCP retry that later succeeds. Investigate if it correlates with delay.",
                },
              ],
            },
            {
              title: "Failure",
              blocks: [
                {
                  type: "paragraph",
                  text: "A unit did not succeed (exit-code, timeout, dependency). The host may still reach its target.",
                },
              ],
            },
            {
              title: "Bottleneck",
              blocks: [
                {
                  type: "paragraph",
                  text: "Something stretches the path to ready — even if units eventually succeed (slow firmware, mount wait, critical-chain).",
                },
              ],
            },
          ],
        },
        {
          type: "callout",
          title: "Boot-time vs after startup",
          text: "If the target was reached hours ago and latency appears under load, you may be in steady-state performance territory (earlier Stage 05 lessons). Boot labs focus on power-on → ready.",
        },
      ],
    },
    {
      id: "optimization-principles",
      title: "Boot Optimization Principles",
      blocks: [
        {
          type: "list",
          ordered: true,
          items: [
            "Identify unnecessary **enabled** startup services for this host’s role.",
            "Understand **dependencies** before changing enablement or ordering.",
            "Review **service startup time** with blame and critical-chain together.",
            "Investigate **repeated failures** — fixing failures often helps more than micro-tuning.",
            "Reduce unnecessary **blocking** dependencies (for example requiring `network-online` when `network.target` would do).",
            "Avoid disabling **essential** system services (remote access, udev, filesystem targets).",
            "Validate functionality after **every** simulated or real change.",
          ],
        },
        {
          type: "callout",
          title: "Why blind disables are dangerous",
          text: "Disabling `ssh`, `systemd-udevd`, or filesystem targets to “speed boot” can remove remote access, break device management, or prevent the system from becoming usable. Measure first; change narrowly; verify after.",
        },
      ],
    },
    {
      id: "knowledge-check-mid",
      title: "Knowledge Check",
      blocks: [
        {
          type: "paragraph",
          text: "Confirm the boot sequence, firmware/bootloader/kernel/initramfs roles, targets, and ordering versus dependencies before the interactive labs.",
        },
        {
          type: "exercise",
          id: "boot-performance-knowledge-check",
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
            [
              "`systemd-analyze`",
              "Boot timing summary",
              "total firmware/loader/kernel/userspace",
            ],
            [
              "`systemd-analyze time`",
              "Stage timings",
              "where wall-clock went",
            ],
            [
              "`systemd-analyze blame`",
              "Units by start duration",
              "individual service cost",
            ],
            [
              "`systemd-analyze critical-chain`",
              "Dependency path to target",
              "what blocked readiness",
            ],
            [
              "`systemctl list-units`",
              "Loaded units",
              "active / failed / activating",
            ],
            [
              "`systemctl list-unit-files`",
              "Enablement state",
              "enabled vs disabled",
            ],
            [
              "`systemctl status`",
              "Unit detail + recent lines",
              "errors, timeouts",
            ],
            [
              "`systemctl is-enabled`",
              "Boot enablement",
              "enabled / disabled / static",
            ],
            [
              "`systemctl is-active`",
              "Runtime state",
              "active / failed / inactive",
            ],
            ["`journalctl -b`", "Current boot log", "startup narrative"],
            [
              "`journalctl -b -p warning`",
              "Warnings and worse",
              "timeouts, failures",
            ],
            ["`dmesg`", "Kernel ring buffer", "probe stalls, devices"],
          ],
        },
      ],
    },
    {
      id: "boot-dashboard",
      title: "Interactive Boot Performance Dashboard",
      blocks: [
        {
          type: "paragraph",
          text: "Switch among ten fictional boot scenarios. The dashboard, sequence visualization, and terminal stay consistent with the selected condition.",
        },
        {
          type: "exercise",
          id: "boot-performance-dashboard",
        },
      ],
    },
    {
      id: "boot-sequence",
      title: "Boot Sequence Visualization",
      blocks: [
        {
          type: "paragraph",
          text: "Inspect each stage’s duration, see where a scenario introduces delay or failure, and contrast sequential stages with parallel service startup.",
        },
        {
          type: "exercise",
          id: "boot-performance-sequence",
        },
      ],
    },
    {
      id: "service-analyzer",
      title: "Service Startup Analyzer",
      blocks: [
        {
          type: "paragraph",
          text: "Browse fictional units such as NetworkManager, nginx, docker, postgresql, and optional desktop-oriented services. Select a unit for duration, state, enablement, dependencies, and critical-chain membership.",
        },
        {
          type: "exercise",
          id: "boot-performance-services",
        },
      ],
    },
    {
      id: "terminal-lab",
      title: "Terminal Practice",
      blocks: [
        {
          type: "paragraph",
          text: "Practice boot analysis commands on the healthy baseline. Use the scenario dashboard above for abnormal boots.",
        },
        {
          type: "terminal",
          preset: "boot-performance",
          suggestions: [
            { command: "systemd-analyze time", label: "analyze time" },
            { command: "systemd-analyze blame", label: "blame" },
            {
              command: "systemd-analyze critical-chain",
              label: "critical-chain",
            },
            {
              command: "systemctl list-units --failed",
              label: "list failed",
            },
            { command: "systemctl status nginx", label: "status nginx" },
            { command: "journalctl -b -p warning", label: "journal warnings" },
            { command: "dmesg", label: "dmesg" },
            { command: "help", label: "help" },
          ],
          suggestionsLabel: "Try a command",
        },
      ],
    },
    {
      id: "investigations",
      title: "Investigation Scenarios",
      blocks: [
        {
          type: "paragraph",
          text: "Work through six guided investigations: slow boot, slow network initialization, failed startup service, filesystem mount delay, service timeout, and critical-chain analysis.",
        },
        {
          type: "exercise",
          id: "boot-performance-practice",
        },
      ],
    },
    {
      id: "optimization-lab",
      title: "Boot Optimization Exercise",
      blocks: [
        {
          type: "paragraph",
          text: "Inspect a multi-problem fictional startup, recommend changes, and compare original vs updated timings. Unsafe disables are refused; fixing a mount wait is rewarded when present.",
        },
        {
          type: "exercise",
          id: "boot-performance-optimization",
        },
      ],
    },
    {
      id: "final-investigation",
      title: "Final Investigation",
      blocks: [
        {
          type: "paragraph",
          text: "Integrate the workflow: inspect the boot sequence, diagnose the primary startup delay, identify relevant services, and recommend a safe optimization order.",
        },
        {
          type: "exercise",
          id: "boot-performance-assessment",
        },
      ],
    },
    {
      id: "knowledge-check",
      title: "Quiz",
      blocks: [
        {
          type: "paragraph",
          text: "Test boot sequence knowledge, systemd targets, analyze commands, critical-chain interpretation, failures vs bottlenecks, and safe optimization.",
        },
        {
          type: "exercise",
          id: "boot-performance-quiz",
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
            "**Boot is a handoff chain** from firmware through systemd to the default target.",
            "**Targets and dependencies** structure startup; ordering and Requires/Wants differ.",
            "**Measure stages first** (`systemd-analyze time`), then units (`blame`), then path (`critical-chain`).",
            "**Parallel startup** means the longest blame entry is not always the critical path.",
            "**Failed units ≠ slow firmware** — separate availability failures from timing bottlenecks.",
            "**Optimize safely** — understand dependencies, avoid disabling essentials, validate after changes.",
          ],
        },
        {
          type: "callout",
          title: "What comes next",
          text: "The next lesson, **Application Performance Troubleshooting**, is coming soon at `/learn/performance/application-performance`. It focuses on slow applications, service bottlenecks, and dependency-related delays after the system is already up.",
        },
      ],
    },
  ],
  navigation: {
    previous: {
      label: "System Logs and Performance Diagnosis",
      href: "/learn/performance/logs-and-performance-diagnosis",
    },
    next: {
      label: "Application Performance Troubleshooting",
      href: "/learn/performance/application-performance",
      unavailable: true,
    },
  },
} as const satisfies Lesson;
