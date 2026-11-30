"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  buildProcessTree,
  createInitialProcessPerformanceState,
  PROCESS_CONDITIONS,
  type ProcessConditionId,
  type SimulatedProcess,
  type SimulatedProcessPerformanceState,
} from "@/lib/simulate-process-performance";
import { cn } from "@/lib/utils";

type TreeNode = {
  process: SimulatedProcess;
  children: TreeNode[];
};

function TreeBranch({
  nodes,
  depth,
  selectedPid,
  onSelect,
}: {
  nodes: TreeNode[];
  depth: number;
  selectedPid: number | null;
  onSelect: (pid: number) => void;
}) {
  return (
    <ul
      className={cn(
        "space-y-1",
        depth > 0 && "border-border ml-3 border-l pl-3",
      )}
    >
      {nodes.map((node) => (
        <li key={node.process.pid} className="space-y-1">
          <button
            type="button"
            onClick={() => onSelect(node.process.pid)}
            className={cn(
              "hover:bg-muted/40 flex w-full flex-wrap items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors",
              "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
              selectedPid === node.process.pid && "bg-primary/10",
            )}
          >
            <span className="font-mono text-xs">{node.process.command}</span>
            <span className="text-muted-foreground font-mono text-[0.7rem]">
              pid {node.process.pid}
            </span>
            <span className="text-muted-foreground font-mono text-[0.7rem]">
              [{node.process.state}]
            </span>
            <span className="text-muted-foreground text-[0.7rem]">
              {node.process.role}
            </span>
          </button>
          {node.children.length > 0 ? (
            <TreeBranch
              nodes={node.children}
              depth={depth + 1}
              selectedPid={selectedPid}
              onSelect={onSelect}
            />
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export function ProcessPerformanceTree() {
  const [conditionId, setConditionId] = useState<ProcessConditionId>("healthy");
  const [state, setState] = useState<SimulatedProcessPerformanceState>(() =>
    createInitialProcessPerformanceState("healthy"),
  );
  const [selectedPid, setSelectedPid] = useState<number | null>(1104);

  const tree = buildProcessTree(state) as TreeNode[];
  const selected =
    state.processes.find((process) => process.pid === selectedPid) ?? null;
  const children = selected
    ? state.processes.filter((process) => process.ppid === selected.pid)
    : [];
  const parent = selected
    ? (state.processes.find((process) => process.pid === selected.ppid) ?? null)
    : null;

  function selectCondition(id: ProcessConditionId) {
    const next = createInitialProcessPerformanceState(id);
    setConditionId(id);
    setState(next);
    setSelectedPid(next.processes.find((p) => p.ppid === 1)?.pid ?? 1);
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Interactive process tree
        </h3>
        <p className="text-muted-foreground text-sm">
          Parent and child relationships show how daemons, application workers,
          and background tasks hang together. Select a node to inspect details.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {PROCESS_CONDITIONS.slice(0, 5).map((item) => (
          <Button
            key={item.id}
            type="button"
            size="sm"
            variant={conditionId === item.id ? "default" : "outline"}
            onClick={() => selectCondition(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="border-border bg-background rounded-lg border p-3">
          <p className="text-muted-foreground mb-2 text-xs tracking-wide uppercase">
            Simulated hierarchy
          </p>
          <TreeBranch
            nodes={tree}
            depth={0}
            selectedPid={selectedPid}
            onSelect={setSelectedPid}
          />
        </div>

        <div className="border-border bg-muted/30 space-y-3 rounded-lg border p-4 text-sm">
          {selected ? (
            <>
              <p className="text-foreground font-medium">
                {selected.command} · PID {selected.pid}
              </p>
              <ul className="text-muted-foreground space-y-1 font-mono text-xs">
                <li>
                  PPID {selected.ppid}
                  {parent
                    ? ` (${parent.command})`
                    : selected.ppid === 0
                      ? " (root)"
                      : ""}
                </li>
                <li>
                  State {selected.state} · nice {selected.nice}
                </li>
                <li>
                  %CPU {selected.cpu.toFixed(1)} · %MEM{" "}
                  {selected.mem.toFixed(1)}
                </li>
                <li>
                  RSS {selected.rssMiB} MiB · VSZ {selected.vszMiB} MiB
                </li>
                <li>
                  Threads {selected.threads} · role {selected.role}
                </li>
              </ul>
              <p className="text-muted-foreground text-xs">
                {children.length > 0
                  ? `Children: ${children.map((c) => `${c.command}(${c.pid})`).join(", ")}`
                  : "No child processes under this node."}
              </p>
            </>
          ) : (
            <p className="text-muted-foreground">
              Select a process in the tree.
            </p>
          )}
        </div>
      </div>

      <Callout title="Why the tree matters">
        Administrators use parent/child links to understand application
        structure: an nginx master owns workers, postgres owns query backends,
        and a stuck parent can leave zombie children behind. Hierarchy is
        evidence, not just decoration.
      </Callout>
    </div>
  );
}
