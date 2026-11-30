"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  DISK_WORKLOADS,
  type WorkloadId,
  type WorkloadProfile,
} from "@/lib/simulate-disk-io-performance";
import { cn } from "@/lib/utils";

type QuizAnswer = Record<string, string>;

const REFLECTION = [
  {
    id: "fastest",
    prompt:
      "In this illustrative comparison, which device type keeps latency lowest while serving the most IOPS?",
    options: [
      { key: "A", label: "NVMe SSD" },
      { key: "B", label: "SATA SSD" },
      { key: "C", label: "HDD" },
      { key: "D", label: "All three types match on latency" },
    ],
    correct: "A",
    explanation:
      "In every fictional profile here, the NVMe column has the highest IOPS and the lowest latency. That illustrates parallelism and low service time. It is not a guarantee for a specific product.",
  },
  {
    id: "gap",
    prompt:
      "Why can an HDD look acceptable for a large sequential copy and poor for a database of small random reads?",
    options: [
      {
        key: "A",
        label:
          "Sequential work moves large blocks with few seeks. Random 4 KiB reads spend their time seeking, so IOPS stay low and latency stays high.",
      },
      {
        key: "B",
        label:
          "HDDs are faster at random I/O than NVMe, and sequential copies only look slower on the chart scale.",
      },
      {
        key: "C",
        label: "Request size does not change throughput. Only %util matters.",
      },
      {
        key: "D",
        label:
          "Queue depth is identical for every device type, so the charts are only decorative.",
      },
    ],
    correct: "A",
    explanation:
      "The sequential profiles give the HDD a high MB/s figure. The random and database profiles drop it to about 1 MB/s with latency in the tens of milliseconds. The access pattern changed, not the fictional drive.",
  },
] as const;

function BarRow({
  label,
  value,
  max,
  unit,
}: {
  label: string;
  value: number;
  max: number;
  unit: string;
}) {
  const width = Math.max(4, (value / max) * 100);
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-foreground font-mono tabular-nums">
          {value} {unit}
        </span>
      </div>
      <div className="bg-muted h-1.5 overflow-hidden rounded-full">
        <div
          className="bg-primary/80 h-full rounded-full"
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

function WorkloadColumn({
  profile,
  device,
}: {
  profile: WorkloadProfile;
  device: WorkloadProfile["devices"][number];
}) {
  const maxThroughput = Math.max(
    ...profile.devices.map((item) => item.throughputMBps),
  );
  const maxIops = Math.max(...profile.devices.map((item) => item.iops));
  const maxLatency = Math.max(...profile.devices.map((item) => item.latencyMs));
  const maxQueue = Math.max(...profile.devices.map((item) => item.queueDepth));
  return (
    <div className="border-border bg-background space-y-3 rounded-lg border p-3">
      <div>
        <p className="text-foreground text-sm font-medium">{device.label}</p>
        <p className="text-muted-foreground text-xs">{device.note}</p>
      </div>
      <BarRow
        label="Throughput"
        value={device.throughputMBps}
        max={maxThroughput}
        unit="MB/s"
      />
      <BarRow label="IOPS" value={device.iops} max={maxIops} unit="ops/s" />
      <BarRow
        label="Average latency"
        value={device.latencyMs}
        max={maxLatency}
        unit="ms"
      />
      <BarRow
        label="Queue depth"
        value={device.queueDepth}
        max={maxQueue}
        unit="requests"
      />
      <BarRow
        label="Utilization"
        value={device.utilPercent}
        max={100}
        unit="%"
      />
    </div>
  );
}

export function DiskIoPerformanceWorkloadLab() {
  const [workloadId, setWorkloadId] = useState<WorkloadId | null>(null);
  const [answers, setAnswers] = useState<QuizAnswer>({});
  const [submitted, setSubmitted] = useState(false);

  const profile = DISK_WORKLOADS.find((item) => item.id === workloadId) ?? null;
  const score = REFLECTION.filter(
    (question) => answers[question.id] === question.correct,
  ).length;

  function resetLab() {
    setWorkloadId(null);
    setAnswers({});
    setSubmitted(false);
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          I/O workload comparison
        </h3>
        <p className="text-muted-foreground text-sm">
          Choose a fictional workload and compare an HDD, a SATA SSD, and an
          NVMe SSD. The figures are illustrative teaching numbers, not measured
          benchmarks and not a promise of device performance.
        </p>
      </div>

      <Callout title="Illustrative data, not a benchmark">
        <p>
          Queue depth here is roughly IOPS × latency in seconds, so the columns
          stay internally consistent. Real disks vary with firmware, queue
          settings, filesystem, and concurrency. Reset restores the untouched
          exercise.
        </p>
      </Callout>

      <div className="flex flex-wrap gap-2">
        {DISK_WORKLOADS.map((item) => (
          <Button
            key={item.id}
            type="button"
            size="sm"
            variant={item.id === workloadId ? "default" : "outline"}
            onClick={() => setWorkloadId(item.id)}
          >
            {item.label}
          </Button>
        ))}
        <Button type="button" size="sm" variant="outline" onClick={resetLab}>
          Reset exercise
        </Button>
      </div>

      {profile ? (
        <div className="space-y-3">
          <div className="border-border bg-muted/30 space-y-1 rounded-lg border p-4">
            <p className="text-foreground text-sm font-medium">
              {profile.label}
            </p>
            <p className="text-muted-foreground text-sm">
              {profile.description}
            </p>
            <p className="text-muted-foreground text-sm">{profile.pattern}</p>
            <p className="text-muted-foreground text-[0.7rem] tracking-wide uppercase">
              Simulated comparison — not host hardware
            </p>
          </div>
          <div className="grid gap-3 lg:grid-cols-3">
            {profile.devices.map((device) => (
              <WorkloadColumn
                key={device.kind}
                profile={profile}
                device={device}
              />
            ))}
          </div>
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">
          Select a workload to compare throughput, IOPS, latency, queue depth,
          and utilization.
        </p>
      )}

      <div className="space-y-4">
        <p className="text-foreground text-sm font-medium">
          Check the comparison
        </p>
        {REFLECTION.map((question) => {
          const selected = answers[question.id];
          const isCorrect = selected === question.correct;
          return (
            <div key={question.id} className="space-y-2">
              <p className="text-sm">{question.prompt}</p>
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
                        <span>{option.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {submitted ? (
                <p className="text-muted-foreground text-sm">
                  {question.explanation}
                </p>
              ) : null}
            </div>
          );
        })}
        <div className="flex flex-wrap gap-2">
          {!submitted ? (
            <Button
              type="button"
              disabled={REFLECTION.some((question) => !answers[question.id])}
              onClick={() => setSubmitted(true)}
            >
              Check answers
            </Button>
          ) : (
            <Button type="button" variant="outline" onClick={resetLab}>
              Reset exercise
            </Button>
          )}
        </div>
        {submitted ? (
          <Callout title={`Score: ${score} / ${REFLECTION.length}`}>
            <p>
              {score === REFLECTION.length
                ? "You can read the illustrative gap between sequential streaming and small random I/O across HDD, SATA SSD, and NVMe."
                : "Compare the latency and IOPS columns again, then reset and retry."}
            </p>
          </Callout>
        ) : null}
      </div>
    </div>
  );
}
