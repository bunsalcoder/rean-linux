import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Breadcrumb } from "@/components/layout/breadcrumb";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { PerformanceLessonJourney } from "@/components/learn/performance-lesson-journey";
import { PerformanceTip } from "@/components/learn/performance-tip";
import { Badge } from "@/components/ui/badge";
import {
  getLearningLevelHref,
  getLessonStatusLabel,
} from "@/config/learning-path";
import { performancePath } from "@/config/performance";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: { absolute: performancePath.seoTitle },
  description: performancePath.seoDescription,
};

export default function PerformanceLearnPage() {
  const statusLabel = getLessonStatusLabel(performancePath.status);
  const automationHref = getLearningLevelHref("automation");

  return (
    <PageContainer>
      <Breadcrumb
        items={[{ label: "Learn", href: "/learn" }, { label: "Performance" }]}
      />

      <PageHeader
        eyebrow={performancePath.eyebrow}
        title={performancePath.title}
        description={performancePath.description}
        badge={performancePath.badge}
      >
        <dl className="border-border text-muted-foreground mt-2 flex flex-wrap gap-x-6 gap-y-2 border-t pt-5 text-sm">
          <div className="flex items-baseline gap-2">
            <dt className="text-foreground font-medium">Level</dt>
            <dd>{performancePath.level}</dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="text-foreground font-medium">Lessons</dt>
            <dd>{performancePath.lessonCount}</dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="text-foreground font-medium">Estimated time</dt>
            <dd>{performancePath.estimatedTime}</dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="text-foreground font-medium">Status</dt>
            <dd>
              <Badge variant="info">{statusLabel}</Badge>
            </dd>
          </div>
        </dl>
      </PageHeader>

      <PerformanceTip />

      <aside
        aria-labelledby="next-stage-heading"
        className="border-border bg-muted/40 mt-8 rounded-lg border p-5 sm:mt-10 sm:p-6"
      >
        <p className="text-muted-foreground font-mono text-[0.65rem] tracking-[0.14em] uppercase">
          Next stage
        </p>
        <h2
          id="next-stage-heading"
          className="font-heading mt-2 text-base font-semibold tracking-tight sm:text-lg"
        >
          Continue to Linux Automation and DevOps Fundamentals
        </h2>
        <p className="text-muted-foreground mt-2 max-w-xl text-sm leading-relaxed sm:text-[0.9375rem]">
          After performance, Stage 06 covers shell automation, Ansible,
          Git-based workflows, CI/CD, containers, and safe deployment practices
          — lessons are still being built, but the curriculum is ready to
          preview.
        </p>
        <Link
          href={automationHref}
          className={cn(
            "text-primary mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium",
            "rounded-sm underline-offset-4 hover:underline",
            "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
          )}
        >
          Preview Linux Automation and DevOps Fundamentals
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </aside>

      <section
        aria-labelledby="performance-lessons-heading"
        className="mt-12 sm:mt-14"
      >
        <h2
          id="performance-lessons-heading"
          className="font-heading text-xl font-semibold tracking-tight sm:text-2xl"
        >
          Lessons
        </h2>
        <p className="text-muted-foreground mt-2 max-w-xl text-sm leading-relaxed sm:text-[0.9375rem]">
          Twelve lessons make up this stage — from performance fundamentals
          through the final Linux Performance and Troubleshooting Challenge.
          Work through them in order; each builds on the metrics and workflows
          introduced earlier.
        </p>
        <PerformanceLessonJourney />
      </section>
    </PageContainer>
  );
}
