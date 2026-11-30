"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type QuizQuestion = {
  id: string;
  prompt: string;
  options: readonly { key: string; label: string }[];
  correct: string;
  explanation: string;
};

const MID_LESSON_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: "m1",
    prompt: "How does latency differ from bandwidth?",
    options: [
      {
        key: "A",
        label:
          "Latency is delay (often RTT); bandwidth is the maximum data rate a path can carry — a fast link can still have high latency",
      },
      {
        key: "B",
        label: "Latency and bandwidth are identical metrics measured in Mbps",
      },
      {
        key: "C",
        label: "Latency only measures DNS time; bandwidth only measures errors",
      },
      {
        key: "D",
        label: "Bandwidth is always equal to application response time",
      },
    ],
    correct: "A",
    explanation:
      "Latency is how long a round-trip takes. Bandwidth is capacity. You can have high bandwidth with high latency (e.g. long-distance links).",
  },
  {
    id: "m2",
    prompt:
      "Throughput is 780 Mbps on a 1 Gbps interface. What does that suggest?",
    options: [
      {
        key: "A",
        label:
          "Actual transfer rate is approaching interface capacity — congestion risk rises even though the link is not literally 'broken'",
      },
      {
        key: "B",
        label: "The interface must be DOWN because throughput is non-zero",
      },
      {
        key: "C",
        label: "DNS is guaranteed to be failing",
      },
      {
        key: "D",
        label: "Packet loss cannot occur near capacity",
      },
    ],
    correct: "A",
    explanation:
      "Throughput near link speed means utilization is high. That is different from a down interface and often correlates with rising latency and drops.",
  },
  {
    id: "m3",
    prompt: "Why do jitter and packet loss matter for applications?",
    options: [
      {
        key: "A",
        label:
          "Jitter is RTT variation; loss forces retransmissions — both make interactive and streaming workloads feel unstable",
      },
      {
        key: "B",
        label: "They only affect disk await and never TCP",
      },
      {
        key: "C",
        label: "Jitter always means the CPU is pegged at 100%",
      },
      {
        key: "D",
        label: "Packet loss is desirable because it speeds up TCP",
      },
    ],
    correct: "A",
    explanation:
      "Variable delay and lost packets hurt user experience. TCP recovers via retransmits, which adds more delay.",
  },
  {
    id: "m4",
    prompt: "What is a careful way to read TIME_WAIT and CLOSE_WAIT?",
    options: [
      {
        key: "A",
        label:
          "As diagnostic clues about connection lifecycle and possible pressure — not automatic proof of a single fault",
      },
      {
        key: "B",
        label: "TIME_WAIT always means the NIC cable is unplugged",
      },
      {
        key: "C",
        label: "CLOSE_WAIT means DNSSEC is misconfigured",
      },
      {
        key: "D",
        label: "Socket states should be ignored during incidents",
      },
    ],
    correct: "A",
    explanation:
      "Socket states help you reason about churn, backlog, and close paths, but they are clues that need correlation with other metrics.",
  },
  {
    id: "m5",
    prompt:
      "Ping to an IP is fast, but dig Query time is 480 ms. What is likely?",
    options: [
      {
        key: "A",
        label:
          "DNS resolution is slow while the IP path is healthy — investigate the resolver",
      },
      {
        key: "B",
        label: "The entire network is offline",
      },
      {
        key: "C",
        label: "Interface speed must be 10 Mb/s half duplex",
      },
      {
        key: "D",
        label: "MTU is irrelevant and dig cannot measure DNS time",
      },
    ],
    correct: "A",
    explanation:
      "Healthy IP RTT with slow dig is the classic DNS slowdown pattern, distinct from general connectivity failure.",
  },
];

const FINAL_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: "q1",
    prompt: "Latency versus bandwidth — which statement is accurate?",
    options: [
      {
        key: "A",
        label:
          "A high-bandwidth path can still feel slow if RTT is high; bandwidth does not replace latency",
      },
      {
        key: "B",
        label: "Bandwidth in Mbps is the same number as latency in ms",
      },
      {
        key: "C",
        label: "Latency only exists on wireless networks",
      },
      {
        key: "D",
        label: "If bandwidth is high, packet loss is impossible",
      },
    ],
    correct: "A",
    explanation:
      "Capacity and delay are different dimensions. Applications sensitive to round-trips suffer from latency even on fat pipes.",
  },
  {
    id: "q2",
    prompt: "Throughput versus interface capacity — what is the relationship?",
    options: [
      {
        key: "A",
        label:
          "Throughput is the observed transfer rate; capacity is the link's maximum. Throughput approaching capacity signals saturation risk",
      },
      {
        key: "B",
        label: "Throughput always exceeds capacity on healthy links",
      },
      {
        key: "C",
        label: "Capacity is measured only by dig Query time",
      },
      {
        key: "D",
        label: "Interface capacity equals TIME_WAIT count",
      },
    ],
    correct: "A",
    explanation:
      "Watch utilization: observed Mbps versus negotiated speed (ethtool/ip stats) tells you how close you are to congestion.",
  },
  {
    id: "q3",
    prompt: "Which pair best matches jitter and packet loss effects?",
    options: [
      {
        key: "A",
        label: "Jitter → uneven delay; loss → retransmissions and stalls",
      },
      {
        key: "B",
        label: "Jitter → more free RAM; loss → faster DNS",
      },
      {
        key: "C",
        label: "Neither affects application responsiveness",
      },
      {
        key: "D",
        label: "Loss only increases MTU automatically",
      },
    ],
    correct: "A",
    explanation:
      "Both degrade experience; loss is especially costly for TCP because of recovery delay.",
  },
  {
    id: "q4",
    prompt:
      "LISTEN, ESTABLISHED, TIME_WAIT, CLOSE_WAIT, SYN_SENT — useful how?",
    options: [
      {
        key: "A",
        label:
          "They reveal where connections sit in the TCP lifecycle and can hint at backlog, churn, or incomplete closes",
      },
      {
        key: "B",
        label: "They are filesystem permissions",
      },
      {
        key: "C",
        label: "They prove DNSSEC validity",
      },
      {
        key: "D",
        label: "They replace the need for latency measurements forever",
      },
    ],
    correct: "A",
    explanation:
      "Use ss output as structured clues, then correlate with util, loss, DNS, and app latency.",
  },
  {
    id: "q5",
    prompt:
      "Best first move when new connections are slow but IP ping is fine?",
    options: [
      {
        key: "A",
        label: "Check DNS timing with dig/nslookup/resolvectl",
      },
      {
        key: "B",
        label: "Assume the disk is full and ignore DNS",
      },
      {
        key: "C",
        label: "Disable the default route immediately",
      },
      {
        key: "D",
        label: "Increase TIME_WAIT artificially",
      },
    ],
    correct: "A",
    explanation:
      "Slow connection setup with healthy IP RTT points to name resolution delay.",
  },
  {
    id: "q6",
    prompt: "Rising RX errors and drops with moderate util suggest?",
    options: [
      {
        key: "A",
        label:
          "Interface health problems (physical/driver/NIC) — investigate ethtool/ip -s link before blaming DNS",
      },
      {
        key: "B",
        label: "Perfectly healthy NIC behavior",
      },
      {
        key: "C",
        label: "That CPU idle time is too high",
      },
      {
        key: "D",
        label: "That MTU must be 65536",
      },
    ],
    correct: "A",
    explanation:
      "Error/drop counters are local interface signals distinct from pure path latency or DNS.",
  },
  {
    id: "q7",
    prompt: "Small pings succeed; large transfers stall. Conceptual cause?",
    options: [
      {
        key: "A",
        label: "Path MTU / fragmentation related issue",
      },
      {
        key: "B",
        label: "The loopback interface is missing /etc/hosts",
      },
      {
        key: "C",
        label: "ss -tuln cannot list listeners",
      },
      {
        key: "D",
        label: "Bandwidth always equals zero in this case",
      },
    ],
    correct: "A",
    explanation:
      "Size-dependent failure with healthy small probes is the classic MTU teaching pattern.",
  },
  {
    id: "q8",
    prompt:
      "You need path latency, interface counters, and socket summary. Which set?",
    options: [
      {
        key: "A",
        label: "`ping`/`traceroute`, `ip -s link`, and `ss -s`",
      },
      {
        key: "B",
        label: "`rm -rf /` in a real shell",
      },
      {
        key: "C",
        label: "Only `date` and `whoami`",
      },
      {
        key: "D",
        label: "Only `echo` pipelines",
      },
    ],
    correct: "A",
    explanation:
      "Those commands map directly to path delay, NIC counters, and connection pressure in this lesson's lab.",
  },
];

type QuizInstanceState = {
  answers: Record<string, string>;
  submitted: boolean;
};

function QuizInstance({
  questions,
  title,
  submitLabel = "Submit Answers",
}: {
  questions: readonly QuizQuestion[];
  title: string;
  submitLabel?: string;
}) {
  const [state, setState] = useState<QuizInstanceState>({
    answers: {},
    submitted: false,
  });

  const answered = Object.keys(state.answers).length;
  const score = questions.filter(
    (q) => state.answers[q.id] === q.correct,
  ).length;

  if (state.submitted) {
    return (
      <div className="space-y-5">
        <div className="border-border bg-primary/5 rounded-lg border p-4 text-center">
          <p className="text-foreground font-heading text-lg font-semibold">
            {title}
          </p>
          <p className="text-muted-foreground mt-1 text-sm">
            Score: {score} / {questions.length}
          </p>
        </div>
        {questions.map((q) => {
          const chosen = state.answers[q.id];
          const isCorrect = chosen === q.correct;
          return (
            <div
              key={q.id}
              className="border-border space-y-3 rounded-lg border p-4"
            >
              <p className="text-foreground text-sm font-medium">{q.prompt}</p>
              <div className="space-y-2">
                {q.options.map((opt) => (
                  <div
                    key={opt.key}
                    className={cn(
                      "rounded-lg border p-2.5 text-sm",
                      opt.key === q.correct && "border-primary/60 bg-primary/8",
                      opt.key === chosen &&
                        !isCorrect &&
                        "border-destructive/60 bg-destructive/5",
                      opt.key !== q.correct &&
                        opt.key !== chosen &&
                        "border-border opacity-60",
                    )}
                  >
                    <span className="text-muted-foreground font-mono text-xs">
                      {opt.key}.{" "}
                    </span>
                    {opt.label}
                  </div>
                ))}
              </div>
              <div
                className={cn(
                  "rounded p-2.5 text-sm",
                  isCorrect
                    ? "bg-primary/5 text-primary"
                    : "bg-destructive/5 text-destructive",
                )}
              >
                <span className="font-medium">
                  {isCorrect ? "Correct. " : "Incorrect. "}
                </span>
                <span className="text-muted-foreground">{q.explanation}</span>
              </div>
            </div>
          );
        })}
        <Button
          size="sm"
          variant="outline"
          onClick={() => setState({ answers: {}, submitted: false })}
        >
          Retake
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {questions.map((q) => {
        const chosen = state.answers[q.id];
        return (
          <div
            key={q.id}
            className="border-border space-y-3 rounded-lg border p-4"
          >
            <p className="text-foreground text-sm font-medium">{q.prompt}</p>
            <div className="space-y-2">
              {q.options.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      answers: { ...prev.answers, [q.id]: opt.key },
                    }))
                  }
                  className={cn(
                    "w-full cursor-pointer rounded-lg border p-2.5 text-left text-sm transition-colors",
                    chosen === opt.key
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/60",
                  )}
                >
                  <span className="text-muted-foreground font-mono text-xs">
                    {opt.key}.{" "}
                  </span>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      <div className="flex items-center gap-4">
        <Button
          size="sm"
          disabled={answered < questions.length}
          onClick={() => setState((prev) => ({ ...prev, submitted: true }))}
        >
          {submitLabel}
        </Button>
        {answered < questions.length && (
          <p className="text-muted-foreground text-xs">
            {questions.length - answered} question
            {questions.length - answered > 1 ? "s" : ""} remaining
          </p>
        )}
      </div>
      <Callout>Explanations are shown after you submit all answers.</Callout>
    </div>
  );
}

export function NetworkPerformanceKnowledgeCheck() {
  return (
    <QuizInstance
      questions={MID_LESSON_QUESTIONS}
      title="Knowledge Check"
      submitLabel="Check Answers"
    />
  );
}

export function NetworkPerformanceQuiz() {
  return (
    <QuizInstance
      questions={FINAL_QUESTIONS}
      title="Network Performance Quiz"
      submitLabel="Submit Quiz"
    />
  );
}
