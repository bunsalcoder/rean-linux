import type { Lesson } from "@/types/lesson";

export const advancedBashScriptingLesson = {
  slug: "advanced-bash-scripting",
  level: "automation",
  levelNumber: "06",
  difficulty: "Advanced",
  readingTime: "30–40 min read",
  title: "Advanced Bash Scripting",
  description:
    "Design maintainable Bash scripts with clear structure, variables, arguments, functions, arrays, conditionals, and loops — in a frontend-only lab.",
  seoTitle: "Advanced Bash Scripting — Linux Automation | Rean Linux",
  seoDescription:
    "Learn advanced Bash scripting: script structure, quoting, positional arguments, functions, arrays, conditionals, loops, and maintainable automation — all simulated.",
  breadcrumb: [
    { label: "Learn", href: "/learn" },
    {
      label: "Linux Automation and DevOps Fundamentals",
      href: "/learn/automation",
    },
    { label: "Advanced Bash Scripting" },
  ],
  navigation: {
    previous: {
      label: "Automation Fundamentals",
      href: "/learn/automation/fundamentals",
    },
    next: {
      label: "Bash Error Handling and Reliability",
      href: "/learn/automation/bash-error-handling",
    },
  },
  intro: [
    {
      type: "paragraph",
      text: "In [Automation Fundamentals](/learn/automation/fundamentals) you learned when a task is ready to automate. This lesson shows how to **design Bash scripts** that stay readable when they grow: structure, quoting, arguments, functions, arrays, and control flow.",
    },
    {
      type: "callout",
      title: "Learning safety",
      text: "Everything here is **simulated**. The app never runs a real shell, never executes Bash scripts, never reads your files or environment, and never interprets the text you type as a command.",
    },
  ],
  sections: [
    {
      id: "script-structure",
      title: "Bash script structure",
      blocks: [
        {
          type: "paragraph",
          text: "A maintainable Bash script is more than a pile of commands. Readers — including future you — should be able to see how the file is organized.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Shebang",
              description:
                "The first line, such as `#!/usr/bin/env bash`, names the interpreter that should run the file.",
            },
            {
              term: "Comments",
              description:
                "Lines that start with `#` explain intent. Use them for non-obvious decisions, not to restate every command.",
            },
            {
              term: "Variables",
              description:
                "Named values hold configuration, arguments, and intermediate results.",
            },
            {
              term: "Functions",
              description:
                "Reusable blocks of logic that can accept parameters and be called from more than one place.",
            },
            {
              term: "Main execution flow",
              description:
                "The path that actually starts the work — often a `main` function plus a single entry-point call.",
            },
            {
              term: "Exit status",
              description:
                "A numeric result: `0` usually means success; a non-zero value means the script or a command failed.",
            },
          ],
        },
        {
          type: "code",
          language: "bash",
          title: "Readable script layout",
          code: `#!/usr/bin/env bash

# Example: fictional system report

REPORT_NAME="daily-report"

generate_report() {
    echo "Generating \${REPORT_NAME}"
}

main() {
    generate_report
}

main "$@"`,
        },
        {
          type: "list",
          items: [
            "`#!/usr/bin/env bash` selects Bash from the environment.",
            "`REPORT_NAME` is configuration kept near the top.",
            "`generate_report` is reusable logic with a clear name.",
            "`main` coordinates the work instead of mixing it with helper definitions.",
            '`main "$@"` is the entry point and forwards the original arguments.',
          ],
        },
        {
          type: "callout",
          title: "Separate helpers from the main flow",
          text: "When functions stay small and `main` only orchestrates them, you can change one behavior without rereading the entire file. A script that “works once” as a linear command dump is harder to reuse safely.",
        },
        {
          type: "exercise",
          id: "advanced-bash-structure-explorer",
        },
      ],
    },
    {
      id: "variables-and-quoting",
      title: "Variables and quoting",
      blocks: [
        {
          type: "paragraph",
          text: "Bash variables are assigned **without spaces** around `=`. You read them with `$name` or, more clearly, `${name}`.",
        },
        {
          type: "code",
          language: "bash",
          title: "Safe assignment and expansion",
          code: `REPORT_NAME="daily-report"
ENVIRONMENT="production"

echo "Building \${REPORT_NAME} for \${ENVIRONMENT}"`,
        },
        {
          type: "heading",
          level: 3,
          text: "Double quotes, single quotes, and command substitution",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Double quotes",
              description:
                '`"Hello ${name}"` keeps spaces together and still expands variables.',
            },
            {
              term: "Single quotes",
              description:
                "`'Hello ${name}'` treats the characters literally — no variable expansion.",
            },
            {
              term: "Command substitution",
              description:
                "`$(command)` means “run this command and insert its output.” This lesson explains the idea only — nothing is executed here.",
            },
          ],
        },
        {
          type: "heading",
          level: 3,
          text: "Common mistakes",
        },
        {
          type: "compare-grid",
          columns: [
            {
              title: "Safer",
              blocks: [
                {
                  type: "code",
                  language: "bash",
                  code: `name="web 01"
echo "Server: \${name}"`,
                },
                {
                  type: "paragraph",
                  text: "Quotes keep `web 01` as one value.",
                },
              ],
            },
            {
              title: "Risky",
              blocks: [
                {
                  type: "code",
                  language: "bash",
                  code: `name="web 01"
echo Server: \${name}`,
                },
                {
                  type: "paragraph",
                  text: "Unquoted expansion can split on spaces and surprise later commands.",
                },
              ],
            },
          ],
        },
        {
          type: "list",
          items: [
            'Do not write `REPORT_NAME = "daily-report"` — the spaces make Bash treat `REPORT_NAME` as a command.',
            'Prefer `"${name}"` whenever a value might contain spaces or be empty.',
            "Use single quotes when you want a literal `$` or other special characters.",
          ],
        },
        {
          type: "callout",
          title: "Quoting is a reliability habit",
          text: "Word-splitting and unexpected expansion are common sources of automation bugs. Quote variables unless you have a specific reason not to.",
        },
      ],
    },
    {
      id: "command-line-arguments",
      title: "Command-line arguments",
      blocks: [
        {
          type: "paragraph",
          text: "Scripts become reusable when they accept input instead of hard-coding every value. After a script starts, Bash exposes **positional parameters**.",
        },
        {
          type: "table",
          caption: "Positional parameters",
          headers: ["Expression", "Meaning"],
          rows: [
            ["`$0`", "The script name as it was invoked"],
            ["`$1`, `$2`, …", "The first, second, and later arguments"],
            ["`$#`", "How many arguments were supplied"],
            ['`"$@"`', "All arguments, kept as separate values when quoted"],
            ['`"$*"`', "All arguments joined into one string when quoted"],
          ],
        },
        {
          type: "code",
          language: "bash",
          title: "Accept a report name and environment label",
          code: `#!/usr/bin/env bash

REPORT_NAME="\${1:-daily-report}"
ENVIRONMENT="\${2:-lab}"

echo "Report: \${REPORT_NAME}"
echo "Environment: \${ENVIRONMENT}"
echo "Argument count: $#"`,
        },
        {
          type: "paragraph",
          text: "A caller might run `./report.sh production daily`. Then `$0` is `./report.sh`, `$1` is `production`, `$2` is `daily`, and `$#` is `2`.",
        },
        {
          type: "note",
          text: '`"$@"` is usually the safer way to forward arguments. Unquoted `$@` and `$*` can split values that contain spaces.',
        },
        {
          type: "exercise",
          id: "advanced-bash-argument-inspector",
        },
      ],
    },
    {
      id: "functions",
      title: "Functions",
      blocks: [
        {
          type: "paragraph",
          text: "A **function** groups commands under a name. Define it before you rely on it, then call it like a command.",
        },
        {
          type: "code",
          language: "bash",
          title: "Function with a local parameter",
          code: `check_service() {
    local service_name="$1"

    echo "Checking service: \${service_name}"
}

check_service "report-agent"`,
        },
        {
          type: "definitions",
          items: [
            {
              term: "Declaration",
              description:
                "`name() { ... }` defines the function. The body does not run until the function is called.",
            },
            {
              term: "Call",
              description:
                '`check_service "report-agent"` runs the body. Inside the function, `$1` is the first argument.',
            },
            {
              term: "Local variables",
              description:
                "`local` keeps a name inside the function so it does not overwrite a global variable.",
            },
            {
              term: "Parameters",
              description:
                'Functions receive their own `$1`, `$2`, `$#`, and `"$@"` — separate from the script’s arguments.',
            },
            {
              term: "Return status",
              description:
                "A function ends with a numeric status (`return 0` or the last command’s status). Callers can test it with `if`.",
            },
          ],
        },
        {
          type: "callout",
          title: "Output is not return status",
          text: "`echo` writes text a human or another command can read. Return status is a number used for success or failure. A function can print a long report and still return `1` if a check failed.",
        },
      ],
    },
    {
      id: "arrays",
      title: "Arrays",
      blocks: [
        {
          type: "paragraph",
          text: "An **indexed array** stores an ordered list. Inventories, service names, and environment labels are natural fits.",
        },
        {
          type: "code",
          language: "bash",
          title: "Fictional server list",
          code: `servers=("web-01" "web-02" "db-01")

echo "First server: \${servers[0]}"
echo "Count: \${#servers[@]}"

servers+=("cache-01")

for server in "\${servers[@]}"; do
    echo "Inspecting \${server}"
done`,
        },
        {
          type: "definitions",
          items: [
            {
              term: "Declare",
              description:
                '`servers=("web-01" "web-02")` creates the array and fills it.',
            },
            {
              term: "Access",
              description:
                "`${servers[0]}` reads the first element. Indexes start at 0.",
            },
            {
              term: "Length",
              description: "`${#servers[@]}` is the number of elements.",
            },
            {
              term: "Iterate",
              description:
                '`for server in "${servers[@]}"; do ...; done` visits each element.',
            },
            {
              term: "Add",
              description: '`servers+=("cache-01")` appends one element.',
            },
          ],
        },
        {
          type: "paragraph",
          text: 'At an introductory level: `"${servers[@]}"` expands to **separate elements**, while `"${servers[*]}"` joins them into **one string**. Prefer `"${servers[@]}"` when looping over server names.',
        },
        {
          type: "exercise",
          id: "advanced-bash-function-array-lab",
        },
      ],
    },
    {
      id: "conditionals",
      title: "Conditionals",
      blocks: [
        {
          type: "paragraph",
          text: "Conditionals let a script choose a path from a label, a count, or a simulated state. This lesson never inspects real files — file tests are shown only as concepts.",
        },
        {
          type: "code",
          language: "bash",
          title: "Choose an environment",
          code: `ENVIRONMENT="\${1:-lab}"

if [[ "\${ENVIRONMENT}" == "production" ]]; then
    echo "Using production settings"
elif [[ "\${ENVIRONMENT}" == "staging" ]]; then
    echo "Using staging settings"
else
    echo "Using lab settings"
fi`,
        },
        {
          type: "code",
          language: "bash",
          title: "case for a known set of labels",
          code: `case "\${ENVIRONMENT}" in
    production) echo "Deploy target: production" ;;
    staging)    echo "Deploy target: staging" ;;
    lab)        echo "Deploy target: lab" ;;
    *)          echo "Unknown environment"; exit 1 ;;
esac`,
        },
        {
          type: "table",
          caption: "Common comparison styles",
          headers: ["Kind", "Example", "Use"],
          rows: [
            [
              "String",
              '`[[ "${state}" == "running" ]]`',
              "Compare labels and statuses",
            ],
            [
              "Numeric",
              "`(( count > 0 ))`",
              "Compare counts and attempt numbers",
            ],
            [
              "File test (concept)",
              "`[[ -f ./report.txt ]]`",
              "Ask whether a path looks like a file — not used against real files here",
            ],
          ],
        },
        {
          type: "paragraph",
          text: "A simulated service check might set `SERVICE_STATE=stopped` in the lab data, then branch with `if`. The important idea is the decision, not querying a live unit.",
        },
      ],
    },
    {
      id: "loops",
      title: "Loops",
      blocks: [
        {
          type: "paragraph",
          text: "Loops repeat work: process an inventory, check several simulated services, or retry a fictional operation a limited number of times.",
        },
        {
          type: "code",
          language: "bash",
          title: "for — process a server list",
          code: `for server in "\${servers[@]}"; do
    echo "Checking \${server}"
done`,
        },
        {
          type: "code",
          language: "bash",
          title: "while — retry with a limit",
          code: `attempt=1
max_attempts=3

while (( attempt <= max_attempts )); do
    echo "Attempt \${attempt}"
    # fictional probe would run here
    attempt=$((attempt + 1))
done`,
        },
        {
          type: "code",
          language: "bash",
          title: "until — repeat until a condition becomes true",
          code: `ready="no"
attempt=1

until [[ "\${ready}" == "yes" || "\${attempt}" -gt 3 ]]; do
    echo "Waiting on attempt \${attempt}"
    attempt=$((attempt + 1))
done`,
        },
        {
          type: "definitions",
          items: [
            {
              term: "`break`",
              description:
                "Leave the loop immediately — for example after a successful retry.",
            },
            {
              term: "`continue`",
              description:
                "Skip the rest of this iteration and start the next one.",
            },
          ],
        },
        {
          type: "callout",
          title: "Avoid infinite loops",
          text: "Every `while` or `until` needs a path that eventually stops: a counter, a changing state, or `break`. If nothing progresses, the script can hang. Bound retries with a maximum attempt count.",
        },
        {
          type: "exercise",
          id: "advanced-bash-control-flow-lab",
        },
      ],
    },
    {
      id: "maintainability",
      title: "Script organization and maintainability",
      blocks: [
        {
          type: "paragraph",
          text: "A script that works once on your laptop is not automatically reliable automation. Other people — and later you — must be able to read, rerun, and trust it.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Meaningful names",
              description:
                "`inspect_server` and `REPORT_NAME` explain intent better than `f1` and `x`.",
            },
            {
              term: "Small reusable functions",
              description:
                "One function should do one job. Call it from a loop instead of copying the same lines.",
            },
            {
              term: "Input validation",
              description:
                "Reject a missing environment label before the script acts on a default you did not intend.",
            },
            {
              term: "Clear output",
              description:
                "Print what the script is doing and what it found, so a later operator can follow the run.",
            },
            {
              term: "Avoid duplicated logic",
              description:
                "If two branches inspect a server the same way, extract a function.",
            },
            {
              term: "Comments for decisions",
              description:
                "Explain why a retry limit is 3, not that `echo` prints text.",
            },
            {
              term: "Separate configuration from logic",
              description:
                "Keep names, paths, and labels at the top so the functions stay generic.",
            },
            {
              term: "Avoid unnecessary complexity",
              description:
                "A short `case` is better than a clever one-liner nobody can review.",
            },
          ],
        },
        {
          type: "callout",
          title: "Works once is not enough",
          text: "Reliable automation survives empty arguments, unexpected labels, and a second run. Structure, quoting, validation, and clear output are what make a script safe to reuse.",
        },
      ],
    },
    {
      id: "simulator",
      title: "Simulated terminal",
      blocks: [
        {
          type: "paragraph",
          text: "Try a few **predefined** fictional commands. Every response is generated in browser memory. This terminal is a learning simulator — it does not run Bash or interpret arbitrary input.",
        },
        {
          type: "table",
          caption: "Suggested commands in this lab",
          headers: ["Command", "What you will see (simulated)"],
          rows: [
            ["`bash --version`", "A fictional Bash version banner"],
            ["`./report.sh production`", "A fictional production report"],
            ["`./inventory.sh`", "A fictional server inventory"],
            ["`./health-check.sh`", "Fictional service health results"],
          ],
        },
        {
          type: "terminal",
          preset: "advanced-bash-scripting",
          suggestions: [
            { command: "bash --version", label: "bash --version" },
            {
              command: "./report.sh production",
              label: "./report.sh production",
            },
            { command: "./inventory.sh", label: "./inventory.sh" },
            { command: "./health-check.sh", label: "./health-check.sh" },
            { command: "help", label: "help" },
          ],
          suggestionsLabel: "Advanced Bash lab commands",
        },
      ],
    },
    {
      id: "build-report-script",
      title: "Build a report script",
      blocks: [
        {
          type: "paragraph",
          text: "Assemble a conceptual report script from predefined building blocks. You can inspect the generated text and reset the exercise. The script is never executed.",
        },
        {
          type: "exercise",
          id: "advanced-bash-report-builder",
        },
      ],
    },
    {
      id: "knowledge-check",
      title: "Knowledge check",
      blocks: [
        {
          type: "paragraph",
          text: "Check your understanding of structure, quoting, arguments, functions, arrays, conditionals, loops, validation, and maintainability.",
        },
        {
          type: "exercise",
          id: "advanced-bash-scripting-quiz",
        },
      ],
    },
    {
      id: "summary",
      title: "Summary",
      blocks: [
        {
          type: "paragraph",
          text: "You should now be able to design and read more advanced Bash scripts:",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Recognize shebang, comments, configuration, functions, main flow, and exit status",
            "Assign and quote variables so expansion stays predictable",
            'Read `$0`, `$1`, `$#`, `"$@"`, and `"$*"`',
            "Write functions with local variables, parameters, output, and return status",
            "Store inventories in arrays and iterate them safely",
            "Choose `if`, `case`, `for`, `while`, or `until` for a given job",
            "Organize scripts so they stay maintainable when reused",
          ],
        },
        {
          type: "callout",
          title: "Next up",
          text: "Next: [Bash Error Handling and Reliability](/learn/automation/bash-error-handling) — exit status, validation, retries, traps, logging, and defensive patterns that make these scripts safer to run unattended.",
        },
      ],
    },
  ],
} as const satisfies Lesson;
