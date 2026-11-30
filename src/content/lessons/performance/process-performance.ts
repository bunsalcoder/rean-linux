import type { Lesson } from "@/types/lesson";

export const processPerformanceLesson = {
  slug: "process-performance",
  level: "performance",
  levelNumber: "05",
  difficulty: "Advanced",
  readingTime: "25–30 min read",
  title: "Process Performance Troubleshooting",
  description:
    "Learn how to inspect Linux processes, read process states and resource consumption, and investigate CPU-, memory-, and scheduling-related performance problems.",
  seoTitle:
    "Process Performance Troubleshooting — Linux Performance | Rean Linux",
  seoDescription:
    "Practice Linux process troubleshooting: states, RSS/VSZ, nice/renice, ps, top, pstree, and process trees — using fictional process tables only, never your host.",
  breadcrumb: [
    { label: "Learn", href: "/learn" },
    {
      label: "Linux Performance and Troubleshooting",
      href: "/learn/performance",
    },
    { label: "Process Performance Troubleshooting" },
  ],
  navigation: {
    previous: {
      label: "Disk I/O Performance",
      href: "/learn/performance/disk-io-performance",
    },
    next: {
      label: "System Load and Resource Bottlenecks",
      href: "/learn/performance/system-load-and-bottlenecks",
    },
  },
  intro: [
    {
      type: "paragraph",
      text: "After [Disk I/O Performance](/learn/performance/disk-io-performance), this lesson focuses on **processes**: how Linux represents running work, what process states mean, how to read CPU and memory consumption per process, and how to investigate process-related performance problems without guessing.",
    },
    {
      type: "callout",
      title: "Learning safety",
      text: "Everything here is **simulated**. The app never inspects your real process table, never runs `ps`, `top`, `kill`, or `renice` on your computer, never changes real priorities, and never reads host CPU or memory. Process lists, states, and scheduling outcomes are fictional in-memory data.",
    },
  ],
  sections: [
    {
      id: "understanding-processes",
      title: "Understanding Linux Processes",
      blocks: [
        {
          type: "paragraph",
          text: "A **program** is the executable on disk. A **process** is that program while it is running: it receives a **PID**, memory mappings, open files, and a scheduling state. One program can become many processes (for example several `nginx` workers).",
        },
        {
          type: "definitions",
          items: [
            {
              term: "PID",
              description:
                "Process ID — the unique identifier for a process on the system (in this lab, within the fictional table).",
            },
            {
              term: "PPID",
              description:
                "Parent process ID — the process that created or adopted this one. Parent/child links form the process tree.",
            },
            {
              term: "Foreground vs background",
              description:
                "Foreground work is attached to an interactive terminal session. Background work continues without occupying that interactive foreground. Batch jobs and many services run in the background.",
            },
            {
              term: "Daemons and services",
              description:
                "Long-lived background processes that provide system or application services — `sshd`, `nginx`, `postgres`, `redis`, and `systemd` itself in this lab.",
            },
            {
              term: "Threads vs processes",
              description:
                "A process owns resources. Threads are schedulable execution contexts that usually share that address space. One process can host many threads; huge thread counts can add scheduling overhead.",
            },
          ],
        },
        {
          type: "paragraph",
          text: "Processes are **created** (commonly via fork/exec patterns) and **terminated** when they exit or receive a fatal signal. When a child exits, it becomes a **zombie** until the parent reaps it. Understanding creation and termination keeps zombie and orphan stories clear during incidents.",
        },
        {
          type: "tree-diagram",
          ariaLabel: "Simplified application process hierarchy",
          root: {
            label: "systemd (PID 1)",
            children: [
              { label: "sshd" },
              {
                label: "nginx master",
                children: [
                  { label: "nginx worker" },
                  { label: "nginx worker" },
                ],
              },
              {
                label: "postgres",
                children: [
                  { label: "postgres worker" },
                  { label: "postgres worker" },
                ],
              },
              { label: "node" },
              { label: "java" },
              { label: "redis" },
              { label: "backup-worker" },
              { label: "python-worker" },
            ],
          },
        },
      ],
    },
    {
      id: "process-states",
      title: "Process States",
      blocks: [
        {
          type: "paragraph",
          text: "The `STAT` column in `ps` and the state field in `top` summarize what the kernel thinks a task is doing. Abnormal states become clues during troubleshooting — especially **D** and **Z**.",
        },
        {
          type: "table",
          caption: "Common Linux process states in this lesson",
          headers: ["State", "Name", "What it usually means"],
          rows: [
            [
              "`R`",
              "Running / runnable",
              "On a CPU or ready to run. A hot `R` process with high %CPU is a compute lead.",
            ],
            [
              "`S`",
              "Interruptible sleep",
              "Waiting for an event. Healthy daemons spend a lot of time here.",
            ],
            [
              "`D`",
              "Uninterruptible sleep",
              "Often waiting on I/O. Signals may not help until the wait finishes — check storage.",
            ],
            [
              "`T`",
              "Stopped",
              "Stopped by a signal (job control / debugger). Can stall work unexpectedly.",
            ],
            [
              "`Z`",
              "Zombie",
              "Exited but not yet reaped by the parent. Fix the parent; do not treat kill-on-zombie as the cure.",
            ],
            [
              "`I`",
              "Idle kernel thread",
              "Kernel helper threads that are idle. Usually noise unless counts explode oddly.",
            ],
          ],
        },
        {
          type: "callout",
          title: "States are evidence, not verdicts",
          text: "A single `S` is normal. A pile of `Z` under one parent is a reaping bug. A long-lived `D` with high `wa` is an I/O investigation. Read state together with CPU, memory, and the process tree.",
        },
      ],
    },
    {
      id: "resource-consumption",
      title: "Process Resource Consumption",
      blocks: [
        {
          type: "definitions",
          items: [
            {
              term: "CPU utilization",
              description:
                "Share of processor time attributed to the process. High %CPU can be healthy under load — check response time and whether other work is starved.",
            },
            {
              term: "RSS",
              description:
                "Resident set size — physical memory currently used by the process.",
            },
            {
              term: "VSZ",
              description:
                "Virtual memory size — the larger virtual address space, including mappings that may not be resident in RAM.",
            },
            {
              term: "Elapsed time",
              description:
                "How long the process has been alive. Useful when correlating with deploys or batch windows.",
            },
            {
              term: "Thread count",
              description:
                "How many threads the process owns. Very large counts can raise scheduling and memory overhead.",
            },
            {
              term: "Context switches",
              description:
                "How often the CPU switches among tasks. Spikes can accompany thread storms or contention.",
            },
            {
              term: "Priority and nice",
              description:
                "Scheduling preference. Lower nice usually means higher priority preference. Priority alone does not prove a healthy workload.",
            },
          ],
        },
        {
          type: "note",
          text: "High consumption is **not automatically a problem**. A database may correctly use many cores and much RAM at peak. Trends, SLOs, and competing workloads decide whether the usage is harmful.",
        },
      ],
    },
    {
      id: "scheduling-priority",
      title: "Process Scheduling and Priority",
      blocks: [
        {
          type: "paragraph",
          text: "Linux schedules runnable tasks across CPUs. **Nice** values bias preference: lower nice tends to receive more favorable scheduling weight. `nice` starts a process with an offset; `renice` changes an existing process. Neither guarantees an exact CPU percentage.",
        },
        {
          type: "list",
          items: [
            "Scheduling shares CPU time among runnable work with fairness goals",
            "Nice values influence relative priority — they are not a precise percentage dial",
            "Changing priority can reduce contention temporarily",
            "Priority changes are **not** a substitute for fixing the underlying bottleneck (bad query, leak, saturated disk, runaway loop)",
          ],
        },
        {
          type: "callout",
          title: "Teaching model only",
          text: "This lesson uses a simplified weight model so relative shares are visible. It does **not** reproduce the complete Linux CFS scheduler.",
        },
      ],
    },
    {
      id: "knowledge-check-mid",
      title: "Knowledge Check",
      blocks: [
        {
          type: "paragraph",
          text: "Confirm the basics before the monitoring labs: processes, PID/PPID, threads, and the D state.",
        },
        {
          type: "exercise",
          id: "process-performance-knowledge-check",
        },
      ],
    },
    {
      id: "monitoring-commands",
      title: "Process Monitoring Commands",
      blocks: [
        {
          type: "table",
          caption: "Commands in the process lab",
          headers: ["Command", "Question it answers", "Fields to notice"],
          rows: [
            [
              "`ps aux`",
              "What is running, and how hot is it?",
              "`USER`, `PID`, `%CPU`, `%MEM`, `STAT`, `COMMAND`",
            ],
            ["`ps -ef`", "Who is the parent?", "`PID`, `PPID`, `CMD`"],
            [
              "`ps -p`",
              "What does one PID look like?",
              "State, CPU, memory, nice, threads, elapsed",
            ],
            [
              "`top` / `htop`",
              "What is expensive right now?",
              "%CPU, %MEM, NI, S, thread-oriented views in htop",
            ],
            [
              "`pgrep` / `pidof`",
              "Which PIDs match a name?",
              "PID lists for follow-up with `ps -p`",
            ],
            [
              "`pstree`",
              "How are processes related?",
              "Parent/child hierarchy for services and workers",
            ],
            [
              "`nice` / `renice`",
              "How do I adjust preference?",
              "Nice range and resulting priority preference",
            ],
            [
              "`kill` (conceptual)",
              "What would a signal do?",
              "Educational notes only — especially for Z and D states",
            ],
          ],
        },
        {
          type: "list",
          items: [
            "Start with `ps aux --sort=-%cpu` or `top` to find hot processes",
            "Use `ps -ef` or `pstree` when parent/child structure matters",
            "Use `pgrep` / `pidof` to jump from a name to PIDs",
            "Treat `renice` as a fairness tool after you understand the workload",
            "Treat `kill` as a last-resort idea — and never as a zombie cleaner",
          ],
        },
      ],
    },
    {
      id: "process-dashboard",
      title: "Process Monitoring Dashboard",
      blocks: [
        {
          type: "paragraph",
          text: "Switch the fictional host across eight conditions. Search and sort the process table, filter by state, inspect details and parent/child links, and keep the embedded terminal on the same snapshot.",
        },
        {
          type: "exercise",
          id: "process-performance-dashboard",
        },
      ],
    },
    {
      id: "terminal-lab",
      title: "Process Monitoring Terminal",
      blocks: [
        {
          type: "paragraph",
          text: "Practice `ps`, `top`, `htop`, `pgrep`, `pidof`, `pstree`, `nice`, and `renice` against the healthy snapshot. Priority changes affect only the fictional in-memory table.",
        },
        {
          type: "terminal",
          preset: "process-performance",
          suggestionsLabel: "Process commands",
          suggestions: [
            { command: "ps aux", label: "ps aux" },
            { command: "ps -ef", label: "ps -ef" },
            { command: "ps aux --sort=-%cpu", label: "sort CPU" },
            { command: "ps -p 2210", label: "ps -p" },
            { command: "top", label: "top" },
            { command: "htop", label: "htop" },
            { command: "pgrep node", label: "pgrep" },
            { command: "pidof java", label: "pidof" },
            { command: "pstree", label: "pstree" },
            { command: "renice 10 -p 3100", label: "renice" },
            { command: "help", label: "help" },
          ],
        },
      ],
    },
    {
      id: "process-tree",
      title: "Interactive Process Tree",
      blocks: [
        {
          type: "paragraph",
          text: "Explore how daemons, application workers, and background tasks relate. Select a process to inspect PID, PPID, state, and resource fields.",
        },
        {
          type: "exercise",
          id: "process-performance-tree",
        },
      ],
    },
    {
      id: "investigation-lab",
      title: "Process Investigation Lab",
      blocks: [
        {
          type: "paragraph",
          text: "Six incidents: high CPU, memory pressure, zombies, uninterruptible sleep, background contention, and thread explosion. Each includes symptoms, evidence, questions, hints, and feedback.",
        },
        {
          type: "exercise",
          id: "process-performance-practice",
        },
      ],
    },
    {
      id: "scheduling-lab",
      title: "Scheduling Priority Exercise",
      blocks: [
        {
          type: "paragraph",
          text: "Change simulated nice values, compare relative scheduling shares, and reset the exercise. Remember: preference is not a precise CPU guarantee.",
        },
        {
          type: "exercise",
          id: "process-performance-scheduling-lab",
        },
      ],
    },
    {
      id: "final-investigation",
      title: "Practical Investigation",
      blocks: [
        {
          type: "paragraph",
          text: "Investigate a fictional application server with slow responses and intermittent resource exhaustion. Inspect processes, states, memory, hierarchy, and contention — then choose a simulated improvement and verify.",
        },
        {
          type: "exercise",
          id: "process-performance-assessment",
        },
      ],
    },
    {
      id: "knowledge-check",
      title: "Knowledge Check",
      blocks: [
        {
          type: "paragraph",
          text: "Ten questions on PID/PPID, threads, states, zombies, RSS versus VSZ, nice values, priority, and parent-child relationships.",
        },
        {
          type: "exercise",
          id: "process-performance-quiz",
        },
      ],
    },
    {
      id: "summary",
      title: "Summary",
      blocks: [
        {
          type: "paragraph",
          text: "Process performance work is structured inspection — not guessing which PID to kill.",
        },
        {
          type: "list",
          items: [
            "A process is a running program with a PID; PPID reveals its parent",
            "States matter: `R` for compute, `D` for likely I/O waits, `Z` for unreaped exits",
            "Read %CPU, RSS, VSZ, threads, context switches, and nice together with workload context",
            "High usage is not automatically bad — trends and SLOs decide",
            "`ps`, `top`/`htop`, `pgrep`/`pidof`, and `pstree` answer different questions",
            "Nice/renice change preference; they do not replace root-cause fixes",
            "Parent/child trees explain workers, daemons, and zombie ownership",
          ],
        },
        {
          type: "callout",
          title: "Next up: System Load and Resource Bottlenecks",
          text: "[System Load and Resource Bottlenecks](/learn/performance/system-load-and-bottlenecks) is the next Stage 05 lesson. It connects process-level signals to load average and whole-system saturation — covering load vs CPU utilization, I/O-wait induced load, and a systematic bottleneck investigation workflow.",
        },
      ],
    },
  ],
} as const satisfies Lesson;
