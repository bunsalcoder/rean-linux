import type { Metadata } from "next";

import { Breadcrumb } from "@/components/layout/breadcrumb";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { AutomationLessonJourney } from "@/components/learn/automation-lesson-journey";
import { AutomationTip } from "@/components/learn/automation-tip";
import { Badge } from "@/components/ui/badge";
import { automationPath } from "@/config/automation";
import { getLessonStatusLabel } from "@/config/learning-path";

export const metadata: Metadata = {
  title: { absolute: automationPath.seoTitle },
  description: automationPath.seoDescription,
};

export default function AutomationLearnPage() {
  const statusLabel = getLessonStatusLabel(automationPath.status);

  return (
    <PageContainer>
      <Breadcrumb
        items={[{ label: "Learn", href: "/learn" }, { label: "Automation" }]}
      />

      <PageHeader
        eyebrow={automationPath.eyebrow}
        title={automationPath.title}
        description={automationPath.description}
        badge={automationPath.badge}
      >
        <dl className="border-border text-muted-foreground mt-2 flex flex-wrap gap-x-6 gap-y-2 border-t pt-5 text-sm">
          <div className="flex items-baseline gap-2">
            <dt className="text-foreground font-medium">Level</dt>
            <dd>{automationPath.level}</dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="text-foreground font-medium">Lessons</dt>
            <dd>{automationPath.lessonCount}</dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="text-foreground font-medium">Estimated time</dt>
            <dd>{automationPath.estimatedTime}</dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="text-foreground font-medium">Status</dt>
            <dd>
              <Badge variant="info">{statusLabel}</Badge>
            </dd>
          </div>
        </dl>
      </PageHeader>

      <AutomationTip />

      <section
        aria-labelledby="automation-lessons-heading"
        className="mt-12 sm:mt-14"
      >
        <h2
          id="automation-lessons-heading"
          className="font-heading text-xl font-semibold tracking-tight sm:text-2xl"
        >
          Lessons
        </h2>
        <p className="text-muted-foreground mt-2 max-w-xl text-sm leading-relaxed sm:text-[0.9375rem]">
          Twelve lessons make up this stage — from automation fundamentals
          through the final Linux Automation and DevOps Challenge. Lesson 1 is
          marked available and will open when its content ships; Lessons 2–12
          remain upcoming until implemented. Follow the order below for the
          planned learning path.
        </p>
        <AutomationLessonJourney />
      </section>
    </PageContainer>
  );
}
