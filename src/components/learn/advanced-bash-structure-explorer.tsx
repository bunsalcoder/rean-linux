"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { cn } from "@/lib/utils";

type PartId = "shebang" | "configuration" | "functions" | "main" | "entry";

type ScriptPart = {
  id: PartId;
  label: string;
  purpose: string;
  why: string;
  snippet: string;
};

const PARTS: readonly ScriptPart[] = [
  {
    id: "shebang",
    label: "Shebang",
    purpose:
      "The first line tells the system which interpreter should run the file when the script is launched by path.",
    why: "A portable shebang such as `#!/usr/bin/env bash` selects Bash from the environment instead of assuming one fixed path.",
    snippet: "#!/usr/bin/env bash",
  },
  {
    id: "configuration",
    label: "Configuration",
    purpose:
      "Named values such as report titles and environment labels live near the top so later logic can reuse them.",
    why: "Separating configuration from logic makes the script easier to adapt without rewriting functions.",
    snippet: `# Configuration
REPORT_NAME="inventory-report"
ENVIRONMENT="lab"`,
  },
  {
    id: "functions",
    label: "Functions",
    purpose:
      "Reusable blocks of logic that can be called with arguments. They keep repeated work in one place.",
    why: "A small function such as inspect_server can be tested and reused by the main flow.",
    snippet: `inspect_server() {
    local server_name="$1"
    echo "Inspecting \${server_name}"
}`,
  },
  {
    id: "main",
    label: "Main function",
    purpose:
      "The main function coordinates the script: read configuration, call helpers, and produce the report.",
    why: "Keeping orchestration in main() makes the execution path easy to follow.",
    snippet: `main() {
    echo "Starting \${REPORT_NAME} (\${ENVIRONMENT})"
    inspect_server "web-01"
}`,
  },
  {
    id: "entry",
    label: "Entry point",
    purpose:
      'The last line starts the script by calling main with the original arguments: `main "$@"`.',
    why: 'Passing `"$@"` preserves each argument. The entry point is the single place that begins execution.',
    snippet: 'main "$@"',
  },
] as const;

const FULL_SCRIPT = `#!/usr/bin/env bash

# Configuration
REPORT_NAME="inventory-report"
ENVIRONMENT="lab"

inspect_server() {
    local server_name="$1"
    echo "Inspecting \${server_name}"
}

main() {
    echo "Starting \${REPORT_NAME} (\${ENVIRONMENT})"
    inspect_server "web-01"
}

main "$@"`;

export function AdvancedBashStructureExplorer() {
  const [selectedId, setSelectedId] = useState<PartId>("shebang");
  const selected = PARTS.find((part) => part.id === selectedId) ?? PARTS[0]!;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Script structure explorer
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Select each part of the sample script to see its purpose. This is an
          illustration — the script is not executed.
        </p>
      </div>

      <ol
        className="flex flex-wrap gap-2"
        aria-label="Bash script structure parts"
      >
        {PARTS.map((part, index) => {
          const isSelected = part.id === selectedId;
          return (
            <li key={part.id}>
              <Button
                type="button"
                size="sm"
                variant={isSelected ? "default" : "outline"}
                aria-current={isSelected ? "true" : undefined}
                onClick={() => setSelectedId(part.id)}
                className={cn(isSelected && "shadow-sm")}
              >
                <span className="font-mono text-[0.7rem] opacity-80">
                  {index + 1}.
                </span>{" "}
                {part.label}
              </Button>
            </li>
          );
        })}
      </ol>

      <div className="border-border space-y-4 rounded-lg border p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-foreground font-heading text-base font-semibold tracking-tight sm:text-lg">
            {selected.label}
          </h4>
          <p className="text-muted-foreground text-xs tracking-wide uppercase">
            Script part
          </p>
        </div>
        <p className="text-sm leading-relaxed">{selected.purpose}</p>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {selected.why}
        </p>
        <CodeBlock
          code={selected.snippet}
          language="bash"
          title={`${selected.label} example`}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={PARTS.findIndex((part) => part.id === selectedId) <= 0}
            onClick={() => {
              const index = PARTS.findIndex((part) => part.id === selectedId);
              const prev = PARTS[index - 1];
              if (prev) setSelectedId(prev.id);
            }}
          >
            Previous part
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={
              PARTS.findIndex((part) => part.id === selectedId) >=
              PARTS.length - 1
            }
            onClick={() => {
              const index = PARTS.findIndex((part) => part.id === selectedId);
              const next = PARTS[index + 1];
              if (next) setSelectedId(next.id);
            }}
          >
            Next part
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSelectedId("shebang")}
          >
            Reset explorer
          </Button>
        </div>
      </div>

      <CodeBlock
        code={FULL_SCRIPT}
        language="bash"
        title="Complete sample script (not executed)"
      />

      <Callout title="Why this layout helps">
        <p>
          Reusable functions stay separate from the main execution flow. A
          reader can scan configuration, helpers, and the entry point without
          hunting through one long list of commands.
        </p>
      </Callout>
    </div>
  );
}
