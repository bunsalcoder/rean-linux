import { LessonItem } from "@/components/learn/lesson-item";
import { automationLessons } from "@/config/automation";

export function AutomationLessonJourney() {
  return (
    <ol
      aria-label="Linux Automation and DevOps Fundamentals lessons in planned order"
      className="relative mt-6 sm:mt-8"
    >
      {automationLessons.map((lesson, index) => (
        <LessonItem
          key={lesson.slug}
          lesson={lesson}
          isLast={index === automationLessons.length - 1}
        />
      ))}
    </ol>
  );
}
