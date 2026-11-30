import type { Lesson } from "@/types/lesson";

export const networkPerformanceLesson = {
  slug: "network-performance",
  level: "performance",
  levelNumber: "05",
  difficulty: "Advanced",
  readingTime: "25–30 min read",
  title: "Network Performance Troubleshooting",
  description:
    "Diagnose latency, packet loss, throughput, DNS delay, and TCP connection pressure using interface statistics and safe simulated network tools.",
  seoTitle:
    "Network Performance Troubleshooting — Linux Performance | Rean Linux",
  seoDescription:
    "Learn Linux network performance troubleshooting: latency, bandwidth vs throughput, jitter, packet loss, TCP sockets, DNS delay, MTU concepts, and a systematic workflow — in fictional simulations only.",
  breadcrumb: [
    { label: "Learn", href: "/learn" },
    {
      label: "Linux Performance and Troubleshooting",
      href: "/learn/performance",
    },
    { label: "Network Performance Troubleshooting" },
  ],
  intro: [
    {
      type: "paragraph",
      text: "After [System Load and Resource Bottlenecks](/learn/performance/system-load-and-bottlenecks), this lesson focuses on **network performance** — latency, bandwidth versus throughput, jitter, packet loss, interface counters, TCP socket states, DNS delay, and MTU concepts. You will practice correlating those signals with CPU, memory, disk, and application response time.",
    },
    {
      type: "callout",
      title: "Learning safety",
      text: "Everything here is **simulated**. The app never reads your real network interfaces, never opens sockets, never sends ICMP, never runs traceroute, never queries real DNS, and never changes host networking. All metrics, topology highlights, and terminal outputs are fictional in-memory data for education only.",
    },
  ],
  sections: [
    {
      id: "fundamentals",
      title: "Network Performance Fundamentals",
      blocks: [
        {
          type: "paragraph",
          text: "Network performance is not a single number. Applications feel **latency**, **jitter**, **loss**, and **effective throughput** differently. A path can have huge bandwidth and still feel slow if every round-trip takes hundreds of milliseconds.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Latency / RTT",
              description:
                "How long a signal takes to travel and return. Round-trip time (RTT) is what `ping` reports. Chatty protocols amplify latency because they wait for many round-trips.",
            },
            {
              term: "Bandwidth vs throughput",
              description:
                "Bandwidth is the link’s capacity (for example 1 Gbps). Throughput is how much data you actually move per second. Throughput ≤ capacity, and congestion, loss, or app limits often keep it lower.",
            },
            {
              term: "Jitter",
              description:
                "Variation in latency over time. Even a moderate average RTT feels bad if some packets arrive quickly and others are delayed.",
            },
            {
              term: "Packet loss & retransmissions",
              description:
                "Lost packets force TCP to retransmit and often reduce congestion windows. Small loss percentages can cause large user-visible stalls.",
            },
            {
              term: "Congestion",
              description:
                "Demand approaching capacity. Queues grow, latency rises, drops appear, and throughput becomes unstable under load.",
            },
            {
              term: "TCP handshake & connection setup",
              description:
                "New connections pay SYN/SYN-ACK/ACK cost (plus TLS and DNS). Setup delay is separate from steady-state transfer speed.",
            },
            {
              term: "DNS resolution time",
              description:
                "Name lookup before many connections start. Slow DNS makes “connect” feel slow even when the IP path is fine.",
            },
            {
              term: "Upload vs download",
              description:
                "Asymmetric paths and different queueing mean one direction can be healthy while the other is saturated or lossy.",
            },
          ],
        },
        {
          type: "table",
          caption: "How metrics show up in applications",
          headers: ["Metric", "User-visible effect", "Example"],
          rows: [
            [
              "High RTT",
              "Every interactive step feels sluggish",
              "API calls wait ~240 ms per remote hop even with idle CPUs",
            ],
            [
              "Low throughput",
              "Large downloads crawl",
              "Backup to object storage finishes overnight instead of in minutes",
            ],
            [
              "High jitter",
              "Uneven responsiveness / media glitches",
              "SSH typing “stutters”; video buffers irregularly",
            ],
            [
              "Packet loss",
              "Stalls, retries, timeouts",
              "Page loads hang then suddenly continue after retransmit",
            ],
            [
              "Slow DNS",
              "First connection is slow; later reuse may be fine",
              "Cold requests take 500 ms before any HTTP bytes",
            ],
          ],
        },
        {
          type: "callout",
          title: "Congestion vs application or server bottlenecks",
          text: "If CPU, memory, and disk on the host look calm but RTT/loss/util scream, think **network path**. If the path looks healthy and the app waits on a database socket, think **dependency**. If only this host’s NIC shows errors, think **local interface**. Do not optimize the wrong layer.",
        },
      ],
    },
    {
      id: "interfaces",
      title: "Network Interfaces and Statistics",
      blocks: [
        {
          type: "paragraph",
          text: "Interface counters from `ip -s link` and `ethtool` show whether the NIC itself is healthy and how hard it is working. Learn the suspicious patterns before you blame the distant internet.",
        },
        {
          type: "table",
          caption: "Interface counter cheat sheet",
          headers: ["Counter / field", "Meaning", "Suspicious pattern"],
          rows: [
            [
              "RX/TX bytes & packets",
              "Volume of traffic",
              "Sudden spike correlated with latency rise",
            ],
            [
              "Errors",
              "Frames failed checksum / hardware issues",
              "Climbing RX errors with modest util",
            ],
            [
              "Dropped",
              "Packets discarded (queue/buffer/policy)",
              "Drops rising near saturation or driver pressure",
            ],
            [
              "Speed / duplex",
              "Negotiated link mode",
              "Unexpected 100 Mb/s or half duplex on a “1G” port",
            ],
            [
              "Utilization",
              "Throughput relative to speed",
              "Sustained >80–90% with rising RTT/drops",
            ],
            [
              "MTU",
              "Max frame size locally",
              "Local MTU disagrees with path MTU expectations",
            ],
          ],
        },
        {
          type: "paragraph",
          text: "**MTU and fragmentation (conceptual):** frames larger than a hop’s MTU must be fragmented or dropped. If small probes succeed and large transfers stall, suspect path MTU problems — especially when ICMP “fragmentation needed” messages are filtered (a classic blackhole pattern). This lesson teaches the idea; it never runs real PMTUD tests.",
        },
      ],
    },
    {
      id: "tcp-sockets",
      title: "TCP and Socket Performance",
      blocks: [
        {
          type: "paragraph",
          text: "TCP connections move through states. `ss` lets you see listening sockets, established sessions, and leftovers like TIME_WAIT. States are **clues**, not automatic proof of a fault.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "LISTEN",
              description: "Server socket waiting for new clients.",
            },
            {
              term: "ESTABLISHED",
              description: "Active connected session exchanging data.",
            },
            {
              term: "SYN_SENT / SYN_RECV",
              description:
                "Handshake in progress. Many SYN_SENT can mean outbound connect delays; many SYN_RECV can hint at backlog pressure or floods.",
            },
            {
              term: "TIME_WAIT",
              description:
                "Local side closed a connection and is waiting out the 2MSL period. Lots of TIME_WAIT often means high connection churn.",
            },
            {
              term: "CLOSE_WAIT",
              description:
                "Remote closed; local application has not finished closing. Elevated CLOSE_WAIT often points at application close-path bugs.",
            },
            {
              term: "Connection backlog",
              description:
                "Queue of pending handshakes/accepts. When overwhelmed, new clients stall even if CPU looks free.",
            },
            {
              term: "Retransmissions & timeouts",
              description:
                "TCP recovers from loss by retransmitting. High retransmit counts usually track loss or severe congestion.",
            },
          ],
        },
        {
          type: "callout",
          title: "Connection exhaustion symptoms",
          text: "Huge ESTABLISHED/TIME_WAIT tables, rising SYN_RECV, accept latency, and app timeouts can appear while the NIC still has spare bandwidth. Correlate `ss -s` / `ss -tan` with util and loss before concluding “network is full.”",
        },
      ],
    },
    {
      id: "dns",
      title: "DNS Performance",
      blocks: [
        {
          type: "paragraph",
          text: "DNS turns names into addresses. Clients query a **resolver** (often via `resolvectl` / stub resolver). Responses may be **cached**. Slow or failed DNS is a different failure mode from “the internet path is down.”",
        },
        {
          type: "table",
          caption: "DNS troubleshooting distinctions",
          headers: ["Observation", "Likely meaning", "Next check"],
          rows: [
            [
              "Ping to IP works; dig is slow",
              "Resolver delay / cache miss pain",
              "`dig`, `nslookup`, `resolvectl status`",
            ],
            [
              "Ping to IP works; dig fails",
              "DNS failure, not general L3 down",
              "Resolver config and reachability to DNS server",
            ],
            [
              "Ping to IP fails; dig irrelevant",
              "Connectivity / routing problem first",
              "`ip route`, `ping` gateway, traceroute",
            ],
            [
              "Only cold connections slow",
              "DNS + handshake cost on first use",
              "Measure dig Query time vs reused keep-alives",
            ],
          ],
        },
      ],
    },
    {
      id: "workflow",
      title: "Network Troubleshooting Workflow",
      blocks: [
        {
          type: "paragraph",
          text: "Use a systematic order so you do not optimize the wrong layer:",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Establish the affected scope (one host, one path, one dependency, or many clients).",
            "Check interface status and counters (`ip link`, `ip -s link`, `ethtool`).",
            "Inspect IP configuration and routes (`ip addr`, `ip route`).",
            "Check connectivity and latency (`ping`, `traceroute`).",
            "Investigate packet loss and retransmissions (ping loss, interface drops, `ss` retransmit clues).",
            "Inspect DNS resolution (`dig`, `nslookup`, `getent hosts`, `resolvectl status`).",
            "Inspect socket states and connection counts (`ss -s`, `ss -tuln`, `ss -tan`).",
            "Compare network metrics with application response times.",
            "Identify the likely bottleneck (path, NIC, DNS, sockets, or dependency).",
            "Recommend the next diagnostic action — then verify after any change.",
          ],
        },
        {
          type: "callout",
          title: "Correlate across resources",
          text: "Always glance at CPU, memory, and disk while you work. A “network” ticket is sometimes a saturated disk making the app appear hung on sockets — or a slow database dependency with a perfectly healthy WAN path.",
        },
      ],
    },
    {
      id: "knowledge-check-mid",
      title: "Knowledge Check",
      blocks: [
        {
          type: "paragraph",
          text: "Confirm latency vs bandwidth, throughput vs capacity, jitter/loss, sockets, and DNS before the labs.",
        },
        {
          type: "exercise",
          id: "network-performance-knowledge-check",
        },
      ],
    },
    {
      id: "commands-reference",
      title: "Commands Reference",
      blocks: [
        {
          type: "table",
          caption: "Commands in this lesson's terminal lab",
          headers: ["Command", "What it shows", "Key signals"],
          rows: [
            ["`ip link`", "Interface state and MTU", "UP/DOWN, MTU"],
            ["`ip addr`", "Addresses on interfaces", "Host IP, scope"],
            ["`ip route`", "Routing table", "Default gateway"],
            [
              "`ip -s link`",
              "Interface counters",
              "bytes, packets, errors, drops",
            ],
            ["`ss -s`", "Socket summary", "estab, timewait, synrecv"],
            ["`ss -tuln`", "Listening sockets", "ports in LISTEN"],
            ["`ss -tan`", "TCP connections", "states, peers"],
            ["`ping`", "Simulated RTT / loss", "latency, packet loss %"],
            ["`traceroute`", "Simulated hop path", "where delay grows"],
            ["`tracepath`", "Simulated path MTU hints", "pmtu changes"],
            ["`getent hosts`", "Name → address lookup", "resolution success"],
            ["`dig` / `nslookup`", "DNS query timing", "Query time msec"],
            ["`ethtool eth0`", "NIC speed/duplex/errors", "link mode, errors"],
            [
              "`resolvectl status`",
              "Resolver configuration",
              "DNS servers, scopes",
            ],
          ],
        },
      ],
    },
    {
      id: "dashboard",
      title: "Network Performance Dashboard",
      blocks: [
        {
          type: "paragraph",
          text: "Switch among ten simulated scenarios. Metrics, topology highlights, and the embedded terminal stay consistent with the selected condition.",
        },
        {
          type: "exercise",
          id: "network-performance-dashboard",
        },
      ],
    },
    {
      id: "terminal-lab",
      title: "Terminal Practice",
      blocks: [
        {
          type: "paragraph",
          text: "Practice the network commands against the simulated healthy baseline. Switch scenarios in the dashboard above for abnormal outputs — everything here stays fictional and deterministic.",
        },
        {
          type: "terminal",
          preset: "network-performance",
          suggestions: [
            { command: "ip -s link", label: "ip -s link" },
            { command: "ping 8.8.8.8", label: "ping 8.8.8.8" },
            { command: "traceroute 8.8.8.8", label: "traceroute" },
            { command: "dig api.example.com", label: "dig" },
            { command: "ss -tan", label: "ss -tan" },
            { command: "ethtool eth0", label: "ethtool eth0" },
            { command: "help", label: "help" },
          ],
          suggestionsLabel: "Try a command",
        },
      ],
    },
    {
      id: "investigation-lab",
      title: "Investigation Lab",
      blocks: [
        {
          type: "paragraph",
          text: "Work through six guided investigations covering latency, loss, DNS, TCP pressure, congestion, and MTU concepts.",
        },
        {
          type: "exercise",
          id: "network-performance-practice",
        },
      ],
    },
    {
      id: "timeline",
      title: "Timeline and Correlation",
      blocks: [
        {
          type: "paragraph",
          text: "Compare latency, packet loss, throughput, retransmits, DNS time, and app response over predefined incidents. Avoid conclusions from a single sample.",
        },
        {
          type: "exercise",
          id: "network-performance-timeline",
        },
      ],
    },
    {
      id: "final-investigation",
      title: "Final Investigation",
      blocks: [
        {
          type: "paragraph",
          text: "Inspect topology, run simulated commands, interpret mixed evidence, identify the problem class, and recommend the next diagnostic step.",
        },
        {
          type: "exercise",
          id: "network-performance-assessment",
        },
      ],
    },
    {
      id: "knowledge-check",
      title: "Quiz",
      blocks: [
        {
          type: "paragraph",
          text: "Test latency vs bandwidth, throughput vs capacity, jitter/loss, sockets, DNS, interface errors, MTU concepts, and command choice.",
        },
        {
          type: "exercise",
          id: "network-performance-quiz",
        },
      ],
    },
    {
      id: "summary",
      title: "Summary",
      blocks: [
        {
          type: "list",
          ordered: false,
          items: [
            "**Latency ≠ bandwidth.** Fat pipes can still feel slow with high RTT.",
            "**Throughput ≤ capacity.** Near-capacity util plus rising delay/drops means congestion.",
            "**Loss drives retransmits.** Small loss percentages can dominate user experience.",
            "**Socket states are clues.** TIME_WAIT/CLOSE_WAIT/SYN_* need correlation, not panic.",
            "**DNS is separate from L3.** Fast ping + slow dig points at the resolver.",
            "**Interface errors/drops** can be local even when the path looks fine.",
            "**MTU issues** often look size-dependent: small works, large stalls.",
            "**Systematic workflow + timelines** beat single-metric guesses.",
          ],
        },
        {
          type: "callout",
          title: "What comes next",
          text: "The next lesson, **System Logs and Performance Diagnosis**, is coming soon at `/learn/performance/logs-and-performance-diagnosis`. It connects performance symptoms to journal and kernel evidence.",
        },
      ],
    },
  ],
  navigation: {
    previous: {
      label: "System Load and Resource Bottlenecks",
      href: "/learn/performance/system-load-and-bottlenecks",
    },
    next: {
      label: "System Logs and Performance Diagnosis",
      href: "/learn/performance/logs-and-performance-diagnosis",
      unavailable: true,
    },
  },
} as const satisfies Lesson;
