import type { Lesson } from "@/types/lesson";

export const diskIoPerformanceLesson = {
  slug: "disk-io-performance",
  level: "performance",
  levelNumber: "05",
  difficulty: "Advanced",
  readingTime: "25–30 min read",
  title: "Disk I/O Performance",
  description:
    "Learn how Linux storage serves reads and writes, how to read throughput, IOPS, latency, and queue depth, and how to separate a slow disk from a full filesystem.",
  seoTitle: "Disk I/O Performance — Linux Performance | Rean Linux",
  seoDescription:
    "Practice Linux disk I/O diagnosis: throughput, IOPS, latency, queue depth, iostat, and iotop — using fictional devices only, never your real disks.",
  breadcrumb: [
    { label: "Learn", href: "/learn" },
    {
      label: "Linux Performance and Troubleshooting",
      href: "/learn/performance",
    },
    { label: "Disk I/O Performance" },
  ],
  navigation: {
    previous: {
      label: "Memory and Swap Management",
      href: "/learn/performance/memory-and-swap",
    },
    next: {
      label: "Process Performance Troubleshooting",
      href: "/learn/performance/process-performance",
      unavailable: true,
    },
  },
  intro: [
    {
      type: "paragraph",
      text: "After [Memory and Swap Management](/learn/performance/memory-and-swap), this lesson focuses on **disk I/O**: how reads and writes reach a block device, which numbers describe storage performance, and how a slow disk can stall an application while CPU and memory still look comfortable.",
    },
    {
      type: "callout",
      title: "Learning safety",
      text: "Everything here is **simulated**. The app never runs `lsblk`, `df`, `du`, `iostat`, `iotop`, `vmstat`, or `findmnt` on your computer, never reads your disks, and never starts a benchmark. Devices, workloads, and command output are fictional in-memory data.",
    },
  ],
  sections: [
    {
      id: "disk-io-fundamentals",
      title: "Disk I/O Fundamentals",
      blocks: [
        {
          type: "paragraph",
          text: "**Disk I/O** is the work of moving data between memory and persistent storage. A **read** copies blocks into memory. A **write** copies blocks out to storage. Applications usually do not talk to the hardware directly. They read and write files, the filesystem decides which blocks those files occupy, and the kernel sends those requests to a **block device**.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Sequential I/O",
              description:
                "Neighboring blocks, one after another. A backup, a large file copy, or a log scan. Each operation can move a large amount of data, so throughput in MB/s is often high.",
            },
            {
              term: "Random I/O",
              description:
                "Blocks scattered across the device. Index lookups and many database queries look like this. The cost is paid per operation, so IOPS and latency matter more than a single MB/s figure.",
            },
            {
              term: "Block device",
              description:
                "The kernel's view of a disk or partition: `/dev/sda`, `/dev/sdb`, `/dev/nvme0n1`. `lsblk` lists them. `iostat` reports how busy they are.",
            },
            {
              term: "Filesystem",
              description:
                "The structure mounted on a partition (`ext4` in this lab). `findmnt` shows which directory sits on which device. `df` shows how full that filesystem is.",
            },
          ],
        },
        {
          type: "table",
          caption: "Why device type changes the same workload",
          headers: ["Device", "How it stores data", "What that means for I/O"],
          rows: [
            [
              "HDD",
              "Spinning platters. `lsblk` shows `ROTA` 1.",
              "Sequential streams can be respectable. Random I/O waits on seeks, so latency jumps and throughput collapses.",
            ],
            [
              "SATA SSD",
              "Flash on a SATA link. `ROTA` 0.",
              "No mechanical seek. Strong random IOPS compared with an HDD, with less parallelism than NVMe.",
            ],
            [
              "NVMe SSD",
              "Flash on a PCIe link with many hardware queues.",
              "Very high illustrative IOPS and very low latency. `%util` can look busy while parallel queues still have room.",
            ],
          ],
        },
        {
          type: "callout",
          title: "Same server, three personalities",
          text: "This lesson's fictional host keeps backups on an HDD (`/dev/sda`), the database on a SATA SSD (`/dev/sdb`), and the operating system on NVMe (`/dev/nvme0n1`). A slow query and a slow backup are different devices until `findmnt` and `iostat` say otherwise.",
        },
      ],
    },
    {
      id: "performance-metrics",
      title: "Disk Performance Metrics",
      blocks: [
        {
          type: "paragraph",
          text: "Storage performance is a set of related measurements. **Throughput** is data per second. **IOPS** is operations per second. **Latency** is how long one operation takes. **Average request size** connects the first two: throughput ≈ IOPS × request size. **Queue depth** is how many requests are in service or waiting. **Utilization** is how often the device had at least one request outstanding. **I/O wait** is CPU time spent idle because storage has not finished.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Throughput (`rkB/s`, `wkB/s`)",
              description:
                "Kilobytes read or written per second. The dashboard converts those to MB/s by dividing by 1024, matching iostat's kilobyte in this lab.",
            },
            {
              term: "IOPS (`r/s`, `w/s`)",
              description:
                "Read and write operations completed per second. A workload of tiny requests can post a huge IOPS number and a modest MB/s number.",
            },
            {
              term: "Latency (`r_await`, `w_await`)",
              description:
                "Average milliseconds to finish one read or write, including time spent waiting in the queue. This is what applications feel.",
            },
            {
              term: "Average request size (`rareq-sz`, `wareq-sz`)",
              description:
                "Average kilobytes per operation. About 128 KiB suggests a stream. About 4 KiB suggests small random I/O.",
            },
            {
              term: "Queue depth (`aqu-sz`)",
              description:
                "Average number of requests outstanding. In this lab it follows IOPS × latency in seconds. A growing queue means arrivals are outrunning completions.",
            },
            {
              term: "Utilization (`%util`)",
              description:
                "Percent of the sample during which the device had at least one request in flight. On a HDD, near 100% usually means the disk is busy. On NVMe, 100% does not by itself prove there is no parallel capacity left.",
            },
            {
              term: "I/O wait (`wa`)",
              description:
                "Percent of CPU time spent idle while waiting for I/O. High `wa` with moderate user time means the CPUs are stalled on storage, not out of cycles. `vmstat` shows it. Swap can also create disk waits; these scenarios keep swap at zero so `wa` is filesystem I/O.",
            },
          ],
        },
        {
          type: "callout",
          title: "No single number is the diagnosis",
          text: "High MB/s can be a healthy sequential stream. Modest MB/s can be a saturated random workload. A filesystem can be 99% full while latency stays excellent. Read throughput, IOPS, latency, queue depth, utilization, and free space together, then ask which process created the I/O.",
        },
      ],
    },
    {
      id: "disk-bottlenecks",
      title: "Understanding Disk Bottlenecks",
      blocks: [
        {
          type: "paragraph",
          text: "A storage bottleneck shows up as work that arrives faster than the device finishes it, or as a device that finishes each operation slowly. Applications wait even when CPU user time and available memory look ordinary. The CPU chart then shows **I/O wait**, not a pegged user percentage.",
        },
        {
          type: "table",
          caption: "Patterns you will meet in the labs",
          headers: [
            "Pattern",
            "What the metrics tend to show",
            "What it is not",
          ],
          rows: [
            [
              "High latency",
              "await jumps, often with high `%util`, while MB/s may stay low",
              "Proof that the CPU is saturated",
            ],
            [
              "High I/O wait",
              "`wa` rises while user CPU stays moderate",
              "A reason to add CPUs before looking at the disk",
            ],
            [
              "Storage saturation",
              "`aqu-sz` and await rise together on a busy device",
              "The same thing as a full filesystem",
            ],
            [
              "Random I/O",
              "High `r/s`, small `rareq-sz`, modest `rkB/s`",
              "A large sequential copy",
            ],
            [
              "Large sequential workload",
              "High MB/s, large request size, fewer IOPS than a random storm",
              "Automatically a fault — streaming backups are supposed to look like this",
            ],
            [
              "Queue buildup",
              "Requests outstanding climb and each new request waits longer",
              "Healthy idle, where `aqu-sz` stays near zero",
            ],
            [
              "Slow device for the pattern",
              "An HDD doing small random reads, or a SATA SSD past its concurrency comfort",
              "Proof the application code is innocent",
            ],
            [
              "Application-generated I/O",
              "One process dominates `iotop` while device latency and queue stay healthy",
              "A defective disk by default",
            ],
          ],
        },
        {
          type: "note",
          text: "Disk space exhaustion is the exception in that table. `df` near 100% with healthy await means the application cannot allocate new blocks. That is capacity, not speed. Fixing latency would not create free space.",
        },
      ],
    },
    {
      id: "knowledge-check-mid",
      title: "Quick Knowledge Check",
      blocks: [
        {
          type: "paragraph",
          text: "Check the fundamentals before the monitoring commands and the dashboard.",
        },
        {
          type: "exercise",
          id: "disk-io-performance-knowledge-check",
        },
      ],
    },
    {
      id: "monitoring-commands",
      title: "Linux Disk Monitoring Commands",
      blocks: [
        {
          type: "paragraph",
          text: "Each command answers a different question. All of the output in this lesson is generated from the fictional host `disk-lab`.",
        },
        {
          type: "table",
          caption: "Commands in the disk lab",
          headers: ["Command", "Question it answers", "Fields to notice"],
          rows: [
            [
              "`lsblk`",
              "What block devices exist, and which ones spin?",
              "`NAME`, `TRAN`, `ROTA` (1 = HDD), `MOUNTPOINT`",
            ],
            [
              "`df -h`",
              "How full is each filesystem?",
              "`Size`, `Used`, `Avail`, `Use%`, `Mounted on`",
            ],
            [
              "`du -sh`",
              "How large is a directory?",
              "The size in front of the path. This is usage, not latency.",
            ],
            [
              "`iostat`",
              "How much data is moving?",
              "`tps`, `kB_read/s`, `kB_wrtn/s`. No latency yet.",
            ],
            [
              "`iostat -x`",
              "Is the device slow, queued, or just busy?",
              "`r/s`, `w/s`, `rkB/s`, `wkB/s`, `r_await`, `w_await`, `aqu-sz`, `rareq-sz`, `%util`",
            ],
            [
              "`iotop`",
              "Which process is generating the I/O?",
              "`DISK READ`, `DISK WRITE`, `IO>`",
            ],
            [
              "`vmstat`",
              "Are CPUs waiting on I/O?",
              "`wa`, and `b` for processes stuck in I/O. `bi`/`bo` are the block rates.",
            ],
            [
              "`findmnt`",
              "Which directory is which device?",
              "`TARGET`, `SOURCE`, `FSTYPE`",
            ],
          ],
        },
        {
          type: "callout",
          title: "Read %util in context",
          text: "`%util` is the share of time the device had at least one request outstanding. On the HDD in this lab, a value near 100% with high await means the disk is busy. On NVMe, the same 100% can coexist with extra parallel capacity. Confirm saturation with `aqu-sz` and `await`, not with `%util` alone.",
        },
        {
          type: "list",
          items: [
            "Start with `lsblk` and `findmnt` so you know which device holds the slow directory",
            "Run `df -h` before you call a failure a performance problem",
            "Run `iostat -x` for throughput, IOPS, latency, request size, queue depth, and `%util`",
            "Run `vmstat 1 5` when CPU charts look only moderately busy",
            "Run `iotop` when the device is healthy but one application is still slow",
          ],
        },
      ],
    },
    {
      id: "disk-dashboard",
      title: "Disk Performance Dashboard",
      blocks: [
        {
          type: "paragraph",
          text: "Switch the fictional host across eight conditions. Charts compare read and write throughput, IOPS, latency, queue depth, and utilization. The embedded terminal uses the same snapshot.",
        },
        {
          type: "exercise",
          id: "disk-io-performance-dashboard",
        },
      ],
    },
    {
      id: "terminal-lab",
      title: "Disk Monitoring Terminal",
      blocks: [
        {
          type: "paragraph",
          text: "Practice the commands against the healthy snapshot. Each simulated command ends with a short field guide. Reset is the terminal clear command; the host never changes underneath you in this section.",
        },
        {
          type: "terminal",
          preset: "disk-io-performance",
          suggestionsLabel: "Disk commands",
          suggestions: [
            { command: "lsblk", label: "lsblk" },
            { command: "df -h", label: "df -h" },
            { command: "du -sh /var/lib/postgresql", label: "du -sh" },
            { command: "du -sh /var/backups", label: "du backups" },
            { command: "iostat -x", label: "iostat -x" },
            { command: "iotop", label: "iotop" },
            { command: "vmstat 1 5", label: "vmstat" },
            { command: "findmnt", label: "findmnt" },
            { command: "help", label: "help" },
          ],
        },
      ],
    },
    {
      id: "investigation-lab",
      title: "Disk I/O Investigation Lab",
      blocks: [
        {
          type: "paragraph",
          text: "Six incidents. Each one includes symptoms, evidence, simulated metrics, investigation questions, an optional hint, and feedback on the diagnosis.",
        },
        {
          type: "exercise",
          id: "disk-io-performance-practice",
        },
      ],
    },
    {
      id: "workload-simulator",
      title: "I/O Workload Simulator",
      blocks: [
        {
          type: "paragraph",
          text: "Compare sequential, random, mixed, and database-like workloads across an HDD, a SATA SSD, and an NVMe SSD. The numbers are labeled illustrations so the relationships stay visible. They are not a hardware benchmark. Reset restores the untouched exercise.",
        },
        {
          type: "exercise",
          id: "disk-io-performance-workload-lab",
        },
      ],
    },
    {
      id: "final-investigation",
      title: "Practical Investigation",
      blocks: [
        {
          type: "paragraph",
          text: "Investigate a fictional application server with slow database queries. Inspect the devices, separate capacity from latency, decide whether the workload is sequential or random, and name the bottleneck the evidence actually supports.",
        },
        {
          type: "exercise",
          id: "disk-io-performance-assessment",
        },
      ],
    },
    {
      id: "knowledge-check",
      title: "Knowledge Check",
      blocks: [
        {
          type: "paragraph",
          text: "Ten questions on throughput versus IOPS, latency, access patterns, queue depth, I/O wait, utilization, saturation, free space, and device types.",
        },
        {
          type: "exercise",
          id: "disk-io-performance-quiz",
        },
      ],
    },
    {
      id: "summary",
      title: "Summary",
      blocks: [
        {
          type: "paragraph",
          text: "Disk performance is a pattern, not a single percentage.",
        },
        {
          type: "list",
          items: [
            "Throughput ≈ IOPS × request size. Read `rkB/s` together with `r/s` and `rareq-sz`",
            "Latency (`await`) is what a request costs. Queue depth (`aqu-sz`) shows how many requests are outstanding",
            "Sequential streams move large blocks. Random I/O multiplies small operations and hurts HDDs most",
            "`wa` means CPUs are waiting on I/O. Moderate user CPU plus high `wa` is a storage lead, not a CPU lead",
            "`%util` near 100% on a HDD usually means busy. On NVMe, confirm with latency and queue depth",
            "`df` answers capacity. A full filesystem can fail writes while `iostat` looks calm",
            "`iotop` names the process. A busy process with a short device queue is an application lead",
            "HDD, SATA SSD, and NVMe differ in seeks and parallelism. The comparison charts in this lesson are illustrations, not benchmarks",
          ],
        },
        {
          type: "callout",
          title: "Next up: Process Performance Troubleshooting",
          text: "Process Performance Troubleshooting is the next Stage 05 lesson. It will connect the CPU, memory, and disk signals from these labs to individual process states. It is not published yet.",
        },
      ],
    },
  ],
} as const satisfies Lesson;
