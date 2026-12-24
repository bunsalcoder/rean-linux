"use client";

import { useMemo, useState } from "react";

import { Callout } from "@/components/learn/callout";
import {
  LessonTable,
  LessonTableBody,
  LessonTableCell,
  LessonTableCellPrimary,
  LessonTableHead,
  LessonTableHeaderCell,
  LessonTableRow,
} from "@/components/learn/lesson-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const DEFAULT_SCRIPT = "./report.sh";
const DEFAULT_ARGS = "production daily";
const MAX_LENGTH = 64;
const MAX_ARGS = 8;

function asPlainText(value: string, maxLength = MAX_LENGTH): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, "").slice(0, maxLength);
}

/** Split on whitespace only. Quotes and `$()` are kept as literal text. */
function splitPlainTokens(value: string): string[] {
  return value
    .trim()
    .split(/\s+/)
    .map((token) => asPlainText(token))
    .filter(Boolean)
    .slice(0, MAX_ARGS);
}

function displayValue(value: string | undefined): string {
  if (value === undefined || value === "") {
    return "(unset)";
  }
  return value;
}

export function AdvancedBashArgumentInspector() {
  const [scriptName, setScriptName] = useState(DEFAULT_SCRIPT);
  const [argumentLine, setArgumentLine] = useState(DEFAULT_ARGS);

  const inspection = useMemo(() => {
    const script = asPlainText(scriptName).trim() || DEFAULT_SCRIPT;
    const args = splitPlainTokens(argumentLine);
    const atValue = args.length === 0 ? "(none)" : args.join(" ");
    const starValue = atValue;

    return {
      script,
      args,
      rows: [
        { expression: "$0", value: script },
        { expression: "$1", value: displayValue(args[0]) },
        { expression: "$2", value: displayValue(args[1]) },
        { expression: "$3", value: displayValue(args[2]) },
        { expression: "$#", value: String(args.length) },
        {
          expression: '"$@"',
          value:
            args.length === 0
              ? "(no positional arguments)"
              : args.map((arg) => `"${arg}"`).join(" "),
        },
        {
          expression: '"$*"',
          value:
            args.length === 0
              ? '"" (one empty string)'
              : `"${starValue}" (arguments joined with a space)`,
        },
        { expression: "$@ (unquoted, display only)", value: atValue },
      ],
      commandPreview: [script, ...args].join(" "),
    };
  }, [scriptName, argumentLine]);

  function resetInspector() {
    setScriptName(DEFAULT_SCRIPT);
    setArgumentLine(DEFAULT_ARGS);
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Argument inspector
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Change the fictional script name and arguments. Values update
          immediately. Input is treated as plain text — this lab never runs a
          shell or expands expressions.
        </p>
      </div>

      <div className="border-border space-y-4 rounded-lg border p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="advanced-bash-script-name"
              className="text-foreground text-sm font-medium"
            >
              Script name ($0)
            </label>
            <Input
              id="advanced-bash-script-name"
              value={scriptName}
              maxLength={MAX_LENGTH}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) =>
                setScriptName(asPlainText(event.target.value))
              }
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="advanced-bash-argument-line"
              className="text-foreground text-sm font-medium"
            >
              Arguments (space-separated)
            </label>
            <Input
              id="advanced-bash-argument-line"
              value={argumentLine}
              maxLength={MAX_LENGTH * 2}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) =>
                setArgumentLine(asPlainText(event.target.value, MAX_LENGTH * 2))
              }
            />
          </div>
        </div>

        <p className="text-muted-foreground font-mono text-sm break-all">
          {inspection.commandPreview}
        </p>

        <LessonTable caption="Simulated positional parameters">
          <LessonTableHead>
            <LessonTableHeaderCell>Expression</LessonTableHeaderCell>
            <LessonTableHeaderCell>Simulated value</LessonTableHeaderCell>
          </LessonTableHead>
          <LessonTableBody>
            {inspection.rows.map((row) => (
              <LessonTableRow key={row.expression}>
                <LessonTableCellPrimary>
                  <code className="font-mono text-[0.875em]">
                    {row.expression}
                  </code>
                </LessonTableCellPrimary>
                <LessonTableCell>
                  <span className="font-mono text-[0.875em] break-all">
                    {row.value}
                  </span>
                </LessonTableCell>
              </LessonTableRow>
            ))}
          </LessonTableBody>
        </LessonTable>

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={resetInspector}>
            Reset inspector
          </Button>
        </div>
      </div>

      <Callout title="Plain-text only">
        <p>
          Tokens are split on spaces. Quotes, `$()`, and other shell syntax are
          displayed as characters — they are never evaluated. On a real system,
          quoting still matters; this inspector simply refuses to interpret
          input as a command.
        </p>
      </Callout>
    </div>
  );
}
