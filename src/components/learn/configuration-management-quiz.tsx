"use client";

import { useState } from "react";

import { Callout } from "@/components/learn/callout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type QuizQuestion = {
  id: string;
  prompt: string;
  options: readonly { key: string; label: string }[];
  correct: string;
  explanation: string;
};

const QUESTIONS: readonly QuizQuestion[] = [
  {
    id: "q1",
    prompt: "What is configuration management?",
    options: [
      {
        key: "A",
        label:
          "The practice of defining, maintaining, and enforcing consistent system configurations",
      },
      { key: "B", label: "A way to schedule one-off shell commands only" },
      { key: "C", label: "A replacement for backups and monitoring" },
      { key: "D", label: "Manual SSH access to each server in turn" },
    ],
    correct: "A",
    explanation:
      "Configuration management keeps packages, services, files, users, and policy aligned with an intended configuration as infrastructure grows.",
  },
  {
    id: "q2",
    prompt:
      "Why does configuring every server by hand become difficult at scale?",
    options: [
      {
        key: "A",
        label:
          "Small differences accumulate, reviews get harder, and consistency depends on memory",
      },
      { key: "B", label: "Linux forbids more than two servers" },
      { key: "C", label: "Packages cannot be installed on more than one host" },
      {
        key: "D",
        label: "Services can be enabled only from a graphical desktop",
      },
    ],
    correct: "A",
    explanation:
      "Manual work can succeed on a few hosts. Across many servers, forgotten steps and one-off fixes create inconsistent and hard-to-audit systems.",
  },
  {
    id: "q3",
    prompt: "What is the difference between desired state and actual state?",
    options: [
      {
        key: "A",
        label:
          "Desired state is how the system should be configured; actual state is how it is currently configured",
      },
      {
        key: "B",
        label: "Desired state is always the same as yesterday’s backup",
      },
      { key: "C", label: "Actual state is only the hostname" },
      { key: "D", label: "The two terms mean the same thing" },
    ],
    correct: "A",
    explanation:
      "Configuration management compares those two views and identifies the changes needed to bring actual state into alignment.",
  },
  {
    id: "q4",
    prompt: "What is configuration drift?",
    options: [
      {
        key: "A",
        label:
          "The gradual difference between intended configuration and actual system configuration",
      },
      { key: "B", label: "A planned blue-green deployment" },
      { key: "C", label: "A successful idempotent apply" },
      { key: "D", label: "The process of writing a hostname" },
    ],
    correct: "A",
    explanation:
      "Drift appears through manual changes, inconsistent deployments, forgotten updates, different install procedures, emergency fixes, or environment-specific edits.",
  },
  {
    id: "q5",
    prompt: "Why is configuration drift an operational and security risk?",
    options: [
      {
        key: "A",
        label:
          "Hosts may miss required packages, expose weaker policy, or behave differently during incidents",
      },
      { key: "B", label: "Drift always improves performance" },
      { key: "C", label: "Drift removes the need for inventory" },
      { key: "D", label: "Drift is required before a service can start" },
    ],
    correct: "A",
    explanation:
      "A disabled firewall, missing monitoring agent, or outdated config can hide failures and weaken defenses. Detect, investigate, correct, and prevent drift.",
  },
  {
    id: "q6",
    prompt: "What does a declarative configuration describe?",
    options: [
      {
        key: "A",
        label: "The desired result, rather than every manual operation",
      },
      { key: "B", label: "Only the exact sequence of shell commands" },
      { key: "C", label: "A live packet capture" },
      { key: "D", label: "The operator’s terminal history" },
    ],
    correct: "A",
    explanation:
      "Declarative descriptions state outcomes such as package present and service running. Imperative steps list install, enable, start, and edit actions.",
  },
  {
    id: "q7",
    prompt: "Why does idempotency matter in configuration management?",
    options: [
      {
        key: "A",
        label:
          "Applying the same desired configuration again should not introduce unnecessary changes",
      },
      { key: "B", label: "The first apply must always fail" },
      { key: "C", label: "Idempotent tools cannot detect drift" },
      { key: "D", label: "Repeating a run should duplicate every config line" },
    ],
    correct: "A",
    explanation:
      "The first application corrects gaps. Later applications should be no-ops when actual state already matches. If drift appears, the next apply makes corrective changes.",
  },
  {
    id: "q8",
    prompt: "What is an inventory in configuration management?",
    options: [
      {
        key: "A",
        label:
          "A structured representation of managed systems and their groups",
      },
      { key: "B", label: "A list of unused laptop names" },
      { key: "C", label: "A replacement for desired state" },
      { key: "D", label: "A real-time SSH session log" },
    ],
    correct: "A",
    explanation:
      "Inventory organizes hosts into groups such as web, database, development, and production so configuration can target the right systems.",
  },
  {
    id: "q9",
    prompt: "Why group hosts and keep environments separate?",
    options: [
      {
        key: "A",
        label:
          "Shared roles can receive common settings while development, staging, and production keep distinct values",
      },
      { key: "B", label: "Grouping is only for drawing diagrams" },
      {
        key: "C",
        label: "Every host must use identical ports and debug flags",
      },
      {
        key: "D",
        label: "Production should inherit unfinished development settings",
      },
    ],
    correct: "A",
    explanation:
      "Groups and naming conventions make targeting predictable. Environment separation prevents a development change from silently becoming a production change.",
  },
  {
    id: "q10",
    prompt: "Why use variables and templates?",
    options: [
      {
        key: "A",
        label:
          "The same template can produce different fictional configurations from environment values such as port or package version",
      },
      { key: "B", label: "Templates remove the need for desired state" },
      {
        key: "C",
        label: "Variables should contain production passwords in plain text",
      },
      {
        key: "D",
        label: "Each host must keep a unique hand-edited copy of every file",
      },
    ],
    correct: "A",
    explanation:
      "Variables capture values such as application port, environment name, package version, service name, and config paths. Templates reuse structure without copying files by hand.",
  },
  {
    id: "q11",
    prompt: "How should secrets be handled in configuration files?",
    options: [
      {
        key: "A",
        label:
          "Keep secrets out of committed files and use placeholders or a secret store",
      },
      { key: "B", label: "Hardcode passwords so templates stay simple" },
      { key: "C", label: "Paste secrets into inventory hostnames" },
      { key: "D", label: "Print secrets in every preview log" },
    ],
    correct: "A",
    explanation:
      "Hardcoded secrets leak through repositories, tickets, and logs. Configuration can reference a secret without storing the secret value itself.",
  },
  {
    id: "q12",
    prompt:
      "Which workflow habit is most important before applying configuration?",
    options: [
      {
        key: "A",
        label: "Validate the configuration and preview proposed changes",
      },
      { key: "B", label: "Apply first and inspect later if users complain" },
      { key: "C", label: "Skip inventory to save time" },
      { key: "D", label: "Disable verification so the run finishes faster" },
    ],
    correct: "A",
    explanation:
      "The lifecycle is define, inventory, configure, validate, preview, apply, verify, then detect and correct drift. Reviewing changes before apply reduces surprise.",
  },
] as const;

function renderOptionLabel(label: string) {
  const parts = label.split(/(`[^`]+`)/g);
  return parts.map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={`${part}-${index}`}
          className="bg-muted text-foreground rounded px-1.5 py-0.5 font-mono text-[0.875em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={`${part}-${index}`}>{part}</span>;
  });
}

export function ConfigurationManagementQuiz() {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const answeredCount = QUESTIONS.filter((q) => answers[q.id]).length;
  const score = QUESTIONS.filter((q) => answers[q.id] === q.correct).length;
  const allAnswered = answeredCount === QUESTIONS.length;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="text-foreground font-heading text-lg font-semibold tracking-tight sm:text-xl">
          Knowledge check
        </h3>
        <p className="text-muted-foreground text-sm">
          Choose an answer to see immediate feedback and an explanation. Nothing
          is saved.
        </p>
      </div>

      <ol className="space-y-6">
        {QUESTIONS.map((question, index) => {
          const selected = answers[question.id];
          const isCorrect = selected === question.correct;

          return (
            <li key={question.id} className="space-y-3">
              <p className="text-foreground font-medium">
                Question {index + 1}. {renderOptionLabel(question.prompt)}
              </p>
              <ul className="space-y-2">
                {question.options.map((option) => {
                  const isSelected = selected === option.key;
                  const showResult = Boolean(selected) && isSelected;
                  return (
                    <li key={option.key}>
                      <button
                        type="button"
                        disabled={Boolean(selected)}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [question.id]: option.key,
                          }))
                        }
                        className={cn(
                          "border-border bg-background hover:bg-muted/40 flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                          "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
                          showResult &&
                            isCorrect &&
                            "border-green-600/40 bg-green-500/10",
                          showResult &&
                            !isCorrect &&
                            "border-destructive/40 bg-destructive/10",
                          selected && "cursor-default",
                        )}
                      >
                        <span className="text-muted-foreground font-mono text-xs font-medium">
                          {option.key}.
                        </span>
                        <span>{renderOptionLabel(option.label)}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {selected ? (
                <div className="space-y-1 text-sm">
                  {!isCorrect ? (
                    <p className="text-muted-foreground">
                      Correct answer:{" "}
                      <span className="text-foreground font-medium">
                        {question.correct}
                      </span>
                    </p>
                  ) : null}
                  <p className="text-muted-foreground">
                    {question.explanation}
                  </p>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      <Button
        type="button"
        variant="outline"
        disabled={answeredCount === 0}
        onClick={() => setAnswers({})}
      >
        Reset knowledge check
      </Button>

      {allAnswered ? (
        <Callout
          title={
            score === QUESTIONS.length
              ? "Perfect score"
              : `Score: ${score} / ${QUESTIONS.length}`
          }
        >
          <p>
            {score === QUESTIONS.length
              ? "You can explain configuration management, desired versus actual state, drift, declarative configuration, idempotency, inventory, grouping, variables, secrets, and the CM workflow."
              : "Review the missed topics — desired state, drift, declarative configuration, idempotency, inventory, variables, secrets, and workflow — then try again."}
          </p>
        </Callout>
      ) : null}
    </div>
  );
}
