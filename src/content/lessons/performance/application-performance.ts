import type { Lesson } from "@/types/lesson";

export const applicationPerformanceLesson = {
  slug: "application-performance",
  level: "performance",
  levelNumber: "05",
  difficulty: "Advanced",
  readingTime: "25–30 min read",
  title: "Application Performance Troubleshooting",
  description:
    "Investigate slow applications, service bottlenecks, dependency delays, cache and database pressure, and evidence-based optimization — in safe simulations only.",
  seoTitle:
    "Application Performance Troubleshooting — Linux Performance | Rean Linux",
  seoDescription:
    "Learn application performance troubleshooting: latency percentiles, CPU and memory pressure, database pools, caching, dependency timeouts, retry storms, and a systematic workflow — fictional simulations only.",
  breadcrumb: [
    { label: "Learn", href: "/learn" },
    {
      label: "Linux Performance and Troubleshooting",
      href: "/learn/performance",
    },
    { label: "Application Performance Troubleshooting" },
  ],
  intro: [
    {
      type: "paragraph",
      text: "After [Boot Performance and Startup Troubleshooting](/learn/performance/boot-performance), this lesson focuses on **applications that are already running** but feel slow. You will connect request latency and throughput to CPU, memory, workers, databases, caches, and external dependencies — then practice an evidence-based troubleshooting workflow.",
    },
    {
      type: "callout",
      title: "Learning safety",
      text: "Everything here is **simulated**. The app never executes real shell commands, never inspects host processes, sockets, databases, or caches, never sends real API requests, and never changes real application configuration. All metrics, logs, lifecycle timings, and terminal outputs are fictional in-memory training data.",
    },
  ],
  sections: [
    {
      id: "fundamentals",
      title: "Application Performance Fundamentals",
      blocks: [
        {
          type: "paragraph",
          text: "Users experience **response time**. Operators also watch **request rate**, **errors**, and **saturation**. A healthy average can still hide a painful tail.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Request lifecycle",
              description:
                "The path a request takes: client → network → application server → worker → cache / database / external dependency → response. Time spent in each stage adds up.",
            },
            {
              term: "Request rate / throughput",
              description:
                "How many requests complete per second (RPS). Capacity planning cares about sustained throughput under acceptable latency.",
            },
            {
              term: "Response time / latency",
              description:
                "How long one request takes end-to-end. Interactive systems feel latency immediately.",
            },
            {
              term: "Average vs percentiles",
              description:
                "The mean can look fine while p95/p99 explode. Percentiles describe the distribution users actually feel.",
            },
            {
              term: "p50, p95, p99",
              description:
                "Median (p50) and tail percentiles. If p50 is 70 ms but p99 is 2 s, a small fraction of requests dominate complaints.",
            },
            {
              term: "Error rate & timeout rate",
              description:
                "Failed or abandoned requests. Timeouts often mean something on the path was too slow, not necessarily “the CPU is full.”",
            },
            {
              term: "Concurrent requests",
              description:
                "In-flight work. Rising concurrency with rising latency often means queueing or waiting on a shared resource.",
            },
            {
              term: "Queueing & saturation",
              description:
                "When workers, pools, or admission limits fill, new work waits. Latency grows nonlinearly near saturation.",
            },
          ],
        },
        {
          type: "callout",
          title: "Why averages mislead",
          text: "Example: 99 requests finish in 50 ms and 1 request takes 5 s. The average is ~100 ms (looks “okay”), but p99 is multi-second pain. Always inspect percentiles and error/timeout rates together.",
        },
        {
          type: "table",
          caption: "Signals and user-visible effects",
          headers: ["Signal", "User-visible effect", "Example"],
          rows: [
            [
              "High p95/p99",
              "Intermittent “sometimes slow” reports",
              "Checkout usually fine; 1 in 20 carts hangs",
            ],
            [
              "High RPS near limits",
              "Everything slows under load",
              "Sale event queues requests behind full workers",
            ],
            [
              "Rising timeouts",
              "Hard failures / retries in clients",
              "API returns gateway timeouts while CPU looks idle",
            ],
            [
              "Deep request queue",
              "Latency grows before work starts",
              "Workers busy; accept path waits hundreds of ms",
            ],
          ],
        },
      ],
    },
    {
      id: "resources",
      title: "Application Resource Consumption",
      blocks: [
        {
          type: "paragraph",
          text: "Applications consume **CPU**, **memory**, **threads/workers**, **file descriptors**, and **connection pools**. Exhaust any of them and responsiveness collapses — often with queues building first.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "CPU usage",
              description:
                "Time spent computing. High app CPU with calm DB timings suggests CPU-bound work.",
            },
            {
              term: "Memory usage & leaks",
              description:
                "RSS growth and low available memory cause pressure and instability. A single snapshot shows pressure; a **trend** is needed before claiming a leak.",
            },
            {
              term: "Thread / worker pools",
              description:
                "Finite executors. When all workers are busy, new requests queue even if later stages would be fast.",
            },
            {
              term: "File descriptor limits",
              description:
                "Each socket/file needs an FD. Hitting limits produces accept/connect failures that look like “random” errors.",
            },
            {
              term: "Connection pools",
              description:
                "Cached DB (or other) connections. Pool exhaustion means waiting for a slot, not necessarily slow SQL.",
            },
            {
              term: "Queue depth / backlog",
              description:
                "How much work is waiting. Rising depth with flat throughput is a saturation warning.",
            },
            {
              term: "Garbage collection (conceptual)",
              description:
                "Managed runtimes pause to reclaim memory. Under memory pressure, pauses get longer and latency becomes spiky.",
            },
          ],
        },
        {
          type: "callout",
          title: "Exhaustion → unresponsive apps",
          text: "CPU saturation stretches compute stages. Memory pressure adds jitter. Worker exhaustion queues requests before business logic runs. Pool exhaustion queues before queries start. Fix the saturated resource — do not only “add retries.”",
        },
      ],
    },
    {
      id: "database",
      title: "Database Performance",
      blocks: [
        {
          type: "paragraph",
          text: "Many “slow app” tickets are **database waits**. Learn the difference between an app burning CPU and an app blocked on queries, locks, or pool checkout.",
        },
        {
          type: "table",
          caption: "Database performance concepts",
          headers: ["Concept", "What it answers", "Suspicious pattern"],
          rows: [
            [
              "Query execution time",
              "How long SQL takes once running",
              "p95 app latency tracks query time",
            ],
            [
              "Slow queries",
              "Outliers / missing indexes / scans",
              "Rising slow-query count with load",
            ],
            [
              "Missing indexes",
              "Why plans degrade",
              "High rows examined, modest result size",
            ],
            [
              "Excessive connections",
              "Client fan-out pressure",
              "Hundreds of clients hammering one DB",
            ],
            [
              "Pool exhaustion",
              "Waiting for a free connection",
              "100% pool util + waiters; queries fine after checkout",
            ],
            [
              "Lock contention",
              "Blocked transactions",
              "Lock waits rise with write traffic",
            ],
            [
              "Transaction duration",
              "How long locks/connections are held",
              "Long transactions starve the pool",
            ],
            [
              "DB response time",
              "End-to-end DB stage cost",
              "Dominant lifecycle stage is database",
            ],
          ],
        },
        {
          type: "callout",
          title: "Waiting vs computing",
          text: "If `top` shows modest app CPU but the database stage dominates the lifecycle, do not “fix” the problem by only adding app workers — you may increase pool pressure. Optimize queries, indexes, locks, and pool sizing with evidence.",
        },
      ],
    },
    {
      id: "caching",
      title: "Caching and Application Performance",
      blocks: [
        {
          type: "paragraph",
          text: "Caches store expensive results closer to the app. Hits are cheap; misses send work to databases or origins — and stampedes can amplify load.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Application caching",
              description:
                "In-process or sidecar caches for computed results and read-mostly data.",
            },
            {
              term: "Database caching",
              description:
                "Buffer pools and query caches inside the database engine (conceptual layer).",
            },
            {
              term: "Hits, misses, hit ratio",
              description:
                "Hit ratio = hits / (hits + misses). Falling ratio usually raises origin/DB volume.",
            },
            {
              term: "Invalidation & stale data",
              description:
                "Short TTL favors freshness; long TTL favors speed. Wrong invalidation creates staleness or stampedes.",
            },
            {
              term: "Cache overload / stampede",
              description:
                "Many clients miss the same key at once and stampede the origin together.",
            },
          ],
        },
        {
          type: "callout",
          title: "Simple latency example",
          text: "Cached read ~2 ms; DB read ~40 ms. At 95% hit ratio, most users see ~2 ms cache time. At 40% hit ratio, a large share pay the DB cost — average and tail latency climb even if the app binary is unchanged.",
        },
      ],
    },
    {
      id: "dependencies",
      title: "External Dependencies and Service Communication",
      blocks: [
        {
          type: "paragraph",
          text: "Modern apps call other services. Your host can look idle while users wait on someone else’s latency, DNS, or timeouts.",
        },
        {
          type: "list",
          ordered: false,
          items: [
            "**Internal service calls** — adjacent microservices on the private network.",
            "**External API dependencies** — payments, email, identity providers.",
            "**DNS resolution delays** — cold lookups add time before connect.",
            "**Network latency** — RTT multiplies chatty call patterns.",
            "**Connection timeouts** — hanging dials consume workers.",
            "**Retry behavior** — helps transient blips; unbounded retries create storms.",
            "**Retry storms** — amplified traffic against a failing dependency.",
            "**Circuit breakers & graceful degradation** — fail fast, shed load, serve partial results.",
          ],
        },
        {
          type: "callout",
          title: "Healthy server, slow app",
          text: "If CPU, memory, and local DB look fine but the external lifecycle stage dominates — and dependency timeouts rise — the bottleneck is upstream. Fix timeouts, backoff, and degradation; do not only scale local CPU.",
        },
      ],
    },
    {
      id: "workflow",
      title: "Application Troubleshooting Workflow",
      blocks: [
        {
          type: "paragraph",
          text: "Use a systematic order so you optimize the right layer:",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Define the affected application and symptoms (who, what, when).",
            "Establish a performance baseline (healthy percentiles and error rates).",
            "Inspect request rate, latency, and error rate.",
            "Compare p50, p95, and p99.",
            "Inspect CPU, memory, threads, and workers.",
            "Review database query and connection metrics.",
            "Check cache hit ratio.",
            "Inspect dependency latency and failures.",
            "Correlate application metrics with system metrics and logs.",
            "Identify the likely bottleneck.",
            "Recommend the next diagnostic or safe change.",
            "Validate the result after a simulated change.",
          ],
        },
        {
          type: "callout",
          title: "Evidence over guesses",
          text: "A single red graph is a clue, not a verdict. Correlate lifecycle stages with host tools (`top`, `free`, `ss`, `journalctl`) and dependency signals before changing pool sizes or retry limits.",
        },
      ],
    },
    {
      id: "knowledge-check-mid",
      title: "Knowledge Check",
      blocks: [
        {
          type: "paragraph",
          text: "Confirm latency vs throughput, percentiles, CPU vs database waits, and connection pools before the interactive labs.",
        },
        {
          type: "exercise",
          id: "application-performance-knowledge-check",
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
            ["`ps` / `ps aux`", "Process table", "CPU%, MEM%, RSS, command"],
            [
              "`top`",
              "Live-style overview",
              "load, CPU, memory, top processes",
            ],
            ["`free -h`", "Memory and swap", "available memory, swap use"],
            ["`vmstat`", "CPU / memory / IO summary", "run queue, swap, idle"],
            [
              "`iostat`",
              "Block device utilization",
              "elevated %util under DB load",
            ],
            ["`ss -s`", "Socket summary", "estab, timewait pressure"],
            ["`ss -tan`", "TCP connections", "app, DB, dependency peers"],
            [
              "`journalctl`",
              "Simulated logs",
              "timeouts, pool, cache warnings",
            ],
            [
              "`systemctl status`",
              "Service status",
              "rean-api / postgresql / redis",
            ],
            ["`df -h`", "Disk space", "rule out full filesystem noise"],
          ],
        },
      ],
    },
    {
      id: "dashboard",
      title: "Interactive Application Performance Dashboard",
      blocks: [
        {
          type: "paragraph",
          text: "Switch among twelve fictional scenarios. Request, resource, database, cache, and dependency metrics stay consistent with the selected condition, lifecycle, logs, and terminal.",
        },
        {
          type: "exercise",
          id: "application-performance-dashboard",
        },
      ],
    },
    {
      id: "lifecycle",
      title: "Application Request Lifecycle",
      blocks: [
        {
          type: "paragraph",
          text: "Inspect stage timings for a fictional request. Successful, delayed, and failed states are highlighted; the slowest stage is called out; stage durations sum to the total.",
        },
        {
          type: "exercise",
          id: "application-performance-lifecycle",
        },
      ],
    },
    {
      id: "terminal-lab",
      title: "Terminal Practice",
      blocks: [
        {
          type: "paragraph",
          text: "Practice host correlation commands on the healthy baseline. Use the scenario dashboard above for abnormal outputs — everything stays fictional and deterministic.",
        },
        {
          type: "terminal",
          preset: "application-performance",
          suggestions: [
            { command: "ps aux --sort=-%cpu", label: "ps by CPU" },
            { command: "top", label: "top" },
            { command: "free -h", label: "free -h" },
            { command: "ss -s", label: "ss -s" },
            { command: "journalctl -p warning", label: "journal warnings" },
            { command: "systemctl status rean-api", label: "status api" },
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
          text: "Work through seven guided investigations: CPU-bound work, memory pressure, slow queries, pool exhaustion, cache inefficiency, external slowdown, and retry storms.",
        },
        {
          type: "exercise",
          id: "application-performance-practice",
        },
      ],
    },
    {
      id: "optimization-lab",
      title: "Application Optimization Lab",
      blocks: [
        {
          type: "paragraph",
          text: "Inspect and adjust fictional settings (workers, threads, DB pool, timeouts, cache TTL, retries, max concurrency). Trade-offs are explained; reckless increases against DB/dependency bottlenecks are warned.",
        },
        {
          type: "exercise",
          id: "application-performance-optimization",
        },
      ],
    },
    {
      id: "final-investigation",
      title: "Final Investigation",
      blocks: [
        {
          type: "paragraph",
          text: "Integrate the workflow on a mixed incident: inspect the lifecycle, analyze metrics, correlate system evidence, investigate database/cache behavior, identify the bottleneck, recommend an optimization, and validate the simulated result.",
        },
        {
          type: "exercise",
          id: "application-performance-assessment",
        },
      ],
    },
    {
      id: "knowledge-check",
      title: "Quiz",
      blocks: [
        {
          type: "paragraph",
          text: "Test cache behavior, dependency latency, retry storms, worker saturation, concurrency trade-offs, workflow order, and metric correlation.",
        },
        {
          type: "exercise",
          id: "application-performance-quiz",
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
            "**Latency ≠ throughput.** Watch RPS and percentiles together.",
            "**Averages hide tails.** Compare p50 with p95/p99 and errors/timeouts.",
            "**Separate waiting from computing.** Calm CPU + slow DB ≠ CPU-bound app.",
            "**Pools and workers saturate.** Queues grow before total failure.",
            "**Cache misses shift load** to databases and origins.",
            "**Healthy hosts can wait on dependencies.** Inspect external stages.",
            "**Retries can amplify outages.** Bound them; prefer backoff and breakers.",
            "**Correlate app + Linux metrics**, then validate after each change.",
          ],
        },
        {
          type: "callout",
          title: "What comes next",
          text: "The next lesson, **Linux Performance Optimization**, is coming soon at `/learn/performance/performance-optimization`. It focuses on safe optimization strategies, service tuning, and measuring before-and-after results.",
        },
      ],
    },
  ],
  navigation: {
    previous: {
      label: "Boot Performance and Startup Troubleshooting",
      href: "/learn/performance/boot-performance",
    },
    next: {
      label: "Linux Performance Optimization",
      href: "/learn/performance/performance-optimization",
      unavailable: true,
    },
  },
} as const satisfies Lesson;
