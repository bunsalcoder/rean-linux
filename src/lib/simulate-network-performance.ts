/**
 * Frontend-only network performance simulation for Stage 05 Lesson 7.
 * Never executes real commands, never accesses host interfaces/sockets/DNS,
 * never sends real packets, never runs traceroute or dig against the network.
 * All metrics, topology highlights, and command outputs are fictional in-memory data.
 */

import type { SimulateResult } from "@/lib/simulate-terminal-command";

export const SIMULATED_NETPERF_USER = "bunsal";
export const SIMULATED_NETPERF_HOST = "netperf-lab";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type NetPerfConditionId =
  | "healthy"
  | "high-latency"
  | "packet-loss"
  | "congestion"
  | "interface-errors"
  | "dns-slowdown"
  | "tcp-pressure"
  | "mtu-issue"
  | "app-dependency"
  | "mixed";

export type MetricStatus = "normal" | "warning" | "critical";

export type TopologyNodeId =
  "client" | "router" | "dns" | "app-server" | "db-server" | "external";

export type TopologyLinkId =
  "client-router" | "router-dns" | "router-app" | "app-db" | "router-external";

export type InterfaceCounters = {
  name: string;
  state: "UP" | "DOWN";
  speedMbps: number;
  duplex: "Full" | "Half";
  mtu: number;
  rxBytes: number;
  txBytes: number;
  rxPackets: number;
  txPackets: number;
  rxErrors: number;
  txErrors: number;
  rxDropped: number;
  txDropped: number;
  utilPercent: number;
  rxMbps: number;
  txMbps: number;
};

export type SocketCounts = {
  listen: number;
  established: number;
  timeWait: number;
  closeWait: number;
  synSent: number;
  synRecv: number;
  finWait: number;
  total: number;
};

export type NetPerfTimelineSample = {
  t: number;
  latencyMs: number;
  packetLossPercent: number;
  throughputMbps: number;
  retransmits: number;
  dnsMs: number;
  appResponseMs: number;
};

export type SimulatedNetPerfState = {
  conditionId: NetPerfConditionId;
  hostname: string;
  clockTime: string;
  iface: InterfaceCounters;
  latencyMs: number;
  jitterMs: number;
  packetLossPercent: number;
  retransmits: number;
  sockets: SocketCounts;
  dnsMs: number;
  dnsOk: boolean;
  appResponseMs: number;
  cpuUtilPercent: number;
  memAvailMiB: number;
  diskAwaitMs: number;
  gateway: string;
  dnsServer: string;
  appIp: string;
  dbIp: string;
  externalIp: string;
  pingTargets: Readonly<Record<string, { rttMs: number; lossPercent: number }>>;
  tracerouteHops: readonly {
    hop: number;
    host: string;
    rttMs: number;
  }[];
  listenPorts: readonly {
    proto: string;
    local: string;
    state: string;
  }[];
  sampleConnections: readonly {
    local: string;
    peer: string;
    state: string;
  }[];
  affectedNodes: readonly TopologyNodeId[];
  affectedLinks: readonly TopologyLinkId[];
  topologyNote: string;
  interpretation: string;
  timelineSamples: readonly NetPerfTimelineSample[];
};

export type NetPerfConditionMeta = {
  id: NetPerfConditionId;
  label: string;
  symptom: string;
  rootCause: string;
};

export type SimulateNetPerfResult = {
  result: SimulateResult;
  state: SimulatedNetPerfState;
};

export type NetPerfTimelineIncident = {
  id: string;
  label: string;
  description: string;
  teachingPoint: string;
  question: string;
  answerKey: keyof Omit<NetPerfTimelineSample, "t">;
  samples: readonly NetPerfTimelineSample[];
};

// ---------------------------------------------------------------------------
// Condition metadata
// ---------------------------------------------------------------------------

export const NETPERF_CONDITIONS: readonly NetPerfConditionMeta[] = [
  {
    id: "healthy",
    label: "Healthy Network",
    symptom:
      "Interfaces clean, low latency, no loss, DNS fast, connections stable.",
    rootCause: "Normal mixed traffic well within interface capacity.",
  },
  {
    id: "high-latency",
    label: "High Latency",
    symptom:
      "RTT is elevated; application responses feel sluggish despite healthy CPU/disk.",
    rootCause:
      "Path delay via the gateway/external hop — every round-trip is expensive.",
  },
  {
    id: "packet-loss",
    label: "Packet Loss",
    symptom:
      "Intermittent connectivity; TCP retransmissions climb; users see stalls.",
    rootCause:
      "Loss on the router/uplink path forces retransmit timeouts and jitter.",
  },
  {
    id: "congestion",
    label: "Network Congestion",
    symptom:
      "Throughput near interface capacity; latency and drops rise under load.",
    rootCause:
      "eth0 saturation — utilization near link speed with rising queueing delay.",
  },
  {
    id: "interface-errors",
    label: "Interface Errors & Drops",
    symptom: "Error and drop counters climb; some packets never leave the NIC.",
    rootCause:
      "Physical/driver layer issues on eth0 — CRC errors and RX drops.",
  },
  {
    id: "dns-slowdown",
    label: "DNS Resolution Slowdown",
    symptom:
      "New connections take long to start; direct IP connectivity looks fine.",
    rootCause:
      "Resolver responses are slow — DNS cache misses wait hundreds of ms.",
  },
  {
    id: "tcp-pressure",
    label: "TCP Connection Pressure",
    symptom:
      "Huge ESTABLISHED/TIME_WAIT counts; backlog pressure; new accepts stall.",
    rootCause:
      "Connection churn and incomplete close paths overwhelm socket tables.",
  },
  {
    id: "mtu-issue",
    label: "MTU-Related Issue",
    symptom:
      "Small exchanges work; larger transfers stall or fail mysteriously.",
    rootCause:
      "Path MTU mismatch — oversized frames are dropped without useful ICMP.",
  },
  {
    id: "app-dependency",
    label: "Application Dependency Slowdown",
    symptom:
      "Host network looks healthy; app waits on a slow database dependency.",
    rootCause:
      "Database round-trips dominate app response time — not the local NIC.",
  },
  {
    id: "mixed",
    label: "Mixed Network Problem",
    symptom:
      "Latency, mild loss, elevated DNS time, and rising retransmits together.",
    rootCause:
      "Congested uplink plus a struggling resolver compound into app latency.",
  },
] as const;

// ---------------------------------------------------------------------------
// Timeline incidents
// ---------------------------------------------------------------------------

export const NETPERF_TIMELINE_INCIDENTS: readonly NetPerfTimelineIncident[] = [
  {
    id: "latency-spike",
    label: "Latency Spike",
    description:
      "At T=4 an upstream path delay appears. Latency and app response climb together while throughput and DNS stay flat. The path recovers at T=11.",
    teachingPoint:
      "When latency and app response track each other while packet loss and DNS stay near zero, the bottleneck is path delay — not bandwidth or name resolution.",
    question:
      "Which metric climbs at T=4 and falls at T=11, correlating most strongly with the app latency spike?",
    answerKey: "latencyMs",
    samples: [
      {
        t: 0,
        latencyMs: 4,
        packetLossPercent: 0,
        throughputMbps: 48,
        retransmits: 2,
        dnsMs: 8,
        appResponseMs: 95,
      },
      {
        t: 1,
        latencyMs: 5,
        packetLossPercent: 0,
        throughputMbps: 50,
        retransmits: 2,
        dnsMs: 8,
        appResponseMs: 100,
      },
      {
        t: 2,
        latencyMs: 6,
        packetLossPercent: 0,
        throughputMbps: 52,
        retransmits: 3,
        dnsMs: 9,
        appResponseMs: 110,
      },
      {
        t: 3,
        latencyMs: 12,
        packetLossPercent: 0,
        throughputMbps: 51,
        retransmits: 4,
        dnsMs: 9,
        appResponseMs: 160,
      },
      {
        t: 4,
        latencyMs: 180,
        packetLossPercent: 0.1,
        throughputMbps: 46,
        retransmits: 12,
        dnsMs: 10,
        appResponseMs: 720,
      },
      {
        t: 5,
        latencyMs: 240,
        packetLossPercent: 0.2,
        throughputMbps: 44,
        retransmits: 18,
        dnsMs: 11,
        appResponseMs: 980,
      },
      {
        t: 6,
        latencyMs: 260,
        packetLossPercent: 0.2,
        throughputMbps: 42,
        retransmits: 22,
        dnsMs: 10,
        appResponseMs: 1100,
      },
      {
        t: 7,
        latencyMs: 250,
        packetLossPercent: 0.1,
        throughputMbps: 43,
        retransmits: 20,
        dnsMs: 10,
        appResponseMs: 1050,
      },
      {
        t: 8,
        latencyMs: 230,
        packetLossPercent: 0.1,
        throughputMbps: 45,
        retransmits: 16,
        dnsMs: 9,
        appResponseMs: 980,
      },
      {
        t: 9,
        latencyMs: 210,
        packetLossPercent: 0,
        throughputMbps: 47,
        retransmits: 12,
        dnsMs: 9,
        appResponseMs: 900,
      },
      {
        t: 10,
        latencyMs: 190,
        packetLossPercent: 0,
        throughputMbps: 48,
        retransmits: 10,
        dnsMs: 8,
        appResponseMs: 820,
      },
      {
        t: 11,
        latencyMs: 18,
        packetLossPercent: 0,
        throughputMbps: 50,
        retransmits: 4,
        dnsMs: 8,
        appResponseMs: 140,
      },
      {
        t: 12,
        latencyMs: 6,
        packetLossPercent: 0,
        throughputMbps: 51,
        retransmits: 2,
        dnsMs: 8,
        appResponseMs: 105,
      },
      {
        t: 13,
        latencyMs: 5,
        packetLossPercent: 0,
        throughputMbps: 50,
        retransmits: 2,
        dnsMs: 8,
        appResponseMs: 98,
      },
      {
        t: 14,
        latencyMs: 4,
        packetLossPercent: 0,
        throughputMbps: 49,
        retransmits: 2,
        dnsMs: 8,
        appResponseMs: 95,
      },
    ],
  },
  {
    id: "loss-event",
    label: "Packet Loss Event",
    description:
      "At T=5 packet loss appears on the uplink. Retransmits and app latency rise while raw throughput dips. Loss clears at T=12.",
    teachingPoint:
      "Packet loss drives TCP retransmissions. App latency often follows retransmit count more closely than instantaneous throughput during a loss event.",
    question:
      "Which metric rises at T=5 and best explains the sudden increase in retransmissions?",
    answerKey: "packetLossPercent",
    samples: [
      {
        t: 0,
        latencyMs: 5,
        packetLossPercent: 0,
        throughputMbps: 55,
        retransmits: 1,
        dnsMs: 7,
        appResponseMs: 90,
      },
      {
        t: 1,
        latencyMs: 5,
        packetLossPercent: 0,
        throughputMbps: 56,
        retransmits: 1,
        dnsMs: 7,
        appResponseMs: 92,
      },
      {
        t: 2,
        latencyMs: 6,
        packetLossPercent: 0,
        throughputMbps: 54,
        retransmits: 2,
        dnsMs: 8,
        appResponseMs: 95,
      },
      {
        t: 3,
        latencyMs: 7,
        packetLossPercent: 0.2,
        throughputMbps: 53,
        retransmits: 6,
        dnsMs: 8,
        appResponseMs: 120,
      },
      {
        t: 4,
        latencyMs: 10,
        packetLossPercent: 0.5,
        throughputMbps: 50,
        retransmits: 14,
        dnsMs: 8,
        appResponseMs: 180,
      },
      {
        t: 5,
        latencyMs: 28,
        packetLossPercent: 3.2,
        throughputMbps: 38,
        retransmits: 86,
        dnsMs: 9,
        appResponseMs: 640,
      },
      {
        t: 6,
        latencyMs: 42,
        packetLossPercent: 4.1,
        throughputMbps: 32,
        retransmits: 120,
        dnsMs: 10,
        appResponseMs: 880,
      },
      {
        t: 7,
        latencyMs: 48,
        packetLossPercent: 3.8,
        throughputMbps: 30,
        retransmits: 132,
        dnsMs: 10,
        appResponseMs: 940,
      },
      {
        t: 8,
        latencyMs: 44,
        packetLossPercent: 3.5,
        throughputMbps: 33,
        retransmits: 118,
        dnsMs: 9,
        appResponseMs: 900,
      },
      {
        t: 9,
        latencyMs: 36,
        packetLossPercent: 2.6,
        throughputMbps: 38,
        retransmits: 94,
        dnsMs: 9,
        appResponseMs: 760,
      },
      {
        t: 10,
        latencyMs: 28,
        packetLossPercent: 1.8,
        throughputMbps: 42,
        retransmits: 68,
        dnsMs: 8,
        appResponseMs: 580,
      },
      {
        t: 11,
        latencyMs: 16,
        packetLossPercent: 0.8,
        throughputMbps: 48,
        retransmits: 28,
        dnsMs: 8,
        appResponseMs: 280,
      },
      {
        t: 12,
        latencyMs: 8,
        packetLossPercent: 0.1,
        throughputMbps: 54,
        retransmits: 6,
        dnsMs: 7,
        appResponseMs: 120,
      },
      {
        t: 13,
        latencyMs: 6,
        packetLossPercent: 0,
        throughputMbps: 55,
        retransmits: 2,
        dnsMs: 7,
        appResponseMs: 98,
      },
      {
        t: 14,
        latencyMs: 5,
        packetLossPercent: 0,
        throughputMbps: 56,
        retransmits: 1,
        dnsMs: 7,
        appResponseMs: 92,
      },
    ],
  },
  {
    id: "dns-drag",
    label: "DNS Drag Incident",
    description:
      "At T=3 the resolver slows. DNS response time and app response climb while latency, loss, and throughput stay mostly healthy. Resolver recovers at T=10.",
    teachingPoint:
      "Slow DNS delays connection setup even when the IP path is fine. Correlate DNS time with app response before blaming the NIC or uplink.",
    question:
      "Which metric rises first at T=3 and explains why new requests feel slow while ping latency stays low?",
    answerKey: "dnsMs",
    samples: [
      {
        t: 0,
        latencyMs: 4,
        packetLossPercent: 0,
        throughputMbps: 40,
        retransmits: 1,
        dnsMs: 8,
        appResponseMs: 100,
      },
      {
        t: 1,
        latencyMs: 4,
        packetLossPercent: 0,
        throughputMbps: 41,
        retransmits: 1,
        dnsMs: 9,
        appResponseMs: 105,
      },
      {
        t: 2,
        latencyMs: 5,
        packetLossPercent: 0,
        throughputMbps: 42,
        retransmits: 2,
        dnsMs: 18,
        appResponseMs: 130,
      },
      {
        t: 3,
        latencyMs: 5,
        packetLossPercent: 0,
        throughputMbps: 41,
        retransmits: 2,
        dnsMs: 280,
        appResponseMs: 520,
      },
      {
        t: 4,
        latencyMs: 5,
        packetLossPercent: 0,
        throughputMbps: 40,
        retransmits: 3,
        dnsMs: 420,
        appResponseMs: 780,
      },
      {
        t: 5,
        latencyMs: 6,
        packetLossPercent: 0,
        throughputMbps: 39,
        retransmits: 3,
        dnsMs: 510,
        appResponseMs: 920,
      },
      {
        t: 6,
        latencyMs: 6,
        packetLossPercent: 0.1,
        throughputMbps: 38,
        retransmits: 4,
        dnsMs: 540,
        appResponseMs: 980,
      },
      {
        t: 7,
        latencyMs: 5,
        packetLossPercent: 0,
        throughputMbps: 40,
        retransmits: 3,
        dnsMs: 480,
        appResponseMs: 900,
      },
      {
        t: 8,
        latencyMs: 5,
        packetLossPercent: 0,
        throughputMbps: 41,
        retransmits: 2,
        dnsMs: 360,
        appResponseMs: 720,
      },
      {
        t: 9,
        latencyMs: 4,
        packetLossPercent: 0,
        throughputMbps: 42,
        retransmits: 2,
        dnsMs: 180,
        appResponseMs: 400,
      },
      {
        t: 10,
        latencyMs: 4,
        packetLossPercent: 0,
        throughputMbps: 43,
        retransmits: 1,
        dnsMs: 22,
        appResponseMs: 140,
      },
      {
        t: 11,
        latencyMs: 4,
        packetLossPercent: 0,
        throughputMbps: 42,
        retransmits: 1,
        dnsMs: 10,
        appResponseMs: 110,
      },
      {
        t: 12,
        latencyMs: 4,
        packetLossPercent: 0,
        throughputMbps: 41,
        retransmits: 1,
        dnsMs: 8,
        appResponseMs: 102,
      },
      {
        t: 13,
        latencyMs: 4,
        packetLossPercent: 0,
        throughputMbps: 40,
        retransmits: 1,
        dnsMs: 8,
        appResponseMs: 100,
      },
      {
        t: 14,
        latencyMs: 4,
        packetLossPercent: 0,
        throughputMbps: 40,
        retransmits: 1,
        dnsMs: 8,
        appResponseMs: 98,
      },
    ],
  },
] as const;

// ---------------------------------------------------------------------------
// Shared base values
// ---------------------------------------------------------------------------

const BASE_LISTEN = [
  { proto: "tcp", local: "0.0.0.0:22", state: "LISTEN" },
  { proto: "tcp", local: "0.0.0.0:80", state: "LISTEN" },
  { proto: "tcp", local: "0.0.0.0:443", state: "LISTEN" },
  { proto: "tcp", local: "127.0.0.1:5432", state: "LISTEN" },
  { proto: "udp", local: "127.0.0.53:53", state: "UNCONN" },
] as const;

function baseIface(
  overrides: Partial<InterfaceCounters> = {},
): InterfaceCounters {
  return {
    name: "eth0",
    state: "UP",
    speedMbps: 1000,
    duplex: "Full",
    mtu: 1500,
    rxBytes: 48_291_004_160,
    txBytes: 31_457_280_000,
    rxPackets: 82_400_000,
    txPackets: 61_200_000,
    rxErrors: 0,
    txErrors: 0,
    rxDropped: 0,
    txDropped: 0,
    utilPercent: 7,
    rxMbps: 42,
    txMbps: 28,
    ...overrides,
  };
}

function baseSockets(overrides: Partial<SocketCounts> = {}): SocketCounts {
  const base = {
    listen: 12,
    established: 48,
    timeWait: 6,
    closeWait: 0,
    synSent: 1,
    synRecv: 0,
    finWait: 2,
    total: 0,
    ...overrides,
  };
  base.total =
    base.listen +
    base.established +
    base.timeWait +
    base.closeWait +
    base.synSent +
    base.synRecv +
    base.finWait;
  return base;
}

function baseConnections(): SimulatedNetPerfState["sampleConnections"] {
  return [
    {
      local: "10.0.0.20:443",
      peer: "10.0.0.50:51822",
      state: "ESTAB",
    },
    {
      local: "10.0.0.20:443",
      peer: "10.0.0.50:51840",
      state: "ESTAB",
    },
    {
      local: "10.0.0.20:5432",
      peer: "10.0.0.20:40112",
      state: "ESTAB",
    },
    {
      local: "10.0.0.20:443",
      peer: "203.0.113.40:44102",
      state: "TIME-WAIT",
    },
  ];
}

function healthyPing(): SimulatedNetPerfState["pingTargets"] {
  return {
    "127.0.0.1": { rttMs: 0.04, lossPercent: 0 },
    "10.0.0.1": { rttMs: 0.6, lossPercent: 0 },
    "10.0.0.10": { rttMs: 0.8, lossPercent: 0 },
    "10.0.0.30": { rttMs: 0.9, lossPercent: 0 },
    "8.8.8.8": { rttMs: 12, lossPercent: 0 },
    "api.example.com": { rttMs: 14, lossPercent: 0 },
  };
}

function healthyTrace(): SimulatedNetPerfState["tracerouteHops"] {
  return [
    { hop: 1, host: "10.0.0.1", rttMs: 0.6 },
    { hop: 2, host: "203.0.113.1", rttMs: 4.2 },
    { hop: 3, host: "8.8.8.8", rttMs: 12.1 },
  ];
}

function sharedMeta(
  conditionId: NetPerfConditionId,
): Pick<
  SimulatedNetPerfState,
  | "conditionId"
  | "hostname"
  | "clockTime"
  | "gateway"
  | "dnsServer"
  | "appIp"
  | "dbIp"
  | "externalIp"
  | "listenPorts"
> {
  return {
    conditionId,
    hostname: SIMULATED_NETPERF_HOST,
    clockTime: "11:22:40",
    gateway: "10.0.0.1",
    dnsServer: "10.0.0.10",
    appIp: "10.0.0.20",
    dbIp: "10.0.0.30",
    externalIp: "8.8.8.8",
    listenPorts: BASE_LISTEN,
  };
}

// ---------------------------------------------------------------------------
// Scenario builders
// ---------------------------------------------------------------------------

function healthyState(): SimulatedNetPerfState {
  return {
    ...sharedMeta("healthy"),
    iface: baseIface(),
    latencyMs: 4,
    jitterMs: 0.4,
    packetLossPercent: 0,
    retransmits: 2,
    sockets: baseSockets(),
    dnsMs: 8,
    dnsOk: true,
    appResponseMs: 95,
    cpuUtilPercent: 18,
    memAvailMiB: 4200,
    diskAwaitMs: 2,
    pingTargets: healthyPing(),
    tracerouteHops: healthyTrace(),
    sampleConnections: baseConnections(),
    affectedNodes: [],
    affectedLinks: [],
    topologyNote:
      "No component is highlighted — the simulated path looks healthy end to end.",
    interpretation:
      "eth0 is well below capacity, RTT is low, loss is zero, DNS is fast, and socket counts are ordinary. Host CPU/memory/disk are also calm — this is a healthy baseline.",
    timelineSamples: NETPERF_TIMELINE_INCIDENTS[0]!.samples.slice(0, 5),
  };
}

function highLatencyState(): SimulatedNetPerfState {
  return {
    ...sharedMeta("high-latency"),
    clockTime: "11:24:10",
    iface: baseIface({ utilPercent: 9, rxMbps: 38, txMbps: 24 }),
    latencyMs: 240,
    jitterMs: 18,
    packetLossPercent: 0.1,
    retransmits: 14,
    sockets: baseSockets({ established: 52, timeWait: 8 }),
    dnsMs: 12,
    dnsOk: true,
    appResponseMs: 980,
    cpuUtilPercent: 16,
    memAvailMiB: 4300,
    diskAwaitMs: 2,
    pingTargets: {
      "127.0.0.1": { rttMs: 0.04, lossPercent: 0 },
      "10.0.0.1": { rttMs: 0.7, lossPercent: 0 },
      "10.0.0.10": { rttMs: 0.9, lossPercent: 0 },
      "10.0.0.30": { rttMs: 1.0, lossPercent: 0 },
      "8.8.8.8": { rttMs: 240, lossPercent: 0.1 },
      "api.example.com": { rttMs: 248, lossPercent: 0.1 },
    },
    tracerouteHops: [
      { hop: 1, host: "10.0.0.1", rttMs: 0.7 },
      { hop: 2, host: "203.0.113.1", rttMs: 88 },
      { hop: 3, host: "8.8.8.8", rttMs: 240 },
    ],
    sampleConnections: baseConnections(),
    affectedNodes: ["router", "external"],
    affectedLinks: ["client-router", "router-external"],
    topologyNote:
      "Delay accumulates beyond the gateway toward the external hop — local LAN RTT is still fine.",
    interpretation:
      "Local interface counters look calm and DNS is fine, but RTT to external targets is ~240 ms with mild jitter. Application latency tracks that path delay.",
    timelineSamples: NETPERF_TIMELINE_INCIDENTS[0]!.samples,
  };
}

function packetLossState(): SimulatedNetPerfState {
  return {
    ...sharedMeta("packet-loss"),
    clockTime: "11:26:02",
    iface: baseIface({
      utilPercent: 12,
      rxMbps: 36,
      txMbps: 22,
      rxDropped: 420,
      txDropped: 18,
    }),
    latencyMs: 36,
    jitterMs: 22,
    packetLossPercent: 3.8,
    retransmits: 126,
    sockets: baseSockets({ established: 44, timeWait: 22, synSent: 6 }),
    dnsMs: 14,
    dnsOk: true,
    appResponseMs: 860,
    cpuUtilPercent: 20,
    memAvailMiB: 4100,
    diskAwaitMs: 2,
    pingTargets: {
      "127.0.0.1": { rttMs: 0.04, lossPercent: 0 },
      "10.0.0.1": { rttMs: 1.2, lossPercent: 0.5 },
      "10.0.0.10": { rttMs: 1.4, lossPercent: 0.5 },
      "10.0.0.30": { rttMs: 1.5, lossPercent: 0.4 },
      "8.8.8.8": { rttMs: 42, lossPercent: 3.8 },
      "api.example.com": { rttMs: 48, lossPercent: 4.0 },
    },
    tracerouteHops: [
      { hop: 1, host: "10.0.0.1", rttMs: 1.2 },
      { hop: 2, host: "203.0.113.1", rttMs: 18 },
      { hop: 3, host: "8.8.8.8", rttMs: 42 },
    ],
    sampleConnections: [
      ...baseConnections(),
      {
        local: "10.0.0.20:443",
        peer: "203.0.113.55:39001",
        state: "SYN-SENT",
      },
    ],
    affectedNodes: ["router"],
    affectedLinks: ["client-router", "router-external"],
    topologyNote:
      "Loss concentrates on the router/uplink path — retransmits and SYN-SENT stalls follow.",
    interpretation:
      "Packet loss ~3.8% with high retransmit count explains intermittent stalls. Interface drops are elevated; bandwidth itself is not saturated.",
    timelineSamples: NETPERF_TIMELINE_INCIDENTS[1]!.samples,
  };
}

function congestionState(): SimulatedNetPerfState {
  return {
    ...sharedMeta("congestion"),
    clockTime: "11:28:40",
    iface: baseIface({
      utilPercent: 94,
      rxMbps: 780,
      txMbps: 620,
      rxDropped: 2400,
      txDropped: 860,
      rxPackets: 190_000_000,
      txPackets: 160_000_000,
    }),
    latencyMs: 68,
    jitterMs: 14,
    packetLossPercent: 1.4,
    retransmits: 74,
    sockets: baseSockets({ established: 220, timeWait: 40, synRecv: 8 }),
    dnsMs: 16,
    dnsOk: true,
    appResponseMs: 740,
    cpuUtilPercent: 34,
    memAvailMiB: 3800,
    diskAwaitMs: 3,
    pingTargets: {
      "127.0.0.1": { rttMs: 0.05, lossPercent: 0 },
      "10.0.0.1": { rttMs: 4.8, lossPercent: 0.4 },
      "10.0.0.10": { rttMs: 5.2, lossPercent: 0.3 },
      "10.0.0.30": { rttMs: 5.5, lossPercent: 0.3 },
      "8.8.8.8": { rttMs: 68, lossPercent: 1.4 },
      "api.example.com": { rttMs: 72, lossPercent: 1.5 },
    },
    tracerouteHops: [
      { hop: 1, host: "10.0.0.1", rttMs: 4.8 },
      { hop: 2, host: "203.0.113.1", rttMs: 28 },
      { hop: 3, host: "8.8.8.8", rttMs: 68 },
    ],
    sampleConnections: baseConnections(),
    affectedNodes: ["app-server", "router"],
    affectedLinks: ["router-app", "client-router"],
    topologyNote:
      "The app-server NIC and first-hop link are saturated — classic congestion signals.",
    interpretation:
      "eth0 utilization ~94% of 1 Gbps with rising latency, drops, and retransmits. Throughput approaches capacity; congestion is the leading story.",
    timelineSamples: NETPERF_TIMELINE_INCIDENTS[1]!.samples,
  };
}

function interfaceErrorsState(): SimulatedNetPerfState {
  return {
    ...sharedMeta("interface-errors"),
    clockTime: "11:30:18",
    iface: baseIface({
      utilPercent: 22,
      rxMbps: 110,
      txMbps: 80,
      rxErrors: 18420,
      txErrors: 640,
      rxDropped: 9200,
      txDropped: 210,
    }),
    latencyMs: 18,
    jitterMs: 9,
    packetLossPercent: 2.1,
    retransmits: 58,
    sockets: baseSockets({ established: 40, timeWait: 12 }),
    dnsMs: 11,
    dnsOk: true,
    appResponseMs: 420,
    cpuUtilPercent: 22,
    memAvailMiB: 4000,
    diskAwaitMs: 2,
    pingTargets: {
      "127.0.0.1": { rttMs: 0.04, lossPercent: 0 },
      "10.0.0.1": { rttMs: 2.4, lossPercent: 1.2 },
      "10.0.0.10": { rttMs: 2.6, lossPercent: 1.0 },
      "10.0.0.30": { rttMs: 2.8, lossPercent: 1.1 },
      "8.8.8.8": { rttMs: 18, lossPercent: 2.1 },
      "api.example.com": { rttMs: 20, lossPercent: 2.2 },
    },
    tracerouteHops: healthyTrace().map((h) =>
      h.hop === 1 ? { ...h, rttMs: 2.4 } : h,
    ),
    sampleConnections: baseConnections(),
    affectedNodes: ["app-server"],
    affectedLinks: ["router-app"],
    topologyNote:
      "Errors and drops originate at the app-server interface — check cabling/driver/NIC before blaming DNS.",
    interpretation:
      "RX errors and drops are high while utilization is only moderate. Local interface health is the anomaly, not path bandwidth.",
    timelineSamples: NETPERF_TIMELINE_INCIDENTS[1]!.samples.slice(0, 10),
  };
}

function dnsSlowdownState(): SimulatedNetPerfState {
  return {
    ...sharedMeta("dns-slowdown"),
    clockTime: "11:32:05",
    iface: baseIface({ utilPercent: 6, rxMbps: 30, txMbps: 18 }),
    latencyMs: 5,
    jitterMs: 0.5,
    packetLossPercent: 0,
    retransmits: 2,
    sockets: baseSockets({ synSent: 9 }),
    dnsMs: 480,
    dnsOk: true,
    appResponseMs: 860,
    cpuUtilPercent: 14,
    memAvailMiB: 4400,
    diskAwaitMs: 2,
    pingTargets: {
      ...healthyPing(),
      "10.0.0.10": { rttMs: 0.9, lossPercent: 0 },
    },
    tracerouteHops: healthyTrace(),
    sampleConnections: [
      ...baseConnections(),
      {
        local: "10.0.0.20:45511",
        peer: "10.0.0.10:53",
        state: "ESTAB",
      },
      {
        local: "10.0.0.20:443",
        peer: "203.0.113.88:51200",
        state: "SYN-SENT",
      },
    ],
    affectedNodes: ["dns"],
    affectedLinks: ["router-dns"],
    topologyNote:
      "The DNS resolver is the suspected bottleneck — IP connectivity elsewhere looks healthy.",
    interpretation:
      "Ping and interface counters are healthy, but DNS responses take ~480 ms. New connections wait on name resolution before any useful payload flows.",
    timelineSamples: NETPERF_TIMELINE_INCIDENTS[2]!.samples,
  };
}

function tcpPressureState(): SimulatedNetPerfState {
  return {
    ...sharedMeta("tcp-pressure"),
    clockTime: "11:34:22",
    iface: baseIface({ utilPercent: 28, rxMbps: 160, txMbps: 120 }),
    latencyMs: 12,
    jitterMs: 2,
    packetLossPercent: 0.2,
    retransmits: 28,
    sockets: baseSockets({
      listen: 14,
      established: 1860,
      timeWait: 4200,
      closeWait: 86,
      synSent: 40,
      synRecv: 120,
      finWait: 64,
    }),
    dnsMs: 14,
    dnsOk: true,
    appResponseMs: 620,
    cpuUtilPercent: 48,
    memAvailMiB: 2900,
    diskAwaitMs: 3,
    pingTargets: healthyPing(),
    tracerouteHops: healthyTrace(),
    sampleConnections: [
      {
        local: "10.0.0.20:443",
        peer: "10.0.0.50:40001",
        state: "ESTAB",
      },
      {
        local: "10.0.0.20:443",
        peer: "10.0.0.50:40002",
        state: "CLOSE-WAIT",
      },
      {
        local: "10.0.0.20:443",
        peer: "10.0.0.51:41110",
        state: "TIME-WAIT",
      },
      {
        local: "10.0.0.20:443",
        peer: "10.0.0.52:42220",
        state: "SYN-RECV",
      },
      {
        local: "10.0.0.20:443",
        peer: "10.0.0.53:43330",
        state: "SYN-SENT",
      },
    ],
    affectedNodes: ["app-server"],
    affectedLinks: ["router-app"],
    topologyNote:
      "Pressure concentrates on the app-server socket table — ESTABLISHED/TIME_WAIT/SYN_* are all elevated.",
    interpretation:
      "Thousands of TIME_WAIT plus elevated CLOSE_WAIT/SYN_RECV point to connection churn and backlog pressure. Link capacity is not the primary limit.",
    timelineSamples: NETPERF_TIMELINE_INCIDENTS[0]!.samples,
  };
}

function mtuIssueState(): SimulatedNetPerfState {
  return {
    ...sharedMeta("mtu-issue"),
    clockTime: "11:36:50",
    iface: baseIface({
      mtu: 1500,
      utilPercent: 8,
      rxMbps: 20,
      txMbps: 12,
      rxDropped: 64,
      txDropped: 12,
    }),
    latencyMs: 8,
    jitterMs: 1,
    packetLossPercent: 0.4,
    retransmits: 36,
    sockets: baseSockets({ established: 30, synSent: 4 }),
    dnsMs: 10,
    dnsOk: true,
    appResponseMs: 540,
    cpuUtilPercent: 12,
    memAvailMiB: 4500,
    diskAwaitMs: 2,
    pingTargets: {
      "127.0.0.1": { rttMs: 0.04, lossPercent: 0 },
      "10.0.0.1": { rttMs: 0.7, lossPercent: 0 },
      "10.0.0.10": { rttMs: 0.8, lossPercent: 0 },
      "10.0.0.30": { rttMs: 0.9, lossPercent: 0 },
      // Small probes succeed; conceptual large-transfer pain is reflected in app latency.
      "8.8.8.8": { rttMs: 14, lossPercent: 0 },
      "api.example.com": { rttMs: 16, lossPercent: 0.4 },
    },
    tracerouteHops: healthyTrace(),
    sampleConnections: [
      ...baseConnections().slice(0, 2),
      {
        local: "10.0.0.20:443",
        peer: "203.0.113.77:50001",
        state: "ESTAB",
      },
    ],
    affectedNodes: ["router", "external"],
    affectedLinks: ["router-external"],
    topologyNote:
      "Path beyond the gateway is suspected for MTU/fragmentation problems — small packets still succeed.",
    interpretation:
      "Small pings succeed and DNS is fine, yet larger transfers stall with rising retransmits. Conceptually this matches a path MTU / blackhole pattern — not general link down.",
    timelineSamples: NETPERF_TIMELINE_INCIDENTS[1]!.samples.slice(3, 12),
  };
}

function appDependencyState(): SimulatedNetPerfState {
  return {
    ...sharedMeta("app-dependency"),
    clockTime: "11:38:12",
    iface: baseIface({ utilPercent: 5, rxMbps: 18, txMbps: 12 }),
    latencyMs: 4,
    jitterMs: 0.3,
    packetLossPercent: 0,
    retransmits: 1,
    sockets: baseSockets({ established: 64 }),
    dnsMs: 9,
    dnsOk: true,
    appResponseMs: 1400,
    cpuUtilPercent: 15,
    memAvailMiB: 4300,
    diskAwaitMs: 2,
    pingTargets: {
      ...healthyPing(),
      "10.0.0.30": { rttMs: 0.9, lossPercent: 0 },
    },
    tracerouteHops: [
      { hop: 1, host: "10.0.0.1", rttMs: 0.6 },
      { hop: 2, host: "10.0.0.30", rttMs: 0.9 },
    ],
    sampleConnections: [
      {
        local: "10.0.0.20:40112",
        peer: "10.0.0.30:5432",
        state: "ESTAB",
      },
      {
        local: "10.0.0.20:40118",
        peer: "10.0.0.30:5432",
        state: "ESTAB",
      },
      {
        local: "10.0.0.20:443",
        peer: "10.0.0.50:51822",
        state: "ESTAB",
      },
    ],
    affectedNodes: ["db-server"],
    affectedLinks: ["app-db"],
    topologyNote:
      "The database dependency is highlighted — host NIC and WAN path look healthy.",
    interpretation:
      "Network path metrics are healthy, but app response is ~1400 ms. Evidence points to slow database dependency latency rather than LAN/WAN faults.",
    timelineSamples: NETPERF_TIMELINE_INCIDENTS[0]!.samples.slice(0, 6),
  };
}

function mixedState(): SimulatedNetPerfState {
  return {
    ...sharedMeta("mixed"),
    clockTime: "11:40:00",
    iface: baseIface({
      utilPercent: 72,
      rxMbps: 520,
      txMbps: 410,
      rxDropped: 880,
      txDropped: 120,
    }),
    latencyMs: 95,
    jitterMs: 16,
    packetLossPercent: 1.1,
    retransmits: 64,
    sockets: baseSockets({
      established: 320,
      timeWait: 180,
      synSent: 18,
    }),
    dnsMs: 210,
    dnsOk: true,
    appResponseMs: 1250,
    cpuUtilPercent: 30,
    memAvailMiB: 3600,
    diskAwaitMs: 3,
    pingTargets: {
      "127.0.0.1": { rttMs: 0.04, lossPercent: 0 },
      "10.0.0.1": { rttMs: 3.2, lossPercent: 0.3 },
      "10.0.0.10": { rttMs: 3.5, lossPercent: 0.2 },
      "10.0.0.30": { rttMs: 3.6, lossPercent: 0.2 },
      "8.8.8.8": { rttMs: 95, lossPercent: 1.1 },
      "api.example.com": { rttMs: 102, lossPercent: 1.2 },
    },
    tracerouteHops: [
      { hop: 1, host: "10.0.0.1", rttMs: 3.2 },
      { hop: 2, host: "203.0.113.1", rttMs: 40 },
      { hop: 3, host: "8.8.8.8", rttMs: 95 },
    ],
    sampleConnections: baseConnections(),
    affectedNodes: ["router", "dns", "app-server"],
    affectedLinks: ["client-router", "router-dns", "router-external"],
    topologyNote:
      "Multiple suspects: congested uplink, slowed DNS, and rising connection pressure on the app server.",
    interpretation:
      "A mixed incident: interface utilization is high, latency/loss are elevated, and DNS is slow. Correlate timelines before picking a single root cause.",
    timelineSamples: NETPERF_TIMELINE_INCIDENTS[0]!.samples,
  };
}

// ---------------------------------------------------------------------------
// Public constructors / helpers
// ---------------------------------------------------------------------------

export function createInitialNetPerfState(
  conditionId: NetPerfConditionId = "healthy",
): SimulatedNetPerfState {
  switch (conditionId) {
    case "high-latency":
      return highLatencyState();
    case "packet-loss":
      return packetLossState();
    case "congestion":
      return congestionState();
    case "interface-errors":
      return interfaceErrorsState();
    case "dns-slowdown":
      return dnsSlowdownState();
    case "tcp-pressure":
      return tcpPressureState();
    case "mtu-issue":
      return mtuIssueState();
    case "app-dependency":
      return appDependencyState();
    case "mixed":
      return mixedState();
    case "healthy":
    default:
      return healthyState();
  }
}

export function cloneNetPerfState(
  state: SimulatedNetPerfState,
): SimulatedNetPerfState {
  return {
    ...state,
    iface: { ...state.iface },
    sockets: { ...state.sockets },
    pingTargets: { ...state.pingTargets },
    tracerouteHops: state.tracerouteHops.map((h) => ({ ...h })),
    listenPorts: state.listenPorts.map((p) => ({ ...p })),
    sampleConnections: state.sampleConnections.map((c) => ({ ...c })),
    affectedNodes: [...state.affectedNodes],
    affectedLinks: [...state.affectedLinks],
    timelineSamples: state.timelineSamples.map((s) => ({ ...s })),
  };
}

export function isNetPerfConditionId(
  value: string,
): value is NetPerfConditionId {
  return NETPERF_CONDITIONS.some((c) => c.id === value);
}

export function getNetPerfCondition(
  id: NetPerfConditionId,
): NetPerfConditionMeta {
  return NETPERF_CONDITIONS.find((c) => c.id === id) ?? NETPERF_CONDITIONS[0]!;
}

export function netPerfMetricStatus(
  kind:
    | "latency"
    | "jitter"
    | "loss"
    | "util"
    | "errors"
    | "retransmits"
    | "connections"
    | "dns"
    | "app-response",
  state: SimulatedNetPerfState,
): MetricStatus {
  switch (kind) {
    case "latency":
      if (state.latencyMs >= 150) return "critical";
      if (state.latencyMs >= 40) return "warning";
      return "normal";
    case "jitter":
      if (state.jitterMs >= 15) return "critical";
      if (state.jitterMs >= 5) return "warning";
      return "normal";
    case "loss":
      if (state.packetLossPercent >= 2) return "critical";
      if (state.packetLossPercent >= 0.5) return "warning";
      return "normal";
    case "util":
      if (state.iface.utilPercent >= 85) return "critical";
      if (state.iface.utilPercent >= 60) return "warning";
      return "normal";
    case "errors":
      if (state.iface.rxErrors + state.iface.txErrors >= 1000)
        return "critical";
      if (
        state.iface.rxErrors +
          state.iface.txErrors +
          state.iface.rxDropped +
          state.iface.txDropped >=
        50
      )
        return "warning";
      return "normal";
    case "retransmits":
      if (state.retransmits >= 80) return "critical";
      if (state.retransmits >= 20) return "warning";
      return "normal";
    case "connections":
      if (state.sockets.established + state.sockets.timeWait >= 2000)
        return "critical";
      if (
        state.sockets.established >= 200 ||
        state.sockets.closeWait >= 20 ||
        state.sockets.synRecv >= 40
      )
        return "warning";
      return "normal";
    case "dns":
      if (!state.dnsOk || state.dnsMs >= 300) return "critical";
      if (state.dnsMs >= 80) return "warning";
      return "normal";
    case "app-response":
      if (state.appResponseMs >= 1000) return "critical";
      if (state.appResponseMs >= 400) return "warning";
      return "normal";
    default:
      return "normal";
  }
}

export function formatNetPerfPrompt(): string {
  return `${SIMULATED_NETPERF_USER}@${SIMULATED_NETPERF_HOST}:~$`;
}

export const DEFAULT_NETPERF_SUGGESTIONS = [
  "ip link",
  "ip addr",
  "ip route",
  "ip -s link",
  "ss -s",
  "ss -tuln",
  "ss -tan",
  "ping 8.8.8.8",
  "traceroute 8.8.8.8",
  "dig api.example.com",
  "ethtool eth0",
  "resolvectl status",
  "help",
] as const;

export const FINAL_NETPERF_CONDITION: NetPerfConditionId = "mixed";
export const FINAL_NETPERF_IMPROVED_CONDITION: NetPerfConditionId = "healthy";

export const TOPOLOGY_NODES: readonly {
  id: TopologyNodeId;
  label: string;
}[] = [
  { id: "client", label: "Client" },
  { id: "router", label: "Router / Gateway" },
  { id: "dns", label: "DNS Resolver" },
  { id: "app-server", label: "App Server" },
  { id: "db-server", label: "Database" },
  { id: "external", label: "External Dep" },
] as const;

export const TOPOLOGY_LINKS: readonly {
  id: TopologyLinkId;
  from: TopologyNodeId;
  to: TopologyNodeId;
}[] = [
  { id: "client-router", from: "client", to: "router" },
  { id: "router-dns", from: "router", to: "dns" },
  { id: "router-app", from: "router", to: "app-server" },
  { id: "app-db", from: "app-server", to: "db-server" },
  { id: "router-external", from: "router", to: "external" },
] as const;

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

function pad(value: string | number, width: number): string {
  const text = String(value);
  if (text.length >= width) return text;
  return text + " ".repeat(width - text.length);
}

function formatIpLink(state: SimulatedNetPerfState): string[] {
  const { iface } = state;
  const lo =
    "1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN mode DEFAULT group default qlen 1000";
  const eth = `2: ${iface.name}: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu ${iface.mtu} qdisc mq state ${iface.state} mode DEFAULT group default qlen 1000`;
  return [
    lo,
    "    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00",
    eth,
    "    link/ether 52:54:00:12:34:56 brd ff:ff:ff:ff:ff:ff",
    "",
    "(simulated ip link — fictional interfaces only)",
  ];
}

function formatIpAddr(state: SimulatedNetPerfState): string[] {
  const { iface, appIp } = state;
  return [
    "1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000",
    "    inet 127.0.0.1/8 scope host lo",
    `2: ${iface.name}: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu ${iface.mtu} qdisc mq state ${iface.state} group default qlen 1000`,
    `    inet ${appIp}/24 brd 10.0.0.255 scope global ${iface.name}`,
    "    inet6 fe80::5054:ff:fe12:3456/64 scope link",
    "",
    "(simulated ip addr — not live host addressing)",
  ];
}

function formatIpRoute(state: SimulatedNetPerfState): string[] {
  return [
    "default via 10.0.0.1 dev eth0 proto dhcp metric 100",
    "10.0.0.0/24 dev eth0 proto kernel scope link src 10.0.0.20",
    "",
    `Gateway: ${state.gateway}  DNS: ${state.dnsServer}`,
    "(simulated ip route — fictional routing table)",
  ];
}

function formatIpStats(state: SimulatedNetPerfState): string[] {
  const { iface } = state;
  return [
    "1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN mode DEFAULT group default qlen 1000",
    "    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00",
    "    RX:  bytes packets errors dropped  missed   mcast",
    "    4281600   18200     0       0       0       0",
    "    TX:  bytes packets errors dropped carrier collsns",
    "    4281600   18200     0       0       0       0",
    `2: ${iface.name}: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu ${iface.mtu} qdisc mq state ${iface.state} mode DEFAULT group default qlen 1000`,
    "    link/ether 52:54:00:12:34:56 brd ff:ff:ff:ff:ff:ff",
    "    RX:  bytes packets errors dropped  missed   mcast",
    `    ${pad(iface.rxBytes, 10)} ${pad(iface.rxPackets, 7)} ${pad(iface.rxErrors, 6)} ${pad(iface.rxDropped, 7)} ${pad(0, 7)} ${pad(120, 7)}`,
    "    TX:  bytes packets errors dropped carrier collsns",
    `    ${pad(iface.txBytes, 10)} ${pad(iface.txPackets, 7)} ${pad(iface.txErrors, 6)} ${pad(iface.txDropped, 7)} ${pad(0, 7)} ${pad(0, 7)}`,
    "",
    `Util ~${iface.utilPercent}% of ${iface.speedMbps} Mbps (${iface.duplex})`,
    "(simulated ip -s link — educational counters only)",
  ];
}

function formatSsSummary(state: SimulatedNetPerfState): string[] {
  const s = state.sockets;
  return [
    `Total: ${s.total + 20}`,
    `TCP:   ${s.total} (estab ${s.established}, closed 4, orphaned 0, synrecv ${s.synRecv}, timewait ${s.timeWait}/0)`,
    "",
    "Transport Total  IP  IPv6",
    "RAW       1      1   0",
    "UDP       8      8   0",
    `TCP       ${s.total}      ${s.total - 2}   2`,
    `INET      ${s.total + 9}      ${s.total + 7}   2`,
    "FRAG      0      0   0",
    "",
    `LISTEN ${s.listen}  ESTAB ${s.established}  TIME-WAIT ${s.timeWait}  CLOSE-WAIT ${s.closeWait}  SYN-SENT ${s.synSent}  SYN-RECV ${s.synRecv}`,
    "(simulated ss -s — fictional socket summary)",
  ];
}

function formatSsTuln(state: SimulatedNetPerfState): string[] {
  const lines = [
    `${pad("Netid", 6)} ${pad("State", 10)} ${pad("Recv-Q", 6)} ${pad("Send-Q", 6)} Local Address:Port`,
  ];
  for (const p of state.listenPorts) {
    lines.push(
      `${pad(p.proto, 6)} ${pad(p.state, 10)} ${pad(0, 6)} ${pad(0, 6)} ${p.local}`,
    );
  }
  lines.push("", "(simulated ss -tuln — listening sockets only)");
  return lines;
}

function formatSsTan(state: SimulatedNetPerfState): string[] {
  const lines = [
    `${pad("State", 12)} ${pad("Recv-Q", 6)} ${pad("Send-Q", 6)} Local Address:Port               Peer Address:Port`,
  ];
  for (const c of state.sampleConnections) {
    lines.push(
      `${pad(c.state, 12)} ${pad(0, 6)} ${pad(0, 6)} ${pad(c.local, 30)} ${c.peer}`,
    );
  }
  lines.push(
    "",
    `Summary: ESTAB ${state.sockets.established}  TIME-WAIT ${state.sockets.timeWait}  CLOSE-WAIT ${state.sockets.closeWait}  SYN-SENT ${state.sockets.synSent}  SYN-RECV ${state.sockets.synRecv}`,
    `Retransmits (simulated counter): ${state.retransmits}`,
    "(simulated ss -tan — sample TCP connections)",
  );
  return lines;
}

function formatPing(state: SimulatedNetPerfState, target: string): string[] {
  const key = target.toLowerCase();
  const entry =
    state.pingTargets[key] ??
    state.pingTargets[target] ??
    (key === "api.example.com"
      ? state.pingTargets["api.example.com"]
      : undefined);

  if (!entry) {
    return [
      `ping: ${target}: Name or service not known`,
      "Supported examples: 127.0.0.1, 10.0.0.1, 10.0.0.10, 10.0.0.30, 8.8.8.8, api.example.com",
      "(simulated ping — no real packets sent)",
    ];
  }

  const loss = entry.lossPercent;
  const received = loss >= 50 ? 1 : loss > 0 ? 3 : 4;
  const transmitted = 4;
  const lines = [
    `PING ${target} (${target.includes(".") && /^\d/.test(target) ? target : "203.0.113.10"}) 56(84) bytes of data.`,
  ];
  for (let i = 1; i <= received; i++) {
    const jitter = entry.rttMs * (1 + (i % 3) * 0.03);
    lines.push(
      `64 bytes from ${target}: icmp_seq=${i} ttl=54 time=${jitter.toFixed(2)} ms`,
    );
  }
  if (received < transmitted) {
    lines.push(`Request timeout for icmp_seq=${received + 1}`);
  }
  lines.push(
    "",
    `--- ${target} ping statistics ---`,
    `${transmitted} packets transmitted, ${received} received, ${loss.toFixed(1)}% packet loss, time 3004ms`,
    `rtt min/avg/max/mdev = ${(entry.rttMs * 0.9).toFixed(2)}/${entry.rttMs.toFixed(2)}/${(entry.rttMs * 1.15).toFixed(2)}/${state.jitterMs.toFixed(2)} ms`,
    "(simulated ping — educational RTT only, no real ICMP)",
  );
  return lines;
}

function formatTraceroute(
  state: SimulatedNetPerfState,
  target: string,
): string[] {
  const lines = [
    `traceroute to ${target} (${target}), 30 hops max, 60 byte packets`,
  ];
  for (const hop of state.tracerouteHops) {
    lines.push(
      ` ${hop.hop}  ${hop.host} (${hop.host})  ${hop.rttMs.toFixed(2)} ms  ${(hop.rttMs + 0.4).toFixed(2)} ms  ${(hop.rttMs + 0.8).toFixed(2)} ms`,
    );
  }
  if (state.conditionId === "mtu-issue") {
    lines.push(
      " * * *  (large probes may stall conceptually — path MTU suspected)",
    );
  }
  lines.push("", "(simulated traceroute — fictional hops, no real packets)");
  return lines;
}

function formatTracepath(
  state: SimulatedNetPerfState,
  target: string,
): string[] {
  const mtu = state.conditionId === "mtu-issue" ? 1400 : state.iface.mtu;
  return [
    ` 1?: [LOCALHOST]                      pmtu ${state.iface.mtu}`,
    ` 1:  ${state.gateway}                                         ${state.tracerouteHops[0]?.rttMs.toFixed(3) ?? "0.600"}ms`,
    ` 2:  203.0.113.1                                           ${state.tracerouteHops[1]?.rttMs.toFixed(3) ?? "4.200"}ms`,
    ` 3:  ${target}                                             ${state.latencyMs.toFixed(3)}ms reached`,
    `     Resume: pmtu ${mtu}`,
    state.conditionId === "mtu-issue"
      ? "Note: simulated path reports a lower effective MTU than eth0 — fragmentation/blackhole risk."
      : "Note: simulated path MTU matches the local interface.",
    "(simulated tracepath — conceptual MTU path only)",
  ];
}

function formatGetent(state: SimulatedNetPerfState, host: string): string[] {
  if (!state.dnsOk) {
    return [
      `getent: ${host}: Name or service not known`,
      "(simulated getent — DNS failure scenario)",
    ];
  }
  if (state.dnsMs >= 300) {
    return [
      `203.0.113.10    ${host}`,
      `# resolver delay ~${state.dnsMs} ms (simulated slow DNS)`,
      "(simulated getent hosts)",
    ];
  }
  return [`203.0.113.10    ${host}`, "(simulated getent hosts)"];
}

function formatDig(state: SimulatedNetPerfState, name: string): string[] {
  if (!state.dnsOk) {
    return [
      `; <<>> DiG 9.18.0 <<>> ${name}`,
      ";; connection timed out; no servers could be reached",
      "(simulated dig — no real DNS query)",
    ];
  }
  return [
    `; <<>> DiG 9.18.0 <<>> ${name}`,
    ";; global options: +cmd",
    ";; Got answer:",
    ";; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 43102",
    ";; flags: qr rd ra; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1",
    "",
    ";; QUESTION SECTION:",
    `;${name}.\t\tIN\tA`,
    "",
    ";; ANSWER SECTION:",
    `${name}.\t\t60\tIN\tA\t203.0.113.10`,
    "",
    `;; Query time: ${state.dnsMs} msec`,
    `;; SERVER: ${state.dnsServer}#53(${state.dnsServer})`,
    ";; WHEN: Mon Nov 30 11:22:40 UTC 2026",
    ";; MSG SIZE  rcvd: 56",
    "",
    "(simulated dig — fictional resolver response)",
  ];
}

function formatNslookup(state: SimulatedNetPerfState, name: string): string[] {
  if (!state.dnsOk) {
    return [
      `;; connection timed out; no servers could be reached`,
      "(simulated nslookup)",
    ];
  }
  return [
    `Server:\t\t${state.dnsServer}`,
    `Address:\t${state.dnsServer}#53`,
    "",
    `Non-authoritative answer:`,
    `Name:\t${name}`,
    `Address: 203.0.113.10`,
    `# Query time: ${state.dnsMs} msec (simulated)`,
    "(simulated nslookup — not a real DNS lookup)",
  ];
}

function formatEthtool(state: SimulatedNetPerfState, iface: string): string[] {
  if (iface !== "eth0" && iface !== state.iface.name) {
    return [
      `ethtool: cannot get settings for ${iface}`,
      "Try: ethtool eth0",
      "(simulated ethtool)",
    ];
  }
  const i = state.iface;
  return [
    `Settings for ${i.name}:`,
    `\tSupported ports: [ TP ]`,
    `\tSupported link modes:   1000baseT/Full`,
    `\tSpeed: ${i.speedMbps}Mb/s`,
    `\tDuplex: ${i.duplex}`,
    `\tAuto-negotiation: on`,
    `\tLink detected: yes`,
    "",
    `RX errors: ${i.rxErrors}   RX dropped: ${i.rxDropped}`,
    `TX errors: ${i.txErrors}   TX dropped: ${i.txDropped}`,
    `MTU: ${i.mtu}`,
    "(simulated ethtool — fictional NIC settings)",
  ];
}

function formatResolvectl(state: SimulatedNetPerfState): string[] {
  return [
    "Global",
    "       Protocols: -LLMNR -mDNS -DNSOverTLS DNSSEC=no/unsupported",
    "resolv.conf mode: stub",
    "",
    "Link 2 (eth0)",
    "    Current Scopes: DNS",
    `         Protocols: +DefaultRoute -LLMNR -mDNS -DNSOverTLS`,
    `Current DNS Server: ${state.dnsServer}`,
    `       DNS Servers: ${state.dnsServer}`,
    `        DNS Domain: lab.local`,
    "",
    `Last simulated query latency: ${state.dnsMs} ms`,
    state.dnsOk
      ? "Resolver status: reachable (simulated)"
      : "Resolver status: failing (simulated)",
    "(simulated resolvectl status — no host systemd-resolved access)",
  ];
}

const HELP_OUTPUT = [
  "Available commands:",
  "",
  "  help                 Show this help message",
  "  ip link              Show network interfaces",
  "  ip addr              Show addresses",
  "  ip route             Show routing table",
  "  ip -s link           Show interface statistics",
  "  ss -s                Socket / connection summary",
  "  ss -tuln             Listening TCP/UDP sockets",
  "  ss -tan              Sample TCP connections + states",
  "  ping HOST            Simulated ICMP echo (fictional RTT)",
  "  traceroute HOST      Simulated hop path",
  "  tracepath HOST       Simulated path MTU discovery",
  "  getent hosts NAME    Simulated hosts lookup",
  "  dig NAME             Simulated DNS query",
  "  nslookup NAME        Simulated DNS lookup",
  "  ethtool eth0         Simulated NIC settings/counters",
  "  resolvectl status    Simulated resolver status",
  "  clear                Clear the terminal screen",
  "",
  "Examples:",
  "  ping 8.8.8.8",
  "  dig api.example.com",
  "  ss -tan",
  "  ip -s link",
] as const;

const UNSUPPORTED = [
  "Command not available in this learning terminal.",
  'Try "help" to see available commands.',
] as const;

function normalise(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

function tokensOf(command: string): string[] {
  return command.split(" ").filter(Boolean);
}

// ---------------------------------------------------------------------------
// Command dispatcher
// ---------------------------------------------------------------------------

export function simulateNetPerfCommand(
  raw: string,
  state: SimulatedNetPerfState,
): SimulateNetPerfResult {
  const next = cloneNetPerfState(state);
  const command = normalise(raw);

  if (command === "") {
    return { result: { kind: "empty" }, state: next };
  }

  if (command === "clear") {
    return { result: { kind: "clear" }, state: next };
  }

  if (command === "help") {
    return { result: { kind: "output", lines: [...HELP_OUTPUT] }, state: next };
  }

  const tokens = tokensOf(command);
  const head = (tokens[0] ?? "").toLowerCase();

  if (head === "ip") {
    if (tokens.length === 1) {
      return {
        result: {
          kind: "output",
          lines: [
            "Usage: ip link | ip addr | ip route | ip -s link",
            'Try "help" to see available commands.',
          ],
        },
        state: next,
      };
    }
    if (tokens[1] === "-s" && (tokens[2] === "link" || tokens[2] === "li")) {
      return {
        result: { kind: "output", lines: formatIpStats(next) },
        state: next,
      };
    }
    const sub = (tokens[1] ?? "").toLowerCase();
    if (sub === "link" || sub === "li") {
      return {
        result: { kind: "output", lines: formatIpLink(next) },
        state: next,
      };
    }
    if (sub === "addr" || sub === "address" || sub === "a") {
      return {
        result: { kind: "output", lines: formatIpAddr(next) },
        state: next,
      };
    }
    if (sub === "route" || sub === "r") {
      return {
        result: { kind: "output", lines: formatIpRoute(next) },
        state: next,
      };
    }
    return {
      result: {
        kind: "output",
        lines: [
          `ip: unsupported subcommand '${tokens[1]}'`,
          "Supported: ip link | ip addr | ip route | ip -s link",
        ],
      },
      state: next,
    };
  }

  if (head === "ss") {
    const flags = tokens.slice(1).join(" ");
    if (flags === "-s" || flags === "-s -t" || flags === "-ts") {
      return {
        result: { kind: "output", lines: formatSsSummary(next) },
        state: next,
      };
    }
    if (
      flags === "-tuln" ||
      flags === "-tuln -p" ||
      flags === "-ltun" ||
      flags === "-lnut"
    ) {
      return {
        result: { kind: "output", lines: formatSsTuln(next) },
        state: next,
      };
    }
    if (
      flags === "-tan" ||
      flags === "-ant" ||
      flags === "-ta" ||
      flags === "-tn"
    ) {
      return {
        result: { kind: "output", lines: formatSsTan(next) },
        state: next,
      };
    }
    return {
      result: {
        kind: "output",
        lines: [
          "ss: supported forms in this lab: ss -s | ss -tuln | ss -tan",
          'Try "help" for examples.',
        ],
      },
      state: next,
    };
  }

  if (head === "ping") {
    if (tokens.length !== 2) {
      return {
        result: {
          kind: "output",
          lines: [
            "Usage: ping ADDRESS",
            "Examples: ping 8.8.8.8 | ping 10.0.0.1 | ping api.example.com",
          ],
        },
        state: next,
      };
    }
    return {
      result: { kind: "output", lines: formatPing(next, tokens[1]!) },
      state: next,
    };
  }

  if (head === "traceroute") {
    if (tokens.length !== 2) {
      return {
        result: {
          kind: "output",
          lines: ["Usage: traceroute HOST", "Example: traceroute 8.8.8.8"],
        },
        state: next,
      };
    }
    return {
      result: {
        kind: "output",
        lines: formatTraceroute(next, tokens[1]!),
      },
      state: next,
    };
  }

  if (head === "tracepath") {
    if (tokens.length !== 2) {
      return {
        result: {
          kind: "output",
          lines: ["Usage: tracepath HOST", "Example: tracepath 8.8.8.8"],
        },
        state: next,
      };
    }
    return {
      result: {
        kind: "output",
        lines: formatTracepath(next, tokens[1]!),
      },
      state: next,
    };
  }

  if (head === "getent") {
    if (tokens.length !== 3 || tokens[1]!.toLowerCase() !== "hosts") {
      return {
        result: {
          kind: "output",
          lines: [
            "Usage: getent hosts HOSTNAME",
            "Example: getent hosts api.example.com",
          ],
        },
        state: next,
      };
    }
    return {
      result: {
        kind: "output",
        lines: formatGetent(next, tokens[2]!),
      },
      state: next,
    };
  }

  if (head === "dig") {
    if (tokens.length < 2) {
      return {
        result: {
          kind: "output",
          lines: ["Usage: dig NAME", "Example: dig api.example.com"],
        },
        state: next,
      };
    }
    return {
      result: {
        kind: "output",
        lines: formatDig(next, tokens[1]!),
      },
      state: next,
    };
  }

  if (head === "nslookup") {
    if (tokens.length < 2) {
      return {
        result: {
          kind: "output",
          lines: ["Usage: nslookup NAME", "Example: nslookup api.example.com"],
        },
        state: next,
      };
    }
    return {
      result: {
        kind: "output",
        lines: formatNslookup(next, tokens[1]!),
      },
      state: next,
    };
  }

  if (head === "ethtool") {
    if (tokens.length !== 2) {
      return {
        result: {
          kind: "output",
          lines: ["Usage: ethtool eth0"],
        },
        state: next,
      };
    }
    return {
      result: {
        kind: "output",
        lines: formatEthtool(next, tokens[1]!),
      },
      state: next,
    };
  }

  if (head === "resolvectl") {
    if (tokens[1] === "status" || tokens.length === 1) {
      return {
        result: { kind: "output", lines: formatResolvectl(next) },
        state: next,
      };
    }
    return {
      result: {
        kind: "output",
        lines: ["Usage: resolvectl status"],
      },
      state: next,
    };
  }

  return {
    result: { kind: "output", lines: [...UNSUPPORTED] },
    state: next,
  };
}
