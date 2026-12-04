"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import {
  buildSimulatedIncidentReport,
  REPORT_EVIDENCE_CATALOG,
  REPORT_NEXT_ACTION_OPTIONS,
  REPORT_ROOT_CAUSE_OPTIONS,
  type ReportEvidenceItem,
} from "@/lib/simulate-logs-and-performance-diagnosis";
import { cn } from "@/lib/utils";

function sortByTime(ids: readonly string[]): string[] {
  return [...ids].sort((a, b) => {
    const ea = REPORT_EVIDENCE_CATALOG.find((e) => e.id === a);
    const eb = REPORT_EVIDENCE_CATALOG.find((e) => e.id === b);
    return (ea?.time ?? "").localeCompare(eb?.time ?? "");
  });
}

export function LogsPerformanceReport() {
  const [selectedEvidence, setSelectedEvidence] = useState<string[]>([]);
  const [symptomIds, setSymptomIds] = useState<string[]>([]);
  const [rootCauseId, setRootCauseId] = useState<string | null>(null);
  const [nextActionId, setNextActionId] = useState<string | null>(null);
  const [summary, setSummary] = useState("");
  const [affectedService, setAffectedService] = useState("api-worker");
  const [timeRange, setTimeRange] = useState("13:15–13:23");
  const [reasoning, setReasoning] = useState("");
  const [showReport, setShowReport] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const chronological = useMemo(
    () => sortByTime(selectedEvidence),
    [selectedEvidence],
  );

  function toggleEvidence(item: ReportEvidenceItem) {
    setShowReport(false);
    setFeedback(null);
    setSelectedEvidence((prev) =>
      prev.includes(item.id)
        ? prev.filter((id) => id !== item.id)
        : [...prev, item.id],
    );
  }

  function toggleSymptom(id: string) {
    setShowReport(false);
    setFeedback(null);
    setSymptomIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function moveEvidence(id: string, direction: -1 | 1) {
    setShowReport(false);
    const ordered = sortByTime(selectedEvidence);
    const index = ordered.indexOf(id);
    if (index < 0) {
      return;
    }
    const swapWith = index + direction;
    if (swapWith < 0 || swapWith >= ordered.length) {
      return;
    }
    const next = [...ordered];
    const tmp = next[index]!;
    next[index] = next[swapWith]!;
    next[swapWith] = tmp;
    setSelectedEvidence(next);
  }

  function evaluateAndGenerate() {
    const likelyCauseSelected = selectedEvidence.some(
      (id) => REPORT_EVIDENCE_CATALOG.find((e) => e.id === id)?.isLikelyCause,
    );
    const hasSymptom = symptomIds.length > 0;
    const rootOk =
      REPORT_ROOT_CAUSE_OPTIONS.find((o) => o.id === rootCauseId)?.correct ===
      true;
    const nextOk =
      REPORT_NEXT_ACTION_OPTIONS.find((o) => o.id === nextActionId)?.correct ===
      true;

    const notes: string[] = [];
    if (!likelyCauseSelected) {
      notes.push(
        "Include the memory-pressure / OOM evidence when arguing that primary cause.",
      );
    }
    if (!hasSymptom) {
      notes.push(
        "Mark at least one performance symptom (for example latency or worker exit).",
      );
    }
    if (!rootOk) {
      notes.push("Revisit the suspected root cause against the timeline.");
    }
    if (!nextOk) {
      notes.push(
        "Prefer a next step that investigates memory consumers, not reboot-and-forget.",
      );
    }
    if (notes.length === 0) {
      notes.push(
        "Strong session report: evidence, symptoms, cause, and next action align with the fictional incident.",
      );
    }
    setFeedback(notes.join(" "));
    setShowReport(true);
  }

  const reportLines = buildSimulatedIncidentReport({
    summary,
    affectedService,
    timeRange,
    evidenceIds: chronological,
    symptomIds,
    rootCauseId,
    reasoning,
    nextActionId,
  });

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="space-y-1">
        <h3 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
          Incident investigation workspace
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Select evidence, arrange a timeline, mark symptoms, choose a suspected
          cause, explain your reasoning, and generate a session-only incident
          report. Nothing is stored on a server.
        </p>
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-semibold">
          1. Select relevant log evidence
        </h4>
        <ul className="space-y-2">
          {REPORT_EVIDENCE_CATALOG.map((item) => {
            const selected = selectedEvidence.includes(item.id);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => toggleEvidence(item)}
                  className={cn(
                    "w-full rounded-lg border p-3 text-left text-sm transition-colors",
                    selected
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/40",
                  )}
                >
                  <span className="font-mono text-xs">{item.time}</span>{" "}
                  <span className="text-xs uppercase">{item.severity}</span>{" "}
                  <span className="font-mono text-xs">{item.service}</span>
                  <p className="mt-1 text-sm">{item.message}</p>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-semibold">
          2–3. Investigation timeline (chronological)
        </h4>
        {chronological.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            Add evidence above to build a timeline.
          </p>
        ) : (
          <ol className="space-y-2">
            {chronological.map((id, index) => {
              const item = REPORT_EVIDENCE_CATALOG.find((e) => e.id === id)!;
              return (
                <li
                  key={id}
                  className="border-border flex flex-wrap items-center gap-2 rounded-lg border p-2 text-sm"
                >
                  <span className="text-muted-foreground font-mono text-xs">
                    {index + 1}.
                  </span>
                  <span className="font-mono text-xs">{item.time}</span>
                  <span className="flex-1 text-sm">
                    {item.service}: {item.message}
                  </span>
                  <div className="flex gap-1">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={index === 0}
                      onClick={() => moveEvidence(id, -1)}
                    >
                      Up
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={index === chronological.length - 1}
                      onClick={() => moveEvidence(id, 1)}
                    >
                      Down
                    </Button>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        <p className="text-muted-foreground text-xs">
          Default order follows timestamps. Use Up/Down if you want to emphasize
          investigative narrative order.
        </p>
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-semibold">
          4. Identify performance symptoms
        </h4>
        <p className="text-muted-foreground text-xs">
          Mark entries that represent symptoms (effects), not necessarily
          causes.
        </p>
        <div className="flex flex-wrap gap-2">
          {REPORT_EVIDENCE_CATALOG.filter((e) =>
            selectedEvidence.includes(e.id),
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleSymptom(item.id)}
              className={cn(
                "rounded-md border px-2 py-1 text-xs transition-colors",
                symptomIds.includes(item.id)
                  ? "border-amber-500/50 bg-amber-500/10"
                  : "border-border hover:bg-muted/40",
              )}
            >
              {item.time} {item.service}
              {item.isSymptom ? " · likely symptom" : ""}
            </button>
          ))}
          {selectedEvidence.length === 0 ? (
            <span className="text-muted-foreground text-sm">
              Select evidence first.
            </span>
          ) : null}
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-semibold">5. Suspected root cause</h4>
        <div className="space-y-2">
          {REPORT_ROOT_CAUSE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setRootCauseId(opt.id);
                setShowReport(false);
                setFeedback(null);
              }}
              className={cn(
                "w-full rounded-lg border p-3 text-left text-sm",
                rootCauseId === opt.id
                  ? "border-primary bg-primary/5"
                  : "border-border hover:bg-muted/40",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm sm:col-span-2">
          <span className="text-muted-foreground text-xs font-medium uppercase">
            Incident summary
          </span>
          <textarea
            value={summary}
            onChange={(e) => {
              setSummary(e.target.value);
              setShowReport(false);
            }}
            rows={3}
            className="border-border bg-background w-full rounded-md border px-2 py-1.5 text-sm"
            placeholder="Describe the fictional incident in your own words…"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground text-xs font-medium uppercase">
            Affected service
          </span>
          <input
            value={affectedService}
            onChange={(e) => {
              setAffectedService(e.target.value);
              setShowReport(false);
            }}
            className="border-border bg-background w-full rounded-md border px-2 py-1.5 text-sm"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-muted-foreground text-xs font-medium uppercase">
            Time range
          </span>
          <input
            value={timeRange}
            onChange={(e) => {
              setTimeRange(e.target.value);
              setShowReport(false);
            }}
            className="border-border bg-background w-full rounded-md border px-2 py-1.5 text-sm"
          />
        </label>
        <label className="space-y-1 text-sm sm:col-span-2">
          <span className="text-muted-foreground text-xs font-medium uppercase">
            6. Reasoning
          </span>
          <textarea
            value={reasoning}
            onChange={(e) => {
              setReasoning(e.target.value);
              setShowReport(false);
            }}
            rows={3}
            className="border-border bg-background w-full rounded-md border px-2 py-1.5 text-sm"
            placeholder="Why does the timeline support your suspected cause?"
          />
        </label>
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-semibold">
          7. Recommended next diagnostic step
        </h4>
        <div className="space-y-2">
          {REPORT_NEXT_ACTION_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setNextActionId(opt.id);
                setShowReport(false);
                setFeedback(null);
              }}
              className={cn(
                "w-full rounded-lg border p-3 text-left text-sm",
                nextActionId === opt.id
                  ? "border-primary bg-primary/5"
                  : "border-border hover:bg-muted/40",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <Button type="button" onClick={evaluateAndGenerate}>
        Generate incident report
      </Button>

      {feedback ? <Callout title="Coach feedback">{feedback}</Callout> : null}

      {showReport ? (
        <pre className="border-border bg-background overflow-x-auto rounded-lg border p-3 font-mono text-[0.7rem] leading-relaxed whitespace-pre-wrap">
          {reportLines.join("\n")}
        </pre>
      ) : null}
    </div>
  );
}
