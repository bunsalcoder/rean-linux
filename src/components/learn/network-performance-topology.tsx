"use client";

import {
  TOPOLOGY_LINKS,
  TOPOLOGY_NODES,
  type SimulatedNetPerfState,
  type TopologyLinkId,
  type TopologyNodeId,
} from "@/lib/simulate-network-performance";
import { cn } from "@/lib/utils";

const NODE_POSITIONS: Record<TopologyNodeId, { x: number; y: number }> = {
  client: { x: 8, y: 50 },
  router: { x: 32, y: 50 },
  dns: { x: 32, y: 18 },
  "app-server": { x: 58, y: 50 },
  "db-server": { x: 84, y: 50 },
  external: { x: 58, y: 18 },
};

function isNodeAffected(
  id: TopologyNodeId,
  affected: readonly TopologyNodeId[],
): boolean {
  return affected.includes(id);
}

function isLinkAffected(
  id: TopologyLinkId,
  affected: readonly TopologyLinkId[],
): boolean {
  return affected.includes(id);
}

export function NetworkPerformanceTopology({
  state,
}: {
  state: SimulatedNetPerfState;
}) {
  return (
    <div className="border-border bg-background space-y-3 overflow-hidden rounded-lg border p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-foreground text-sm font-semibold">
            Network Topology
          </p>
          <p className="text-muted-foreground text-xs">
            Fictional lab path — highlights follow the selected scenario
          </p>
        </div>
      </div>

      <div
        className="relative mx-auto w-full max-w-3xl"
        style={{ height: 220 }}
      >
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {TOPOLOGY_LINKS.map((link) => {
            const from = NODE_POSITIONS[link.from];
            const to = NODE_POSITIONS[link.to];
            const hot = isLinkAffected(link.id, state.affectedLinks);
            return (
              <line
                key={link.id}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                className={cn(hot ? "stroke-amber-500" : "stroke-border")}
                strokeWidth={hot ? 1.2 : 0.6}
                strokeDasharray={hot ? "2 1.5" : undefined}
              />
            );
          })}
        </svg>

        {TOPOLOGY_NODES.map((node) => {
          const pos = NODE_POSITIONS[node.id];
          const hot = isNodeAffected(node.id, state.affectedNodes);
          return (
            <div
              key={node.id}
              className={cn(
                "absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border px-2.5 py-1.5 text-center shadow-sm transition-colors",
                hot
                  ? "border-amber-500/70 bg-amber-500/15 text-amber-800 dark:text-amber-300"
                  : "border-border bg-muted/50 text-foreground",
              )}
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                minWidth: "4.5rem",
              }}
            >
              <p className="text-[0.7rem] leading-tight font-semibold">
                {node.label}
              </p>
            </div>
          );
        })}
      </div>

      <p className="text-muted-foreground text-sm leading-relaxed">
        {state.topologyNote}
      </p>
    </div>
  );
}
