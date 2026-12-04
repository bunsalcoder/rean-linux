import type { LessonStatus } from "@/types/lesson";

export const PERFORMANCE_LESSON_SLUGS = [
  "fundamentals",
  "cpu-monitoring",
  "memory-and-swap",
  "disk-io-performance",
  "process-performance",
  "system-load-and-bottlenecks",
  "network-performance",
  "logs-and-performance-diagnosis",
  "boot-performance",
  "application-performance",
  "optimization",
  "challenge",
] as const;

export type PerformanceLessonSlug = (typeof PERFORMANCE_LESSON_SLUGS)[number];

export type PerformanceLesson = {
  number: number;
  slug: PerformanceLessonSlug;
  title: string;
  description: string;
  duration: string;
  difficulty: string;
  status: LessonStatus;
  topics: readonly string[];
  /** Planned learning outcomes — shown when the lesson is implemented. */
  objectives: readonly string[];
  /** Planned lesson route — omitted from links while status is coming-soon. */
  href?: `/learn/performance/${PerformanceLessonSlug}`;
};

export const performancePath = {
  slug: "performance",
  number: 5,
  eyebrow: "STAGE 05",
  title: "Linux Performance and Troubleshooting",
  badge: "ADVANCED",
  description:
    "Learn how to monitor Linux system resources, diagnose performance bottlenecks, troubleshoot common system problems, and improve overall system performance through practical exercises and safe simulations.",
  level: "Advanced",
  lessonCount: 12,
  estimatedTime: "About 5–8 hours",
  status: "available" as const satisfies LessonStatus,
  seoTitle: "Linux Performance and Troubleshooting — Rean Linux",
  seoDescription:
    "Learn Linux performance and troubleshooting: CPU, memory, disk I/O, process tuning, load analysis, network metrics, boot timing, and optimization — in safe frontend simulations.",
} as const;

export const performanceLessons: readonly PerformanceLesson[] = [
  {
    number: 1,
    slug: "fundamentals",
    title: "Linux Performance Fundamentals",
    description:
      "Learn performance metrics and system bottlenecks across CPU, memory, disk, and network.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "available",
    href: "/learn/performance/fundamentals",
    topics: [
      "Performance metrics",
      "Bottlenecks",
      "CPU",
      "Memory",
      "Disk",
      "Network",
      "Latency",
      "Throughput",
      "Utilization",
    ],
    objectives: [
      "Identify the four common resource dimensions that drive Linux performance",
      "Distinguish latency, throughput, and utilization in practical terms",
      "Recognize what a bottleneck means for end-user and system behavior",
      "Follow a systematic investigate-before-optimize troubleshooting workflow",
    ],
  },
  {
    number: 2,
    slug: "cpu-monitoring",
    title: "CPU Monitoring and Analysis",
    description:
      "Interpret CPU utilization and load, including user, system, idle, and I/O wait time.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "available",
    href: "/learn/performance/cpu-monitoring",
    topics: [
      "CPU utilization",
      "Load average",
      "User time",
      "System time",
      "Idle",
      "I/O wait",
      "top",
      "htop",
      "mpstat",
      "lscpu",
    ],
    objectives: [
      "Read CPU utilization breakdowns and explain what each state means",
      "Relate load average to runnable and blocked work",
      "Practice interpreting simulated top, htop, mpstat, and lscpu output",
    ],
  },
  {
    number: 3,
    slug: "memory-and-swap",
    title: "Memory and Swap Management",
    description:
      "Understand RAM, buffers, cache, available memory, swap usage, and memory pressure.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "available",
    href: "/learn/performance/memory-and-swap",
    topics: [
      "RAM",
      "Buffers",
      "Cache",
      "Available memory",
      "Swap",
      "Memory pressure",
      "free",
      "vmstat",
      "/proc/meminfo",
    ],
    objectives: [
      "Explain how free, used, buffer, and cache memory relate on Linux",
      "Detect swap pressure and decide when it indicates a real problem",
      "Interpret simulated free, vmstat, and /proc/meminfo output",
    ],
  },
  {
    number: 4,
    slug: "disk-io-performance",
    title: "Disk I/O Performance",
    description:
      "Measure disk throughput and IOPS, and recognize I/O latency and storage bottlenecks.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "available",
    href: "/learn/performance/disk-io-performance",
    topics: [
      "Throughput",
      "IOPS",
      "I/O latency",
      "Disk bottlenecks",
      "iostat",
      "iotop",
      "lsblk",
    ],
    objectives: [
      "Distinguish throughput, IOPS, and latency for storage workloads",
      "Spot saturated disks and wait-heavy I/O patterns",
      "Practice reading simulated iostat, iotop, and lsblk output",
    ],
  },
  {
    number: 5,
    slug: "process-performance",
    title: "Process Performance Troubleshooting",
    description:
      "Investigate process states and resource consumption for CPU- and memory-heavy workloads.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "available",
    href: "/learn/performance/process-performance",
    topics: [
      "Process states",
      "Resource consumption",
      "CPU-intensive processes",
      "Memory-intensive processes",
      "ps",
      "top",
      "nice",
      "renice",
    ],
    objectives: [
      "Locate processes that dominate CPU or memory",
      "Interpret process state signals during performance incidents",
      "Use simulated ps, top, nice, and renice workflows safely",
    ],
  },
  {
    number: 6,
    slug: "system-load-and-bottlenecks",
    title: "System Load and Resource Bottlenecks",
    description:
      "Interpret load average accurately, distinguish CPU-bound from I/O-bound saturation, and correlate resource metrics to find the real bottleneck.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "available",
    href: "/learn/performance/system-load-and-bottlenecks",
    topics: [
      "Load average",
      "CPU-bound vs I/O-bound",
      "I/O wait (wa)",
      "vmstat",
      "mpstat",
      "iostat",
      "Resource correlation",
      "Bottleneck identification",
      "Systematic troubleshooting",
    ],
    objectives: [
      "Explain what load average actually measures and how CPU count changes its meaning",
      "Distinguish CPU-bound from I/O-bound load using `wa`, `r`, and `b` from vmstat/mpstat",
      "Identify five bottleneck categories and their leading diagnostic metrics",
      "Correlate memory, disk, and load metrics to trace cascading failures",
      "Follow a systematic 10-step troubleshooting workflow from symptom to targeted fix",
    ],
  },
  {
    number: 7,
    slug: "network-performance",
    title: "Network Performance Troubleshooting",
    description:
      "Diagnose latency, packet loss, throughput, DNS delay, and TCP pressure using connection and interface statistics.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "available",
    href: "/learn/performance/network-performance",
    topics: [
      "Latency",
      "Bandwidth vs throughput",
      "Jitter",
      "Packet loss",
      "Interface statistics",
      "TCP sockets",
      "DNS performance",
      "MTU concepts",
      "ping",
      "ss",
      "ip",
      "dig",
    ],
    objectives: [
      "Separate latency, bandwidth, throughput, jitter, and loss as different symptoms",
      "Read interface counters, socket states, and DNS timing for abnormal patterns",
      "Follow a systematic network troubleshooting workflow and correlate with app response",
      "Interpret simulated ip, ss, ping, traceroute, dig, ethtool, and resolvectl output",
    ],
  },
  {
    number: 8,
    slug: "logs-and-performance-diagnosis",
    title: "System Logs and Performance Diagnosis",
    description:
      "Find performance-related errors and correlate logs with resource metrics.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "available",
    href: "/learn/performance/logs-and-performance-diagnosis",
    topics: [
      "Performance-related errors",
      "Log correlation",
      "journalctl",
      "Kernel logs",
      "Evidence timeline",
      "Incident report",
    ],
    objectives: [
      "Identify important Linux log sources and severity levels",
      "Filter the systemd journal by time, priority, unit, and keyword",
      "Recognize performance-related log patterns and correlate them with metrics",
      "Build an incident timeline that separates symptoms from likely causes",
      "Recommend an evidence-based next diagnostic action",
    ],
  },
  {
    number: 9,
    slug: "boot-performance",
    title: "Boot Performance and Startup Troubleshooting",
    description:
      "Understand boot sequence fundamentals, startup services, and boot diagnostics.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "available",
    href: "/learn/performance/boot-performance",
    topics: [
      "Boot sequence",
      "Startup services",
      "Dependencies",
      "systemd-analyze",
      "Boot diagnostics",
      "Critical chain",
      "Failed units",
    ],
    objectives: [
      "Explain the major phases of a Linux boot sequence from firmware to target",
      "Describe systemd targets, unit ordering, and Requires/Wants dependencies",
      "Identify slow services, critical-chain delays, and failed startup units",
      "Interpret simulated systemd-analyze, systemctl, journalctl -b, and dmesg output",
      "Recommend safe startup improvements without disabling essential services",
    ],
  },
  {
    number: 10,
    slug: "application-performance",
    title: "Application Performance Troubleshooting",
    description:
      "Investigate slow applications, service bottlenecks, and dependency-related delays.",
    duration: "25–30 min",
    difficulty: "Advanced",
    status: "available",
    href: "/learn/performance/application-performance",
    topics: [
      "Request latency and throughput",
      "Response-time percentiles",
      "CPU and memory pressure",
      "Workers and connection pools",
      "Caching and dependencies",
      "Retry storms",
      "Evidence-based workflow",
    ],
    objectives: [
      "Interpret request rate, latency percentiles, errors, and concurrency",
      "Distinguish application, database, cache, and dependency bottlenecks",
      "Correlate application metrics with Linux system signals and logs",
      "Practice guided investigations and safe simulated optimizations",
      "Follow an evidence-based application troubleshooting workflow",
    ],
  },
  {
    number: 11,
    slug: "optimization",
    title: "Linux Performance Optimization",
    description:
      "Apply safe optimization strategies, tune services, and measure before-and-after results.",
    duration: "30–40 min",
    difficulty: "Advanced",
    status: "available",
    href: "/learn/performance/optimization",
    topics: [
      "Optimization strategies",
      "Baseline measurement",
      "CPU memory disk network tuning",
      "Service and application trade-offs",
      "Before and after measurement",
      "Regression analysis",
    ],
    objectives: [
      "Establish a baseline and identify the dominant bottleneck before changing anything",
      "Apply safe, reversible simulated optimizations across CPU, memory, disk, network, services, and apps",
      "Compare before-and-after metrics, detect regressions, and decide whether to keep or revert",
    ],
  },
  {
    number: 12,
    slug: "challenge",
    title: "Linux Performance and Troubleshooting Challenge",
    description:
      "Run an integrated performance investigation: find bottlenecks, diagnose incidents, apply fixes, and verify results.",
    duration: "40–50 min",
    difficulty: "Advanced",
    status: "coming-soon",
    href: "/learn/performance/challenge",
    topics: [
      "Integrated investigation",
      "Bottleneck identification",
      "Incident diagnosis",
      "Simulated improvements",
      "Verification",
    ],
    objectives: [
      "Investigate a multi-symptom performance incident end to end",
      "Identify the primary bottleneck and supporting evidence",
      "Apply simulated improvements and verify whether performance improved",
    ],
  },
];
