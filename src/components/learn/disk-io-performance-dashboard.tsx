"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  averageRequestKiB,
  createInitialDiskIoState,
  diskMetricStatus,
  DISK_CONDITIONS,
  focusDevice,
  getDiskCondition,
  kbpsToMBps,
  type DiskConditionId,
  type MetricStatus,
  type SimulatedDiskDevice,
  type SimulatedDiskIoState,
} from "@/lib/simulate-disk-io-performance";
import { cn } from "@/lib/utils";

const DASHBOARD_SUGGESTIONS = [
  { command: "lsblk", label: "lsblk" },
  { command: "df -h", label: "df -h" },
  { command: "du -sh /var/lib/postgresql", label: "du -sh" },
  { command: "iostat -x", label: "iostat -x" },
  { command: "iotop", label: "iotop" },
  { command: "vmstat 1 5", label: "vmstat" },
  { command: "findmnt", label: "findmnt" },
  { command: "help", label: "help" },
] as const;

function statusLabel(status: MetricStatus): string {
  if (status === "critical") return "Critical";
  if (status === "warning") return "Warning";
  return "Normal";
}

function MetricCard({
  title,
  value,
  detail,
  status,
  percent,
}: {
  title: string;
  value: string;
  detail: string;
  status: MetricStatus;
  percent: number;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="border-border bg-background space-y-2 rounded-lg border p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="text-foreground text-sm font-medium">{title}</p>
        <span
          className={cn(
            "rounded px-1.5 py-0.5 text-[0.7rem] font-medium tracking-wide uppercase",
            status === "critical" && "bg-destructive/15 text-destructive",
            status === "warning" &&
              "bg-amber-500/15 text-amber-700 dark:text-amber-400",
            status === "normal" && "bg-primary/10 text-primary",
          )}
        >
          {statusLabel(status)}
        </span>
      </div>
      <p className="text-foreground font-mono text-lg tabular-nums">{value}</p>
      <p className="text-muted-foreground text-xs">{detail}</p>
      <div
        className="bg-muted h-1.5 overflow-hidden rounded-full"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamped)}
        aria-label={title}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-300",
            status === "critical" && "bg-destructive",
            status === "warning" && "bg-amber-500",
            status === "normal" && "bg-primary",
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

function GroupedChart({
  title,
  description,
  unit,
  ariaLabel,
  groups,
}: {
  title: string;
  description: string;
  unit: string;
  ariaLabel: string;
  groups: readonly {
    label: string;
    bars: readonly { name: string; value: number; className: string }[];
  }[];
}) {
  const max = Math.max(
    1,
    ...groups.flatMap((group) => group.bars.map((bar) => bar.value)),
  );
  return (
    <div className="border-border bg-background space-y-3 rounded-lg border p-3">
      <div>
        <p className="text-foreground text-sm font-medium">{title}</p>
        <p className="text-muted-foreground text-xs">{description}</p>
      </div>
      <div className="grid grid-cols-3 gap-2" role="img" aria-label={ariaLabel}>
        {groups.map((group) => (
          <div key={group.label} className="space-y-2">
            <div className="flex h-28 items-end justify-center gap-1">
              {group.bars.map((bar) => (
                <div
                  key={bar.name}
                  className={cn("w-5 rounded-t-sm sm:w-7", bar.className)}
                  style={{
                    height: `${Math.max(4, (bar.value / max) * 100)}%`,
                  }}
                  title={`${group.label} ${bar.name}: ${bar.value} ${unit}`}
                />
              ))}
            </div>
            <p className="text-foreground text-center text-xs font-medium">
              {group.label}
            </p>
            <p className="text-muted-foreground text-center font-mono text-[0.65rem] leading-snug">
              {group.bars.map((bar) => `${bar.name} ${bar.value}`).join(" · ")}
            </p>
          </div>
        ))}
      </div>
      <p className="text-muted-foreground text-[0.7rem]">
        Unit: {unit}. Bar height is relative to the largest value in this chart.
        Simulated.
      </p>
    </div>
  );
}

function deviceGroups(
  devices: readonly SimulatedDiskDevice[],
  read: (device: SimulatedDiskDevice) => number,
  write?: (device: SimulatedDiskDevice) => number,
) {
  return devices.map((device) => ({
    label: device.name,
    bars: write
      ? [
          {
            name: "read",
            value: read(device),
            className: "bg-primary/80",
          },
          {
            name: "write",
            value: write(device),
            className: "bg-amber-500/80",
          },
        ]
      : [
          {
            name: "value",
            value: read(device),
            className: "bg-primary/80",
          },
        ],
  }));
}

export function DiskIoPerformanceDashboard() {
  const [conditionId, setConditionId] = useState<DiskConditionId>("healthy");
  const [terminalKey, setTerminalKey] = useState(0);
  const [selectedId, setSelectedId] =
    useState<SimulatedDiskDevice["id"]>("nvme0n1");
  const [state, setState] = useState<SimulatedDiskIoState>(() =>
    createInitialDiskIoState("healthy"),
  );

  const condition = getDiskCondition(conditionId);
  const selected =
    state.devices.find((device) => device.id === selectedId) ??
    focusDevice(state);
  const readMBps = kbpsToMBps(selected.readKbps);
  const writeMBps = kbpsToMBps(selected.writeKbps);

  function selectCondition(id: DiskConditionId) {
    const next = createInitialDiskIoState(id);
    setConditionId(id);
    setState(next);
    setSelectedId(focusDevice(next).id);
    setTerminalKey((value) => value + 1);
  }

  function resetCondition() {
    const next = createInitialDiskIoState(conditionId);
    setState(next);
    setSelectedId(focusDevice(next).id);
    setTerminalKey((value) => value + 1);
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Disk performance dashboard
        </h3>
        <p className="text-muted-foreground text-sm">
          Fictional storage metrics for three devices. Switch conditions and
          confirm the same story in the terminal. Nothing here is read from your
          computer.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {DISK_CONDITIONS.map((item) => (
          <Button
            key={item.id}
            type="button"
            size="sm"
            variant={item.id === conditionId ? "default" : "outline"}
            onClick={() => selectCondition(item.id)}
          >
            {item.label}
          </Button>
        ))}
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={resetCondition}
        >
          Reset condition
        </Button>
      </div>

      <div className="border-border bg-muted/30 space-y-2 rounded-lg border p-4">
        <p className="text-foreground text-sm font-medium">{condition.label}</p>
        <p className="text-sm">
          <strong className="text-foreground">Symptom:</strong>{" "}
          {condition.symptom}
        </p>
        <p className="text-muted-foreground text-sm">{state.interpretation}</p>
        <p className="text-muted-foreground text-sm">
          Host <span className="font-mono">{state.hostname}</span> · pattern{" "}
          {state.workloadPattern} · app response {state.appResponseMs} ms ·{" "}
          <span className="font-medium">Simulated metrics</span>
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="CPU user"
          value={`${state.cpuUser}%`}
          detail={`system ${state.cpuSystem}% · idle ${state.cpuIdle}%`}
          status="normal"
          percent={state.cpuUser}
        />
        <MetricCard
          title="I/O wait (wa)"
          value={`${state.cpuWait}%`}
          detail="CPU time spent idle waiting for storage"
          status={diskMetricStatus("iowait", state)}
          percent={state.cpuWait}
        />
        <MetricCard
          title="Memory available"
          value={`${state.memoryAvailableMiB} MiB`}
          detail={`${state.memoryTotalMiB} MiB total · swap ${state.swapUsedMiB} MiB`}
          status="normal"
          percent={
            100 - (state.memoryAvailableMiB / state.memoryTotalMiB) * 100
          }
        />
        <MetricCard
          title="App response"
          value={`${state.appResponseMs} ms`}
          detail={state.appNote}
          status={diskMetricStatus("app-response", state)}
          percent={Math.min(100, state.appResponseMs / 25)}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {state.devices.map((device) => (
          <Button
            key={device.id}
            type="button"
            size="sm"
            variant={device.id === selected.id ? "default" : "outline"}
            onClick={() => setSelectedId(device.id)}
          >
            {device.path} · {device.kindLabel}
          </Button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Device"
          value={selected.path}
          detail={`${selected.kindLabel} · ${selected.model} · ${selected.mount}`}
          status="normal"
          percent={100}
        />
        <MetricCard
          title="Capacity"
          value={`${selected.usePercent}% used`}
          detail={`${selected.usedGiB} GiB used · ${selected.availGiB} GiB available · ${selected.sizeGiB} GiB total`}
          status={diskMetricStatus("capacity", state, selected)}
          percent={selected.usePercent}
        />
        <MetricCard
          title="Read throughput"
          value={`${readMBps} MB/s`}
          detail={`${selected.readKbps} kB/s · ${selected.readIops} read ops/s`}
          status="normal"
          percent={Math.min(100, readMBps / 30)}
        />
        <MetricCard
          title="Write throughput"
          value={`${writeMBps} MB/s`}
          detail={`${selected.writeKbps} kB/s · ${selected.writeIops} write ops/s`}
          status="normal"
          percent={Math.min(100, writeMBps / 30)}
        />
        <MetricCard
          title="Read latency"
          value={`${selected.readLatencyMs} ms`}
          detail="Average time to complete a read, including queue time"
          status={diskMetricStatus("read-latency", state, selected)}
          percent={Math.min(100, selected.readLatencyMs)}
        />
        <MetricCard
          title="Write latency"
          value={`${selected.writeLatencyMs} ms`}
          detail="Average time to complete a write, including queue time"
          status={diskMetricStatus("write-latency", state, selected)}
          percent={Math.min(100, selected.writeLatencyMs)}
        />
        <MetricCard
          title="Average request size"
          value={`${averageRequestKiB(selected)} KiB`}
          detail={`read ${selected.avgReadKiB} KiB · write ${selected.avgWriteKiB} KiB`}
          status="normal"
          percent={Math.min(100, averageRequestKiB(selected))}
        />
        <MetricCard
          title="Queue depth"
          value={selected.queueDepth.toFixed(2)}
          detail="aqu-sz: requests in service or waiting"
          status={diskMetricStatus("queue", state, selected)}
          percent={Math.min(100, selected.queueDepth)}
        />
        <MetricCard
          title="Device utilization"
          value={`${selected.utilPercent}%`}
          detail={
            selected.kind === "nvme"
              ? "On NVMe, read %util together with queue depth and latency"
              : "Percent of time the device had at least one request outstanding"
          }
          status={diskMetricStatus("util", state, selected)}
          percent={selected.utilPercent}
        />
      </div>

      {state.writeError ? (
        <Callout title="Simulated application error">
          <p className="font-mono text-sm">{state.writeError}</p>
        </Callout>
      ) : null}

      <div className="grid gap-3 lg:grid-cols-2">
        <GroupedChart
          title="Read versus write throughput"
          description="MB/s = kB/s ÷ 1024, the same kilobyte iostat uses in this lab."
          unit="MB/s"
          ariaLabel="Read versus write throughput by device"
          groups={deviceGroups(
            state.devices,
            (device) => kbpsToMBps(device.readKbps),
            (device) => kbpsToMBps(device.writeKbps),
          )}
        />
        <GroupedChart
          title="Read versus write IOPS"
          description="Operations per second. Small requests can raise IOPS without raising MB/s."
          unit="ops/s"
          ariaLabel="Read versus write IOPS by device"
          groups={deviceGroups(
            state.devices,
            (device) => device.readIops,
            (device) => device.writeIops,
          )}
        />
        <GroupedChart
          title="Disk latency"
          description="Average milliseconds to complete one read or write."
          unit="ms"
          ariaLabel="Read and write latency by device"
          groups={deviceGroups(
            state.devices,
            (device) => device.readLatencyMs,
            (device) => device.writeLatencyMs,
          )}
        />
        <GroupedChart
          title="Queue depth"
          description="Average in-flight requests (aqu-sz), derived from IOPS × latency."
          unit="requests"
          ariaLabel="Queue depth by device"
          groups={deviceGroups(state.devices, (device) => device.queueDepth)}
        />
        <GroupedChart
          title="Device utilization"
          description="%util is busy time. Pair it with latency and queue depth before calling a device saturated."
          unit="%"
          ariaLabel="Device utilization by device"
          groups={deviceGroups(state.devices, (device) => device.utilPercent)}
        />
      </div>

      <div className="border-border overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[52rem] text-left text-sm">
          <thead className="bg-muted/40 text-muted-foreground text-xs">
            <tr>
              <th className="px-3 py-2 font-medium">Device</th>
              <th className="px-3 py-2 font-medium">Type</th>
              <th className="px-3 py-2 font-medium">Mount</th>
              <th className="px-3 py-2 font-medium">Used</th>
              <th className="px-3 py-2 font-medium">Read MB/s</th>
              <th className="px-3 py-2 font-medium">Write MB/s</th>
              <th className="px-3 py-2 font-medium">r/s</th>
              <th className="px-3 py-2 font-medium">w/s</th>
              <th className="px-3 py-2 font-medium">await ms</th>
              <th className="px-3 py-2 font-medium">aqu-sz</th>
              <th className="px-3 py-2 font-medium">%util</th>
            </tr>
          </thead>
          <tbody>
            {state.devices.map((device) => (
              <tr key={device.id} className="border-border border-t">
                <td className="px-3 py-2 font-mono text-xs">{device.path}</td>
                <td className="px-3 py-2 text-xs">{device.kindLabel}</td>
                <td className="px-3 py-2 font-mono text-xs">{device.mount}</td>
                <td className="px-3 py-2 font-mono text-xs tabular-nums">
                  {device.usePercent}%
                </td>
                <td className="px-3 py-2 font-mono text-xs tabular-nums">
                  {kbpsToMBps(device.readKbps)}
                </td>
                <td className="px-3 py-2 font-mono text-xs tabular-nums">
                  {kbpsToMBps(device.writeKbps)}
                </td>
                <td className="px-3 py-2 font-mono text-xs tabular-nums">
                  {device.readIops}
                </td>
                <td className="px-3 py-2 font-mono text-xs tabular-nums">
                  {device.writeIops}
                </td>
                <td className="px-3 py-2 font-mono text-xs tabular-nums">
                  {device.readLatencyMs} / {device.writeLatencyMs}
                </td>
                <td className="px-3 py-2 font-mono text-xs tabular-nums">
                  {device.queueDepth.toFixed(2)}
                </td>
                <td className="px-3 py-2 font-mono text-xs tabular-nums">
                  {device.utilPercent}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Callout title="Simulated storage only">
        <p>
          Every card, bar, and terminal line comes from the in-memory condition.
          The app does not inspect your disks, run benchmarks, or generate real
          I/O. MB/s in the charts uses 1024 kB, matching the simulated iostat
          columns.
        </p>
      </Callout>

      <TerminalSimulator
        key={`${conditionId}-${terminalKey}`}
        title="disk-lab"
        diskIoPerformance={conditionId}
        suggestions={DASHBOARD_SUGGESTIONS}
        suggestionsLabel="Disk commands"
        onDiskIoPerformanceChange={setState}
      />
    </div>
  );
}
