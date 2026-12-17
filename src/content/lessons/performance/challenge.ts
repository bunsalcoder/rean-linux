import type { Lesson } from "@/types/lesson";
import {
  PERFORMANCE_CHALLENGE_CATEGORIES,
  PERFORMANCE_CHALLENGE_HOST,
  TOTAL_PERFORMANCE_CHALLENGE_TASKS,
} from "@/lib/linux-performance-challenge";

const overviewRows = PERFORMANCE_CHALLENGE_CATEGORIES.map(
  (category) =>
    [
      `${category.number}. ${category.title}`,
      String(category.taskIds.length),
    ] as const,
);

export const performanceChallengeLesson = {
  slug: "challenge",
  level: "performance",
  levelNumber: "05",
  difficulty: "Advanced",
  readingTime: "40–50 min read",
  title: "Linux Performance and Troubleshooting Challenge",
  description:
    "Investigate a fictional Linux server: interpret metrics, identify bottlenecks, diagnose incidents, recommend safe optimizations, and validate results.",
  seoTitle:
    "Linux Performance Challenge — Linux Performance and Troubleshooting | Rean Linux",
  seoDescription:
    "Capstone challenge for Stage 05: diagnose CPU, memory, disk, network, boot, and application performance on a fictional Linux host — entirely in the browser.",
  breadcrumb: [
    { label: "Learn", href: "/learn" },
    {
      label: "Linux Performance and Troubleshooting",
      href: "/learn/performance",
    },
    { label: "Linux Performance and Troubleshooting Challenge" },
  ],
  navigation: {
    previous: {
      label: "Linux Performance Optimization",
      href: "/learn/performance/optimization",
    },
    next: {
      label: "Finish Linux Performance and Troubleshooting",
      href: "/learn",
      emphasis: "finish",
    },
  },
  intro: [
    {
      type: "paragraph",
      text: `This is the final lesson of **Linux Performance and Troubleshooting**. You will assess the fictional host **${PERFORMANCE_CHALLENGE_HOST}** — interpret metrics, identify bottlenecks, investigate incidents, recommend targeted optimizations, and validate changes. All data is simulated in the browser. This is not a memorization quiz and not a real server.`,
    },
  ],
  sections: [
    {
      id: "welcome-to-the-challenge",
      title: "Welcome to the Challenge",
      blocks: [
        {
          type: "paragraph",
          text: "Across Stage 05 you practiced performance fundamentals, CPU and memory analysis, disk I/O, process troubleshooting, system load, network diagnosis, logs, boot timing, application metrics, and safe optimization. This challenge asks you to apply those skills as one coherent investigation.",
        },
        {
          type: "heading",
          level: 3,
          text: "Challenge rules",
        },
        {
          type: "list",
          items: [
            "Inspect simulated evidence and use the diagnostic terminal when a task requires it.",
            "Tasks mix interpretation, diagnostic commands, bottleneck identification, and remediation decisions.",
            "Validation checks your decision against teaching evidence and simulated state — not arbitrary spelling tricks.",
            "Hints are optional and slightly reduce score for that task.",
            "Incorrect submissions earn no points for that attempt; you can retry.",
            "Nothing executes on your real system. All data is in-memory fiction.",
            "Scoring and session state exist only on this page — refreshing resets everything.",
          ],
        },
        {
          type: "callout",
          title: "Learning safety",
          text: "Completing this challenge does **not** award a certification or claim real-world performance expertise. It reinforces Stage 05 concepts in a simulated lab. Finishing a category does not by itself mean you have mastered that topic.",
        },
      ],
    },
    {
      id: "fictional-server",
      title: "Fictional Server Environment",
      blocks: [
        {
          type: "paragraph",
          text: `All 36 tasks share one coherent fictional server: **${PERFORMANCE_CHALLENGE_HOST}**. Individual tasks may overlay different incident conditions, but the underlying host model stays the same.`,
        },
        {
          type: "definitions",
          items: [
            {
              term: "Hostname",
              description: PERFORMANCE_CHALLENGE_HOST,
            },
            {
              term: "Logical CPUs",
              description: "4",
            },
            {
              term: "Memory",
              description: "8 GB RAM, 2 GB swap",
            },
            {
              term: "Storage / network",
              description:
                "Fictional SSD `nvme0n1`; NIC `eth0` at `192.168.1.20` via gateway `192.168.1.1`",
            },
            {
              term: "Primary services",
              description:
                "`rean-api`, `postgresql`, `nginx` (optional `redis`)",
            },
          ],
        },
      ],
    },
    {
      id: "challenge-overview",
      title: "Challenge Overview",
      blocks: [
        {
          type: "paragraph",
          text: `There are **${TOTAL_PERFORMANCE_CHALLENGE_TASKS} tasks** across **${PERFORMANCE_CHALLENGE_CATEGORIES.length} categories**, all set on the same fictional host **${PERFORMANCE_CHALLENGE_HOST}**.`,
        },
        {
          type: "table",
          caption: "Challenge categories and task counts",
          headers: ["Category", "Tasks"],
          rows: [
            ...overviewRows,
            ["**Total**", `**${TOTAL_PERFORMANCE_CHALLENGE_TASKS}**`],
          ],
        },
        {
          type: "exercise",
          id: "linux-performance-challenge-practice",
          performanceChallengePanel: "progress",
        },
        {
          type: "note",
          text: "Progress updates as you work below. Nothing is saved after you leave or refresh the page.",
        },
      ],
    },
    ...PERFORMANCE_CHALLENGE_CATEGORIES.map((category) => ({
      id: category.sectionId,
      title: `Challenge ${category.number} — ${category.title}`,
      blocks: [
        {
          type: "paragraph" as const,
          text: category.description,
        },
        {
          type: "exercise" as const,
          id: "linux-performance-challenge-practice" as const,
          performanceChallengePanel: category.id,
        },
      ],
    })),
    {
      id: "final-challenge-summary",
      title: "Final Challenge Summary",
      blocks: [
        {
          type: "paragraph",
          text: "Review your session score, category performance, and tasks that need another look. There are no certificates, badges, or saved achievements in this step.",
        },
        {
          type: "exercise",
          id: "linux-performance-challenge-practice",
          performanceChallengePanel: "summary",
        },
      ],
    },
  ],
} as const satisfies Lesson;
