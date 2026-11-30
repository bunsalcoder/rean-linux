"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  createInitialDiskIoState,
  focusDevice,
  kbpsToMBps,
  type SimulatedDiskIoState,
} from "@/lib/simulate-disk-io-performance";
import { cn } from "@/lib/utils";

type StepId =
  | "inspect"
  | "metrics"
  | "latency"
  | "capacity"
  | "pattern"
  | "bottleneck"
  | "recommend"
  | "verify"
  | "complete";

const FINAL_CONDITION = "random-io" as const;

const METRIC_OPTIONS = [
  {
    key: "A",
    label:
      "/dev/sdb shows thousands of small reads, elevated await, and a deep queue. /dev/nvme0n1 and /dev/sda stay quiet.",
    correct: true,
  },
  {
    key: "B",
    label:
      "Every device is idle. The only unusual number is CPU user time at 100%.",
    correct: false,
  },
  {
    key: "C",
    label:
      "/dev/nvme0n1 is saturated because NVMe %util is the highest of the three.",
    correct: false,
  },
  {
    key: "D",
    label: "Swap activity is the unusual signal. si and so are both high.",
    correct: false,
  },
] as const;

const LATENCY_OPTIONS = [
  {
    key: "A",
    label:
      "On /dev/sdb, await of a few milliseconds plus aqu-sz above 15 means requests are waiting. That is much slower than the sub-millisecond NVMe baseline.",
    correct: true,
  },
  {
    key: "B",
    label:
      "Latency can be ignored when MB/s is under 20, because low throughput means the disk is idle.",
    correct: false,
  },
  {
    key: "C",
    label:
      "A queue depth near 19 on a SATA SSD is the healthy idle value from the earlier baseline.",
    correct: false,
  },
  {
    key: "D",
    label: "await and aqu-sz measure filesystem fullness, not request delay.",
    correct: false,
  },
] as const;

const CAPACITY_OPTIONS = [
  {
    key: "A",
    label:
      "This is a performance problem, not a capacity problem. The database filesystem is under half full, and the root and backup filesystems have free space.",
    correct: true,
  },
  {
    key: "B",
    label: "The database filesystem is full, which is why reads are slow.",
    correct: false,
  },
  {
    key: "C",
    label:
      "df and iostat measure the same thing, so Use% and await always move together.",
    correct: false,
  },
  {
    key: "D",
    label: "Available memory at 5100 MiB means the disks are out of blocks.",
    correct: false,
  },
] as const;

const PATTERN_OPTIONS = [
  {
    key: "A",
    label:
      "Random. Average requests are about 4 KiB, IOPS are high, and MB/s stays modest. A sequential stream would move large blocks and a much higher MB/s per operation.",
    correct: true,
  },
  {
    key: "B",
    label:
      "Sequential. Any %util above 90% is a large-block stream, whatever rareq-sz says.",
    correct: false,
  },
  {
    key: "C",
    label:
      "Sequential writes on the HDD. /dev/sda has the highest await in the sample.",
    correct: false,
  },
  {
    key: "D",
    label:
      "The pattern cannot be inferred. Request size is not part of iostat.",
    correct: false,
  },
] as const;

const BOTTLENECK_OPTIONS = [
  {
    key: "A",
    label:
      "Random I/O saturation on the database SATA SSD (/dev/sdb). CPU user time is 31%, memory is available, and the filesystem is not full.",
    correct: true,
  },
  {
    key: "B",
    label:
      "CPU saturation. User time at 31% with wa at 24% means the processors are the scarce resource.",
    correct: false,
  },
  {
    key: "C",
    label:
      "Memory pressure. Available memory near 5100 MiB with zero swap is exhaustion.",
    correct: false,
  },
  {
    key: "D",
    label:
      "The NVMe root disk. The operating system device is always the database bottleneck.",
    correct: false,
  },
] as const;

const RECOMMEND_OPTIONS = [
  {
    key: "A",
    label:
      "Confirm postgres dominates iotop, then inspect the queries that issue the small random reads. Re-check await and aqu-sz before resizing CPU, adding RAM, or replacing a quiet disk.",
    correct: true,
  },
  {
    key: "B",
    label: "Add CPUs first. wa means the run queue is out of processor time.",
    correct: false,
  },
  {
    key: "C",
    label:
      "Delete backup files on /dev/sda. The HDD is full and that caused the slow queries.",
    correct: false,
  },
  {
    key: "D",
    label:
      "Replace /dev/nvme0n1. Its low %util proves it is the failing device.",
    correct: false,
  },
] as const;

const VERIFY_COMMANDS = [
  "iostat",
  "iostat -x",
  "iostat -x 1 3",
  "df -h",
  "lsblk",
  "vmstat",
  "vmstat 1 5",
  "iotop",
  "findmnt",
] as const;

function MetricBrief({ state }: { state: SimulatedDiskIoState }) {
  const focus = focusDevice(state);
  return (
    <div className="border-border bg-muted/30 space-y-3 rounded-lg border p-4 text-sm">
      <p className="text-foreground font-medium">
        Simulated investigation brief — disk-lab
      </p>
      <p>
        <strong className="text-foreground">User-reported symptoms:</strong>{" "}
        Database queries and API responses slowed to about {state.appResponseMs}{" "}
        ms. No deploy is in progress. CPU and memory graphs do not show an
        obvious ceiling.
      </p>
      <ul className="text-muted-foreground space-y-1 font-mono text-xs">
        <li>
          CPU us {state.cpuUser}% · sy {state.cpuSystem}% · id {state.cpuIdle}%
          · wa {state.cpuWait}%
        </li>
        <li>
          Memory available {state.memoryAvailableMiB} / {state.memoryTotalMiB}{" "}
          MiB · swap {state.swapUsedMiB} MiB
        </li>
        {state.devices.map((device) => (
          <li key={device.id}>
            {device.path} {device.kindLabel} {device.mount} ·{" "}
            {device.usePercent}% used · read {kbpsToMBps(device.readKbps)} MB/s
            · {device.readIops} r/s · {device.avgReadKiB} KiB · await{" "}
            {device.readLatencyMs} ms · aqu-sz {device.queueDepth.toFixed(2)} ·
            %util {device.utilPercent}
          </li>
        ))}
        <li>
          Focus {focus.path}. Top I/O process: {state.processes[0]?.command} (
          {state.processes[0]?.ioPercent}% IO)
        </li>
      </ul>
      <p className="text-muted-foreground text-[0.7rem] tracking-wide uppercase">
        All metrics simulated — not from your host
      </p>
    </div>
  );
}

function OptionList({
  options,
  selected,
  onToggle,
}: {
  options: readonly { key: string; label: string; correct: boolean }[];
  selected: string | null;
  onToggle: (key: string) => void;
}) {
  return (
    <ul className="space-y-2">
      {options.map((option) => {
        const isSelected = selected === option.key;
        return (
          <li key={option.key}>
            <button
              type="button"
              onClick={() => onToggle(option.key)}
              className={cn(
                "border-border bg-background hover:bg-muted/40 flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                isSelected && "border-primary/50 bg-primary/5",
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
  );
}

function normalizeCommand(command: string): string {
  return command.trim().replace(/\s+/g, " ").toLowerCase();
}

export function DiskIoPerformanceAssessment() {
  const [step, setStep] = useState<StepId>("inspect");
  const [metricsAns, setMetricsAns] = useState<string | null>(null);
  const [latencyAns, setLatencyAns] = useState<string | null>(null);
  const [capacityAns, setCapacityAns] = useState<string | null>(null);
  const [patternAns, setPatternAns] = useState<string | null>(null);
  const [bottleneckAns, setBottleneckAns] = useState<string | null>(null);
  const [recommendAns, setRecommendAns] = useState<string | null>(null);
  const [checkedCommands, setCheckedCommands] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [state] = useState<SimulatedDiskIoState>(() =>
    createInitialDiskIoState(FINAL_CONDITION),
  );

  const verified = checkedCommands.some((command) =>
    VERIFY_COMMANDS.some((item) => normalizeCommand(item) === command),
  );

  function advanceSingle(
    selected: string | null,
    options: readonly { key: string; correct: boolean }[],
    next: StepId,
    missMessage: string,
  ) {
    const correct = options.find((option) => option.correct)?.key;
    if (selected === correct) {
      setFeedback(null);
      setStep(next);
      return;
    }
    setFeedback(missMessage);
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Practical storage investigation
        </h3>
        <p className="text-muted-foreground text-sm">
          A fictional application server is slow. Walk the evidence in order.
          Name the bottleneck the numbers support, including a non-disk cause if
          that is what they show.
        </p>
      </div>

      <MetricBrief state={state} />

      {step === "inspect" ? (
        <div className="space-y-3">
          <p className="text-sm">
            Step 1 — Inspect the devices. The database lives on /dev/sdb (SATA
            SSD, /var/lib/postgresql). Root is /dev/nvme0n1. Backups are
            /dev/sda, an HDD. Continue when you can tell those roles apart.
          </p>
          <Button type="button" onClick={() => setStep("metrics")}>
            Continue to the unusual metrics
          </Button>
        </div>
      ) : null}

      {step === "metrics" ? (
        <div className="space-y-3">
          <p className="text-foreground font-medium">
            Step 2 — Identify the unusual disk metrics
          </p>
          <OptionList
            options={METRIC_OPTIONS}
            selected={metricsAns}
            onToggle={setMetricsAns}
          />
          <Button
            type="button"
            disabled={!metricsAns}
            onClick={() =>
              advanceSingle(
                metricsAns,
                METRIC_OPTIONS,
                "latency",
                "Compare the three devices. /dev/sdb has the high r/s, the small request size, and the elevated queue. The NVMe disk is quiet, and swap is zero.",
              )
            }
          >
            Confirm the unusual metrics
          </Button>
        </div>
      ) : null}

      {step === "latency" ? (
        <div className="space-y-3">
          <p className="text-foreground font-medium">
            Step 3 — Interpret latency and queue depth
          </p>
          <OptionList
            options={LATENCY_OPTIONS}
            selected={latencyAns}
            onToggle={setLatencyAns}
          />
          <Button
            type="button"
            disabled={!latencyAns}
            onClick={() =>
              advanceSingle(
                latencyAns,
                LATENCY_OPTIONS,
                "capacity",
                "await is delay per operation. aqu-sz is how many operations are in flight. On /dev/sdb both are elevated compared with the healthy SATA baseline.",
              )
            }
          >
            Confirm latency and queue depth
          </Button>
        </div>
      ) : null}

      {step === "capacity" ? (
        <div className="space-y-3">
          <p className="text-foreground font-medium">
            Step 4 — Separate capacity from performance
          </p>
          <OptionList
            options={CAPACITY_OPTIONS}
            selected={capacityAns}
            onToggle={setCapacityAns}
          />
          <Button
            type="button"
            disabled={!capacityAns}
            onClick={() =>
              advanceSingle(
                capacityAns,
                CAPACITY_OPTIONS,
                "pattern",
                "Use% on the database filesystem is well below full. Free space is not the failure. Latency and queue depth are.",
              )
            }
          >
            Confirm the capacity reading
          </Button>
        </div>
      ) : null}

      {step === "pattern" ? (
        <div className="space-y-3">
          <p className="text-foreground font-medium">
            Step 5 — Sequential or random?
          </p>
          <OptionList
            options={PATTERN_OPTIONS}
            selected={patternAns}
            onToggle={setPatternAns}
          />
          <Button
            type="button"
            disabled={!patternAns}
            onClick={() =>
              advanceSingle(
                patternAns,
                PATTERN_OPTIONS,
                "bottleneck",
                "rareq-sz is about 4 KiB and r/s is in the thousands, while MB/s stays modest. That is small random I/O, not a large sequential stream.",
              )
            }
          >
            Confirm the access pattern
          </Button>
        </div>
      ) : null}

      {step === "bottleneck" ? (
        <div className="space-y-3">
          <p className="text-foreground font-medium">
            Step 6 — Name the most likely bottleneck
          </p>
          <OptionList
            options={BOTTLENECK_OPTIONS}
            selected={bottleneckAns}
            onToggle={setBottleneckAns}
          />
          <Button
            type="button"
            disabled={!bottleneckAns}
            onClick={() =>
              advanceSingle(
                bottleneckAns,
                BOTTLENECK_OPTIONS,
                "recommend",
                "CPU user time is 31% and wa is 24%, so the CPUs are waiting. Memory is still available. The saturated resource is random I/O on /dev/sdb.",
              )
            }
          >
            Confirm the bottleneck
          </Button>
        </div>
      ) : null}

      {step === "recommend" ? (
        <div className="space-y-3">
          <p className="text-foreground font-medium">
            Step 7 — Choose the next investigation
          </p>
          <OptionList
            options={RECOMMEND_OPTIONS}
            selected={recommendAns}
            onToggle={setRecommendAns}
          />
          <Button
            type="button"
            disabled={!recommendAns}
            onClick={() =>
              advanceSingle(
                recommendAns,
                RECOMMEND_OPTIONS,
                "verify",
                "The device evidence points at postgres on /dev/sdb. The next useful step is the query pattern, confirmed with iotop and iostat, not a CPU or NVMe replacement.",
              )
            }
          >
            Confirm the next step
          </Button>
        </div>
      ) : null}

      {step === "verify" || step === "complete" ? (
        <div className="space-y-3">
          <p className="text-foreground font-medium">
            Step 8 — Verify the simulated conclusion
          </p>
          <p className="text-muted-foreground text-sm">
            Run <span className="font-mono text-xs">iostat -x</span>,{" "}
            <span className="font-mono text-xs">df -h</span>,{" "}
            <span className="font-mono text-xs">iotop</span>, or{" "}
            <span className="font-mono text-xs">vmstat 1 5</span>. Check that
            /dev/sdb is the busy random device, that filesystems are not full,
            and that wa is elevated while user CPU is not saturated.
          </p>
          <TerminalSimulator
            title="disk-lab"
            diskIoPerformance={FINAL_CONDITION}
            suggestions={[
              { command: "lsblk", label: "lsblk" },
              { command: "df -h", label: "df -h" },
              { command: "iostat -x", label: "iostat -x" },
              { command: "iotop", label: "iotop" },
              { command: "vmstat 1 5", label: "vmstat" },
              { command: "findmnt", label: "findmnt" },
            ]}
            suggestionsLabel="Verify with commands"
            onCommandRun={(command) => {
              const normalized = normalizeCommand(command);
              if (
                VERIFY_COMMANDS.some(
                  (item) => normalizeCommand(item) === normalized,
                )
              ) {
                setCheckedCommands((prev) =>
                  prev.includes(normalized) ? prev : [...prev, normalized],
                );
              }
            }}
          />
          {step === "verify" ? (
            <Button
              type="button"
              disabled={!verified}
              onClick={() => setStep("complete")}
            >
              Mark conclusion verified
            </Button>
          ) : null}
          {!verified ? (
            <p className="text-muted-foreground text-sm">
              Run a verification command above to unlock completion.
            </p>
          ) : null}
        </div>
      ) : null}

      {step === "complete" ? (
        <Callout title="Investigation complete">
          <p>
            The simulated evidence supports a random I/O bottleneck on the
            database SATA SSD, /dev/sdb. Requests are about 4 KiB, the queue is
            deep, await is elevated, and %util is near 100. CPU user time stays
            near 31%, available memory stays near 5100 MiB, swap is unused, and
            the filesystem is not full.
          </p>
          <p className="mt-2">
            A sound next move is to identify the postgres queries behind the
            small reads, confirm that process in iotop, and only then decide
            whether the access pattern or the storage tier should change. Adding
            CPU or RAM would not address the device that is actually waiting.
          </p>
        </Callout>
      ) : null}

      {feedback ? (
        <Callout title="Check the evidence">
          <p>{feedback}</p>
        </Callout>
      ) : null}
    </div>
  );
}
