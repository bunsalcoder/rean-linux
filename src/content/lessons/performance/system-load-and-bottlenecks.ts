import type { Lesson } from "@/types/lesson";

export const systemLoadAndBottlenecksLesson = {
  slug: "system-load-and-bottlenecks",
  level: "performance",
  levelNumber: "05",
  difficulty: "Advanced",
  readingTime: "25–30 min read",
  title: "System Load and Resource Bottlenecks",
  description:
    "Interpret load average accurately, distinguish CPU-bound from I/O-bound saturation, correlate resource metrics, and follow a systematic bottleneck investigation workflow.",
  seoTitle:
    "System Load and Resource Bottlenecks — Linux Performance | Rean Linux",
  seoDescription:
    "Learn to interpret Linux load average, separate CPU-bound and I/O-bound saturation, and correlate resource metrics to find the real bottleneck — using fictional simulations only, never your host.",
  breadcrumb: [
    { label: "Learn", href: "/learn" },
    {
      label: "Linux Performance and Troubleshooting",
      href: "/learn/performance",
    },
    { label: "System Load and Resource Bottlenecks" },
  ],
  intro: [
    {
      type: "paragraph",
      text: "After [Process Performance Troubleshooting](/learn/performance/process-performance), this lesson focuses on **system load** — what load average actually measures, why it can be high without saturating CPUs, and how to identify which resource is the real bottleneck. You will learn to correlate CPU, memory, disk, and network metrics rather than relying on any single number.",
    },
    {
      type: "callout",
      title: "Learning safety",
      text: "Everything here is **simulated**. The app never reads your real system load, never executes `vmstat`, `mpstat`, or `iostat` on your computer, never reads `/proc`, and never inspects host CPU, memory, disk, or network. All metric values, process tables, and timelines are fictional in-memory data for education only.",
    },
  ],
  sections: [
    {
      id: "understanding-load",
      title: "Understanding System Load",
      blocks: [
        {
          type: "paragraph",
          text: "**Load average** is one of the most misunderstood Linux metrics. The three numbers reported by `uptime`, `top`, and `vmstat` represent the average number of tasks in the **run queue** over the past 1, 5, and 15 minutes. The critical word is *tasks* — not CPUs, not CPU utilization percentage.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Load average (1 / 5 / 15)",
              description:
                "Exponentially weighted moving averages of the number of schedulable tasks — both runnable (R state) and uninterruptible blocked (D state) — computed by the kernel every 5 seconds and reported as three windows.",
            },
            {
              term: "Runnable task (R)",
              description:
                "A task that is on a CPU running user or kernel code, or is in the run queue waiting for a free CPU. Running tasks consume CPU time; queued runnable tasks wait for a core but still count toward load.",
            },
            {
              term: "Uninterruptible blocked task (D)",
              description:
                "A task waiting on a kernel-managed event it cannot be interrupted from — primarily block/disk I/O, and sometimes other uninterruptible kernel waits. Most network waits use interruptible sleep (S), not D. D-state tasks increment load average WITHOUT using CPU cycles.",
            },
            {
              term: "CPU count context",
              description:
                "A load of 4.0 on a 4-CPU host means every CPU is busy or one task is waiting per CPU on average — the system is at capacity. The same load of 4.0 on a 16-CPU host means only 25% of CPUs are engaged.",
            },
          ],
        },
        {
          type: "callout",
          title: "The load vs CPU util distinction",
          text: "**High load does not automatically mean high CPU utilization.** If 5 tasks are blocked in D state waiting for disk and 0 tasks are runnable, load will be 5 but CPU utilization will be near 0%. You MUST check `wa` (I/O wait) and the blocked task count (`b` in `vmstat`) to know what is actually happening.",
        },
        {
          type: "table",
          caption: "Interpreting load average relative to CPU count",
          headers: ["Load vs CPUs", "What it suggests", "Next step"],
          rows: [
            [
              "Load << CPUs",
              "System has spare capacity. Normal or underloaded.",
              "Verify with `top` — might just be a quiet period.",
            ],
            [
              "Load ≈ CPUs",
              "System is at capacity. Worth monitoring trend direction.",
              "Check whether load is rising or falling (compare 1/5/15 min values).",
            ],
            [
              "Load >> CPUs (high `us`)",
              "CPU-bound saturation — runnable tasks exceed CPUs.",
              "`mpstat -P ALL` to find the busy CPU(s); `ps aux --sort=-%cpu` for the hot process.",
            ],
            [
              "Load >> CPUs (low `us`, high `wa`)",
              "I/O-bound load — blocked D-state tasks inflate load without CPU burn.",
              "`vmstat` for blocked count (`b`) and `wa`; `iostat -x` for the saturated device.",
            ],
            [
              "Load >> CPUs (low `us`, no `wa`)",
              "Could be memory pressure inflating swap activity or D-state on something other than disk.",
              "`free -h` for available memory and swap rates; check for high si/so in `vmstat`.",
            ],
          ],
        },
        {
          type: "paragraph",
          text: "The **15-minute load** is a historical reference; the **5-minute** is medium-term; the **1-minute** is the most recent. When 1-min > 5-min > 15-min, load is growing. When 1-min < 15-min, load is receding. This trend direction is often more actionable than the absolute value.",
        },
      ],
    },
    {
      id: "bottleneck-categories",
      title: "Understanding Bottleneck Categories",
      blocks: [
        {
          type: "paragraph",
          text: "A **bottleneck** is the resource that limits overall system throughput. Performance problems on Linux typically originate from one of five resource categories. Identifying the right category before proposing a fix prevents wasted effort.",
        },
        {
          type: "heading",
          level: 3,
          text: "1. CPU Saturation",
        },
        {
          type: "table",
          caption: "CPU saturation at a glance",
          headers: ["Dimension", "Detail"],
          rows: [
            [
              "Symptoms",
              "High load; high `us` (user CPU); long runnable queue; app latency proportional to CPU demand",
            ],
            [
              "Key metrics",
              "`%us` in top/mpstat; vmstat `r` column; load >> CPUs",
            ],
            [
              "Primary commands",
              "`top`, `mpstat -P ALL`, `ps aux --sort=-%cpu`",
            ],
            [
              "Typical causes",
              "Tight compute loops, missing indexes (CPU sorts), thread storms, inefficient algorithms",
            ],
            [
              "Investigation steps",
              "Confirm high `us` and low `wa`, compare load to logical CPU count, find the hottest runnable processes with `ps`/`top`",
            ],
            [
              "Common misconception",
              '"High load always means CPU saturation" — not true when `wa` is elevated or tasks are blocked in D state',
            ],
          ],
        },
        {
          type: "heading",
          level: 3,
          text: "2. Memory Bottleneck",
        },
        {
          type: "table",
          caption: "Memory bottleneck at a glance",
          headers: ["Dimension", "Detail"],
          rows: [
            [
              "Symptoms",
              "Falling available memory; active swap (si/so > 0); disk I/O inflated by paging; app slowdowns",
            ],
            [
              "Key metrics",
              "Available MiB in `free -h`; `si`/`so` columns in `vmstat`; swap used",
            ],
            ["Primary commands", "`free -h`, `vmstat`, `ps aux --sort=-%mem`"],
            [
              "Typical causes",
              "Memory leaks, oversized heap, too many processes, insufficient RAM for workload",
            ],
            [
              "Investigation steps",
              "Confirm available memory and swap rates, identify the largest RSS consumers, decide whether growth is a leak or expected demand",
            ],
            [
              "Common misconception",
              '"Disk I/O elevation means a disk bottleneck" — if swap is active, disk I/O is often a symptom of memory pressure',
            ],
          ],
        },
        {
          type: "heading",
          level: 3,
          text: "3. Disk I/O Bottleneck",
        },
        {
          type: "table",
          caption: "Disk I/O bottleneck at a glance",
          headers: ["Dimension", "Detail"],
          rows: [
            [
              "Symptoms",
              "High disk util/await/queue; elevated `wa`; many D-state tasks; high load with only moderate CPU `us`",
            ],
            [
              "Key metrics",
              "`%util`, `await`, `aqu-sz` in `iostat -x`; `%wa` in top/mpstat; vmstat `b`, `bi`/`bo`",
            ],
            [
              "Primary commands",
              "`iostat -x`, `vmstat 1 5`, `mpstat`, `ps aux` for D-state processes",
            ],
            [
              "Typical causes",
              "Backup jobs, bulk imports, unindexed queries, write-heavy apps, slow storage, NFS stalls",
            ],
            [
              "Investigation steps",
              "Separate compute from wait (`us` vs `wa`), confirm blocked tasks, identify the saturated device and which process is waiting",
            ],
            [
              "Common misconception",
              '"High load always means CPU saturation" or "adding CPUs fixes a disk bottleneck" — CPUs may sit idle waiting for I/O, and D-state waits are not cleaned up with SIGKILL',
            ],
          ],
        },
        {
          type: "heading",
          level: 3,
          text: "4. Network Bottleneck",
        },
        {
          type: "table",
          caption: "Network bottleneck at a glance",
          headers: ["Dimension", "Detail"],
          rows: [
            [
              "Symptoms",
              "CPU, memory, and disk look healthy; app responses are slow; elevated path latency or packet loss",
            ],
            [
              "Key metrics",
              "Network latency, throughput, packet loss, established / TIME_WAIT counts",
            ],
            [
              "Primary commands",
              "`ss -s` (and network tools outside this simulator such as ping or interface counters)",
            ],
            [
              "Typical causes",
              "Congested path, misconfigured MTU, ISP issue, overloaded load balancer, chatty remote clients",
            ],
            [
              "Investigation steps",
              "Confirm local resources are healthy, inspect socket summary, compare app latency with network latency, check whether connection counts look abnormal",
            ],
            [
              "Common misconception",
              '"If CPU and memory are fine, the host must be fine" — network delay can make a healthy host look broken from the user\'s perspective',
            ],
          ],
        },
        {
          type: "heading",
          level: 3,
          text: "5. Application or Dependency Bottleneck",
        },
        {
          type: "table",
          caption: "Application / dependency bottleneck at a glance",
          headers: ["Dimension", "Detail"],
          rows: [
            [
              "Symptoms",
              "Host resources appear healthy; the application is still slow because it waits on a database, API, or other dependency",
            ],
            [
              "Key metrics",
              "Application response time, dependency latency, request queueing inside the app, error/timeout rates",
            ],
            [
              "Primary commands",
              "`ss -s` for connection behavior; application and database metrics (outside host resource tools)",
            ],
            [
              "Typical causes",
              "Slow SQL queries, remote API timeouts, lock contention, connection pool exhaustion, retries amplifying load",
            ],
            [
              "Investigation steps",
              "Prove host CPU/memory/disk/network are not saturated, then move to app traces, dependency latency, and query or API timing",
            ],
            [
              "Common misconception",
              '"The host is fine so the app must be fine" — dependency health is not visible in load average or CPU util alone',
            ],
          ],
        },
      ],
    },
    {
      id: "resource-correlation",
      title: "Resource Correlation",
      blocks: [
        {
          type: "paragraph",
          text: "Real incidents rarely present as a single metric spike. Memory exhaustion causes swap activity, which causes disk I/O elevation, which blocks tasks, which inflates load. Following the **causal chain** backward to the root cause is the skill this section builds.",
        },
        {
          type: "list",
          ordered: false,
          items: [
            "**Memory → Disk**: When RAM is exhausted and swap is active, the kernel pages memory to and from disk. Disk util rises as a consequence of memory pressure — not from application write workload.",
            "**Disk → Load**: When disk await is high, tasks wait in uninterruptible D state. These D-state tasks add to the load average without consuming CPU.",
            "**CPU → App latency**: When CPUs are saturated, work queues behind the available cores. App response time rises proportionally with the queue depth.",
            "**Dependency → App latency**: When an upstream service (database, API) is slow, the application waits on it. Host resources remain healthy but the app appears slow. Host metrics do not capture this.",
          ],
        },
        {
          type: "callout",
          title: "One metric is never the whole story",
          text: "A single metric value in isolation is often misleading. High disk util might be a backup job. High load might be a cron burst. High CPU might be an expected analytics job. **Trend, context, and correlated metrics decide whether a value is harmful.** The timeline exercises below teach this skill.",
        },
      ],
    },
    {
      id: "troubleshooting-workflow",
      title: "Systematic Troubleshooting Workflow",
      blocks: [
        {
          type: "paragraph",
          text: "Following a consistent sequence prevents anchoring on the wrong metric. This 10-step workflow guides your investigation from symptom to fix.",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "**Establish the symptom**: What is slow or failing? Application response time, job duration, timeouts? Quantify it.",
            "**Get load and uptime**: `uptime` — note the 1/5/15 trend direction. High and rising vs high and falling are different situations.",
            "**Check CPU us and wa**: `top` or `mpstat` — is `us` high (CPU-bound) or `wa` high (I/O-bound)? Low `us` and high `wa` rules out CPU saturation.",
            "**Check runnable vs blocked**: `vmstat 1 5` — is the `r` column long (CPU queue) or the `b` column long (I/O queue)?",
            "**Check disk**: `iostat -x` — is any device at high `%util` or `await`? Queue depth (`aqu-sz`) above 1 is worth investigating.",
            "**Check memory**: `free -h` — is available memory very low? Is swap actively in use (`si`/`so` > 0 in `vmstat`)?",
            "**Check processes**: `ps aux --sort=-%cpu` or `ps aux --sort=-%mem` — which process dominates? Is any stuck in state D?",
            "**Check network / connections**: `ss -s` — are TIME_WAIT counts abnormally high? Any signs of connection exhaustion?",
            "**Identify the primary bottleneck**: Correlate the evidence across all dimensions. Find the metric that explains the others (the root cause).",
            "**Propose a targeted fix**: Match the fix to the diagnosed bottleneck. CPU-bound → code profiling. I/O-bound → reschedule jobs or upgrade storage. Memory → find the leak. Never prescribe more CPUs for an I/O-bound workload.",
          ],
        },
        {
          type: "note",
          text: "Steps 2–8 can be done in parallel or reordered based on what alerts fired. The discipline is in step 9 — do not stop at the first abnormal metric. Cross-check until you find the root cause.",
        },
      ],
    },
    {
      id: "knowledge-check-mid",
      title: "Knowledge Check",
      blocks: [
        {
          type: "paragraph",
          text: "Confirm your understanding of load average, I/O wait, and bottleneck categories before the hands-on labs.",
        },
        {
          type: "exercise",
          id: "system-load-and-bottlenecks-knowledge-check",
        },
      ],
    },
    {
      id: "commands-reference",
      title: "Commands Reference",
      blocks: [
        {
          type: "table",
          caption: "Commands in this lesson's terminal lab",
          headers: ["Command", "What it shows", "Key fields"],
          rows: [
            ["`uptime`", "Load average plus uptime", "1/5/15-min load"],
            [
              "`top`",
              "Live process view with CPU/memory header",
              "`%us`, `%sy`, `%id`, `%wa`; Tasks running/blocked",
            ],
            [
              "`vmstat 1 5`",
              "Virtual memory and CPU stats across 5 intervals",
              "`r` runnable, `b` blocked, `si` swap-in, `so` swap-out, `wa`",
            ],
            [
              "`mpstat`",
              "Per-CPU-aggregate CPU breakdown",
              "`%user`, `%iowait`, `%idle`",
            ],
            [
              "`mpstat -P ALL`",
              "Per-CPU statistics for each logical CPU",
              "Same as mpstat but broken down per core",
            ],
            [
              "`iostat -x`",
              "Extended I/O statistics per device",
              "`%util`, `await`, `aqu-sz` (queue depth), `rkB/s`, `wkB/s`",
            ],
            [
              "`free -h`",
              "Memory and swap in human-readable units",
              "`available`, swap `used`, `buff/cache`",
            ],
            ["`sar -u`", "SAR CPU summary", "Same fields as mpstat"],
            [
              "`sar -r`",
              "SAR memory summary",
              "`kbmemfree`, `%memused`, `kbswpused`",
            ],
            ["`sar -d`", "SAR disk activity summary", "`await`, `%util`"],
            [
              "`ps aux --sort=-%cpu`",
              "Processes sorted by CPU descending",
              "`STAT` column for D/R state; `%CPU`, `%MEM`",
            ],
            [
              "`ss -s`",
              "Socket / connection count summary",
              "`estab`, `timewait`",
            ],
          ],
        },
      ],
    },
    {
      id: "dashboard",
      title: "Load Condition Dashboard",
      blocks: [
        {
          type: "paragraph",
          text: "Select one of eight simulated load conditions and explore the correlated metric snapshot. Use the embedded terminal to run the commands from the reference table above.",
        },
        {
          type: "exercise",
          id: "system-load-and-bottlenecks-dashboard",
        },
      ],
    },
    {
      id: "terminal-lab",
      title: "Terminal Practice",
      blocks: [
        {
          type: "paragraph",
          text: "Use the terminal below to practice the commands in an I/O-wait scenario. The preset starts in the `io-wait-load` condition.",
        },
        {
          type: "terminal",
          preset: "system-load-and-bottlenecks",
          suggestions: [
            { command: "uptime", label: "uptime" },
            { command: "vmstat 1 5", label: "vmstat 1 5" },
            { command: "mpstat -P ALL", label: "mpstat -P ALL" },
            { command: "iostat -x", label: "iostat -x" },
            { command: "free -h", label: "free -h" },
            { command: "ps aux --sort=-%cpu", label: "ps aux" },
            { command: "help", label: "help" },
          ],
          suggestionsLabel: "Try a command",
        },
      ],
    },
    {
      id: "investigation-lab",
      title: "Investigation Lab",
      blocks: [
        {
          type: "paragraph",
          text: "Work through six investigations, each representing a different bottleneck type. For each scenario you will read the evidence, answer guiding questions, and choose the correct finding.",
        },
        {
          type: "exercise",
          id: "system-load-and-bottlenecks-practice",
        },
      ],
    },
    {
      id: "timeline",
      title: "Resource Correlation Timeline",
      blocks: [
        {
          type: "paragraph",
          text: "Explore three predefined incident timelines to see how metrics rise and fall together. Click any time point to inspect correlated values, then answer the correlation question.",
        },
        {
          type: "exercise",
          id: "system-load-and-bottlenecks-timeline",
        },
      ],
    },
    {
      id: "final-investigation",
      title: "Final Investigation",
      blocks: [
        {
          type: "paragraph",
          text: "Walk through a multi-step investigation of an I/O-wait incident: inspect symptoms, choose diagnostic commands, interpret results, identify the bottleneck, explain the load/CPU distinction, and recommend a fix.",
        },
        {
          type: "exercise",
          id: "system-load-and-bottlenecks-assessment",
        },
      ],
    },
    {
      id: "knowledge-check",
      title: "Quiz",
      blocks: [
        {
          type: "paragraph",
          text: "Test your understanding of load average, bottleneck categories, resource correlation, and diagnostic commands.",
        },
        {
          type: "exercise",
          id: "system-load-and-bottlenecks-quiz",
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
            "**Load average counts both R (runnable) and D (blocked) tasks** over 1, 5, and 15-minute windows. It is not a CPU utilization percentage.",
            "**High load ≠ CPU saturation.** Check `wa` and the blocked count (`b` in vmstat) before concluding.",
            "**Five bottleneck categories**: CPU saturation, I/O-wait induced load, memory pressure, disk I/O bottleneck, network/dependency. Each has different leading metrics.",
            "**Correlation matters.** Memory exhaustion → swap paging → disk I/O elevation → D-state tasks → high load. Fix the root cause, not the downstream symptoms.",
            "**Systematic workflow**: load trend → CPU us/wa → vmstat r/b → iostat → free → processes → network → identify root cause → targeted fix.",
            "`vmstat 1 5` and `mpstat` are your first tools to split CPU-bound from I/O-bound. `iostat -x` confirms which device is under pressure.",
          ],
        },
        {
          type: "callout",
          title: "What comes next",
          text: "Continue in [**Network Performance Troubleshooting**](/learn/performance/network-performance) — latency, throughput, packet loss, DNS delay, TCP sockets, and a systematic network investigation workflow.",
        },
      ],
    },
  ],
  navigation: {
    previous: {
      label: "Process Performance Troubleshooting",
      href: "/learn/performance/process-performance",
    },
    next: {
      label: "Network Performance Troubleshooting",
      href: "/learn/performance/network-performance",
    },
  },
} as const satisfies Lesson;
