# Stage 05 Quality Audit — Linux Performance and Troubleshooting

**Audit step:** Step 74  
**Date:** 2026-12-17  
**Scope:** Stage 05 overview + all 12 performance lessons  
**Overall readiness:** **READY**

---

## 1. Audit scope

Audited Stage 05 (`performance`, level 05) including:

| #   | Lesson                                          | Route                                               |
| --- | ----------------------------------------------- | --------------------------------------------------- |
| —   | Stage overview                                  | `/learn/performance`                                |
| 1   | Linux Performance Fundamentals                  | `/learn/performance/fundamentals`                   |
| 2   | CPU Monitoring and Analysis                     | `/learn/performance/cpu-monitoring`                 |
| 3   | Memory and Swap Management                      | `/learn/performance/memory-and-swap`                |
| 4   | Disk I/O Performance                            | `/learn/performance/disk-io-performance`            |
| 5   | Process Performance Troubleshooting             | `/learn/performance/process-performance`            |
| 6   | System Load and Resource Bottlenecks            | `/learn/performance/system-load-and-bottlenecks`    |
| 7   | Network Performance Troubleshooting             | `/learn/performance/network-performance`            |
| 8   | System Logs and Performance Diagnosis           | `/learn/performance/logs-and-performance-diagnosis` |
| 9   | Boot Performance and Startup Troubleshooting    | `/learn/performance/boot-performance`               |
| 10  | Application Performance Troubleshooting         | `/learn/performance/application-performance`        |
| 11  | Linux Performance Optimization                  | `/learn/performance/optimization`                   |
| 12  | Linux Performance and Troubleshooting Challenge | `/learn/performance/challenge`                      |

Work performed: architecture/registry review, content accuracy review, simulator and scenario consistency checks, challenge structure/scoring review, safety scan, UI/accessibility fixes, automated verification (lint, typecheck, Prettier, production build), and HTTP smoke tests of all 13 routes.

---

## 2. Routes tested

| Route                                               | Status   | Evidence                                                        |
| --------------------------------------------------- | -------- | --------------------------------------------------------------- |
| `/learn/performance`                                | **PASS** | HTTP 200; browser snapshot shows STAGE 05 hub, 12 lesson links  |
| `/learn/performance/fundamentals`                   | **PASS** | HTTP 200; title correct; lesson content renders                 |
| `/learn/performance/cpu-monitoring`                 | **PASS** | HTTP 200; title correct                                         |
| `/learn/performance/memory-and-swap`                | **PASS** | HTTP 200; title correct                                         |
| `/learn/performance/disk-io-performance`            | **PASS** | HTTP 200; title correct                                         |
| `/learn/performance/process-performance`            | **PASS** | HTTP 200; title correct                                         |
| `/learn/performance/system-load-and-bottlenecks`    | **PASS** | HTTP 200; title correct                                         |
| `/learn/performance/network-performance`            | **PASS** | HTTP 200; title correct                                         |
| `/learn/performance/logs-and-performance-diagnosis` | **PASS** | HTTP 200; title correct                                         |
| `/learn/performance/boot-performance`               | **PASS** | HTTP 200; title correct                                         |
| `/learn/performance/application-performance`        | **PASS** | HTTP 200; title correct                                         |
| `/learn/performance/optimization`                   | **PASS** | HTTP 200; title correct                                         |
| `/learn/performance/challenge`                      | **PASS** | HTTP 200; browser snapshot shows 12 challenge category sections |
| `/learn/performance/does-not-exist`                 | **PASS** | HTTP 404 (expected; `dynamicParams = false`)                    |

Production build includes all 12 `[slug]` static params under `/learn/performance/[slug]`.

---

## 3. Architecture and registry results

| Check                                  | Status    | Notes                                                                             |
| -------------------------------------- | --------- | --------------------------------------------------------------------------------- |
| Stage ID `performance`                 | **PASS**  | `performancePath.slug`, learning-path entry                                       |
| Stage level 05                         | **PASS**  | `number: 5`, `eyebrow: "STAGE 05"`, `indicator: "05"`, lesson `levelNumber: "05"` |
| Title / difficulty                     | **PASS**  | “Linux Performance and Troubleshooting”, Advanced / ADVANCED                      |
| Exactly 12 lessons registered          | **PASS**  | `performanceLessons` + `lessons/index.ts`                                         |
| Lesson ordering                        | **PASS**  | Matches curriculum order; challenge last                                          |
| Unique slug + route                    | **PASS**  | Unique under `/learn/performance/*`                                               |
| `getLessonBySlug(slug, "performance")` | **PASS**  | All 12 resolve with level                                                         |
| Renders via `LessonContent`            | **PASS**  | Via `LessonLayout` → `LessonContent`                                              |
| No duplicate registrations             | **PASS**  | No duplicate `performance:{slug}` keys                                            |
| Previous/next navigation               | **PASS**  | Authored chain verified; fundamentals previous → `/learn/security`                |
| No broken internal Stage 05 links      | **PASS**  | Scanned content + challenge review hrefs                                          |
| Challenge final position               | **PASS**  | Lesson 12                                                                         |
| Hub copy accuracy                      | **FIXED** | Removed stale “will unlock as implemented” wording                                |

**Warnings (non-blocking):**

- Cross-stage slug reuse (`fundamentals`, `challenge`) requires callers to pass `level` — stage pages do this correctly.
- Curriculum SSG order follows global `lessons` insertion order (currently aligned with `PERFORMANCE_LESSON_SLUGS`).

---

## 4. Content quality results

| Area                         | Status               | Notes                                                                 |
| ---------------------------- | -------------------- | --------------------------------------------------------------------- |
| Learning objectives          | **PASS**             | Present in config and reinforced in lesson summaries                  |
| Linux concept accuracy       | **PASS** / **FIXED** | Core topics correct; D-state / runnable wording tightened             |
| Explanations & examples      | **PASS**             | Clear methodology, metrics, and workflows                             |
| Knowledge checks / exercises | **PASS**             | Mid/final checks on lessons 1–11; lesson 12 is capstone               |
| Difficulty progression       | **PASS**             | Fundamentals → resource labs → correlation → optimization → challenge |

**Content fixes applied:**

- Runnable (R) wording: distinguishes running vs queued runnable tasks.
- Uninterruptible (D) wording: primarily block/disk I/O; most network waits are interruptible (S).

**Sampled accuracy checks (PASS):** load vs CPU util, available vs free memory, I/O wait, swap pressure, IOPS/throughput/latency, DNS vs connectivity, percentiles, pool exhaustion, optimization trade-offs (including “don’t clear page cache / disable swap”).

---

## 5. Simulator test results

| Check                                | Status   | Notes                                                                               |
| ------------------------------------ | -------- | ----------------------------------------------------------------------------------- |
| Commands routed to intended handlers | **PASS** | `terminal-simulator.tsx` performance flags dispatch to matching `simulate*` modules |
| Supported commands useful output     | **PASS** | Reviewed help/output paths across Stage 05 simulators                               |
| Unsupported commands friendly errors | **PASS** | Explicit “not available in this learning terminal” style messages                   |
| Scenario changes update output       | **PASS** | Scenario IDs drive deterministic state builders                                     |
| No cross-lesson simulator bleed      | **PASS** | Mutually exclusive performance mode props                                           |
| Shared terminal backward compatible  | **PASS** | Stage 05 props additive; generic modes unchanged                                    |
| Frontend-only simulation             | **PASS** | See safety section                                                                  |

**Simulator fixes applied:**

- Boot `totalMs` now includes initramfs/initrd so dashboard total matches stage timings and `systemd-analyze time` output.
- Fundamentals `disk-io` scenario memory accounting corrected (`used + free + buff/cache = total`).
- Fundamentals `iostat -x` `aqu-sz` now derived as IOPS × average service time (seconds), aligned with the disk lesson formula.

---

## 6. Scenario consistency results

| Check                               | Status    | Notes                                                          |
| ----------------------------------- | --------- | -------------------------------------------------------------- |
| Deterministic metrics               | **PASS**  | Scenario builders return fixed fictional data                  |
| Related metrics change together     | **PASS**  | Condition packs update CPU/load/memory/disk/network coherently |
| Memory / swap consistency           | **FIXED** | Disk-io fundamentals memory sum corrected                      |
| Disk IOPS / latency / queue         | **FIXED** | Fundamentals `aqu-sz` aligned with disk module                 |
| Boot stage / total / critical chain | **FIXED** | `totalMs` includes initramfs; analyze output updated           |
| App lifecycle sums / percentiles    | **PASS**  | Request stage sum matches total; p50 ≤ p95 ≤ p99               |
| Optimization before/after           | **PASS**  | `compareMetrics` direction and regression marking correct      |
| Network latency / loss scenarios    | **PASS**  | Coherent with topology/timeline narratives                     |

**Remaining warning:** userspace timing vs sum of rootfs/systemd/services/target stage bars can drift slightly in some boot scenarios (teaching approximation). Not user-blocking after total/initramfs fix.

---

## 7. Exercise and challenge results

### Lessons 1–11 exercises / quizzes

| Check                               | Status                                                   |
| ----------------------------------- | -------------------------------------------------------- |
| Questions understandable            | **PASS**                                                 |
| Correct answers valid               | **PASS** (sampled across major quizzes)                  |
| Incorrect explanations useful       | **PASS**                                                 |
| Answers not revealed before attempt | **PASS**                                                 |
| Hints / retry / reset patterns      | **PASS**                                                 |
| Session isolation between lessons   | **PASS** (component-local state; no shared global store) |

### Step 73 challenge (Lesson 12)

| Check                         | Status                 | Evidence                                                                                                       |
| ----------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------- |
| Exactly 36 tasks              | **PASS**               | `PERFORMANCE_CHALLENGE_TASKS`                                                                                  |
| Exactly 12 categories         | **PASS**               | `PERFORMANCE_CHALLENGE_CATEGORIES`                                                                             |
| Three tasks per category      | **PASS**               | All `taskIds` length 3                                                                                         |
| Unique task IDs               | **PASS**               | `fund-1`…`inc-3`                                                                                               |
| Valid validation rules        | **PASS**               | single-choice / command / remediation metadata complete                                                        |
| Hints and retries             | **PASS**               | One-time hints; failed attempts do not complete                                                                |
| Incorrect ≠ successful        | **PASS**               | `completeTask` only on correct                                                                                 |
| Scoring accurate              | **PASS**               | attempt × hint multipliers; max score = sum of base points                                                     |
| Category progress accurate    | **PASS**               | Based on successful completions                                                                                |
| Final completion report gated | **PASS** / **WARNING** | Full “challenge completed” callout requires all 36 successes; partial summary always visible while in progress |

**Challenge polish applied:**

- `net-2` no longer accepts bare `ping` without the gateway address.
- Integrated-incident category review link points to fundamentals (methodology) instead of optimization-only.

---

## 8. Safety audit results

| Category                                                | Status                                              |
| ------------------------------------------------------- | --------------------------------------------------- |
| Real shell / `child_process` / `exec` / `spawn`         | **PASS**                                            |
| `eval` / arbitrary execution                            | **PASS**                                            |
| Host filesystem access (`fs`, real `/proc`, `/var/log`) | **PASS**                                            |
| Real process inspection / termination                   | **PASS** (`kill` is educational refusal)            |
| Real CPU/memory/disk/network monitoring APIs            | **PASS**                                            |
| Real ping / traceroute / DNS / sockets                  | **PASS** (simulated output only)                    |
| Real systemd / service / boot changes                   | **PASS** (mutating actions refused or session-only) |
| Real app/DB connections                                 | **PASS**                                            |
| Frontend-only educational simulation                    | **PASS**                                            |

No unsafe Stage 05 implementations found. Pedagogical mentions of real tools remain instructional text only.

---

## 9. UI and accessibility results

| Check                            | Status    | Notes                                                            |
| -------------------------------- | --------- | ---------------------------------------------------------------- |
| Typography / spacing consistency | **PASS**  | Matches existing Learn design                                    |
| Card / panel styling             | **PASS**  |                                                                  |
| Light / dark themes              | **PASS**  | Theme toggle present; status uses theme-aware classes            |
| Horizontal overflow              | **PASS**  | Tables/terminals use overflow containers                         |
| Dashboard layouts                | **PASS**  |                                                                  |
| Terminal output clipping         | **PASS**  | Scroll regions present                                           |
| Interactive controls usable      | **FIXED** | Keyboard support added for selectable table rows                 |
| Empty / error states             | **PASS**  | e.g. log filter empty state                                      |
| Mobile usability                 | **PASS**  | Responsive grids / overflow; spot-checked structure              |
| Heading hierarchy                | **PASS**  | Hub and lesson h1→h2→h3                                          |
| Keyboard accessibility           | **FIXED** | Row selection + timeline controls                                |
| Focus states                     | **FIXED** | `focus-visible` rings on affected controls                       |
| Accessible labels                | **FIXED** | `aria-label` / `aria-pressed` on interactive rows and chart bars |
| Non-color severity indicators    | **FIXED** | Timeline metric grids now show Normal/Warning/Critical text      |

**Remaining warnings (non-critical):**

- Network topology SVG path emphasis remains mostly visual (mitigated by nearby topology note text).
- Some assessment option buttons outside the fixed set may still lack the practice-button focus polish pattern.

---

## 10. Automated test results

The project has **no dedicated unit/e2e test suite** in `package.json` (scripts: `lint`, `typecheck`, `format:check`, `build`, `dev`, `start` only).

| Check                                   | Status         | Result                                                                                     |
| --------------------------------------- | -------------- | ------------------------------------------------------------------------------------------ |
| ESLint (`npm run lint`)                 | **PASS**       | Clean after a11y prop fix                                                                  |
| TypeScript (`npm run typecheck`)        | **PASS**       | `next typegen` + `tsc --noEmit`                                                            |
| Prettier (`npm run format:check`)       | **PASS**       | All matched files formatted                                                                |
| Production build (`npm run build`)      | **PASS**       | 74 static pages; all Stage 05 routes generated                                             |
| Unit / integration / e2e tests          | **NOT TESTED** | No existing automated test runner configured                                               |
| Browser / HTTP smoke of Stage 05 routes | **PASS**       | All 13 routes HTTP 200; invalid slug 404; hub + fundamentals + challenge opened in browser |

No new test dependencies were added.

---

## 11. Bugs discovered

| ID            | Severity | Finding                                                                   | Resolution |
| ------------- | -------- | ------------------------------------------------------------------------- | ---------- |
| F-S01         | Medium   | Boot `totalMs` omitted initramfs while stage charts included it           | **FIXED**  |
| F-S02         | Medium   | Fundamentals `disk-io` memory: `used+free+buff/cache ≠ total`             | **FIXED**  |
| F-S03         | Medium   | Fundamentals `iostat -x` `aqu-sz` used `%util/40` instead of IOPS×latency | **FIXED**  |
| W-L03/L04     | Low      | Runnable/D-state wording slightly imprecise                               | **FIXED**  |
| W-HUB         | Low      | Overview claimed lessons “will unlock” though all are available           | **FIXED**  |
| A11Y-ROWS     | Medium   | Clickable `<tr>` rows not keyboard-accessible                             | **FIXED**  |
| A11Y-TIMELINE | Low      | Timeline bars/scrubbers lacked labels/focus; color-only severity          | **FIXED**  |
| C-NET2        | Low      | Challenge `net-2` accepted bare `ping`                                    | **FIXED**  |
| C-REV12       | Low      | Integrated-incident review href pointed only at optimization              | **FIXED**  |

No critical unresolved defects remain for Stage 05 readiness.

---

## 12. Files modified

| File                                                             | Change                                                   |
| ---------------------------------------------------------------- | -------------------------------------------------------- |
| `src/lib/simulate-boot-performance.ts`                           | Include initramfs in `totalMs`; sync analyze-time output |
| `src/lib/simulate-performance-fundamentals.ts`                   | Fix disk-io memory accounting; fix `aqu-sz`              |
| `src/content/lessons/performance/system-load-and-bottlenecks.ts` | Clarify R/D-state definitions                            |
| `src/app/learn/performance/page.tsx`                             | Update hub lesson-availability copy                      |
| `src/lib/linux-performance-challenge.ts`                         | Tighten `net-2` commands; fix category 12 review link    |
| `src/components/learn/logs-performance-explorer.tsx`             | Keyboard-accessible log rows                             |
| `src/components/learn/boot-performance-services.tsx`             | Keyboard-accessible service rows                         |
| `src/components/learn/process-performance-dashboard.tsx`         | Keyboard-accessible process rows                         |
| `src/components/learn/process-performance-scheduling-lab.tsx`    | Keyboard-accessible scheduling rows                      |
| `src/components/learn/network-performance-timeline.tsx`          | Timeline a11y + status text                              |
| `src/components/learn/system-load-and-bottlenecks-timeline.tsx`  | Timeline a11y + status text                              |
| `src/components/learn/network-performance-assessment.tsx`        | Button type / focus / disabled polish                    |
| `docs/reviews/stage-05-quality-audit.md`                         | This report (**added**)                                  |

---

## 13. Remaining known issues

| ID     | Status         | Issue                                                                                                              |
| ------ | -------------- | ------------------------------------------------------------------------------------------------------------------ |
| W-S01  | **WARNING**    | Boot userspace label vs sum of rootfs/systemd/services/target stage durations can drift slightly in some scenarios |
| W-S02  | **WARNING**    | Some simplified `top` CPU snapshots omit ni/hi/si/st, so `%us+%sy+%id+%wa` may be &lt; 100%                        |
| W-CH10 | **WARNING**    | Challenge summary panel always shows partial progress; full completion callout is correctly gated on 36 successes  |
| W-TOPO | **WARNING**    | Network topology affected-path emphasis is primarily visual                                                        |
| NO-E2E | **NOT TESTED** | No project e2e suite to automate interactive dashboard/terminal flows                                              |

None of the above block Stage 05 readiness.

---

## 14. Overall Stage 05 readiness assessment

| Completion criterion                | Status                             |
| ----------------------------------- | ---------------------------------- |
| All 13 routes render correctly      | **PASS**                           |
| All 12 lessons correctly registered | **PASS**                           |
| Navigation works                    | **PASS**                           |
| Simulators behave consistently      | **PASS** (after fixes)             |
| Interactive exercises work          | **PASS**                           |
| Challenge scoring correct (36/12/3) | **PASS**                           |
| Safety requirements satisfied       | **PASS**                           |
| No critical UI/a11y problems remain | **PASS** (meaningful issues fixed) |
| Lint, typecheck, build, format pass | **PASS**                           |
| Existing automated tests            | **NOT TESTED** (none configured)   |

### Verdict

**Stage 05 — Linux Performance and Troubleshooting is READY.**

Critical registry, routing, safety, challenge structure, and simulator consistency requirements are satisfied. Discovered medium-severity simulation and accessibility bugs were fixed and rechecked via lint, typecheck, Prettier, production build, and route smoke tests.
