"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { NetworkPerformanceTopology } from "@/components/learn/network-performance-topology";
import { TerminalSimulator } from "@/components/learn/terminal-simulator";
import { Button } from "@/components/ui/button";
import {
  createInitialNetPerfState,
  getNetPerfCondition,
  NETPERF_CONDITIONS,
  netPerfMetricStatus,
  type MetricStatus,
  type NetPerfConditionId,
  type SimulatedNetPerfState,
} from "@/lib/simulate-network-performance";
import { cn } from "@/lib/utils";

const DASHBOARD_SUGGESTIONS = [
  { command: "ip -s link", label: "ip -s link" },
  { command: "ss -s", label: "ss -s" },
  { command: "ss -tan", label: "ss -tan" },
  { command: "ping 8.8.8.8", label: "ping 8.8.8.8" },
  { command: "traceroute 8.8.8.8", label: "traceroute" },
  { command: "dig api.example.com", label: "dig" },
  { command: "ethtool eth0", label: "ethtool eth0" },
  { command: "resolvectl status", label: "resolvectl" },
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
}: {
  title: string;
  value: string;
  detail: string;
  status: MetricStatus;
}) {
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
    </div>
  );
}

function InterpretationPanel({ state }: { state: SimulatedNetPerfState }) {
  return (
    <div className="border-border bg-muted/40 space-y-2 rounded-lg border p-4">
      <p className="text-foreground text-sm font-semibold">Interpretation</p>
      <p className="text-muted-foreground text-sm leading-relaxed">
        {state.interpretation}
      </p>
    </div>
  );
}

export function NetworkPerformanceDashboard() {
  const [conditionId, setConditionId] = useState<NetPerfConditionId>("healthy");
  const [terminalKey, setTerminalKey] = useState(0);
  const [state, setState] = useState<SimulatedNetPerfState>(() =>
    createInitialNetPerfState("healthy"),
  );

  const condition = getNetPerfCondition(conditionId);

  function handleConditionChange(id: NetPerfConditionId) {
    setConditionId(id);
    setState(createInitialNetPerfState(id));
    setTerminalKey((k) => k + 1);
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="text-foreground text-sm font-medium">Network Scenario</p>
        <div className="flex flex-wrap gap-2">
          {NETPERF_CONDITIONS.map((c) => (
            <Button
              key={c.id}
              variant={conditionId === c.id ? "default" : "outline"}
              size="sm"
              onClick={() => handleConditionChange(c.id)}
            >
              {c.label}
            </Button>
          ))}
        </div>
        <p className="text-muted-foreground text-sm">
          <span className="font-medium">{condition.symptom}</span>
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <MetricCard
          title="Interface"
          value={`${state.iface.name} ${state.iface.state}`}
          detail={`${state.iface.speedMbps} Mb/s ${state.iface.duplex} · MTU ${state.iface.mtu}`}
          status={state.iface.state === "UP" ? "normal" : "critical"}
        />
        <MetricCard
          title="Throughput RX / TX"
          value={`${state.iface.rxMbps} / ${state.iface.txMbps} Mbps`}
          detail={`Util ${state.iface.utilPercent}% of ${state.iface.speedMbps} Mbps`}
          status={netPerfMetricStatus("util", state)}
        />
        <MetricCard
          title="Errors / Drops"
          value={`${state.iface.rxErrors + state.iface.txErrors} / ${state.iface.rxDropped + state.iface.txDropped}`}
          detail={`RX err ${state.iface.rxErrors} drop ${state.iface.rxDropped}`}
          status={netPerfMetricStatus("errors", state)}
        />
        <MetricCard
          title="Latency / Jitter"
          value={`${state.latencyMs} / ${state.jitterMs} ms`}
          detail="Simulated path RTT and variation"
          status={netPerfMetricStatus("latency", state)}
        />
        <MetricCard
          title="Packet Loss"
          value={`${state.packetLossPercent}%`}
          detail={`TCP retransmits ${state.retransmits}`}
          status={netPerfMetricStatus("loss", state)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <MetricCard
          title="TCP Retransmits"
          value={String(state.retransmits)}
          detail="Simulated retransmission counter"
          status={netPerfMetricStatus("retransmits", state)}
        />
        <MetricCard
          title="Established"
          value={String(state.sockets.established)}
          detail={`LISTEN ${state.sockets.listen} · TIME_WAIT ${state.sockets.timeWait}`}
          status={netPerfMetricStatus("connections", state)}
        />
        <MetricCard
          title="Socket Pressure"
          value={`CW ${state.sockets.closeWait} / SR ${state.sockets.synRecv}`}
          detail={`SYN_SENT ${state.sockets.synSent} · FIN_WAIT ${state.sockets.finWait}`}
          status={netPerfMetricStatus("connections", state)}
        />
        <MetricCard
          title="DNS Time"
          value={`${state.dnsMs} ms`}
          detail={
            state.dnsOk ? `Resolver ${state.dnsServer}` : "Resolver failing"
          }
          status={netPerfMetricStatus("dns", state)}
        />
        <MetricCard
          title="App Response"
          value={`${state.appResponseMs} ms`}
          detail={`CPU ${state.cpuUtilPercent}% · disk await ${state.diskAwaitMs} ms`}
          status={netPerfMetricStatus("app-response", state)}
        />
      </div>

      <NetworkPerformanceTopology state={state} />

      <InterpretationPanel state={state} />

      <TerminalSimulator
        key={terminalKey}
        networkPerformance={conditionId}
        suggestions={DASHBOARD_SUGGESTIONS}
        suggestionsLabel="Explore this scenario"
      />

      <Callout title="Simulated data only">
        All metrics, topology highlights, and command outputs above are
        fictional in-memory data. This dashboard never reads host interfaces,
        never sends packets, and never queries real DNS.
      </Callout>
    </div>
  );
}
