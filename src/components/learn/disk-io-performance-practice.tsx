"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  createInitialDiskIoState,
  focusDevice,
  kbpsToMBps,
  type DiskConditionId,
  type SimulatedDiskIoState,
} from "@/lib/simulate-disk-io-performance";
import { cn } from "@/lib/utils";

type Option = {
  key: string;
  label: string;
};

type LabScenario = {
  id: string;
  title: string;
  conditionId: DiskConditionId;
  symptoms: string;
  evidence: readonly string[];
  questions: readonly string[];
  question: string;
  hint: string;
  options: readonly Option[];
  correct: string;
  feedbackCorrect: string;
  feedbackIncorrect: string;
};

function metricLines(state: SimulatedDiskIoState): readonly string[] {
  const focus = focusDevice(state);
  return [
    `CPU us ${state.cpuUser}% · sy ${state.cpuSystem}% · id ${state.cpuIdle}% · wa ${state.cpuWait}%`,
    `Memory available ${state.memoryAvailableMiB} MiB of ${state.memoryTotalMiB} MiB · swap ${state.swapUsedMiB} MiB`,
    `App response ${state.appResponseMs} ms · pattern: ${state.workloadPattern}`,
    ...state.devices.map(
      (device) =>
        `${device.path} ${device.kindLabel} ${device.mount} · ${device.usePercent}% full · read ${kbpsToMBps(device.readKbps)} MB/s (${device.readIops} r/s, ${device.avgReadKiB} KiB) · write ${kbpsToMBps(device.writeKbps)} MB/s (${device.writeIops} w/s) · await ${device.readLatencyMs}/${device.writeLatencyMs} ms · aqu-sz ${device.queueDepth.toFixed(2)} · %util ${device.utilPercent}`,
    ),
    `Focus device: ${focus.path}. ${state.appNote}`,
  ];
}

const SCENARIOS: readonly LabScenario[] = [
  {
    id: "high-latency",
    title: "Scenario 1 — High Disk Latency",
    conditionId: "high-latency",
    symptoms:
      "A fictional application server feels slow. Reports that read /var/backups take about two seconds. CPU charts are only moderately busy.",
    evidence: [
      "The slow path is the HDD, /dev/sda, mounted at /var/backups.",
      "Throughput on that disk is about 1 MB/s, while read latency is near 100 ms.",
      "%util is near 100, but the device is moving very little data.",
      "The NVMe root disk and the SATA database disk stay at healthy latency.",
    ],
    questions: [
      "Which device has the high latency?",
      "Is throughput high, or is the disk busy while moving little data?",
      "Do CPU user time or free space explain a two-second response?",
    ],
    question: "What is the strongest storage warning sign in this incident?",
    hint: "Compare await with MB/s on /dev/sda. A busy disk can still deliver very little data when each operation waits on a seek.",
    options: [
      {
        key: "A",
        label:
          "High latency on /dev/sda. The HDD is busy with small reads, so requests take tens of milliseconds and the application waits.",
      },
      {
        key: "B",
        label:
          "CPU saturation. User time near 22% means every core is out of cycles.",
      },
      {
        key: "C",
        label: "The filesystem is full, so any read must be slow.",
      },
      {
        key: "D",
        label:
          "High throughput. About 1 MB/s on an HDD is a healthy sequential stream.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Latency is the warning. /dev/sda await is near 100 ms and throughput stays around 1 MB/s because the reads are small and random on a spinning disk. CPU user time and free space do not explain the delay.",
    feedbackIncorrect:
      "Look at r_await on /dev/sda, not at CPU user percent or Use%. A high await with low MB/s means each operation is expensive.",
  },
  {
    id: "random-io",
    title: "Scenario 2 — Random I/O Bottleneck",
    conditionId: "random-io",
    symptoms:
      "Database queries are slow. An operator sees only about 19 MB/s of reads and wonders how that can be a storage problem.",
    evidence: [
      "The database filesystem is /var/lib/postgresql on /dev/sdb, a SATA SSD.",
      "Average read size is 4 KiB, with thousands of read operations per second.",
      "Read latency is a few milliseconds and aqu-sz is above 15.",
      "A sequential backup stream on an HDD can move over 100 MB/s with far fewer IOPS.",
    ],
    questions: [
      "What is the average request size?",
      "Which number is large: MB/s or IOPS?",
      "Why would the same MB/s mean something different for 128 KiB sequential reads?",
    ],
    question:
      "Why can this workload saturate storage even though throughput in MB/s looks modest?",
    hint: "Throughput ≈ IOPS × request size. Hold the request size at 4 KiB and the operation rate has to climb long before MB/s looks large.",
    options: [
      {
        key: "A",
        label:
          "Requests are about 4 KiB, so IOPS, latency, and queue depth rise while MB/s stays modest. Random I/O is limited by operations, not bulk transfer.",
      },
      {
        key: "B",
        label:
          "Modest MB/s always means the disk is idle, regardless of await.",
      },
      {
        key: "C",
        label:
          "Random and sequential I/O produce the same latency when %util matches.",
      },
      {
        key: "D",
        label:
          "The NVMe root disk is the busy device because NVMe is always faster.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "A 4 KiB request size turns a moderate MB/s figure into thousands of IOPS. /dev/sdb await and aqu-sz show those operations are waiting. Sequential streams move more bytes per operation, so they can post a higher MB/s with fewer IOPS.",
    feedbackIncorrect:
      "Check rareq-sz and r/s on /dev/sdb, then compare rkB/s. Small random requests saturate a device without a large throughput number. The NVMe disk is quiet.",
  },
  {
    id: "io-wait",
    title: "Scenario 3 — High I/O Wait",
    conditionId: "high-latency",
    symptoms:
      "The same slow server shows CPU user time around 22% and idle time that includes a large wa column. Someone suggests adding CPU first.",
    evidence: [
      "vmstat wa is 38%. User time is 22%.",
      "wa is time the CPU spends idle because a disk request has not finished.",
      "The HDD latency is near 100 ms, which gives the CPUs something to wait for.",
      "Available memory is healthy and swap is unused, so this wa is not swap traffic.",
    ],
    questions: [
      "Is user CPU time near 100%?",
      "What does a high wa column mean the CPUs are doing?",
      "Which iostat fields explain the wait?",
    ],
    question:
      "CPU utilization looks moderate, but I/O wait is elevated. What should you investigate next?",
    hint: "wa is not busy CPU time. Pair it with the device that has high await.",
    options: [
      {
        key: "A",
        label:
          "Storage delay. High wa means CPUs are waiting on I/O. Check await, aqu-sz, and %util on /dev/sda before adding CPU.",
      },
      {
        key: "B",
        label:
          "Add CPUs. Any wa above 10% means the processor is out of cycles.",
      },
      {
        key: "C",
        label: "Add RAM. I/O wait only appears when swap is active.",
      },
      {
        key: "D",
        label: "Ignore wa. Idle time and I/O wait are the same healthy signal.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "wa is idle-while-waiting. User time at 22% is not CPU saturation. The HDD await near 100 ms is the delay those CPUs are waiting on. Memory and swap do not explain this sample.",
    feedbackIncorrect:
      "Read the wa column as waiting, not as busy user time. The next evidence is iostat on the device with high await — here, /dev/sda.",
  },
  {
    id: "queue",
    title: "Scenario 4 — Storage Queue Saturation",
    conditionId: "queue-saturation",
    symptoms:
      "Database latency climbs into the seconds. The SATA SSD shows a very deep queue and await above 10 ms.",
    evidence: [
      "/dev/sdb aqu-sz is far above the healthy baseline (healthy queue depth was under 1).",
      "Read latency is 11 ms and write latency is 15 ms on a SATA SSD.",
      "%util is 100, and throughput is about 50 MB/s of reads — high IOPS, not a huge stream.",
      "CPU user time is 24% and wa is 42%.",
    ],
    questions: [
      "Are requests finishing as fast as they arrive?",
      "Which two fields rise together when a queue builds?",
      "Does %util alone, without latency, prove the same thing on every device type?",
    ],
    question: "What does the growing queue depth plus rising latency indicate?",
    hint: "Queue depth in this lab is approximately IOPS × latency in seconds. If both are high, work is arriving faster than it completes.",
    options: [
      {
        key: "A",
        label:
          "Storage saturation on /dev/sdb. Requests wait in a deep queue, so latency rises even though CPU user time stays moderate.",
      },
      {
        key: "B",
        label:
          "A healthy SSD. Queue depth above 50 with 11 ms latency is normal for SATA.",
      },
      {
        key: "C",
        label:
          "A full filesystem. Queue depth only grows when Use% is above 95.",
      },
      {
        key: "D",
        label:
          "An NVMe parallelism effect. aqu-sz can be ignored whenever %util is 100.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "A deep aqu-sz and double-digit millisecond latency on the SATA database disk mean the device cannot keep up. %util at 100 agrees here. CPU user time is only 24%, so the scarce resource is storage.",
    feedbackIncorrect:
      "Read aqu-sz and await together on /dev/sdb. A long queue and rising latency are the saturation signal. Capacity Use% is not what grew.",
  },
  {
    id: "disk-full",
    title: "Scenario 5 — Disk Space Exhaustion",
    conditionId: "disk-full",
    symptoms:
      "PostgreSQL cannot write a new file. The error says there is no space left on the device. An operator opens iostat and sees calm latency.",
    evidence: [
      "df shows /var/lib/postgresql at 99% full, with about 10 GiB left on a 1024 GiB filesystem.",
      "iostat latency, queue depth, and %util on /dev/sdb match the healthy baseline.",
      "I/O wait is about 1%.",
      "The failure is a write that needs free blocks, not a slow operation.",
    ],
    questions: [
      "Is the filesystem full, or is the device slow?",
      "Which command answers capacity: df or iostat?",
      "Would lowering latency fix 'No space left on device'?",
    ],
    question: "How should you classify this incident?",
    hint: "Capacity and performance are different questions. A filesystem can reject writes while await stays low.",
    options: [
      {
        key: "A",
        label:
          "Capacity exhaustion. The filesystem is nearly full and I/O performance metrics are healthy. Free space, not a faster disk, is the next step.",
      },
      {
        key: "B",
        label: "Disk saturation. Any failed write means %util is near 100.",
      },
      {
        key: "C",
        label:
          "High latency. 'No space left on device' is the kernel's name for await above 50 ms.",
      },
      {
        key: "D",
        label:
          "CPU saturation. The 9% user time shows the processors cannot allocate blocks.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "df answers capacity. iostat answers speed. Here Use% is 99% and await is still a fraction of a millisecond. The application cannot write because the filesystem is full.",
    feedbackIncorrect:
      "Separate df from iostat. This sample fails the capacity check and passes the latency check. Adding CPU or replacing a fast disk does not create free blocks.",
  },
  {
    id: "app-io",
    title: "Scenario 6 — Application I/O Bottleneck",
    conditionId: "app-io",
    symptoms:
      "A report is slow. iotop shows report-export doing most of the reads. The storage vendor has already been asked to replace the SSD.",
    evidence: [
      "report-export accounts for most of the read throughput.",
      "/dev/sdb read latency is 0.4 ms and aqu-sz is under 1.",
      "%util is about 26%, so the SATA SSD still has headroom.",
      "The HDD and NVMe devices are not the busy path for this job.",
    ],
    questions: [
      "Which process generates the I/O?",
      "Is the device queue long?",
      "Would a faster disk be the first conclusion from this evidence?",
    ],
    question: "Where should the investigation go next?",
    hint: "If one process dominates iotop while await and aqu-sz stay healthy, the device is keeping up with a costly application pattern.",
    options: [
      {
        key: "A",
        label:
          "The application. report-export generates the reads, and the SSD latency and queue depth show the hardware is not saturated.",
      },
      {
        key: "B",
        label:
          "Replace /dev/sdb. Any process at the top of iotop means the disk is defective.",
      },
      {
        key: "C",
        label: "The HDD is saturated because HDDs always explain slow reports.",
      },
      {
        key: "D",
        label:
          "%util at 26% is saturation for a SATA SSD, so the queue can be ignored.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "iotop identifies report-export. iostat shows a short queue and sub-millisecond latency, so the device is keeping up. The next step is the application's read pattern, not a hardware replacement.",
    feedbackIncorrect:
      "A leading iotop row names a process. Saturation still requires device evidence such as rising await and aqu-sz. Those are healthy here.",
  },
];

export function DiskIoPerformancePractice() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [solved, setSolved] = useState<Record<string, boolean>>({});

  const scenario = SCENARIOS[index] ?? SCENARIOS[0]!;
  const state = createInitialDiskIoState(scenario.conditionId);
  const isCorrect = selected === scenario.correct;
  const solvedCount = Object.values(solved).filter(Boolean).length;

  function goTo(nextIndex: number) {
    setIndex(nextIndex);
    setSelected(null);
    setSubmitted(false);
    setShowHint(false);
  }

  function submitAnswer() {
    if (!selected) return;
    setSubmitted(true);
    if (selected === scenario.correct) {
      setSolved((prev) => ({ ...prev, [scenario.id]: true }));
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="space-y-1">
          <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
            Disk I/O investigation lab
          </h3>
          <p className="text-muted-foreground text-sm">
            Six fictional incidents. Use the metrics, then choose the diagnosis
            the evidence supports.
          </p>
        </div>
        <p className="text-muted-foreground text-xs">
          Solved {solvedCount} / {SCENARIOS.length}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((item, itemIndex) => (
          <Button
            key={item.id}
            type="button"
            size="sm"
            variant={itemIndex === index ? "default" : "outline"}
            onClick={() => goTo(itemIndex)}
          >
            {itemIndex + 1}
            {solved[item.id] ? " ✓" : ""}
          </Button>
        ))}
      </div>

      <div className="border-border bg-muted/30 space-y-3 rounded-lg border p-4">
        <p className="text-foreground font-medium">{scenario.title}</p>
        <p className="text-sm">
          <strong className="text-foreground">Symptoms:</strong>{" "}
          {scenario.symptoms}
        </p>
        <div>
          <p className="text-foreground text-sm font-medium">Evidence</p>
          <ul className="text-muted-foreground mt-1 list-disc space-y-1 pl-5 text-sm">
            {scenario.evidence.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-foreground text-sm font-medium">
            Investigation questions
          </p>
          <ul className="text-muted-foreground mt-1 list-disc space-y-1 pl-5 text-sm">
            {scenario.questions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <ul className="text-muted-foreground space-y-1 font-mono text-xs">
          {metricLines(state).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="text-muted-foreground text-[0.7rem] tracking-wide uppercase">
          Simulated metrics — not from your host
        </p>
      </div>

      <div className="space-y-3">
        <p className="text-foreground font-medium">{scenario.question}</p>
        <ul className="space-y-2">
          {scenario.options.map((option) => {
            const isSelected = selected === option.key;
            const showResult = submitted && isSelected;
            return (
              <li key={option.key}>
                <button
                  type="button"
                  disabled={submitted}
                  onClick={() => setSelected(option.key)}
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

        <div className="flex flex-wrap gap-2">
          {!submitted ? (
            <>
              <Button type="button" disabled={!selected} onClick={submitAnswer}>
                Check answer
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowHint(true)}
              >
                Show hint
              </Button>
            </>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSelected(null);
                setSubmitted(false);
                setShowHint(false);
              }}
            >
              Try again
            </Button>
          )}
          {index < SCENARIOS.length - 1 ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => goTo(index + 1)}
            >
              Next scenario
            </Button>
          ) : null}
        </div>

        {showHint && !submitted ? (
          <p className="text-muted-foreground text-sm">Hint: {scenario.hint}</p>
        ) : null}

        {submitted ? (
          <Callout title={isCorrect ? "Correct" : "Not quite"}>
            <p>
              {isCorrect
                ? scenario.feedbackCorrect
                : scenario.feedbackIncorrect}
            </p>
          </Callout>
        ) : null}
      </div>
    </div>
  );
}
