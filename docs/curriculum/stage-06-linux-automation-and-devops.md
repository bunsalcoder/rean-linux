# Stage 06 — Linux Automation and DevOps Fundamentals

**Stage ID:** `automation`  
**Route:** `/learn/automation`  
**Level:** 06 · Advanced  
**Status:** Available (curriculum scaffolded; lesson content shipping progressively)  
**Lesson count:** 12

---

## Stage objectives

Stage 06 teaches learners how to automate Linux administration tasks and understand the tools and workflows commonly used in DevOps environments.

By completing this stage, learners should understand:

- Shell automation
- Advanced Bash scripting
- Script reliability and error handling
- Task scheduling and automation
- Configuration management
- Ansible fundamentals
- Infrastructure automation concepts
- Git-based operational workflows
- CI/CD fundamentals
- Docker and container automation
- Environment and deployment management
- Safe automation practices

---

## Target learner level

**Advanced.** Learners should already be comfortable with the Linux command line, system administration basics, security awareness, and reading system evidence from earlier stages.

---

## Prerequisites

This stage builds on:

| Stage | Title                                 | Why it matters                                                         |
| ----- | ------------------------------------- | ---------------------------------------------------------------------- |
| 02    | Linux Essentials                      | Shell basics, Bash scripting foundations, users, permissions, packages |
| 03    | Linux Administration                  | Services, logs, networking, SSH, scheduled tasks, monitoring           |
| 04    | Linux Security and Hardening          | Least privilege, hardening mindset, safe operational changes           |
| 05    | Linux Performance and Troubleshooting | Evidence-based workflows, metrics, and verifying changes               |

Recommended before starting Stage 06:

- Comfort with basic Bash scripts from Stage 02
- Familiarity with cron / scheduled tasks from Stage 03
- Understanding that production changes need validation and rollback thinking

---

## Learning progression

1. Understand automation principles
2. Build reusable Bash scripts
3. Make scripts reliable and safe
4. Automate scheduled tasks
5. Understand configuration management
6. Learn Ansible fundamentals
7. Build reusable Ansible playbooks
8. Manage automation through Git
9. Understand CI/CD pipelines
10. Automate container workflows
11. Manage application deployments
12. Demonstrate integrated knowledge

Advanced Ansible and deployment topics come only after the required fundamentals.

---

## Lessons

Registered metadata lives in `src/config/automation.ts`. Lesson pages open only when content is implemented and an `href` is linked for an `available` lesson.

| #   | ID / slug                  | Title                                 | Route                                        | Status                                              |
| --- | -------------------------- | ------------------------------------- | -------------------------------------------- | --------------------------------------------------- |
| 1   | `fundamentals`             | Automation Fundamentals               | `/learn/automation/fundamentals`             | Available                                           |
| 2   | `advanced-bash-scripting`  | Advanced Bash Scripting               | `/learn/automation/advanced-bash-scripting`  | Coming soon                                         |
| 3   | `bash-error-handling`      | Bash Error Handling and Reliability   | `/learn/automation/bash-error-handling`      | Coming soon                                         |
| 4   | `task-scheduling`          | Task Scheduling and Automation        | `/learn/automation/task-scheduling`          | Coming soon                                         |
| 5   | `configuration-management` | Configuration Management Fundamentals | `/learn/automation/configuration-management` | Coming soon                                         |
| 6   | `ansible-fundamentals`     | Ansible Fundamentals                  | `/learn/automation/ansible-fundamentals`     | Coming soon                                         |
| 7   | `ansible-playbooks`        | Ansible Playbooks and Roles           | `/learn/automation/ansible-playbooks`        | Coming soon                                         |
| 8   | `git-workflows`            | Git for Linux and DevOps Workflows    | `/learn/automation/git-workflows`            | Coming soon                                         |
| 9   | `cicd-fundamentals`        | CI/CD Fundamentals                    | `/learn/automation/cicd-fundamentals`        | Coming soon                                         |
| 10  | `docker-automation`        | Docker and Container Automation       | `/learn/automation/docker-automation`        | Coming soon                                         |
| 11  | `deployment-automation`    | Deployment Automation and Operations  | `/learn/automation/deployment-automation`    | Coming soon                                         |
| 12  | `challenge`                | Linux Automation and DevOps Challenge | `/learn/automation/challenge`                | Coming soon                                         |

---

### Lesson 1 — Automation Fundamentals

**Topics:** What automation means in Linux administration; repetitive tasks and opportunities; manual versus automated operations; idempotency; reliability and repeatability; automation risks and safeguards; choosing appropriate tools.

**Learning outcomes:**

- Explain what automation means for Linux administration
- Identify repetitive tasks that are good automation candidates
- Describe idempotency, reliability, and repeatability
- Recognize automation risks and choose appropriate safeguards

**Depends on:** Stages 02–05 operational foundations.

---

### Lesson 2 — Advanced Bash Scripting

**Topics:** Script structure; variables and arrays; functions; arguments and positional parameters; exit codes; conditional logic; loops; input handling; reusable scripts.

**Learning outcomes:**

- Structure Bash scripts with clear sections and reusable functions
- Handle arguments, exit codes, conditionals, and loops correctly
- Write scripts that can be reused across common admin tasks

**Depends on:** Lesson 1; Stage 02 Bash scripting basics.

---

### Lesson 3 — Bash Error Handling and Reliability

**Topics:** Exit status; error handling; input validation; defensive scripting; logging; debugging scripts; safe cleanup with traps; reliable automation patterns.

**Learning outcomes:**

- Use exit status and error handling to fail safely
- Validate inputs and clean up with traps
- Apply logging and debugging patterns for reliable automation

**Depends on:** Lesson 2.

---

### Lesson 4 — Task Scheduling and Automation

**Topics:** Cron automation; systemd timers; scheduled scripts; job execution environments; logging scheduled tasks; failure detection; choosing cron versus systemd timers.

**Learning outcomes:**

- Schedule scripts with cron and systemd timers
- Account for job environments, logging, and failure detection
- Choose between cron and systemd timers for a given task

**Depends on:** Lessons 2–3; Stage 03 scheduled-task knowledge.

---

### Lesson 5 — Configuration Management Fundamentals

**Topics:** Configuration management concepts; desired state; idempotent operations; declarative versus imperative approaches; configuration drift; inventory and environments; CM workflows.

**Learning outcomes:**

- Explain desired state and configuration drift
- Compare declarative and imperative automation styles
- Describe inventory, environments, and CM workflows

**Depends on:** Lessons 1 and 3–4 (reliability and repeatability mindset).

---

### Lesson 6 — Ansible Fundamentals

**Topics:** Ansible architecture; control nodes and managed nodes; inventory; modules; ad hoc commands; playbooks; YAML fundamentals; Ansible execution concepts.

**Learning outcomes:**

- Describe Ansible control nodes, managed nodes, and inventory
- Explain modules, ad hoc commands, and playbook execution
- Read YAML playbook structure in a simulated lab

**Depends on:** Lesson 5.  
**Safety note:** All Ansible execution must be simulated.

---

### Lesson 7 — Ansible Playbooks and Roles

**Topics:** Playbook structure; tasks and handlers; variables; facts; templates; conditionals and loops; roles; reusable automation.

**Learning outcomes:**

- Structure playbooks with tasks, handlers, and variables
- Use facts, templates, conditionals, and loops effectively
- Organize reusable automation with roles

**Depends on:** Lesson 6.

---

### Lesson 8 — Git for Linux and DevOps Workflows

**Topics:** Git fundamentals; repository structure; commits and branches; merge workflows; configuration versioning; infrastructure-as-code version control; change review; operational collaboration.

**Learning outcomes:**

- Apply Git fundamentals to operational repositories
- Version configuration and infrastructure-as-code safely
- Describe change review and collaboration workflows

**Depends on:** Lessons 5–7 (automation artifacts worth versioning).  
**Safety note:** Never execute real Git commands against real repositories in the product.

---

### Lesson 9 — CI/CD Fundamentals

**Topics:** Continuous integration; continuous delivery and deployment; pipeline stages; build, test, and deployment workflows; pipeline artifacts; environment separation; secrets management concepts; deployment validation and rollback.

**Learning outcomes:**

- Explain CI, CD, and common pipeline stages
- Describe artifacts, environment separation, and secrets concepts
- Outline deployment validation and rollback practices

**Depends on:** Lesson 8.

---

### Lesson 10 — Docker and Container Automation

**Topics:** Container fundamentals; images and containers; Dockerfiles; container lifecycle; environment variables; volumes and networking concepts; container logs; container automation workflows.

**Learning outcomes:**

- Explain images, containers, and Dockerfile basics
- Describe lifecycle, env vars, volumes, and networking concepts
- Outline container automation workflows in simulation

**Depends on:** Lessons 1 and 9 (automation mindset + pipeline context).  
**Safety note:** Educational simulation only — not actual Docker execution.

---

### Lesson 11 — Deployment Automation and Operations

**Topics:** Deployment strategies; release automation; environment configuration; rolling deployments; blue-green deployments; health checks; rollback strategies; post-deployment verification; operational safety.

**Learning outcomes:**

- Compare rolling and blue-green deployment strategies
- Describe health checks, rollback, and verification steps
- Apply operational safety practices to automated releases

**Depends on:** Lessons 9–10.

---

### Lesson 12 — Linux Automation and DevOps Challenge

**Topics:** Integrated automation scenarios spanning Bash, scheduling, configuration management, Ansible, Git, CI/CD, Docker, deployment/rollback, and automation safety.

**Learning outcomes:**

- Complete integrated automation scenarios end to end
- Combine Bash, scheduling, Ansible, Git, CI/CD, and containers
- Demonstrate safe deployment, rollback, and reliability practices

**Depends on:** Lessons 1–11.  
**Note:** Challenge content is implemented separately after the other lessons.

---

## Recommended practical exercises (planned)

All exercises must remain frontend simulations unless the project architecture and safety requirements explicitly change.

| Lesson area              | Example simulated exercises                                           |
| ------------------------ | --------------------------------------------------------------------- |
| Fundamentals             | Classify tasks as automate / do-not-automate; spot missing safeguards |
| Advanced Bash            | Build a reusable script skeleton with args and exit codes             |
| Error handling           | Add validation, logging, and trap-based cleanup                       |
| Scheduling               | Compare cron vs systemd timer for the same job                        |
| Configuration management | Detect drift between desired and actual state                         |
| Ansible                  | Run simulated ad hoc commands and read playbook YAML                  |
| Playbooks / roles        | Assemble a small role with handlers and templates                     |
| Git workflows            | Review a simulated IaC change and merge path                          |
| CI/CD                    | Trace a pipeline from commit to deploy/rollback                       |
| Docker                   | Inspect simulated Dockerfile and container lifecycle                  |
| Deployment               | Choose a strategy and verify health / rollback                        |
| Challenge                | Multi-step incident: script → schedule → Ansible → deploy safely      |

---

## Stage completion outcomes

A learner who finishes Stage 06 should be able to:

1. Decide when automation is appropriate and how to keep it safe
2. Write and reason about reliable Bash automation patterns
3. Schedule recurring work with awareness of environments and failures
4. Explain configuration management and Ansible building blocks
5. Version operational changes with Git-oriented workflows
6. Describe CI/CD pipelines, container automation, and deployment strategies
7. Apply an integrated, evidence-based automation workflow in simulation

---

## Simulation and safety boundaries

Interactive automation exercises for this stage must remain safe frontend simulations.

**Never:**

- Execute real Bash scripts
- Invoke a real shell
- Run Ansible against actual hosts
- Execute Git commands against real repositories
- Build or run actual Docker containers
- Deploy applications
- Access real credentials or secrets
- Execute arbitrary user-provided code
- Use `eval` or spawn processes

All future command output and automation behavior must be simulated in memory.

---

## Registry and navigation notes

- Stage registry: `src/config/learning-path.ts` (`slug: "automation"`, indicator `06`)
- Lesson metadata: `src/config/automation.ts`
- Overview page: `src/app/learn/automation/page.tsx`
- Dedicated learn slug exclusion: `src/app/learn/[slug]/page.tsx`
- Content lessons under `src/content/lessons/automation/` are added when each lesson is implemented (not part of this scaffold step)
  )
