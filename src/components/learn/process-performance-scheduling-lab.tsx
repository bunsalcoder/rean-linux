"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  applySimulatedNice,
  computeSchedulingShares,
  createInitialProcessPerformanceState,
  niceToWeight,
  type SimulatedProcess,
  type SimulatedProcessPerformanceState,
} from "@/lib/simulate-process-performance";
import { cn } from "@/lib/utils";

const FOCUS_COMMANDS = [
  "node",
  "java",
  "nginx",
  "postgres",
  "redis",
  "backup-worker",
  "python-worker",
] as const;

export function ProcessPerformanceSchedulingLab() {
  const [baseline] = useState<SimulatedProcessPerformanceState>(() =>
    createInitialProcessPerformanceState("poor-scheduling"),
  );
  const [state, setState] = useState<SimulatedProcessPerformanceState>(() =>
    createInitialProcessPerformanceState("poor-scheduling"),
  );
  const [selectedPid, setSelectedPid] = useState(3100);
  const [niceDraft, setNiceDraft] = useState(10);

  const focusProcesses = useMemo(
    () =>
      state.processes.filter((process) =>
        FOCUS_COMMANDS.some(
          (name) =>
            process.command === name || process.command.startsWith(`${name}:`),
        ),
      ),
    [state.processes],
  );

  const selected =
    focusProcesses.find((process) => process.pid === selectedPid) ??
    focusProcesses[0] ??
    null;

  const shares = computeSchedulingShares(focusProcesses, 80);

  function selectProcess(process: SimulatedProcess) {
    setSelectedPid(process.pid);
    setNiceDraft(process.nice);
  }

  function applyNice() {
    if (!selected) return;
    const next = applySimulatedNice(state, selected.pid, niceDraft);
    setState(next);
  }

  function resetLab() {
    const next = createInitialProcessPerformanceState("poor-scheduling");
    setState(next);
    setSelectedPid(3100);
    setNiceDraft(next.processes.find((p) => p.pid === 3100)?.nice ?? 10);
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Scheduling priority exercise
        </h3>
        <p className="text-muted-foreground text-sm">
          Start from a poor-scheduling snapshot. Inspect nice values, change a
          fictional process, and compare relative scheduling shares. This is a
          bounded educational model — not the full Linux CFS scheduler.
        </p>
      </div>

      <div className="border-border bg-muted/30 space-y-2 rounded-lg border p-4 text-sm">
        <p className="text-foreground font-medium">Baseline note</p>
        <p className="text-muted-foreground">{baseline.interpretation}</p>
        <p className="text-muted-foreground text-xs">
          Weight ≈ 1024 × 1.25<sup>−nice</sup> (simplified teaching model).
          Lower nice → higher weight → larger estimated share of a fictional 80%
          busy pool.
        </p>
      </div>

      <div className="border-border overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead className="bg-muted/40 text-muted-foreground text-xs tracking-wide uppercase">
            <tr>
              <th className="px-3 py-2 font-medium">Process</th>
              <th className="px-3 py-2 font-medium">Nice</th>
              <th className="px-3 py-2 font-medium">Priority</th>
              <th className="px-3 py-2 font-medium">Weight</th>
              <th className="px-3 py-2 font-medium">Share %</th>
              <th className="px-3 py-2 font-medium">Est. CPU %</th>
            </tr>
          </thead>
          <tbody>
            {shares.map((share) => (
              <tr
                key={share.pid}
                role="button"
                tabIndex={0}
                aria-pressed={selectedPid === share.pid}
                aria-label={`Select process ${share.command} PID ${share.pid}`}
                className={cn(
                  "border-border hover:bg-muted/30 focus-visible:ring-ring cursor-pointer border-t focus-visible:ring-2 focus-visible:outline-none",
                  selectedPid === share.pid && "bg-primary/5",
                )}
                onClick={() => {
                  const process = focusProcesses.find(
                    (p) => p.pid === share.pid,
                  );
                  if (process) selectProcess(process);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    const process = focusProcesses.find(
                      (p) => p.pid === share.pid,
                    );
                    if (process) selectProcess(process);
                  }
                }}
              >
                <td className="px-3 py-2 font-mono text-xs">
                  {share.command} ({share.pid})
                </td>
                <td className="px-3 py-2 font-mono text-xs">{share.nice}</td>
                <td className="px-3 py-2 font-mono text-xs">
                  {share.priority}
                </td>
                <td className="px-3 py-2 font-mono text-xs">{share.weight}</td>
                <td className="px-3 py-2 font-mono text-xs tabular-nums">
                  {share.sharePercent.toFixed(1)}
                </td>
                <td className="px-3 py-2 font-mono text-xs tabular-nums">
                  {share.estimatedCpuPercent.toFixed(1)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected ? (
        <div className="border-border bg-background space-y-3 rounded-lg border p-4">
          <p className="text-foreground text-sm font-medium">
            Adjust nice for {selected.command} (PID {selected.pid})
          </p>
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-muted-foreground text-xs">
                Nice (−20 … 19)
              </span>
              <input
                type="number"
                min={-20}
                max={19}
                value={niceDraft}
                onChange={(event) => setNiceDraft(Number(event.target.value))}
                className="border-border bg-background focus-visible:ring-ring w-28 rounded-md border px-3 py-2 font-mono text-sm outline-none focus-visible:ring-2"
              />
            </label>
            <p className="text-muted-foreground pb-2 font-mono text-xs">
              weight {niceToWeight(niceDraft)} · priority {20 + niceDraft}
            </p>
            <Button type="button" size="sm" onClick={applyNice}>
              Apply simulated nice
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={resetLab}
            >
              Reset simulation
            </Button>
          </div>
        </div>
      ) : null}

      <Callout title="What nice does — and does not do">
        Nice values influence relative scheduling preference. They do not
        guarantee an exact CPU percentage, do not fix a saturated disk, and do
        not replace finding the real bottleneck. Use priority changes as a
        temporary fairness tool after you understand the workload.
      </Callout>
    </div>
  );
}
