export function AutomationTip() {
  return (
    <aside
      aria-labelledby="automation-tip-heading"
      className="border-border bg-muted/40 mt-8 rounded-lg border p-5 sm:mt-10 sm:p-6"
    >
      <h2
        id="automation-tip-heading"
        className="font-heading text-base font-semibold tracking-tight sm:text-lg"
      >
        Getting started
      </h2>
      <p className="text-muted-foreground mt-2 max-w-xl text-sm leading-relaxed sm:text-[0.9375rem]">
        Start with Automation Fundamentals, then progress through Bash
        scripting, scheduling, configuration management, Ansible, Git, CI/CD,
        containers, and deployment. Finish Linux Performance and Troubleshooting
        first if you are still building confidence with system evidence and
        operational workflows — Stage 06 focuses on safe, simulated automation
        rather than running real scripts, Ansible, Git, or Docker on your host.
      </p>
    </aside>
  );
}
