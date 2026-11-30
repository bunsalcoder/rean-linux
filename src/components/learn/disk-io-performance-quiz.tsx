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
    prompt: "What does disk I/O mean on Linux?",
    options: [
      {
        key: "A",
        label:
          "Reads and writes between the kernel and a block device, usually through a filesystem",
      },
      {
        key: "B",
        label: "Only the percent of CPU time spent in user mode",
      },
      {
        key: "C",
        label: "The amount of free space reported by df, and nothing else",
      },
      {
        key: "D",
        label: "Network packets counted by ss",
      },
    ],
    correct: "A",
    explanation:
      "Disk I/O is data moving to and from block storage. Applications usually reach that storage through a filesystem mounted on a partition.",
  },
  {
    id: "m2",
    prompt:
      "How are throughput and IOPS related when the average request size stays the same?",
    options: [
      {
        key: "A",
        label:
          "Throughput grows with IOPS, because throughput is roughly IOPS × request size",
      },
      {
        key: "B",
        label: "IOPS and throughput are always identical numbers",
      },
      {
        key: "C",
        label: "Raising IOPS always lowers throughput",
      },
      {
        key: "D",
        label: "Request size is not part of either metric",
      },
    ],
    correct: "A",
    explanation:
      "Bytes per second ≈ operations per second × bytes per operation. A 4 KiB random workload can post a high IOPS figure and a modest MB/s figure at the same time.",
  },
  {
    id: "m3",
    prompt: "Why is a single disk metric not a complete diagnosis?",
    options: [
      {
        key: "A",
        label:
          "Throughput, IOPS, latency, queue depth, utilization, and free space describe different parts of the story",
      },
      {
        key: "B",
        label: "%util above 50 always means the application is correct",
      },
      {
        key: "C",
        label: "Latency and queue depth always move in opposite directions",
      },
      {
        key: "D",
        label: "df -h already includes await and aqu-sz",
      },
    ],
    correct: "A",
    explanation:
      "A device can be full but fast, or fast in MB/s but full of tiny random operations. You need the set of metrics, plus which process is generating the I/O.",
  },
  {
    id: "m4",
    prompt:
      "What is the practical difference between sequential and random I/O?",
    options: [
      {
        key: "A",
        label:
          "Sequential I/O reads or writes neighboring blocks. Random I/O jumps around, which is especially expensive on a spinning HDD",
      },
      {
        key: "B",
        label:
          "Random I/O always has a larger request size than sequential I/O",
      },
      {
        key: "C",
        label: "Sequential I/O can only happen on NVMe",
      },
      {
        key: "D",
        label: "They differ only in the color of the iostat header",
      },
    ],
    correct: "A",
    explanation:
      "Sequential streams amortize seeks and move many bytes per operation. Random I/O pays per operation. HDDs show the largest gap. SSDs shrink it, and NVMe shrinks it further because of parallelism.",
  },
];

const FINAL_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: "q1",
    prompt:
      "A disk shows 20,000 read IOPS and only 80 MB/s. What request size fits that pair?",
    options: [
      {
        key: "A",
        label: "About 4 KiB — many small operations, modest throughput",
      },
      {
        key: "B",
        label: "About 1 MiB — each operation moves a huge block",
      },
      {
        key: "C",
        label: "Request size cannot be inferred from IOPS and throughput",
      },
      {
        key: "D",
        label: "About 4 KiB of network payload, unrelated to disk",
      },
    ],
    correct: "A",
    explanation:
      "80 MB/s ÷ 20,000 ops/s is about 4 KiB per operation. High IOPS with modest MB/s is the signature of small requests.",
  },
  {
    id: "q2",
    prompt: "What does await (r_await / w_await) measure?",
    options: [
      {
        key: "A",
        label:
          "Average time to complete one read or write, including time spent waiting in the queue",
      },
      {
        key: "B",
        label: "How full the filesystem is",
      },
      {
        key: "C",
        label: "CPU user time for the postgres process",
      },
      {
        key: "D",
        label: "The rotational speed of an NVMe device",
      },
    ],
    correct: "A",
    explanation:
      "await is latency for a completed request, queue time included. It is not Use% from df, and NVMe devices are not rotational.",
  },
  {
    id: "q3",
    prompt:
      "A backup HDD reads at 140 MB/s with 128 KiB requests and moderate IOPS. A database SSD does 5,000 IOPS of 4 KiB reads at about 20 MB/s and a deep queue. Which contrast is right?",
    options: [
      {
        key: "A",
        label:
          "The HDD sample is a large sequential stream. The SSD sample is small random I/O and can be the slower experience for queries",
      },
      {
        key: "B",
        label:
          "The HDD is slower for queries because 140 MB/s is less than a healthy NVMe figure",
      },
      {
        key: "C",
        label: "Both samples are random because both have non-zero r/s",
      },
      {
        key: "D",
        label: "The SSD is idle because 20 MB/s is a small number",
      },
    ],
    correct: "A",
    explanation:
      "Request size and queue depth change the meaning of MB/s. Large sequential reads can look 'fast' in throughput. Small random reads can hurt latency long before MB/s looks large.",
  },
  {
    id: "q4",
    prompt: "What is aqu-sz?",
    options: [
      {
        key: "A",
        label:
          "Average queue depth: requests in service or waiting on that device",
      },
      {
        key: "B",
        label: "Available queue slots in the CPU scheduler only",
      },
      {
        key: "C",
        label: "Free space in GiB",
      },
      {
        key: "D",
        label: "The number of mounted filesystems",
      },
    ],
    correct: "A",
    explanation:
      "aqu-sz is the average number of I/O requests outstanding. In this lesson it tracks IOPS × latency. A rising queue with rising latency means work is arriving faster than it completes.",
  },
  {
    id: "q5",
    prompt: "vmstat shows us 24, id 27, and wa 42. What does wa tell you?",
    options: [
      {
        key: "A",
        label:
          "CPUs spent 42% of the sample idle waiting for I/O, so storage delay is a prime suspect",
      },
      {
        key: "B",
        label: "The CPUs are 42% busy in user code",
      },
      {
        key: "C",
        label: "The filesystem is 42% full",
      },
      {
        key: "D",
        label: "Swap is 42% used",
      },
    ],
    correct: "A",
    explanation:
      "wa is I/O wait, not user time and not Use%. Pair it with iostat to see which device is slow. id is the remaining idle time that is not waiting on I/O.",
  },
  {
    id: "q6",
    prompt: "When is %util easy to misread?",
    options: [
      {
        key: "A",
        label:
          "On NVMe and other parallel devices, %util can hit 100 while more queues could still accept work. Read it with aqu-sz and await",
      },
      {
        key: "B",
        label: "%util is free space, so 100% means the filesystem is empty",
      },
      {
        key: "C",
        label: "%util above 10 always means the disk must be replaced",
      },
      {
        key: "D",
        label: "%util is only defined for HDDs",
      },
    ],
    correct: "A",
    explanation:
      "%util is the fraction of time the device had at least one request outstanding. A single-queue HDD near 100% is usually busy. A multi-queue NVMe can show 100% and still have parallel capacity, so latency and queue depth finish the diagnosis.",
  },
  {
    id: "q7",
    prompt: "Which set of signals best supports storage saturation?",
    options: [
      {
        key: "A",
        label:
          "Rising aqu-sz, rising await, and a device that stays busy, while CPU user time is not near 100%",
      },
      {
        key: "B",
        label: "High MB/s alone, with falling latency and an empty queue",
      },
      {
        key: "C",
        label: "Use% at 40% and wa at 0%",
      },
      {
        key: "D",
        label: "A large page cache with high available memory",
      },
    ],
    correct: "A",
    explanation:
      "Saturation means the device cannot finish work as fast as it arrives. The queue grows and each request waits longer. High throughput with low latency is a busy but healthy stream.",
  },
  {
    id: "q8",
    prompt:
      "df shows a filesystem at 99% full. iostat shows sub-millisecond latency and a short queue. The application cannot create a file. What is the problem?",
    options: [
      {
        key: "A",
        label:
          "Capacity exhaustion. Performance metrics are healthy. The filesystem needs free space",
      },
      {
        key: "B",
        label:
          "Random I/O saturation, because any write error implies high await",
      },
      {
        key: "C",
        label: "CPU saturation, because df and top measure the same column",
      },
      {
        key: "D",
        label: "NVMe %util, even though iostat latency is low",
      },
    ],
    correct: "A",
    explanation:
      "df answers 'is there room?'. iostat answers 'is the device slow?'. A full filesystem rejects writes even when the device itself is fast.",
  },
  {
    id: "q9",
    prompt:
      "Which description matches HDD, SATA SSD, and NVMe characteristics in this lesson?",
    options: [
      {
        key: "A",
        label:
          "HDDs pay a large penalty for random I/O. SATA SSDs remove the seek. NVMe adds parallel queues and much higher illustrative IOPS",
      },
      {
        key: "B",
        label:
          "HDDs are fastest at 4 KiB random reads. NVMe is only for sequential backups",
      },
      {
        key: "C",
        label: "All three types share one queue and the same latency",
      },
      {
        key: "D",
        label: "ROTA=0 means the device is a spinning HDD",
      },
    ],
    correct: "A",
    explanation:
      "lsblk ROTA=1 marks a spinning disk. SSDs avoid seeks. NVMe's parallelism is why %util and a single queue depth need to be read carefully. The lesson numbers are illustrative, not a benchmark.",
  },
  {
    id: "q10",
    prompt:
      "iotop shows one report process doing most of the reads. iostat shows 0.4 ms latency, aqu-sz under 1, and %util at 26%. What is the best next step?",
    options: [
      {
        key: "A",
        label:
          "Investigate that application's I/O pattern. The device still has headroom",
      },
      {
        key: "B",
        label:
          "Replace the disk immediately. The top iotop row proves hardware failure",
      },
      {
        key: "C",
        label: "Add CPUs because %util and user CPU are the same metric",
      },
      {
        key: "D",
        label:
          "Run df and delete files. Short queues only happen when a filesystem is full",
      },
    ],
    correct: "A",
    explanation:
      "The process is expensive, and the device is not saturated. Treat it as an application I/O bottleneck until latency and queue depth say otherwise.",
  },
];

function renderLabel(label: string) {
  const parts = label.split(/(`[^`]+`)/g);
  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={`${part}-${index}`}
          className="bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-[0.875em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={`${part}-${index}`}>{part}</span>;
  });
}

function QuizBlock({
  title,
  description,
  questions,
}: {
  title: string;
  description: string;
  questions: readonly QuizQuestion[];
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const allAnswered = questions.every((question) => answers[question.id]);
  const score = questions.filter(
    (question) => answers[question.id] === question.correct,
  ).length;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          {title}
        </h3>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>

      <ol className="space-y-6">
        {questions.map((question, index) => {
          const selected = answers[question.id];
          const isCorrect = selected === question.correct;
          return (
            <li key={question.id} className="space-y-3">
              <p className="text-foreground font-medium">
                Question {index + 1}. {renderLabel(question.prompt)}
              </p>
              <ul className="space-y-2">
                {question.options.map((option) => {
                  const isSelected = selected === option.key;
                  const showResult = submitted && isSelected;
                  return (
                    <li key={option.key}>
                      <button
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [question.id]: option.key,
                          }))
                        }
                        className={cn(
                          "border-border bg-background hover:bg-muted/40 flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                          "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                          isSelected &&
                            !submitted &&
                            "border-primary/50 bg-primary/5",
                          showResult &&
                            isCorrect &&
                            "border-green-600/40 bg-green-500/10",
                          showResult &&
                            !isCorrect &&
                            "border-destructive/40 bg-destructive/10",
                          submitted && "cursor-default",
                        )}
                      >
                        <span className="text-muted-foreground font-mono text-xs font-medium">
                          {option.key}.
                        </span>
                        <span>{renderLabel(option.label)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {submitted ? (
                <div className="space-y-1 text-sm">
                  {!isCorrect ? (
                    <p className="text-muted-foreground">
                      Correct answer:{" "}
                      <span className="text-foreground font-medium">
                        {question.correct}
                      </span>
                    </p>
                  ) : null}
                  <p className="text-muted-foreground">
                    {question.explanation}
                  </p>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap gap-2">
        {!submitted ? (
          <Button
            type="button"
            disabled={!allAnswered}
            onClick={() => setSubmitted(true)}
          >
            Check answers
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
            }}
          >
            Try again
          </Button>
        )}
      </div>

      {submitted ? (
        <Callout
          title={
            score === questions.length
              ? "Perfect score"
              : `Score: ${score} / ${questions.length}`
          }
        >
          <p>
            {score === questions.length
              ? "You can relate throughput, IOPS, latency, queue depth, I/O wait, utilization, and free space."
              : "Review how request size links IOPS to throughput, and how await, aqu-sz, wa, and df answer different questions."}
          </p>
        </Callout>
      ) : null}
    </div>
  );
}

export function DiskIoPerformanceKnowledgeCheck() {
  return (
    <QuizBlock
      title="Quick knowledge check"
      description="Four questions on disk I/O fundamentals. Selections stay on this page only."
      questions={MID_LESSON_QUESTIONS}
    />
  );
}

export function DiskIoPerformanceQuiz() {
  return (
    <QuizBlock
      title="Knowledge check"
      description="Choose the best answer for each question. Explanations appear after you check. Nothing is saved."
      questions={FINAL_QUESTIONS}
    />
  );
}
