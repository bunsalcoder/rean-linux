import type { Lesson } from "@/types/lesson";

export const performanceOptimizationLesson = {
  slug: "optimization",
  level: "performance",
  levelNumber: "05",
  difficulty: "Advanced",
  readingTime: "30–40 min read",
  title: "Linux Performance Optimization",
  description:
    "Establish baselines, target measured bottlenecks, apply safe simulated optimizations across CPU, memory, disk, network, services, and applications, then validate before-and-after results.",
  seoTitle: "Linux Performance Optimization — Linux Performance | Rean Linux",
  seoDescription:
    "Learn Linux performance optimization: baselines, bottleneck-targeted tuning, CPU/memory/disk/network/service/app trade-offs, and before-and-after validation — fictional simulations only.",
  breadcrumb: [
    { label: "Learn", href: "/learn" },
    {
      label: "Linux Performance and Troubleshooting",
      href: "/learn/performance",
    },
    { label: "Linux Performance Optimization" },
  ],
  intro: [
    {
      type: "paragraph",
      text: "After [Application Performance Troubleshooting](/learn/performance/application-performance), this lesson focuses on **safe optimization**: measure a baseline, identify the real bottleneck, change one thing at a time, and compare results — without guessing.",
    },
    {
      type: "callout",
      title: "Learning safety",
      text: "Everything here is **simulated**. The app never executes real shell commands, never changes host process priorities, memory, swap, disks, network interfaces, systemd units, or application configs, and never reads live host metrics. All dashboards, labs, and terminal outputs are fictional in-memory training data.",
    },
  ],
  sections: [
    {
      id: "fundamentals",
      title: "Performance Optimization Fundamentals",
      blocks: [
        {
          type: "paragraph",
          text: "**Optimization** improves measured performance toward an objective. **Troubleshooting** finds why something is wrong. Optimize after you know the bottleneck — not instead of diagnosing it.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Baseline measurement",
              description:
                "A recorded snapshot of key metrics under representative load before you change anything. Without it, you cannot prove improvement.",
            },
            {
              term: "Performance objective / SLI",
              description:
                "A measurable goal such as p95 < 300 ms, error rate < 1%, or disk await < 10 ms under a defined workload.",
            },
            {
              term: "Latency",
              description: "How long one operation takes end-to-end.",
            },
            {
              term: "Throughput",
              description:
                "How much work completes per unit time (RPS, MB/s, IOPS).",
            },
            {
              term: "Utilization",
              description:
                "How busy a resource is (CPU %, disk %util, pool % used).",
            },
            {
              term: "Saturation",
              description:
                "Demand exceeding capacity — queues grow and latency rises nonlinearly.",
            },
            {
              term: "Bottleneck",
              description:
                "The resource or stage that currently limits end-to-end performance.",
            },
            {
              term: "Capacity planning",
              description:
                "Estimating when demand will outgrow resources and what to scale.",
            },
            {
              term: "Workload characteristics",
              description:
                "CPU-bound vs I/O-bound, bursty vs steady, read-heavy vs write-heavy, interactive vs batch.",
            },
            {
              term: "Optimization trade-offs",
              description:
                "Every change has costs: complexity, risk, stale data, slower batch jobs, higher spend, or moved bottlenecks.",
            },
          ],
        },
        {
          type: "callout",
          title: "Measure, then change",
          text: "Target **measured** bottlenecks, not assumptions. One change at a time. Compare before and after. Watch for regressions in other resources.",
        },
        {
          type: "table",
          caption: "Optimization versus related activities",
          headers: ["Activity", "Primary question", "Output"],
          rows: [
            ["Monitoring", "What is happening now?", "Metrics and alerts"],
            [
              "Troubleshooting",
              "Why is it broken or slow?",
              "Root-cause hypothesis + evidence",
            ],
            [
              "Optimization",
              "How do we improve toward an objective?",
              "Validated change with before/after proof",
            ],
            [
              "Capacity planning",
              "Will we outgrow resources?",
              "Scaling or architecture decisions",
            ],
          ],
        },
      ],
    },
    {
      id: "cpu",
      title: "CPU Optimization",
      blocks: [
        {
          type: "paragraph",
          text: "CPU problems show up as high utilization, load above CPU count, long runnable queues, and rising latency for CPU-bound work. Confirm whether work is **CPU-bound** or waiting on I/O before tuning priorities.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Utilization vs saturation",
              description:
                "High util with spare idle may still be fine; saturation means runnable work waits.",
            },
            {
              term: "nice / renice",
              description:
                "Adjust scheduling priority. Higher nice = lower priority. Helps when CPU is contested.",
            },
            {
              term: "CPU affinity (conceptual)",
              description:
                "Pinning processes to cores can reduce cache churn for some workloads — advanced and easy to misuse.",
            },
            {
              term: "Multi-core distribution",
              description:
                "Parallel work can use more cores; single-threaded hotspots cannot.",
            },
            {
              term: "Context switching",
              description:
                "Too many runnable threads increase overhead; more concurrency is not free.",
            },
            {
              term: "Background workload",
              description:
                "Optional batch jobs can steal cycles from latency-sensitive services.",
            },
          ],
        },
        {
          type: "list",
          ordered: false,
          items: [
            "Inspect with simulated `top`, `ps`, `uptime`, `nproc`, `mpstat`.",
            "Reduce unnecessary CPU work before buying capacity.",
            "Use priority only when the bottleneck is CPU contention.",
            "Add CPU capacity when required business work still saturates cores after cleanup.",
          ],
        },
      ],
    },
    {
      id: "memory",
      title: "Memory Optimization",
      blocks: [
        {
          type: "paragraph",
          text: "Distinguish **memory utilization** from **memory pressure**. Available memory, reclaimable cache, and swap activity tell different stories.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Available memory",
              description:
                "Estimate of memory that can be given to new workloads without heavy swapping.",
            },
            {
              term: "Page cache and buffers",
              description:
                "File-backed cache that speeds I/O. Large cache is often healthy, not 'wasted RAM'.",
            },
            {
              term: "Swap / swappiness",
              description:
                "Kernel may page anonymous memory. Swappiness influences eagerness — it does not add RAM.",
            },
            {
              term: "Memory leaks",
              description:
                "Need a rising trend over time, not a single high RSS sample.",
            },
            {
              term: "OOM behavior",
              description:
                "When reclaim fails, the OOM killer may terminate processes — disabling swap can raise this risk.",
            },
            {
              term: "Application memory limits",
              description:
                "cgroup/container limits and app heaps bound growth; mis-sizing causes restarts or thrashing.",
            },
          ],
        },
        {
          type: "callout",
          title: "Myths to avoid",
          text: "Clearing page caches or disabling swap indiscriminately is **not** a general optimization strategy. Caches exist to avoid disk I/O; swap is a safety valve under pressure.",
        },
        {
          type: "list",
          ordered: false,
          items: [
            "Use simulated `free -h`, `vmstat`, `top`, `ps`, `swapon --show`.",
            "Fix memory demand and leaks before policy tricks.",
            "Treat thrashing (high si/so + iowait) as urgent.",
          ],
        },
      ],
    },
    {
      id: "disk",
      title: "Disk I/O Optimization",
      blocks: [
        {
          type: "paragraph",
          text: "Storage limits appear as high %util, await, queue depth, and application stalls while CPU still shows idle. Tuning depends on **workload** and **device** characteristics.",
        },
        {
          type: "table",
          caption: "Disk performance concepts",
          headers: ["Concept", "Why it matters", "Suspicious pattern"],
          rows: [
            [
              "Sequential vs random I/O",
              "Devices behave differently under each pattern",
              "Random writes with deep queues",
            ],
            [
              "IOPS vs throughput",
              "Small ops vs large streaming transfers",
              "IOPS ceiling with modest MB/s",
            ],
            [
              "Latency / await",
              "User-visible stalls",
              "Await rising with util",
            ],
            [
              "Queue depth",
              "Backlog at the device",
              "aqu-sz climbing under load",
            ],
            [
              "Filesystem capacity",
              "Full disks cause secondary failures",
              "df shows critical use%",
            ],
            [
              "Log retention",
              "Unbounded logs create write pressure",
              "Growing /var with write-heavy jobs",
            ],
          ],
        },
        {
          type: "list",
          ordered: false,
          items: [
            "Inspect with simulated `iostat`, `iotop`, `lsblk`, `df -h`, `du -sh`.",
            "Reduce unnecessary writes before exotic filesystem tuning.",
            "Choose storage that matches IOPS/latency needs.",
          ],
        },
      ],
    },
    {
      id: "network",
      title: "Network Optimization",
      blocks: [
        {
          type: "paragraph",
          text: "Network issues are not one knob. Separate **bandwidth saturation** from **latency**, **jitter**, **loss**, **retransmits**, and **connection pressure**.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Bandwidth vs throughput",
              description:
                "Capacity versus achieved transfer rate under loss/congestion.",
            },
            {
              term: "Latency and jitter",
              description:
                "Delay and variability — interactive apps feel both.",
            },
            {
              term: "Packet loss / TCP retransmits",
              description:
                "Loss triggers recovery and inflates latency; retries can amplify load.",
            },
            {
              term: "Connection reuse / DNS caching",
              description:
                "Avoid repeated handshakes and lookups on hot paths.",
            },
            {
              term: "MTU considerations",
              description:
                "Mismatch can cause fragmentation or silent black holes — diagnose carefully.",
            },
            {
              term: "Socket pressure",
              description:
                "Large established/time-wait counts can signal connection churn or overload.",
            },
          ],
        },
        {
          type: "list",
          ordered: false,
          items: [
            "Use simulated `ss -s`, `ss -tan`, `ip -s link`, `ip route`.",
            "Reduce retry storms during congestion.",
            "Do not 'fix' packet loss by raising CPU nice values.",
          ],
        },
      ],
    },
    {
      id: "services",
      title: "Service and Startup Optimization",
      blocks: [
        {
          type: "paragraph",
          text: "Unnecessary enabled services waste CPU, memory, and boot time. Safe cleanup requires understanding **dependencies** and **critical chains**.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Analyze startup with simulated `systemd-analyze` and service status.",
            "Identify optional units that are not required on this host role.",
            "Confirm Requires/Wants relationships before disabling anything.",
            "Never disable essential remote access or device management 'for speed'.",
            "Re-measure resource burn and startup timing after changes.",
          ],
        },
        {
          type: "callout",
          title: "Dependency caution",
          text: "Disabling services without understanding dependencies can break functionality hours later. Prefer evidence that a unit is unused and nonessential.",
        },
      ],
    },
    {
      id: "application",
      title: "Application Optimization",
      blocks: [
        {
          type: "paragraph",
          text: "Application tuning covers workers, pools, caches, retries, and dependency latency. **More concurrency is not automatically faster.**",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Request latency & percentiles",
              description: "p95/p99 catch tails that averages hide.",
            },
            {
              term: "Worker / thread pools",
              description:
                "Finite executors; saturation queues work before business logic runs.",
            },
            {
              term: "Database connection pools",
              description:
                "Exhaustion waits for a slot even if SQL is fast once started.",
            },
            {
              term: "Caching strategies",
              description:
                "Higher hit ratio reduces origin load; TTL trades freshness.",
            },
            {
              term: "Retry behavior",
              description: "Helps blips; amplifies outages when unbounded.",
            },
            {
              term: "Queue management",
              description:
                "Admission control and backpressure beat silent unbounded queues.",
            },
          ],
        },
        {
          type: "callout",
          title: "Workers and pools",
          text: "Raising workers against a saturated DB pool or slow dependency often increases waits. Size concurrency to real downstream capacity.",
        },
      ],
    },
    {
      id: "workflow",
      title: "Optimization Workflow",
      blocks: [
        {
          type: "paragraph",
          text: "Use a repeatable workflow so each change has a clear hypothesis and proof.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Establish a baseline.",
            "Define a measurable performance objective.",
            "Identify the dominant bottleneck.",
            "Select one targeted optimization.",
            "Predict expected impact and risks.",
            "Apply a simulated change.",
            "Compare before-and-after metrics.",
            "Check for regressions in other resources.",
            "Validate application and system behavior.",
            "Document the result and remaining limitations.",
          ],
        },
      ],
    },
    {
      id: "knowledge-check-mid",
      title: "Knowledge Check",
      blocks: [
        {
          type: "paragraph",
          text: "Confirm baselines, optimization versus troubleshooting, CPU priority, memory myths, and core signals before the interactive labs.",
        },
        {
          type: "exercise",
          id: "performance-optimization-knowledge-check",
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
            ["`uptime`", "Load averages", "Load vs CPU count"],
            ["`top` / `ps`", "Processes & CPU/mem", "Hot processes, nice"],
            ["`free -h` / `vmstat`", "Memory & swap", "Available, si/so"],
            ["`iostat` / `iotop`", "Disk pressure", "util, await, writers"],
            ["`df -h` / `du -sh`", "Capacity / usage", "Full filesystems"],
            ["`ss` / `ip`", "Sockets & links", "Loss, retransmits, peers"],
            ["`systemctl status`", "Service health", "Optional vs essential"],
            ["`systemd-analyze`", "Startup timing", "Slow optional units"],
            ["`nice` / `renice`", "Priority (simulated)", "CPU contention"],
          ],
        },
      ],
    },
    {
      id: "dashboard",
      title: "Interactive Performance Optimization Dashboard",
      blocks: [
        {
          type: "paragraph",
          text: "Explore ten deterministic scenarios spanning healthy baseline, CPU, memory, swap, disk, network, services, workers, DB pool, and mixed bottlenecks. Metrics stay internally consistent with the terminal.",
        },
        {
          type: "exercise",
          id: "performance-optimization-dashboard",
        },
      ],
    },
    {
      id: "terminal-lab",
      title: "Terminal Practice",
      blocks: [
        {
          type: "paragraph",
          text: "Practice correlation commands on the healthy baseline. Use the scenario dashboard for abnormal outputs — everything stays fictional.",
        },
        {
          type: "terminal",
          preset: "performance-optimization",
          suggestions: [
            { command: "uptime", label: "uptime" },
            { command: "top", label: "top" },
            { command: "free -h", label: "free -h" },
            { command: "iostat", label: "iostat" },
            { command: "ss -s", label: "ss -s" },
            { command: "systemctl status rean-api", label: "status api" },
            { command: "help", label: "help" },
          ],
          suggestionsLabel: "Try a command",
        },
      ],
    },
    {
      id: "optimization-lab",
      title: "Before-and-After Optimization Lab",
      blocks: [
        {
          type: "paragraph",
          text: "Select a problem, inspect baseline metrics, choose one action, apply it, compare results, review side effects, and decide whether to keep or revert. Some actions have limited benefit or negative effects.",
        },
        {
          type: "exercise",
          id: "performance-optimization-lab",
        },
      ],
    },
    {
      id: "decision-exercises",
      title: "Optimization Decision Exercises",
      blocks: [
        {
          type: "paragraph",
          text: "Six evidence-based exercises: CPU saturation, memory pressure, disk I/O, network congestion, startup services, and application/pool bottlenecks.",
        },
        {
          type: "exercise",
          id: "performance-optimization-practice",
        },
      ],
    },
    {
      id: "comparison",
      title: "Performance Comparison and Regression Analysis",
      blocks: [
        {
          type: "paragraph",
          text: "Compare baseline versus optimized metrics across CPU, memory, storage, network, and application signals. Watch how one change can improve one resource while regressing another.",
        },
        {
          type: "exercise",
          id: "performance-optimization-comparison",
        },
      ],
    },
    {
      id: "final-assessment",
      title: "Final Optimization Assessment",
      blocks: [
        {
          type: "paragraph",
          text: "Integrate the workflow on a mixed multi-resource incident. You are scored on diagnosis, evidence, safety, and effectiveness — not on how many knobs you turn.",
        },
        {
          type: "exercise",
          id: "performance-optimization-assessment",
        },
      ],
    },
    {
      id: "knowledge-check",
      title: "Quiz",
      blocks: [
        {
          type: "paragraph",
          text: "Test baselines, CPU priority, memory/swap myths, disk and network tuning, systemd dependencies, workers/pools, regressions, and workflow discipline.",
        },
        {
          type: "exercise",
          id: "performance-optimization-quiz",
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
            "**Measure first.** Baselines make before/after meaningful.",
            "**Optimize bottlenecks**, not assumptions.",
            "**One change at a time**, with predicted impact and risks.",
            "**CPU priority** helps CPU contention — not disk or memory exhaustion.",
            "**Do not** clear caches or disable swap as a general fix.",
            "**Storage tuning** depends on workload and device reality.",
            "**Network** needs loss/latency/retransmit clarity, not CPU myths.",
            "**Services:** disable unused optionals only; preserve essentials.",
            "**App concurrency** can move bottlenecks to pools and dependencies.",
            "**Watch regressions** across resources after every change.",
          ],
        },
        {
          type: "callout",
          title: "What comes next",
          text: "The next lesson is the **Linux Performance and Troubleshooting Challenge** at `/learn/performance/challenge` — an integrated investigation that combines diagnosis, optimization, and verification (coming soon).",
        },
      ],
    },
  ],
  navigation: {
    previous: {
      label: "Application Performance Troubleshooting",
      href: "/learn/performance/application-performance",
    },
    next: {
      label: "Linux Performance and Troubleshooting Challenge",
      href: "/learn/performance/challenge",
      unavailable: true,
    },
  },
} as const satisfies Lesson;
