"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  createInitialNetPerfState,
  type NetPerfConditionId,
  type SimulatedNetPerfState,
} from "@/lib/simulate-network-performance";
import { cn } from "@/lib/utils";

type Option = {
  key: string;
  label: string;
};

type PracticeScenario = {
  id: string;
  title: string;
  conditionId: NetPerfConditionId;
  symptoms: string;
  evidence: readonly string[];
  questions: readonly string[];
  question: string;
  hint: string;
  options: readonly Option[];
  correct: string;
  feedbackCorrect: string;
  feedbackIncorrect: string;
  nextStep: string;
};

function metricLines(state: SimulatedNetPerfState): readonly string[] {
  return [
    `Interface ${state.iface.name}: ${state.iface.state} · ${state.iface.speedMbps}Mb/s ${state.iface.duplex} · MTU ${state.iface.mtu}`,
    `RX/TX ${state.iface.rxMbps}/${state.iface.txMbps} Mbps · util ${state.iface.utilPercent}%`,
    `Errors RX/TX ${state.iface.rxErrors}/${state.iface.txErrors} · drops ${state.iface.rxDropped}/${state.iface.txDropped}`,
    `Latency ${state.latencyMs} ms · jitter ${state.jitterMs} ms · loss ${state.packetLossPercent}%`,
    `Retransmits ${state.retransmits} · ESTAB ${state.sockets.established} · TIME_WAIT ${state.sockets.timeWait}`,
    `CLOSE_WAIT ${state.sockets.closeWait} · SYN_SENT ${state.sockets.synSent} · SYN_RECV ${state.sockets.synRecv}`,
    `DNS ${state.dnsMs} ms · App response ${state.appResponseMs} ms`,
    `CPU ${state.cpuUtilPercent}% · mem avail ${state.memAvailMiB} MiB · disk await ${state.diskAwaitMs} ms`,
  ];
}

const SCENARIOS: readonly PracticeScenario[] = [
  {
    id: "high-latency",
    title: "Investigation A — High Latency",
    conditionId: "high-latency",
    symptoms:
      "Users report API responses around 980 ms. Host CPU, memory, and disk dashboards look green.",
    evidence: [
      "Local gateway ping is ~0.7 ms; external RTT is ~240 ms.",
      "Packet loss is only 0.1%; interface util is low.",
      "DNS resolves in ~12 ms.",
      "Traceroute shows delay accumulating after the gateway.",
    ],
    questions: [
      "Is the host NIC saturated?",
      "Where does RTT become large?",
      "Would adding CPU cores help?",
    ],
    question: "What is the most likely source of the delay?",
    hint: "Compare LAN RTT to external RTT and check whether loss or util is high.",
    options: [
      {
        key: "A",
        label:
          "Path latency beyond the gateway (~240 ms RTT). Host resources and DNS are fine — investigate the upstream network path.",
      },
      {
        key: "B",
        label: "DNS is failing and every request waits for timeouts.",
      },
      {
        key: "C",
        label: "eth0 is saturated at 94% utilization.",
      },
      {
        key: "D",
        label: "Disk await is the bottleneck because app latency is high.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Healthy local RTT with elevated external RTT and calm host metrics points to path delay, not a local resource bottleneck.",
    feedbackIncorrect:
      "Focus on where latency appears. If LAN is fine and only distant hops are slow, the problem is the path — not DNS, disk, or a quiet NIC.",
    nextStep:
      "Next: map the slow hop with traceroute/tracepath evidence and engage the network path owner with RTT samples.",
  },
  {
    id: "packet-loss",
    title: "Investigation B — Packet Loss",
    conditionId: "packet-loss",
    symptoms:
      "Connectivity is intermittent. Sessions stall and recover. Users describe “random freezes.”",
    evidence: [
      "Packet loss ~3.8% toward external targets.",
      "TCP retransmit counter is 126.",
      "Interface shows elevated RX drops.",
      "Utilization is only ~12% — not congested.",
    ],
    questions: [
      "Does low utilization rule out a network problem?",
      "How do retransmits relate to loss?",
      "Are interface drops relevant?",
    ],
    question: "What best explains the intermittent stalls?",
    hint: "Loss forces retransmit timeouts even when the link is not full.",
    options: [
      {
        key: "A",
        label:
          "Packet loss and elevated retransmits (with interface drops) — TCP recovers slowly after lost segments.",
      },
      {
        key: "B",
        label:
          "DNS timeouts alone, because loss percentage is irrelevant to TCP.",
      },
      {
        key: "C",
        label:
          "CPU saturation — retransmits always mean the host is out of CPU.",
      },
      {
        key: "D",
        label:
          "MTU is 1500 so large packets cannot exist; ignore loss counters.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Loss drives retransmissions and stalls. Low utilization does not contradict a loss problem — congestion is only one cause of drops.",
    feedbackIncorrect:
      "When loss and retransmit counters rise together, TCP recovery cost explains intermittency. Utilization can still be low.",
    nextStep:
      "Next: isolate whether drops are local (ethtool/ip -s link) or on the path (ping/traceroute loss patterns).",
  },
  {
    id: "dns-slowdown",
    title: "Investigation C — DNS Slowdown",
    conditionId: "dns-slowdown",
    symptoms:
      "New connections take a long time to start. Once connected, transfers feel normal. Ping to IPs looks fine.",
    evidence: [
      "dig/nslookup query time ~480 ms.",
      "ping 8.8.8.8 RTT ~12 ms with 0% loss.",
      "Interface util ~6%; errors near zero.",
      "Several SYN-SENT entries appear while names resolve.",
    ],
    questions: [
      "Can the IP path be healthy while apps feel slow?",
      "What does elevated dig Query time mean?",
      "How is DNS failure different from slow DNS?",
    ],
    question: "What should you investigate first?",
    hint: "If IP connectivity is fine but connection setup is slow, check name resolution time.",
    options: [
      {
        key: "A",
        label:
          "DNS resolution delay (~480 ms). Direct IP connectivity is healthy — fix or bypass the slow resolver path.",
      },
      {
        key: "B",
        label: "Replace the NIC because util at 6% is dangerously low.",
      },
      {
        key: "C",
        label: "Increase MTU to 9000 to speed up DNS packets.",
      },
      {
        key: "D",
        label:
          "Ignore dig timings; only traceroute matters for connection setup.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Slow DNS delays connection establishment even when the data path is healthy. dig Query time is direct evidence.",
    feedbackIncorrect:
      "Separate DNS time from IP RTT. Healthy ping plus slow dig is the classic DNS slowdown pattern.",
    nextStep:
      "Next: inspect resolvectl status, test alternate resolvers conceptually, and check whether caching reduces repeated lookups.",
  },
  {
    id: "tcp-pressure",
    title: "Investigation D — TCP Connection Pressure",
    conditionId: "tcp-pressure",
    symptoms:
      "The server accepts new clients slowly. ss shows an unusual socket-state mix.",
    evidence: [
      "ESTABLISHED ~1860; TIME_WAIT ~4200.",
      "CLOSE_WAIT 86; SYN_RECV 120; SYN_SENT 40.",
      "Interface util ~28% — not saturated.",
      "Latency and loss are only mildly elevated.",
    ],
    questions: [
      "Are socket states proof of a single root cause?",
      "What does high TIME_WAIT suggest?",
      "Why might CLOSE_WAIT matter?",
    ],
    question: "What is the best reading of this evidence?",
    hint: "Treat socket states as clues about connection lifecycle pressure, not automatic proof of a cable fault.",
    options: [
      {
        key: "A",
        label:
          "Connection pressure: huge TIME_WAIT/ESTABLISHED plus elevated CLOSE_WAIT/SYN_RECV suggest churn and backlog stress — investigate the app’s accept/close behavior.",
      },
      {
        key: "B",
        label:
          "The uplink is hard-down because TIME_WAIT means the network is offline.",
      },
      {
        key: "C",
        label:
          "DNS is broken; socket states never relate to application behavior.",
      },
      {
        key: "D",
        label:
          "Packet loss of 0.2% alone fully explains thousands of TIME_WAIT entries.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Socket-state distribution is a diagnostic clue for connection lifecycle and backlog pressure. The NIC is not saturated here.",
    feedbackIncorrect:
      "High TIME_WAIT/CLOSE_WAIT/SYN_* counts with moderate util point to connection handling, not a dead link.",
    nextStep:
      "Next: correlate with application accept queues, client churn, and whether CLOSE_WAIT indicates the local app is not closing sockets.",
  },
  {
    id: "congestion",
    title: "Investigation E — Network Congestion",
    conditionId: "congestion",
    symptoms:
      "Throughput is high, latency rises under load, and some packets are dropped.",
    evidence: [
      "Interface util ~94% of 1 Gbps.",
      "RX/TX ~780/620 Mbps.",
      "Latency ~68 ms with 1.4% loss; retransmits 74.",
      "Drops appear on the interface counters.",
    ],
    questions: [
      "How do you tell congestion from pure path delay?",
      "Why do drops appear near capacity?",
      "Is bandwidth the same as throughput?",
    ],
    question: "Which conclusion fits the evidence?",
    hint: "Congestion shows high util near link speed plus rising latency/drops under load.",
    options: [
      {
        key: "A",
        label:
          "Network congestion: throughput approaches interface capacity, latency and drops rise together — capacity or traffic shaping needs attention.",
      },
      {
        key: "B",
        label: "Healthy baseline — 94% util is ideal and never causes delay.",
      },
      {
        key: "C",
        label: "DNS alone explains 94% NIC utilization.",
      },
      {
        key: "D",
        label: "MTU must be wrong because utilization is high.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Near-capacity utilization with rising latency, loss, and drops is the congestion signature.",
    feedbackIncorrect:
      "When util nears link speed and latency/drops rise, treat it as congestion — not DNS or a healthy quiet baseline.",
    nextStep:
      "Next: identify top talkers, check whether the workload is expected, and consider capacity, QoS, or rate limiting.",
  },
  {
    id: "mtu-issue",
    title: "Investigation F — MTU-Related Problem",
    conditionId: "mtu-issue",
    symptoms:
      "Small requests succeed. Larger uploads/downloads stall or fail. Ordinary ping still works.",
    evidence: [
      "Small ICMP probes succeed with low loss.",
      "Larger transfers stall; retransmits rise to 36.",
      "tracepath conceptually reports a lower path MTU than eth0.",
      "DNS and interface speed/duplex look normal.",
    ],
    questions: [
      "Why can ping succeed while large transfers fail?",
      "What is the conceptual role of path MTU?",
      "Does this prove the NIC is down?",
    ],
    question: "What conceptual diagnosis fits?",
    hint: "Think about packet size: small frames pass; oversized frames may be dropped without useful ICMP.",
    options: [
      {
        key: "A",
        label:
          "Path MTU / fragmentation issue: small packets work, large transfers stall — investigate path MTU mismatch conceptually (no real PMTUD test needed here).",
      },
      {
        key: "B",
        label: "The interface is DOWN; ignore successful small pings.",
      },
      {
        key: "C",
        label: "Only DNS failure can cause size-dependent transfer problems.",
      },
      {
        key: "D",
        label: "High CPU util is required before MTU problems can appear.",
      },
    ],
    correct: "A",
    feedbackCorrect:
      "Correct. Size-dependent failure with healthy small probes is the classic MTU/blackhole teaching pattern.",
    feedbackIncorrect:
      "If small packets succeed and large transfers stall, think packet size / path MTU — not a fully down interface.",
    nextStep:
      "Next: compare local MTU with path MTU evidence (tracepath in this lab) and review tunnel/VPN overhead conceptually.",
  },
] as const;

export function NetworkPerformancePractice() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);

  const scenario = SCENARIOS[index]!;
  const state = createInitialNetPerfState(scenario.conditionId);
  const isCorrect = selected === scenario.correct;

  function goTo(i: number) {
    setIndex(i);
    setSelected(null);
    setSubmitted(false);
    setHintOpen(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {SCENARIOS.map((s, i) => (
          <Button
            key={s.id}
            variant={index === i ? "default" : "outline"}
            size="sm"
            onClick={() => goTo(i)}
          >
            {String.fromCharCode(65 + i)}
          </Button>
        ))}
      </div>

      <div className="border-border bg-muted/40 space-y-3 rounded-lg border p-4">
        <p className="text-foreground text-sm font-semibold">
          {scenario.title}
        </p>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {scenario.symptoms}
        </p>
        <div>
          <p className="text-foreground text-xs font-semibold tracking-wide uppercase">
            Evidence
          </p>
          <ul className="text-muted-foreground mt-1 list-disc space-y-1 pl-5 text-sm">
            {scenario.evidence.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-foreground text-xs font-semibold tracking-wide uppercase">
            Guiding questions
          </p>
          <ul className="text-muted-foreground mt-1 list-disc space-y-1 pl-5 text-sm">
            {scenario.questions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-border bg-background overflow-hidden rounded-lg border">
        <div className="border-border border-b px-3 py-2">
          <p className="text-foreground text-sm font-medium">
            Simulated metric snapshot
          </p>
        </div>
        <pre className="text-muted-foreground overflow-x-auto p-3 font-mono text-xs leading-relaxed">
          {metricLines(state).join("\n")}
        </pre>
      </div>

      <div className="space-y-3">
        <p className="text-foreground text-sm font-semibold">
          {scenario.question}
        </p>
        <div className="space-y-2">
          {scenario.options.map((opt) => (
            <button
              key={opt.key}
              onClick={() => {
                if (!submitted) setSelected(opt.key);
              }}
              className={cn(
                "w-full rounded-lg border p-3 text-left text-sm transition-colors",
                !submitted && "hover:bg-muted/60 cursor-pointer",
                !submitted &&
                  selected === opt.key &&
                  "border-primary bg-primary/5",
                !submitted && selected !== opt.key && "border-border",
                submitted &&
                  opt.key === scenario.correct &&
                  "border-primary bg-primary/10",
                submitted &&
                  selected === opt.key &&
                  opt.key !== scenario.correct &&
                  "border-destructive bg-destructive/10",
                submitted &&
                  selected !== opt.key &&
                  opt.key !== scenario.correct &&
                  "border-border opacity-60",
              )}
            >
              <span className="text-muted-foreground font-mono text-xs">
                {opt.key}.{" "}
              </span>
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {!submitted ? (
            <>
              <Button
                size="sm"
                disabled={!selected}
                onClick={() => setSubmitted(true)}
              >
                Check answer
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setHintOpen((v) => !v)}
              >
                {hintOpen ? "Hide hint" : "Show hint"}
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => goTo(Math.min(index + 1, SCENARIOS.length - 1))}
              disabled={index >= SCENARIOS.length - 1}
            >
              Next investigation
            </Button>
          )}
        </div>

        {hintOpen && !submitted && (
          <p className="text-muted-foreground text-sm">{scenario.hint}</p>
        )}

        {submitted && (
          <div
            className={cn(
              "space-y-2 rounded-lg border p-4",
              isCorrect
                ? "border-primary/40 bg-primary/5"
                : "border-destructive/40 bg-destructive/5",
            )}
          >
            <p
              className={cn(
                "text-sm font-medium",
                isCorrect ? "text-primary" : "text-destructive",
              )}
            >
              {isCorrect ? "Correct" : "Not quite"}
            </p>
            <p className="text-muted-foreground text-sm">
              {isCorrect
                ? scenario.feedbackCorrect
                : scenario.feedbackIncorrect}
            </p>
            <p className="text-foreground text-sm">
              <span className="font-medium">Recommended next step: </span>
              {scenario.nextStep}
            </p>
          </div>
        )}
      </div>

      <Callout title="Simulated investigations">
        Situations, metrics, and feedback are fictional teaching data. Answers
        stay hidden until you submit.
      </Callout>
    </div>
  );
}
