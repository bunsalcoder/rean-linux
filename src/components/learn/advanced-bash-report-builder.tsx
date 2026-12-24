"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { cn } from "@/lib/utils";

type BlockId =
  | "configuration"
  | "inventory"
  | "function"
  | "loop"
  | "conditional"
  | "report";

type BuildingBlock = {
  id: BlockId;
  step: number;
  label: string;
  description: string;
};

const BLOCKS: readonly BuildingBlock[] = [
  {
    id: "configuration",
    step: 1,
    label: "Configuration",
    description: "Name the report and environment at the top of the script.",
  },
  {
    id: "inventory",
    step: 2,
    label: "Server inventory",
    description: "Keep the fictional server list in an array.",
  },
  {
    id: "function",
    step: 3,
    label: "Inspection function",
    description: "Inspect one server through a reusable function.",
  },
  {
    id: "loop",
    step: 4,
    label: "Loop",
    description: "Visit every server with a quoted array expansion.",
  },
  {
    id: "conditional",
    step: 5,
    label: "Conditional",
    description: "Skip empty names before calling the inspection function.",
  },
  {
    id: "report",
    step: 6,
    label: "Report output",
    description: "Print a clear summary after the inventory is processed.",
  },
] as const;

function buildScript(included: readonly BlockId[]): string {
  const has = (id: BlockId) => included.includes(id);
  const lines: string[] = [
    "#!/usr/bin/env bash",
    "",
    "# Illustrative report script — not executed",
    "",
  ];

  if (has("configuration")) {
    lines.push(
      "# Configuration",
      'REPORT_NAME="inventory-report"',
      'ENVIRONMENT="lab"',
      "",
    );
  } else {
    lines.push("# Add configuration to name the report", "");
  }

  if (has("inventory")) {
    lines.push("# Server inventory", 'servers=("web-01" "web-02" "db-01")', "");
  } else {
    lines.push("# Add a server inventory array", "");
  }

  if (has("function")) {
    lines.push(
      "inspect_server() {",
      '    local server_name="$1"',
      '    echo "Inspecting ${server_name} in ${ENVIRONMENT}"',
      "}",
      "",
    );
  } else {
    lines.push("# Add an inspection function", "");
  }

  lines.push("main() {");

  if (has("loop") && has("function")) {
    lines.push('    for server in "${servers[@]}"; do');
    if (has("conditional")) {
      lines.push('        if [[ -n "${server}" ]]; then');
      lines.push('            inspect_server "${server}"');
      lines.push("        fi");
    } else {
      lines.push('        inspect_server "${server}"');
    }
    lines.push("    done");
  } else if (has("function")) {
    lines.push("    # Add a loop to inspect every server");
    lines.push('    inspect_server "web-01"');
  } else {
    lines.push("    # Add a function and loop to inspect the inventory");
  }

  if (has("report")) {
    lines.push('    echo "${REPORT_NAME}: inspected ${#servers[@]} servers"');
  } else {
    lines.push("    # Add report output");
  }

  lines.push("}", "", 'main "$@"', "");
  return lines.join("\n");
}

export function AdvancedBashReportBuilder() {
  const [included, setIncluded] = useState<BlockId[]>([]);

  const nextBlock = BLOCKS[included.length] ?? null;
  const complete = included.length === BLOCKS.length;
  const script = useMemo(() => buildScript(included), [included]);

  function addNext() {
    if (!nextBlock) return;
    setIncluded((prev) => [...prev, nextBlock.id]);
  }

  function resetBuilder() {
    setIncluded([]);
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Build a report script
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Assemble the conceptual script from predefined building blocks. The
          generated text is for reading only — it is never executed.
        </p>
        <p className="text-muted-foreground text-sm">
          Blocks added: {included.length} / {BLOCKS.length}
        </p>
      </div>

      <ol className="space-y-2">
        {BLOCKS.map((block) => {
          const added = included.includes(block.id);
          const isNext = nextBlock?.id === block.id;
          return (
            <li
              key={block.id}
              className={cn(
                "border-border rounded-lg border px-3 py-2.5 text-sm",
                added && "border-primary/40 bg-primary/5",
                isNext && !added && "border-primary/30",
              )}
            >
              <p className="text-foreground font-medium">
                {block.step}. {block.label}
                {added ? " — added" : isNext ? " — next" : ""}
              </p>
              <p className="text-muted-foreground mt-1">{block.description}</p>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={!nextBlock} onClick={addNext}>
          {nextBlock ? `Add ${nextBlock.label}` : "All blocks added"}
        </Button>
        <Button type="button" variant="outline" onClick={resetBuilder}>
          Reset exercise
        </Button>
      </div>

      <CodeBlock
        code={script}
        language="bash"
        title="Generated illustrative script (not executed)"
      />

      {complete ? (
        <Callout title="How the pieces work together">
          <p>
            Configuration names the report. The array holds the inventory. The
            function inspects one server. The loop repeats that function. The
            conditional skips empty names. The final echo prints a useful
            summary. Reliable automation is this kind of organized, reviewable
            flow — not a one-off command that happened to work once.
          </p>
        </Callout>
      ) : (
        <Callout title="Keep going">
          <p>
            Add the next building block. You can inspect the growing script at
            any time, then reset and rebuild it.
          </p>
        </Callout>
      )}
    </div>
  );
}
