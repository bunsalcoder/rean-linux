import type { Lesson } from "@/types/lesson";

export const bashErrorHandlingLesson = {
  slug: "bash-error-handling",
  level: "automation",
  levelNumber: "06",
  difficulty: "Advanced",
  readingTime: "25–30 min read",
  title: "Bash Error Handling and Reliability",
  description:
    "Design Bash scripts that detect errors, validate input, retry carefully, clean up safely, and fail with a useful status — in a frontend-only lab.",
  seoTitle:
    "Bash Error Handling and Reliability — Linux Automation | Rean Linux",
  seoDescription:
    "Learn Bash error handling: exit status, strict mode, input validation, retries, traps, logging, and reliable script design — all simulated.",
  breadcrumb: [
    { label: "Learn", href: "/learn" },
    {
      label: "Linux Automation and DevOps Fundamentals",
      href: "/learn/automation",
    },
    { label: "Bash Error Handling and Reliability" },
  ],
  navigation: {
    previous: {
      label: "Advanced Bash Scripting",
      href: "/learn/automation/advanced-bash-scripting",
    },
    next: {
      label: "Task Scheduling and Automation",
      href: "/learn/automation/task-scheduling",
    },
  },
  intro: [
    {
      type: "paragraph",
      text: "In [Advanced Bash Scripting](/learn/automation/advanced-bash-scripting) you designed readable scripts. This lesson shows how those scripts **detect failure, stop safely, and leave a useful record** when something goes wrong.",
    },
    {
      type: "callout",
      title: "Learning safety",
      text: "Everything here is **simulated**. The app never runs a real shell, never executes Bash scripts, never creates temporary files, never reads your environment, and never interprets the text you type as a command.",
    },
  ],
  sections: [
    {
      id: "exit-status",
      title: "Understanding exit status",
      blocks: [
        {
          type: "paragraph",
          text: "Every Bash command finishes with an **exit status**: a number that tells the caller whether the command succeeded.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "`0`",
              description: "Success. The command completed as expected.",
            },
            {
              term: "Non-zero",
              description:
                "Failure or another unsuccessful condition. Different tools may use different non-zero codes.",
            },
            {
              term: "`$?`",
              description:
                "The exit status of the most recently executed command.",
            },
          ],
        },
        {
          type: "paragraph",
          text: "Automation depends on that number. A scheduled job, a CI step, or another script often decides what to do next from the status, not from the wording of a message.",
        },
        {
          type: "code",
          language: "bash",
          title: "Inspect the last status",
          code: `check_service
echo $?

if check_service; then
    echo "Service is healthy"
else
    echo "Service check failed"
fi`,
        },
        {
          type: "paragraph",
          text: "Checking the command directly in `if` is often clearer than reading `$?` afterward. Any later command, including `echo`, can overwrite `$?` before you inspect it.",
        },
        {
          type: "callout",
          title: "Output is not status",
          text: "A command can print a reassuring line and still return a non-zero status. Reliable automation looks at both the message and the numeric result.",
        },
        {
          type: "exercise",
          id: "bash-error-handling-exit-status-explorer",
        },
      ],
    },
    {
      id: "handling-errors",
      title: "Handling errors",
      blocks: [
        {
          type: "paragraph",
          text: "Detecting a failure is only the first step. A reliable script decides whether to recover, retry, or stop — and it says why.",
        },
        {
          type: "list",
          items: [
            "**Conditional checks** — test the command in `if` or store a status you will actually use.",
            "**Explicit error messages** — write the problem to standard error with enough context to act.",
            "**Early exits** — stop before later steps run on a broken assumption.",
            "**Meaningful status codes** — return `0` on success and a non-zero value that callers can trust.",
            "**Separate expected from unexpected failures** — a missing optional report is different from a crashed dependency.",
          ],
        },
        {
          type: "code",
          language: "bash",
          title: "Fail clearly and stop",
          code: `if ! check_service; then
    echo "[ERROR] report-agent is not healthy" >&2
    exit 1
fi`,
        },
        {
          type: "table",
          caption: "Kinds of failure in a fictional automation run",
          headers: ["Kind", "Example", "Typical response"],
          rows: [
            [
              "Recoverable error",
              "A health check times out once",
              "Retry a bounded number of times, then fail",
            ],
            [
              "Unrecoverable error",
              "The script cannot continue after a required step failed",
              "Log the reason, clean up, and exit non-zero",
            ],
            [
              "Validation failure",
              "The environment name is empty or unknown",
              "Reject the input before changing anything",
            ],
            [
              "External dependency failure",
              "A fictional database proxy does not respond",
              "Report the dependency; retry only if the failure is transient",
            ],
          ],
        },
        {
          type: "paragraph",
          text: "A fictional `backup-check.sh` might treat “snapshot not listed yet” as retryable, but treat “environment argument missing” as a validation failure that should never be retried.",
        },
      ],
    },
    {
      id: "strict-mode",
      title: "Bash strict mode",
      blocks: [
        {
          type: "paragraph",
          text: "Bash can be asked to treat some silent problems as errors. Three options appear together often:",
        },
        {
          type: "code",
          language: "bash",
          title: "Common strict-mode options",
          code: `set -e
set -u
set -o pipefail`,
        },
        {
          type: "definitions",
          items: [
            {
              term: "`set -e`",
              description:
                "In many cases, exit when a command fails. Behavior is context-dependent and has exceptions.",
            },
            {
              term: "`set -u`",
              description:
                "Treat many expansions of unset variables as errors instead of empty text.",
            },
            {
              term: "`set -o pipefail`",
              description:
                "Make a pipeline unsuccessful when a command in the pipeline fails, not only when the last command fails.",
            },
          ],
        },
        {
          type: "code",
          language: "bash",
          title: "Common combination",
          code: "set -euo pipefail",
        },
        {
          type: "callout",
          title: "Not a complete safety net",
          text: "`set -e` does not fire in every failure context — for example some commands tested by `if`, or parts of `&&` / `||` lists. Strict mode is not a substitute for explicit error handling or proper testing.",
        },
        {
          type: "exercise",
          id: "bash-error-handling-strict-mode-lab",
        },
      ],
    },
    {
      id: "input-validation",
      title: "Input validation",
      blocks: [
        {
          type: "paragraph",
          text: "Validate inputs **before** the script performs work. A wrong environment name should never become a production change.",
        },
        {
          type: "list",
          items: [
            "Required arguments — refuse to start when a needed value is missing.",
            "Empty values — treat blank labels as invalid, not as a hidden default.",
            "Allowed values — accept only a known set.",
            "Numeric ranges — reject counts or ports outside the expected window.",
            "Expected formats — check that a label looks like the names you support.",
            "Safe defaults — use a default only when it is explicit and harmless.",
            "Clear usage messages — tell the caller what to pass next time.",
          ],
        },
        {
          type: "code",
          language: "bash",
          title: "Fictional environment check",
          code: `ENVIRONMENT="\${1:-}"

if [[ -z "\${ENVIRONMENT}" ]]; then
    echo "Usage: ./deploy.sh <development|staging|production>" >&2
    exit 2
fi

case "\${ENVIRONMENT}" in
    development|staging|production)
        echo "Validated environment: \${ENVIRONMENT}"
        ;;
    *)
        echo "[ERROR] Unsupported environment: \${ENVIRONMENT}" >&2
        exit 2
        ;;
esac`,
        },
        {
          type: "paragraph",
          text: "This lab uses three fictional deployment environments: `development`, `staging`, and `production`. Invalid or unexpected input should be rejected before making changes.",
        },
        {
          type: "exercise",
          id: "bash-error-handling-validation-lab",
        },
      ],
    },
    {
      id: "retry-strategies",
      title: "Retry strategies",
      blocks: [
        {
          type: "paragraph",
          text: "Some failures are **transient**: a fictional service is briefly busy, then healthy. A bounded retry can be reasonable. Other failures are permanent and will not improve by waiting.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "Fixed retry count",
              description: "Try at most N times, then stop.",
            },
            {
              term: "Delay",
              description:
                "Wait between attempts so a short outage has time to clear.",
            },
            {
              term: "Exponential backoff",
              description:
                "Increase the wait after each failure, such as 1s, then 2s, then 4s.",
            },
            {
              term: "Maximum retry limit",
              description: "A hard ceiling that prevents an infinite loop.",
            },
            {
              term: "Retryable vs non-retryable",
              description:
                "Timeouts may be retryable. Validation errors and permanent misconfiguration are not.",
            },
          ],
        },
        {
          type: "code",
          language: "bash",
          title: "Bounded health-check retry",
          code: `attempt=1
max_attempts=3

while (( attempt <= max_attempts )); do
    if check_service; then
        echo "Service healthy on attempt \${attempt}"
        break
    fi
    echo "Attempt \${attempt} failed" >&2
    attempt=$((attempt + 1))
done`,
        },
        {
          type: "callout",
          title: "Do not retry everything",
          text: "Retries should not blindly repeat destructive or non-idempotent operations. If a step already changed data, another attempt may make the situation worse.",
        },
        {
          type: "exercise",
          id: "bash-error-handling-retry-simulator",
        },
      ],
    },
    {
      id: "traps-and-cleanup",
      title: "Traps and cleanup",
      blocks: [
        {
          type: "paragraph",
          text: "A **trap** asks Bash to run a handler when the script exits or when it receives a signal. Cleanup belongs in that handler so resources are released after success, failure, or interruption.",
        },
        {
          type: "definitions",
          items: [
            {
              term: "`trap`",
              description:
                "Register a command or function to run for an event.",
            },
            {
              term: "`EXIT`",
              description:
                "Runs when the shell exits, including after many errors.",
            },
            {
              term: "`INT`",
              description:
                "Interrupt, commonly from Ctrl+C in an interactive shell.",
            },
            {
              term: "`TERM`",
              description: "A request to terminate the process.",
            },
          ],
        },
        {
          type: "code",
          language: "bash",
          title: "Conceptual cleanup handler",
          code: `cleanup() {
    echo "Cleaning up temporary resources"
}

trap cleanup EXIT`,
        },
        {
          type: "paragraph",
          text: "Cleanup must be safe to run more than once, and it must not hide the original failure. If the work failed with status `1`, a successful cleanup should still leave the script unsuccessful.",
        },
        {
          type: "note",
          text: "This lesson never creates or accesses real temporary files. Cleanup examples refer only to fictional in-memory resources.",
        },
        {
          type: "exercise",
          id: "bash-error-handling-trap-cleanup-simulator",
        },
      ],
    },
    {
      id: "logging",
      title: "Logging and diagnostics",
      blocks: [
        {
          type: "paragraph",
          text: "A reliable script leaves a record that another person can follow later. Separate **what happened** from **what went wrong**.",
        },
        {
          type: "table",
          caption: "Streams and message kinds",
          headers: ["Kind", "Where it usually goes", "Purpose"],
          rows: [
            [
              "Standard output",
              "stdout",
              "Normal results a caller may capture",
            ],
            ["Standard error", "stderr", "Diagnostics, warnings, and failures"],
            [
              "Informational",
              "stdout",
              "Progress: started, validated, finished a step",
            ],
            [
              "Warning",
              "stderr",
              "Something unexpected that did not stop the run",
            ],
            ["Error", "stderr", "A failure that needs attention"],
            [
              "Debug",
              "stderr, often optional",
              "Extra detail for investigation, not for every production run",
            ],
          ],
        },
        {
          type: "code",
          language: "bash",
          title: "Simple logging helpers",
          code: `log_info() {
    echo "[INFO] $1"
}

log_error() {
    echo "[ERROR] $1" >&2
}`,
        },
        {
          type: "list",
          items: [
            "Timestamps help order events across retries.",
            "Clear context names the operation, host label, or environment.",
            "Operation names make a long log searchable.",
            "Error reasons explain why the step stopped.",
            "Execution results record success or failure at the end.",
            "Passwords and secrets stay out of logs.",
          ],
        },
        {
          type: "exercise",
          id: "bash-error-handling-logging-lab",
        },
      ],
    },
    {
      id: "reliable-design",
      title: "Designing reliable scripts",
      blocks: [
        {
          type: "paragraph",
          text: "Reliability is a design habit, not a single option at the top of the file.",
        },
        {
          type: "list",
          items: [
            "Validate before acting.",
            "Fail clearly, with a message and a non-zero status.",
            "Avoid silent failures.",
            "Use bounded retries.",
            "Keep operations idempotent where possible.",
            "Record important outcomes.",
            "Clean up safely.",
            "Verify the final state.",
            "Provide a meaningful exit status.",
            "Plan recovery before destructive operations.",
          ],
        },
        {
          type: "callout",
          title: "Fail safely",
          text: "A script that stops with a clear error is usually safer than a script that continues and reports success. Unattended automation should leave the system in a known state.",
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
            [
              "`./deploy.sh production`",
              "A fictional successful validation and deploy plan",
            ],
            [
              "`./deploy.sh invalid-environment`",
              "A fictional validation failure",
            ],
            ["`./health-check.sh`", "Fictional healthy service results"],
            ["`./backup-check.sh`", "A fictional backup verification failure"],
            ["`echo $?`", "The last simulated exit status"],
          ],
        },
        {
          type: "terminal",
          preset: "bash-error-handling",
          suggestions: [
            { command: "bash --version", label: "bash --version" },
            {
              command: "./deploy.sh production",
              label: "./deploy.sh production",
            },
            {
              command: "./deploy.sh invalid-environment",
              label: "./deploy.sh invalid-environment",
            },
            { command: "./health-check.sh", label: "./health-check.sh" },
            { command: "./backup-check.sh", label: "./backup-check.sh" },
            { command: "echo $?", label: "echo $?" },
            { command: "help", label: "help" },
          ],
          suggestionsLabel: "Error-handling lab commands",
        },
      ],
    },
    {
      id: "knowledge-check",
      title: "Knowledge check",
      blocks: [
        {
          type: "paragraph",
          text: "Check your understanding of exit status, `$?`, conditionals, strict mode, pipelines, validation, retries, traps, logging, and reliable script design.",
        },
        {
          type: "exercise",
          id: "bash-error-handling-quiz",
        },
      ],
    },
    {
      id: "summary",
      title: "Summary",
      blocks: [
        {
          type: "paragraph",
          text: "You should now be able to design Bash scripts that fail safely:",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Read exit status and explain why `0` means success",
            "Respond to failures with checks, messages, and early exits",
            "Describe `set -e`, `set -u`, `set -o pipefail`, and their limits",
            "Validate inputs before making changes",
            "Retry only transient failures, with a maximum attempt count",
            "Use traps for cleanup without hiding the original error",
            "Write logs that include context and keep secrets out",
            "Apply fail-safe design: validate, verify, and return a useful status",
          ],
        },
        {
          type: "callout",
          title: "Next up",
          text: "Next: [Task Scheduling and Automation](/learn/automation/task-scheduling) — cron, systemd timers, job reliability, and monitoring scheduled work.",
        },
      ],
    },
  ],
} as const satisfies Lesson;
