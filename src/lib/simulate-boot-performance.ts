/**
 * Frontend-only boot performance simulation for Stage 05 Lesson 9.
 * Never executes real shell commands, never reads host systemd units, boot
 * logs, kernel messages, or firmware timing. All data is fictional and in-memory.
 */

import type { SimulateResult } from "@/lib/simulate-terminal-command";

export const SIMULATED_BOOT_USER = "bunsal";
export const SIMULATED_BOOT_HOST = "bootlab";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type BootScenarioId =
  | "healthy"
  | "slow-firmware"
  | "slow-kernel"
  | "slow-initramfs"
  | "slow-network"
  | "slow-mount"
  | "failed-service"
  | "dependency-delay"
  | "service-timeout"
  | "multiple-problems";

export type BootStageId =
  | "firmware"
  | "bootloader"
  | "kernel"
  | "initramfs"
  | "rootfs"
  | "systemd"
  | "services"
  | "target";

export type BootStageStatus = "ok" | "slow" | "failed" | "waiting";

export type ServiceUnitState =
  "active" | "failed" | "activating" | "inactive" | "dead";

export type ServiceEnabledState =
  "enabled" | "disabled" | "static" | "masked" | "indirect";

export type BootStage = {
  id: BootStageId;
  label: string;
  durationMs: number;
  status: BootStageStatus;
  summary: string;
  detail: string;
  sequential: boolean;
};

export type BootService = {
  name: string;
  description: string;
  durationMs: number;
  state: ServiceUnitState;
  enabled: ServiceEnabledState;
  after: readonly string[];
  requires: readonly string[];
  wants: readonly string[];
  onCriticalChain: boolean;
  essential: boolean;
  /** Whether this unit is a reasonable optimization candidate when enabled. */
  optionalAtBoot: boolean;
  warning?: string;
  error?: string;
  timeoutMs?: number;
};

export type BootTimings = {
  firmwareMs: number;
  bootloaderMs: number;
  kernelMs: number;
  initramfsMs: number;
  /** Time from PID 1 start until default target (userspace). */
  userspaceMs: number;
  totalMs: number;
  criticalChainMs: number;
};

export type BootJournalEntry = {
  time: string;
  priority: "info" | "warning" | "err";
  unit: string;
  message: string;
};

export type BootDmesgLine = {
  seconds: number;
  message: string;
};

export type SimulatedBootState = {
  scenarioId: BootScenarioId;
  hostname: string;
  clockTime: string;
  target: "multi-user.target" | "graphical.target";
  timings: BootTimings;
  stages: readonly BootStage[];
  services: readonly BootService[];
  journal: readonly BootJournalEntry[];
  dmesg: readonly BootDmesgLine[];
  interpretation: string;
  /** Session-only overrides from the optimization lab. */
  disabledOptional: readonly string[];
};

export type BootScenarioMeta = {
  id: BootScenarioId;
  label: string;
  symptom: string;
  rootCause: string;
};

export type SimulateBootResult = {
  result: SimulateResult;
  state: SimulatedBootState;
};

export type OptimizationActionId =
  | "disable-bluetooth"
  | "disable-cups"
  | "disable-snapd"
  | "disable-ssh"
  | "disable-systemd-udevd"
  | "raise-nginx-timeout"
  | "fix-data-mount";

// ---------------------------------------------------------------------------
// Scenario metadata
// ---------------------------------------------------------------------------

export const BOOT_SCENARIOS: readonly BootScenarioMeta[] = [
  {
    id: "healthy",
    label: "Healthy Boot",
    symptom: "Server reaches multi-user.target promptly with no failed units.",
    rootCause: "Normal firmware, kernel, and userspace startup timing.",
  },
  {
    id: "slow-firmware",
    label: "Slow Firmware",
    symptom: "Long delay before the bootloader even starts.",
    rootCause:
      "Extended BIOS/UEFI initialization (option ROM / hardware probe).",
  },
  {
    id: "slow-kernel",
    label: "Slow Kernel",
    symptom: "Firmware is fine, but kernel initialization takes far too long.",
    rootCause: "Slow device probing and driver initialization in early kernel.",
  },
  {
    id: "slow-initramfs",
    label: "Slow Initramfs",
    symptom: "Kernel loads, then hangs during early userspace in initramfs.",
    rootCause: "Initramfs waits on storage modules / root device discovery.",
  },
  {
    id: "slow-network",
    label: "Slow Network Service",
    symptom: "Login is delayed until network-online completes.",
    rootCause:
      "NetworkManager / network-online.target on the critical chain for dependents.",
  },
  {
    id: "slow-mount",
    label: "Slow Filesystem Mount",
    symptom: "Boot waits while a mount unit blocks local-fs.target.",
    rootCause: "data.mount waits for an unavailable fictional block device.",
  },
  {
    id: "failed-service",
    label: "Failed Startup Service",
    symptom: "Boot completes, but a required application unit fails.",
    rootCause: "nginx.service fails during ExecStart (config / dependency).",
  },
  {
    id: "dependency-delay",
    label: "Dependency-Related Delay",
    symptom: "Several services wait on a slow dependency before continuing.",
    rootCause:
      "postgresql.service delays docker.service via Requires=/After= ordering.",
  },
  {
    id: "service-timeout",
    label: "Service Timeout",
    symptom: "A unit sits in activating until TimeoutStartUSec expires.",
    rootCause: "docker.service exceeds start timeout waiting for a socket.",
  },
  {
    id: "multiple-problems",
    label: "Multiple Startup Problems",
    symptom: "Firmware is slow, a mount delays, and a service fails together.",
    rootCause:
      "Compounded firmware delay + mount wait + nginx failure complicate triage.",
  },
] as const;

export function isBootScenarioId(value: string): value is BootScenarioId {
  return BOOT_SCENARIOS.some((s) => s.id === value);
}

export function getBootScenarioMeta(id: BootScenarioId): BootScenarioMeta {
  return BOOT_SCENARIOS.find((s) => s.id === id) ?? BOOT_SCENARIOS[0]!;
}

// ---------------------------------------------------------------------------
// Stage helpers
// ---------------------------------------------------------------------------

const STAGE_ORDER: readonly BootStageId[] = [
  "firmware",
  "bootloader",
  "kernel",
  "initramfs",
  "rootfs",
  "systemd",
  "services",
  "target",
] as const;

const STAGE_LABELS: Record<BootStageId, string> = {
  firmware: "Firmware (BIOS/UEFI)",
  bootloader: "Bootloader",
  kernel: "Kernel",
  initramfs: "Initramfs",
  rootfs: "Root filesystem",
  systemd: "systemd (PID 1)",
  services: "Service startup",
  target: "Target reached",
};

const STAGE_DEFAULT_DETAIL: Record<BootStageId, string> = {
  firmware:
    "Hardware POST, option ROM initialization, and firmware handoff to the bootloader.",
  bootloader:
    "GRUB (or equivalent) loads the kernel image and initramfs into memory.",
  kernel:
    "Kernel decompresses, initializes core subsystems, and probes devices.",
  initramfs:
    "Temporary root loads modules, finds the real root device, and pivots.",
  rootfs: "Real root filesystem is mounted read-write and prepared for PID 1.",
  systemd:
    "systemd becomes PID 1, mounts API filesystems, and starts the default target.",
  services:
    "Unit graph activates — many services start in parallel subject to dependencies.",
  target:
    "default.target (here multi-user.target) is reached and login becomes available.",
};

function ms(seconds: number): number {
  return Math.round(seconds * 1000);
}

function formatSeconds(msValue: number): string {
  const s = msValue / 1000;
  if (s < 10) {
    return `${s.toFixed(3)}s`;
  }
  return `${s.toFixed(3)}s`;
}

function sum(...values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}

function buildStages(args: {
  firmwareMs: number;
  bootloaderMs: number;
  kernelMs: number;
  initramfsMs: number;
  rootfsMs: number;
  systemdMs: number;
  servicesMs: number;
  targetMs: number;
  slow?: Partial<Record<BootStageId, string>>;
  failed?: Partial<Record<BootStageId, string>>;
  waiting?: Partial<Record<BootStageId, string>>;
}): BootStage[] {
  const durations: Record<BootStageId, number> = {
    firmware: args.firmwareMs,
    bootloader: args.bootloaderMs,
    kernel: args.kernelMs,
    initramfs: args.initramfsMs,
    rootfs: args.rootfsMs,
    systemd: args.systemdMs,
    services: args.servicesMs,
    target: args.targetMs,
  };

  return STAGE_ORDER.map((id) => {
    let status: BootStageStatus = "ok";
    let summary = "Completed normally.";
    if (args.failed?.[id]) {
      status = "failed";
      summary = args.failed[id]!;
    } else if (args.waiting?.[id]) {
      status = "waiting";
      summary = args.waiting[id]!;
    } else if (args.slow?.[id]) {
      status = "slow";
      summary = args.slow[id]!;
    }
    return {
      id,
      label: STAGE_LABELS[id],
      durationMs: durations[id],
      status,
      summary,
      detail: STAGE_DEFAULT_DETAIL[id],
      sequential: id !== "services",
    };
  });
}

// ---------------------------------------------------------------------------
// Baseline services
// ---------------------------------------------------------------------------

function baseServices(
  overrides: Partial<Record<string, Partial<BootService>>> = {},
): BootService[] {
  const list: BootService[] = [
    {
      name: "systemd-udevd.service",
      description: "Rule-based device node and kernel event manager",
      durationMs: ms(0.412),
      state: "active",
      enabled: "static",
      after: ["systemd-journald.socket"],
      requires: [],
      wants: [],
      onCriticalChain: true,
      essential: true,
      optionalAtBoot: false,
    },
    {
      name: "systemd-networkd.service",
      description: "Network configuration management (alternate stack)",
      durationMs: ms(0.28),
      state: "inactive",
      enabled: "disabled",
      after: ["network-pre.target"],
      requires: [],
      wants: [],
      onCriticalChain: false,
      essential: false,
      optionalAtBoot: true,
    },
    {
      name: "NetworkManager.service",
      description: "Network connection manager",
      durationMs: ms(1.842),
      state: "active",
      enabled: "enabled",
      after: ["network-pre.target", "dbus.service"],
      requires: [],
      wants: ["network.target"],
      onCriticalChain: true,
      essential: true,
      optionalAtBoot: false,
    },
    {
      name: "network-online.target",
      description: "Wait for a routable network connection",
      durationMs: ms(0.05),
      state: "active",
      enabled: "static",
      after: ["NetworkManager.service"],
      requires: [],
      wants: ["NetworkManager-wait-online.service"],
      onCriticalChain: true,
      essential: false,
      optionalAtBoot: false,
    },
    {
      name: "local-fs.target",
      description: "Local File Systems",
      durationMs: ms(0.12),
      state: "active",
      enabled: "static",
      after: ["-.mount", "boot.mount"],
      requires: [],
      wants: [],
      onCriticalChain: true,
      essential: true,
      optionalAtBoot: false,
    },
    {
      name: "data.mount",
      description: "Mount /data from fictional device /dev/disk/by-label/DATA",
      durationMs: ms(0.34),
      state: "active",
      enabled: "enabled",
      after: ["local-fs-pre.target"],
      requires: [],
      wants: [],
      onCriticalChain: false,
      essential: false,
      optionalAtBoot: false,
    },
    {
      name: "ssh.service",
      description: "OpenSSH server daemon",
      durationMs: ms(0.186),
      state: "active",
      enabled: "enabled",
      after: ["network.target"],
      requires: [],
      wants: [],
      onCriticalChain: false,
      essential: true,
      optionalAtBoot: false,
    },
    {
      name: "nginx.service",
      description: "A high performance web server",
      durationMs: ms(0.224),
      state: "active",
      enabled: "enabled",
      after: ["network-online.target", "remote-fs.target"],
      requires: ["network-online.target"],
      wants: [],
      onCriticalChain: true,
      essential: false,
      optionalAtBoot: false,
    },
    {
      name: "docker.service",
      description: "Docker Application Container Engine",
      durationMs: ms(1.105),
      state: "active",
      enabled: "enabled",
      after: ["network-online.target", "firewalld.service"],
      requires: [],
      wants: ["docker.socket"],
      onCriticalChain: false,
      essential: false,
      optionalAtBoot: false,
    },
    {
      name: "cron.service",
      description: "Regular background program processing daemon",
      durationMs: ms(0.098),
      state: "active",
      enabled: "enabled",
      after: ["remote-fs.target", "nss-user-lookup.target"],
      requires: [],
      wants: [],
      onCriticalChain: false,
      essential: false,
      optionalAtBoot: true,
    },
    {
      name: "postgresql.service",
      description: "PostgreSQL database server",
      durationMs: ms(2.41),
      state: "active",
      enabled: "enabled",
      after: ["network.target", "local-fs.target"],
      requires: ["local-fs.target"],
      wants: [],
      onCriticalChain: false,
      essential: false,
      optionalAtBoot: false,
    },
    {
      name: "bluetooth.service",
      description: "Bluetooth service (not needed on most servers)",
      durationMs: ms(0.62),
      state: "active",
      enabled: "enabled",
      after: ["dbus.service"],
      requires: [],
      wants: [],
      onCriticalChain: false,
      essential: false,
      optionalAtBoot: true,
    },
    {
      name: "cups.service",
      description: "CUPS printing service (rarely needed on servers)",
      durationMs: ms(0.88),
      state: "active",
      enabled: "enabled",
      after: ["network.target", "cups.path"],
      requires: [],
      wants: [],
      onCriticalChain: false,
      essential: false,
      optionalAtBoot: true,
    },
    {
      name: "snapd.service",
      description: "Snap daemon",
      durationMs: ms(3.24),
      state: "active",
      enabled: "enabled",
      after: ["network.target"],
      requires: [],
      wants: [],
      onCriticalChain: false,
      essential: false,
      optionalAtBoot: true,
    },
  ];

  return list.map((svc) => {
    const patch = overrides[svc.name];
    return patch ? { ...svc, ...patch } : svc;
  });
}

function healthyJournal(): BootJournalEntry[] {
  return [
    {
      time: "08:01:02",
      priority: "info",
      unit: "kernel",
      message: "Linux version 6.8.0-bootlab (simulated)",
    },
    {
      time: "08:01:04",
      priority: "info",
      unit: "systemd",
      message: "systemd 255 running in system mode",
    },
    {
      time: "08:01:05",
      priority: "info",
      unit: "systemd",
      message: "Reached target Local File Systems",
    },
    {
      time: "08:01:07",
      priority: "info",
      unit: "NetworkManager.service",
      message: "Startup complete; carrier acquired on eth0",
    },
    {
      time: "08:01:08",
      priority: "info",
      unit: "nginx.service",
      message: "Started A high performance web server",
    },
    {
      time: "08:01:09",
      priority: "info",
      unit: "systemd",
      message: "Reached target Multi-User System",
    },
  ];
}

function healthyDmesg(): BootDmesgLine[] {
  return [
    { seconds: 0.0, message: "[    0.000000] Booting Linux on simulated CPU" },
    {
      seconds: 0.12,
      message: "[    0.120000] Command line: BOOT_IMAGE=/vmlinuz root=UUID=…",
    },
    {
      seconds: 0.85,
      message: "[    0.850000] ACPI: Early table checksum verification OK",
    },
    { seconds: 1.4, message: "[    1.400000] PCI: Using ACPI for IRQ routing" },
    {
      seconds: 2.1,
      message: "[    2.100000] scsi 0:0:0:0: Direct-Access ATA FAKE-SSD",
    },
    {
      seconds: 2.6,
      message: "[    2.600000] EXT4-fs (sda1): mounted filesystem",
    },
  ];
}

// ---------------------------------------------------------------------------
// Scenario builders
// ---------------------------------------------------------------------------

function withTimings(
  firmwareMs: number,
  bootloaderMs: number,
  kernelMs: number,
  initramfsMs: number,
  userspaceMs: number,
  criticalChainMs: number,
): BootTimings {
  return {
    firmwareMs,
    bootloaderMs,
    kernelMs,
    initramfsMs,
    userspaceMs,
    totalMs: sum(firmwareMs, bootloaderMs, kernelMs, initramfsMs, userspaceMs),
    criticalChainMs,
  };
}

function healthyState(): SimulatedBootState {
  const firmwareMs = ms(2.145);
  const bootloaderMs = ms(0.812);
  const kernelMs = ms(1.924);
  const initramfsMs = ms(0.64);
  const userspaceMs = ms(6.812);
  const criticalChainMs = ms(4.21);

  return {
    scenarioId: "healthy",
    hostname: SIMULATED_BOOT_HOST,
    clockTime: "08:01:12",
    target: "multi-user.target",
    timings: withTimings(
      firmwareMs,
      bootloaderMs,
      kernelMs,
      initramfsMs,
      userspaceMs,
      criticalChainMs,
    ),
    stages: buildStages({
      firmwareMs,
      bootloaderMs,
      kernelMs,
      initramfsMs,
      rootfsMs: ms(0.22),
      systemdMs: ms(0.18),
      servicesMs: ms(6.2),
      targetMs: ms(0.01),
    }),
    services: baseServices(),
    journal: healthyJournal(),
    dmesg: healthyDmesg(),
    interpretation:
      "Firmware, kernel, and userspace timings are within a healthy teaching baseline. No failed units; NetworkManager and nginx are on the critical chain but finish quickly.",
    disabledOptional: [],
  };
}

function slowFirmwareState(): SimulatedBootState {
  const base = healthyState();
  const firmwareMs = ms(28.4);
  const bootloaderMs = ms(0.9);
  const kernelMs = ms(2.0);
  const initramfsMs = ms(0.65);
  const userspaceMs = ms(6.9);
  const criticalChainMs = ms(4.3);

  return {
    ...base,
    scenarioId: "slow-firmware",
    clockTime: "08:01:40",
    timings: withTimings(
      firmwareMs,
      bootloaderMs,
      kernelMs,
      initramfsMs,
      userspaceMs,
      criticalChainMs,
    ),
    stages: buildStages({
      firmwareMs,
      bootloaderMs,
      kernelMs,
      initramfsMs,
      rootfsMs: ms(0.22),
      systemdMs: ms(0.18),
      servicesMs: ms(6.3),
      targetMs: ms(0.01),
      slow: {
        firmware:
          "UEFI option ROM / hardware probe delayed firmware handoff by ~26s.",
      },
    }),
    journal: [
      ...healthyJournal(),
      {
        time: "08:00:32",
        priority: "warning",
        unit: "kernel",
        message: "Firmware handoff delayed (simulated long POST)",
      },
    ],
    interpretation:
      "Userspace is normal — almost all extra wall-clock time is firmware. systemd-analyze blame will not explain this delay.",
    disabledOptional: [],
  };
}

function slowKernelState(): SimulatedBootState {
  const base = healthyState();
  const firmwareMs = ms(2.1);
  const bootloaderMs = ms(0.8);
  const kernelMs = ms(18.6);
  const initramfsMs = ms(0.7);
  const userspaceMs = ms(7.0);
  const criticalChainMs = ms(4.4);

  return {
    ...base,
    scenarioId: "slow-kernel",
    clockTime: "08:01:28",
    timings: withTimings(
      firmwareMs,
      bootloaderMs,
      kernelMs,
      initramfsMs,
      userspaceMs,
      criticalChainMs,
    ),
    stages: buildStages({
      firmwareMs,
      bootloaderMs,
      kernelMs,
      initramfsMs,
      rootfsMs: ms(0.25),
      systemdMs: ms(0.2),
      servicesMs: ms(6.4),
      targetMs: ms(0.01),
      slow: {
        kernel: "Device probe / driver init stretched kernel time to ~18.6s.",
      },
    }),
    dmesg: [
      ...healthyDmesg(),
      {
        seconds: 12.4,
        message:
          "[   12.400000] pci 0000:03:00.0: waiting for firmware (simulated)",
      },
      {
        seconds: 17.9,
        message:
          "[   17.900000] usb 1-4: device descriptor read/64, error -110",
      },
    ],
    journal: [
      ...healthyJournal(),
      {
        time: "08:01:18",
        priority: "warning",
        unit: "kernel",
        message: "Slow device probe during early boot (simulated)",
      },
    ],
    interpretation:
      "Kernel initialization dominates. Inspect dmesg for probe stalls; userspace blame alone misses the problem.",
    disabledOptional: [],
  };
}

function slowInitramfsState(): SimulatedBootState {
  const base = healthyState();
  const firmwareMs = ms(2.0);
  const bootloaderMs = ms(0.75);
  const kernelMs = ms(1.9);
  const initramfsMs = ms(22.5);
  const userspaceMs = ms(29.1);
  const criticalChainMs = ms(4.2);

  return {
    ...base,
    scenarioId: "slow-initramfs",
    clockTime: "08:01:35",
    timings: withTimings(
      firmwareMs,
      bootloaderMs,
      kernelMs,
      initramfsMs,
      userspaceMs,
      criticalChainMs,
    ),
    stages: buildStages({
      firmwareMs,
      bootloaderMs,
      kernelMs,
      initramfsMs,
      rootfsMs: ms(0.4),
      systemdMs: ms(0.2),
      servicesMs: ms(5.9),
      targetMs: ms(0.01),
      slow: {
        initramfs: "Initramfs waited ~22s for root device modules / discovery.",
        rootfs: "Root mount waited on initramfs completion.",
      },
    }),
    journal: [
      {
        time: "08:01:03",
        priority: "warning",
        unit: "dracut",
        message: "Waiting for device /dev/disk/by-uuid/… (simulated)",
      },
      {
        time: "08:01:24",
        priority: "info",
        unit: "dracut",
        message: "Root device appeared; continuing pivot",
      },
      ...healthyJournal().slice(1),
    ],
    interpretation:
      "Most delay is before PID 1 finishes early setup — initramfs root discovery. Service blame is secondary.",
    disabledOptional: [],
  };
}

function slowNetworkState(): SimulatedBootState {
  const base = healthyState();
  const firmwareMs = ms(2.1);
  const bootloaderMs = ms(0.8);
  const kernelMs = ms(1.95);
  const initramfsMs = ms(0.62);
  const userspaceMs = ms(24.8);
  const criticalChainMs = ms(22.6);

  const services = baseServices({
    "NetworkManager.service": {
      durationMs: ms(18.4),
      warning: "DHCP lease delayed; wait-online held for ~18s",
      onCriticalChain: true,
    },
    "network-online.target": {
      durationMs: ms(18.5),
      warning: "Blocked until NetworkManager reports online",
      onCriticalChain: true,
    },
    "nginx.service": {
      durationMs: ms(0.3),
      after: ["network-online.target"],
      warning: "Started only after network-online",
      onCriticalChain: true,
    },
  });

  return {
    ...base,
    scenarioId: "slow-network",
    clockTime: "08:01:30",
    timings: withTimings(
      firmwareMs,
      bootloaderMs,
      kernelMs,
      initramfsMs,
      userspaceMs,
      criticalChainMs,
    ),
    stages: buildStages({
      firmwareMs,
      bootloaderMs,
      kernelMs,
      initramfsMs,
      rootfsMs: ms(0.22),
      systemdMs: ms(0.18),
      servicesMs: ms(23.9),
      targetMs: ms(0.01),
      slow: {
        services:
          "network-online / NetworkManager dominate the critical chain.",
      },
      waiting: {
        services: "nginx waited on network-online.target.",
      },
    }),
    services,
    journal: [
      ...healthyJournal().slice(0, 3),
      {
        time: "08:01:08",
        priority: "warning",
        unit: "NetworkManager.service",
        message: "dhcp4: request timed out; retrying (simulated)",
      },
      {
        time: "08:01:25",
        priority: "info",
        unit: "NetworkManager.service",
        message: "dhcp4: lease acquired on eth0",
      },
      {
        time: "08:01:26",
        priority: "info",
        unit: "nginx.service",
        message: "Started after network-online.target",
      },
      {
        time: "08:01:27",
        priority: "info",
        unit: "systemd",
        message: "Reached target Multi-User System",
      },
    ],
    interpretation:
      "The longest individual blame entry may be NetworkManager, but the critical path is network-online → nginx → multi-user.target. Parallel services finished earlier.",
    disabledOptional: [],
  };
}

function slowMountState(): SimulatedBootState {
  const base = healthyState();
  const firmwareMs = ms(2.0);
  const bootloaderMs = ms(0.78);
  const kernelMs = ms(1.88);
  const initramfsMs = ms(0.6);
  const userspaceMs = ms(36.2);
  const criticalChainMs = ms(33.5);

  const services = baseServices({
    "data.mount": {
      durationMs: ms(31.2),
      state: "activating",
      warning: "Waiting for device /dev/disk/by-label/DATA",
      onCriticalChain: true,
    },
    "local-fs.target": {
      durationMs: ms(31.4),
      warning: "Held by data.mount dependency",
      onCriticalChain: true,
    },
    "postgresql.service": {
      durationMs: ms(2.5),
      warning: "Started after local-fs.target finally completed",
      onCriticalChain: true,
    },
  });

  return {
    ...base,
    scenarioId: "slow-mount",
    clockTime: "08:01:42",
    timings: withTimings(
      firmwareMs,
      bootloaderMs,
      kernelMs,
      initramfsMs,
      userspaceMs,
      criticalChainMs,
    ),
    stages: buildStages({
      firmwareMs,
      bootloaderMs,
      kernelMs,
      initramfsMs,
      rootfsMs: ms(0.3),
      systemdMs: ms(0.2),
      servicesMs: ms(35.4),
      targetMs: ms(0.01),
      slow: {
        services: "Mount dependency delayed local-fs.target.",
      },
      waiting: {
        rootfs: "Additional mount for /data blocked filesystem target.",
      },
    }),
    services,
    journal: [
      ...healthyJournal().slice(0, 2),
      {
        time: "08:01:06",
        priority: "warning",
        unit: "data.mount",
        message:
          "Device /dev/disk/by-label/DATA not present; waiting (simulated)",
      },
      {
        time: "08:01:36",
        priority: "err",
        unit: "data.mount",
        message: "Mount process timed dependency wait (device eventually ok)",
      },
      {
        time: "08:01:37",
        priority: "info",
        unit: "systemd",
        message: "Reached target Local File Systems",
      },
      {
        time: "08:01:40",
        priority: "info",
        unit: "systemd",
        message: "Reached target Multi-User System",
      },
    ],
    interpretation:
      "A mount unit waiting on a missing device blocks local-fs.target and everything that Requires= it. Fix the device/fstab entry — do not disable local-fs.target.",
    disabledOptional: [],
  };
}

function failedServiceState(): SimulatedBootState {
  const base = healthyState();
  const userspaceMs = ms(7.4);
  const criticalChainMs = ms(5.1);

  const services = baseServices({
    "nginx.service": {
      durationMs: ms(1.02),
      state: "failed",
      error: "Failed with result 'exit-code' — invalid directive in config",
      onCriticalChain: false,
    },
  });

  return {
    ...base,
    scenarioId: "failed-service",
    clockTime: "08:01:14",
    timings: {
      ...base.timings,
      userspaceMs,
      totalMs: sum(
        base.timings.firmwareMs,
        base.timings.bootloaderMs,
        base.timings.kernelMs,
        base.timings.initramfsMs,
        userspaceMs,
      ),
      criticalChainMs,
    },
    stages: buildStages({
      firmwareMs: base.timings.firmwareMs,
      bootloaderMs: base.timings.bootloaderMs,
      kernelMs: base.timings.kernelMs,
      initramfsMs: base.timings.initramfsMs,
      rootfsMs: ms(0.22),
      systemdMs: ms(0.18),
      servicesMs: ms(6.8),
      targetMs: ms(0.01),
      failed: {
        services: "nginx.service failed during ExecStart.",
      },
    }),
    services,
    journal: [
      ...healthyJournal().slice(0, 4),
      {
        time: "08:01:09",
        priority: "err",
        unit: "nginx.service",
        message:
          "Failed to start A high performance web server: exit-code (simulated)",
      },
      {
        time: "08:01:09",
        priority: "err",
        unit: "nginx.service",
        message: 'nginx: [emerg] unknown directive "listn" in /etc/nginx/…',
      },
      {
        time: "08:01:10",
        priority: "info",
        unit: "systemd",
        message: "Reached target Multi-User System",
      },
    ],
    interpretation:
      "multi-user.target can still be reached while a non-blocking unit fails. Boot time may look fine; availability of the app is not. Check systemctl status and journalctl -b -u nginx.",
    disabledOptional: [],
  };
}

function dependencyDelayState(): SimulatedBootState {
  const base = healthyState();
  const userspaceMs = ms(21.6);
  const criticalChainMs = ms(18.9);

  const services = baseServices({
    "postgresql.service": {
      durationMs: ms(14.8),
      warning: "Slow recovery / WAL replay (simulated)",
      onCriticalChain: true,
    },
    "docker.service": {
      durationMs: ms(1.2),
      after: ["network-online.target", "postgresql.service"],
      requires: ["postgresql.service"],
      warning: "Requires=postgresql.service — waited on DB readiness",
      onCriticalChain: true,
    },
  });

  return {
    ...base,
    scenarioId: "dependency-delay",
    clockTime: "08:01:26",
    timings: {
      ...base.timings,
      userspaceMs,
      totalMs: sum(
        base.timings.firmwareMs,
        base.timings.bootloaderMs,
        base.timings.kernelMs,
        base.timings.initramfsMs,
        userspaceMs,
      ),
      criticalChainMs,
    },
    stages: buildStages({
      firmwareMs: base.timings.firmwareMs,
      bootloaderMs: base.timings.bootloaderMs,
      kernelMs: base.timings.kernelMs,
      initramfsMs: base.timings.initramfsMs,
      rootfsMs: ms(0.22),
      systemdMs: ms(0.18),
      servicesMs: ms(20.8),
      targetMs: ms(0.01),
      slow: {
        services:
          "Dependency chain postgresql → docker stretched the critical path.",
      },
      waiting: {
        services:
          "docker waited on postgresql even though other units ran in parallel.",
      },
    }),
    services,
    journal: [
      ...healthyJournal().slice(0, 3),
      {
        time: "08:01:08",
        priority: "warning",
        unit: "postgresql.service",
        message: "database system was interrupted; recovering (simulated)",
      },
      {
        time: "08:01:22",
        priority: "info",
        unit: "postgresql.service",
        message: "database system is ready to accept connections",
      },
      {
        time: "08:01:23",
        priority: "info",
        unit: "docker.service",
        message: "Started after postgresql.service dependency",
      },
      {
        time: "08:01:24",
        priority: "info",
        unit: "systemd",
        message: "Reached target Multi-User System",
      },
    ],
    interpretation:
      "snapd may show a long blame time, but the critical chain is postgresql → docker. Parallel startup means the slowest unit is not always the critical path.",
    disabledOptional: [],
  };
}

function serviceTimeoutState(): SimulatedBootState {
  const base = healthyState();
  const userspaceMs = ms(48.2);
  const criticalChainMs = ms(45.0);

  const services = baseServices({
    "docker.service": {
      durationMs: ms(90.0),
      state: "failed",
      timeoutMs: ms(90),
      error: "Failed with result 'timeout' — start operation timed out",
      onCriticalChain: true,
      warning: "Job docker.service/start timed out",
    },
  });

  return {
    ...base,
    scenarioId: "service-timeout",
    clockTime: "08:02:05",
    timings: {
      ...base.timings,
      userspaceMs,
      totalMs: sum(
        base.timings.firmwareMs,
        base.timings.bootloaderMs,
        base.timings.kernelMs,
        base.timings.initramfsMs,
        userspaceMs,
      ),
      criticalChainMs,
    },
    stages: buildStages({
      firmwareMs: base.timings.firmwareMs,
      bootloaderMs: base.timings.bootloaderMs,
      kernelMs: base.timings.kernelMs,
      initramfsMs: base.timings.initramfsMs,
      rootfsMs: ms(0.22),
      systemdMs: ms(0.18),
      servicesMs: ms(47.5),
      targetMs: ms(0.01),
      failed: {
        services: "docker.service hit TimeoutStartUSec and failed.",
      },
      slow: {
        services: "Activating wait consumed ~90s before timeout.",
      },
    }),
    services,
    journal: [
      ...healthyJournal().slice(0, 3),
      {
        time: "08:01:10",
        priority: "warning",
        unit: "docker.service",
        message: "Starting Docker Application Container Engine…",
      },
      {
        time: "08:02:00",
        priority: "err",
        unit: "docker.service",
        message:
          "docker.service: start operation timed out. Terminating. (simulated)",
      },
      {
        time: "08:02:01",
        priority: "err",
        unit: "docker.service",
        message: "Failed with result 'timeout'.",
      },
      {
        time: "08:02:02",
        priority: "info",
        unit: "systemd",
        message: "Reached target Multi-User System",
      },
    ],
    interpretation:
      "A start timeout is both a failure and a boot-time bottleneck. Investigate why the unit never became ready — raising the timeout without fixing the hang is usually wrong.",
    disabledOptional: [],
  };
}

function multipleProblemsState(): SimulatedBootState {
  const firmwareMs = ms(16.2);
  const bootloaderMs = ms(0.85);
  const kernelMs = ms(2.1);
  const initramfsMs = ms(0.7);
  const userspaceMs = ms(34.5);
  const criticalChainMs = ms(30.8);

  const services = baseServices({
    "data.mount": {
      durationMs: ms(22.0),
      state: "activating",
      warning: "Waiting for /dev/disk/by-label/DATA",
      onCriticalChain: true,
    },
    "local-fs.target": {
      durationMs: ms(22.2),
      warning: "Held by data.mount",
      onCriticalChain: true,
    },
    "nginx.service": {
      durationMs: ms(0.9),
      state: "failed",
      error: "Failed with result 'exit-code'",
      onCriticalChain: false,
    },
    "NetworkManager.service": {
      durationMs: ms(4.2),
      warning: "DHCP slower than baseline",
    },
  });

  return {
    scenarioId: "multiple-problems",
    hostname: SIMULATED_BOOT_HOST,
    clockTime: "08:02:00",
    target: "multi-user.target",
    timings: withTimings(
      firmwareMs,
      bootloaderMs,
      kernelMs,
      initramfsMs,
      userspaceMs,
      criticalChainMs,
    ),
    stages: buildStages({
      firmwareMs,
      bootloaderMs,
      kernelMs,
      initramfsMs,
      rootfsMs: ms(0.35),
      systemdMs: ms(0.2),
      servicesMs: ms(33.6),
      targetMs: ms(0.01),
      slow: {
        firmware: "Firmware POST longer than healthy baseline.",
        services: "Mount wait dominates userspace critical chain.",
      },
      failed: {
        services: "nginx.service also failed during this boot.",
      },
    }),
    services,
    journal: [
      {
        time: "08:00:45",
        priority: "warning",
        unit: "kernel",
        message: "Firmware delay noted (simulated)",
      },
      {
        time: "08:01:08",
        priority: "warning",
        unit: "data.mount",
        message: "Waiting for device /dev/disk/by-label/DATA",
      },
      {
        time: "08:01:30",
        priority: "info",
        unit: "systemd",
        message: "Reached target Local File Systems",
      },
      {
        time: "08:01:32",
        priority: "err",
        unit: "nginx.service",
        message: "Failed to start — exit-code (simulated)",
      },
      {
        time: "08:01:35",
        priority: "info",
        unit: "systemd",
        message: "Reached target Multi-User System",
      },
    ],
    dmesg: healthyDmesg(),
    interpretation:
      "Separate firmware time from userspace. Mount delay explains most of systemd-analyze time; nginx failure is a distinct availability issue — do not conflate them.",
    disabledOptional: [],
  };
}

const SCENARIO_BUILDERS: Record<BootScenarioId, () => SimulatedBootState> = {
  healthy: healthyState,
  "slow-firmware": slowFirmwareState,
  "slow-kernel": slowKernelState,
  "slow-initramfs": slowInitramfsState,
  "slow-network": slowNetworkState,
  "slow-mount": slowMountState,
  "failed-service": failedServiceState,
  "dependency-delay": dependencyDelayState,
  "service-timeout": serviceTimeoutState,
  "multiple-problems": multipleProblemsState,
};

// ---------------------------------------------------------------------------
// State API
// ---------------------------------------------------------------------------

export function createInitialBootState(
  scenarioId: BootScenarioId = "healthy",
): SimulatedBootState {
  return SCENARIO_BUILDERS[scenarioId]();
}

export function cloneBootState(state: SimulatedBootState): SimulatedBootState {
  return {
    ...state,
    timings: { ...state.timings },
    stages: state.stages.map((s) => ({ ...s })),
    services: state.services.map((s) => ({
      ...s,
      after: [...s.after],
      requires: [...s.requires],
      wants: [...s.wants],
    })),
    journal: state.journal.map((j) => ({ ...j })),
    dmesg: state.dmesg.map((d) => ({ ...d })),
    disabledOptional: [...state.disabledOptional],
  };
}

export function formatBootPrompt(): string {
  return `${SIMULATED_BOOT_USER}@${SIMULATED_BOOT_HOST}:~$`;
}

export const DEFAULT_BOOT_SUGGESTIONS = [
  "systemd-analyze",
  "systemd-analyze time",
  "systemd-analyze blame",
  "systemd-analyze critical-chain",
  "systemctl list-units --failed",
  "systemctl status nginx",
  "systemctl is-enabled nginx",
  "systemctl is-active nginx",
  "journalctl -b",
  "journalctl -b -p warning",
  "dmesg",
  "help",
] as const;

export function getBootStage(state: SimulatedBootState, id: BootStageId) {
  return state.stages.find((s) => s.id === id);
}

export function getFailedServices(state: SimulatedBootState): BootService[] {
  return state.services.filter((s) => s.state === "failed");
}

export function getWaitingServices(state: SimulatedBootState): BootService[] {
  return state.services.filter(
    (s) =>
      s.state === "activating" ||
      Boolean(s.warning?.toLowerCase().includes("wait")),
  );
}

export function getCriticalChainServices(
  state: SimulatedBootState,
): BootService[] {
  return state.services
    .filter((s) => s.onCriticalChain)
    .sort((a, b) => b.durationMs - a.durationMs);
}

export function getServicesSortedByDuration(
  state: SimulatedBootState,
): BootService[] {
  return [...state.services].sort((a, b) => b.durationMs - a.durationMs);
}

/** Apply session-only optimization changes and recompute timings. */
export function applyBootOptimization(
  state: SimulatedBootState,
  actionId: OptimizationActionId,
): { state: SimulatedBootState; message: string; safe: boolean } {
  const next = cloneBootState(state);

  const disableOptional = (name: string, label: string) => {
    const svc = next.services.find((s) => s.name === name);
    if (!svc) {
      return {
        state: next,
        message: `Unknown unit ${name} in this lab.`,
        safe: false,
      };
    }
    if (svc.essential || !svc.optionalAtBoot) {
      return {
        state: next,
        message: `Refused: ${name} is treated as essential or not an optional boot candidate in this lab. Investigate dependencies first.`,
        safe: false,
      };
    }
    if (next.disabledOptional.includes(name)) {
      return {
        state: next,
        message: `${name} is already disabled in this session.`,
        safe: true,
      };
    }
    const savedMs = svc.durationMs;
    next.disabledOptional = [...next.disabledOptional, name];
    next.services = next.services.map((s) =>
      s.name === name
        ? {
            ...s,
            enabled: "disabled" as const,
            state: "inactive" as const,
            durationMs: 0,
            onCriticalChain: false,
            warning: undefined,
          }
        : s,
    );
    const shrink = Math.min(savedMs, Math.round(savedMs * 0.85));
    next.timings = {
      ...next.timings,
      userspaceMs: Math.max(ms(2), next.timings.userspaceMs - shrink),
      totalMs: Math.max(ms(3), next.timings.totalMs - shrink),
      criticalChainMs: Math.max(
        ms(1),
        next.timings.criticalChainMs -
          (svc.onCriticalChain ? Math.round(shrink * 0.4) : 0),
      ),
    };
    next.stages = next.stages.map((stage) =>
      stage.id === "services"
        ? {
            ...stage,
            durationMs: Math.max(ms(1), stage.durationMs - shrink),
            summary: `Optional unit ${name} disabled in simulation.`,
          }
        : stage,
    );
    next.interpretation = `Simulated disable of ${label}: userspace shortened by ~${formatSeconds(shrink)}. Validate that no workload needed this unit.`;
    return {
      state: next,
      message: `Simulated: disabled ${name} at boot (−${formatSeconds(shrink)} userspace estimate). Session-only — host unchanged.`,
      safe: true,
    };
  };

  switch (actionId) {
    case "disable-bluetooth":
      return disableOptional("bluetooth.service", "Bluetooth");
    case "disable-cups":
      return disableOptional("cups.service", "CUPS");
    case "disable-snapd":
      return disableOptional("snapd.service", "snapd");
    case "disable-ssh":
      return {
        state: next,
        message:
          "Refused: ssh.service is essential for remote administration in this lab. Disabling it blindly can lock you out.",
        safe: false,
      };
    case "disable-systemd-udevd":
      return {
        state: next,
        message:
          "Refused: systemd-udevd.service is essential for device management. Never disable it to chase boot time.",
        safe: false,
      };
    case "raise-nginx-timeout": {
      const nginx = next.services.find((s) => s.name === "nginx.service");
      if (!nginx || nginx.state !== "failed") {
        return {
          state: next,
          message:
            "Raising a start timeout is not the right first move unless a unit is timing out. Fix config/failures first; nginx is not in a timeout state here.",
          safe: false,
        };
      }
      return {
        state: next,
        message:
          "Not recommended: nginx failed with exit-code (config), not a start timeout. Fix the unit failure instead of raising timeouts.",
        safe: false,
      };
    }
    case "fix-data-mount": {
      const mount = next.services.find((s) => s.name === "data.mount");
      if (!mount || (!mount.warning && mount.state !== "activating")) {
        return {
          state: next,
          message:
            "No delayed data.mount in the current scenario. Inspect mounts only when local-fs is waiting.",
          safe: false,
        };
      }
      const savedMs = Math.max(ms(5), mount.durationMs - ms(0.4));
      next.services = next.services.map((s) => {
        if (s.name === "data.mount") {
          return {
            ...s,
            durationMs: ms(0.35),
            state: "active" as const,
            warning: undefined,
            onCriticalChain: false,
          };
        }
        if (s.name === "local-fs.target") {
          return {
            ...s,
            durationMs: ms(0.15),
            warning: undefined,
          };
        }
        return s;
      });
      next.timings = {
        ...next.timings,
        userspaceMs: Math.max(ms(4), next.timings.userspaceMs - savedMs),
        totalMs: Math.max(ms(5), next.timings.totalMs - savedMs),
        criticalChainMs: Math.max(
          ms(2),
          next.timings.criticalChainMs - Math.round(savedMs * 0.9),
        ),
      };
      next.stages = next.stages.map((stage) =>
        stage.id === "services" || stage.id === "rootfs"
          ? {
              ...stage,
              durationMs:
                stage.id === "services"
                  ? Math.max(ms(2), stage.durationMs - savedMs)
                  : stage.durationMs,
              status: "ok" as const,
              summary: "data.mount dependency cleared in simulation.",
            }
          : stage,
      );
      next.interpretation =
        "Simulated fix: restored /dev/disk/by-label/DATA availability so data.mount no longer blocks local-fs.target.";
      return {
        state: next,
        message: `Simulated: fixed data.mount device wait (−${formatSeconds(savedMs)}). Prefer fixing mounts over disabling local-fs.target.`,
        safe: true,
      };
    }
    default: {
      const _exhaustive: never = actionId;
      return {
        state: next,
        message: `Unknown action: ${String(_exhaustive)}`,
        safe: false,
      };
    }
  }
}

export const OPTIMIZATION_ACTIONS: readonly {
  id: OptimizationActionId;
  label: string;
  description: string;
}[] = [
  {
    id: "disable-bluetooth",
    label: "Disable bluetooth.service",
    description:
      "Optional on headless servers — verify nothing needs BT first.",
  },
  {
    id: "disable-cups",
    label: "Disable cups.service",
    description: "Printing stack — often unnecessary on servers.",
  },
  {
    id: "disable-snapd",
    label: "Disable snapd.service",
    description: "Heavy optional daemon if unused — confirm no snaps required.",
  },
  {
    id: "disable-ssh",
    label: "Disable ssh.service",
    description: "Dangerous on remote hosts — lab will refuse.",
  },
  {
    id: "disable-systemd-udevd",
    label: "Disable systemd-udevd.service",
    description: "Essential device manager — lab will refuse.",
  },
  {
    id: "raise-nginx-timeout",
    label: "Raise nginx start timeout",
    description: "Usually wrong when the unit fails with exit-code.",
  },
  {
    id: "fix-data-mount",
    label: "Fix data.mount device",
    description: "Clear a fictional missing-device wait when present.",
  },
] as const;

// ---------------------------------------------------------------------------
// Command formatting
// ---------------------------------------------------------------------------

function formatAnalyzeTime(state: SimulatedBootState): string[] {
  const t = state.timings;
  return [
    `Startup finished in ${formatSeconds(t.firmwareMs)} (firmware) + ${formatSeconds(t.bootloaderMs)} (loader) + ${formatSeconds(t.kernelMs)} (kernel) + ${formatSeconds(t.initramfsMs)} (initrd) + ${formatSeconds(t.userspaceMs)} (userspace) = ${formatSeconds(t.totalMs)}`,
    `${state.target} reached after ${formatSeconds(t.userspaceMs)} in userspace.`,
    `(Teaching note: initrd/initramfs is shown separately so stage timings match the total.)`,
  ];
}

function formatAnalyzeBlame(state: SimulatedBootState): string[] {
  const rows = getServicesSortedByDuration(state).filter(
    (s) => s.durationMs > 0 && s.enabled !== "disabled",
  );
  const lines = ["Time to start services (simulated):", ""];
  for (const svc of rows.slice(0, 12)) {
    const time = formatSeconds(svc.durationMs).padStart(9, " ");
    lines.push(`${time} ${svc.name}`);
  }
  return lines;
}

function formatCriticalChain(state: SimulatedBootState): string[] {
  const chain = getCriticalChainServices(state);
  const lines = [
    `The time after the unit is active or started is printed after the @ character.`,
    `The time the unit takes to start is printed after the + character.`,
    "",
    `${state.target} @${formatSeconds(state.timings.userspaceMs)}`,
  ];

  if (chain.length === 0) {
    lines.push("└─(no extended critical chain in this scenario)");
    return lines;
  }

  chain.forEach((svc, index) => {
    const prefix = index === chain.length - 1 ? "└─" : "├─";
    const branch = index === chain.length - 1 ? "  " : "│ ";
    lines.push(
      `${prefix}${svc.name} @${formatSeconds(state.timings.userspaceMs - svc.durationMs / 2)}`,
    );
    lines.push(`${branch}└─(+${formatSeconds(svc.durationMs)})`);
  });

  lines.push("");
  lines.push(
    `Critical-chain duration (teaching estimate): ${formatSeconds(state.timings.criticalChainMs)}`,
  );
  return lines;
}

function formatListUnits(
  state: SimulatedBootState,
  failedOnly: boolean,
): string[] {
  const units = failedOnly
    ? state.services.filter((s) => s.state === "failed")
    : state.services.filter(
        (s) => s.state !== "inactive" && s.state !== "dead",
      );

  const lines = [
    "  UNIT                         LOAD   ACTIVE      SUB     DESCRIPTION",
    ...units.map((s) => {
      const load = "loaded";
      const active =
        s.state === "failed"
          ? "failed"
          : s.state === "activating"
            ? "activating"
            : "active";
      const sub =
        s.state === "failed"
          ? "failed"
          : s.state === "activating"
            ? "start"
            : "running";
      return `  ${s.name.padEnd(28)} ${load.padEnd(6)} ${active.padEnd(11)} ${sub.padEnd(7)} ${s.description}`;
    }),
    "",
    `LOAD   = Reflects whether unit definition was properly loaded.`,
    `ACTIVE = The high-level unit activation state.`,
    `SUB    = The low-level unit activation state.`,
    "",
    `${units.length} loaded units listed (simulated).`,
  ];
  return lines;
}

function formatListUnitFiles(state: SimulatedBootState): string[] {
  const lines = ["UNIT FILE                     STATE     PRESET", ""];
  for (const s of state.services) {
    lines.push(
      `${s.name.padEnd(29)} ${s.enabled.padEnd(9)} ${s.enabled === "enabled" ? "enabled" : "disabled"}`,
    );
  }
  lines.push("");
  lines.push(`${state.services.length} unit files listed (simulated).`);
  return lines;
}

function formatStatus(state: SimulatedBootState, name: string): string[] {
  const resolved = resolveUnitName(name);
  const svc = state.services.find(
    (s) => s.name === resolved || s.name === `${resolved}.service`,
  );
  if (!svc) {
    return [
      `Unit ${resolved}.service could not be found in this simulated environment.`,
    ];
  }

  const activeLine =
    svc.state === "failed"
      ? "     Active: failed (Result: exit-code) since Thu 2026-12-04 08:01:09 UTC; 3min ago"
      : svc.state === "activating"
        ? "     Active: activating (start) since Thu 2026-12-04 08:01:05 UTC; 30s ago"
        : svc.state === "active"
          ? "     Active: active (running) since Thu 2026-12-04 08:01:08 UTC; 4min ago"
          : "     Active: inactive (dead)";

  const lines = [
    `● ${svc.name} - ${svc.description}`,
    `     Loaded: loaded (/lib/systemd/system/${svc.name}; ${svc.enabled}; preset: ${svc.enabled === "enabled" ? "enabled" : "disabled"})`,
    activeLine,
    `   Main PID: ${svc.state === "active" ? "1240" : "n/a"} (${svc.name.replace(".service", "")})`,
    `      Tasks: ${svc.state === "active" ? "3" : "0"}`,
    `     Memory: ${svc.state === "active" ? "12.4M" : "0B"}`,
    `        CPU: ${formatSeconds(svc.durationMs)}`,
    "",
  ];

  if (svc.error) {
    lines.push(
      `Dec 04 08:01:09 ${SIMULATED_BOOT_HOST} systemd[1]: ${svc.error}`,
    );
  }
  if (svc.warning) {
    lines.push(
      `Dec 04 08:01:08 ${SIMULATED_BOOT_HOST} systemd[1]: ${svc.warning}`,
    );
  }
  if (!svc.error && !svc.warning && svc.state === "active") {
    lines.push(
      `Dec 04 08:01:08 ${SIMULATED_BOOT_HOST} systemd[1]: Started ${svc.description}.`,
    );
  }
  return lines;
}

function formatIsEnabled(state: SimulatedBootState, name: string): string[] {
  const resolved = resolveUnitName(name);
  const svc = state.services.find(
    (s) => s.name === resolved || s.name === `${resolved}.service`,
  );
  if (!svc) {
    return [
      `Failed to get unit file state for ${resolved}: No such file (simulated)`,
    ];
  }
  return [svc.enabled];
}

function formatIsActive(state: SimulatedBootState, name: string): string[] {
  const resolved = resolveUnitName(name);
  const svc = state.services.find(
    (s) => s.name === resolved || s.name === `${resolved}.service`,
  );
  if (!svc) {
    return ["unknown"];
  }
  if (svc.state === "active") return ["active"];
  if (svc.state === "failed") return ["failed"];
  if (svc.state === "activating") return ["activating"];
  return ["inactive"];
}

function formatJournal(
  state: SimulatedBootState,
  warningOnly: boolean,
): string[] {
  const entries = warningOnly
    ? state.journal.filter(
        (e) => e.priority === "warning" || e.priority === "err",
      )
    : state.journal;

  if (entries.length === 0) {
    return ["-- No entries --"];
  }

  return entries.map(
    (e) => `Dec 04 ${e.time} ${SIMULATED_BOOT_HOST} ${e.unit}: ${e.message}`,
  );
}

function formatDmesg(state: SimulatedBootState): string[] {
  return state.dmesg.map((line) => line.message);
}

function resolveUnitName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return trimmed;
  if (trimmed.includes(".")) return trimmed;
  return `${trimmed}.service`;
}

function tokenize(input: string): string[] {
  return input.trim().split(/\s+/).filter(Boolean);
}

const HELP_LINES = [
  "Boot performance lab — simulated commands only:",
  "",
  "  systemd-analyze                 Summary of boot timing",
  "  systemd-analyze time            Firmware / kernel / userspace times",
  "  systemd-analyze blame           Units sorted by start duration",
  "  systemd-analyze critical-chain  Dependency critical path",
  "  systemctl list-units            List loaded units",
  "  systemctl list-units --failed   List failed units",
  "  systemctl list-unit-files       Unit enablement state",
  "  systemctl status UNIT           Unit status + recent lines",
  "  systemctl is-enabled UNIT       enabled / disabled / static…",
  "  systemctl is-active UNIT        active / failed / inactive…",
  "  journalctl -b                   Messages from this boot",
  "  journalctl -b -p warning        Warnings and worse this boot",
  "  dmesg                           Kernel ring buffer (simulated)",
  "  help                            Show this help",
  "  clear                           Clear the terminal",
  "",
  "All output is fictional training data. No host systemd or logs are accessed.",
] as const;

// ---------------------------------------------------------------------------
// Command entry point
// ---------------------------------------------------------------------------

export function simulateBootCommand(
  rawInput: string,
  state: SimulatedBootState,
): SimulateBootResult {
  const input = rawInput.trim();
  if (!input) {
    return { result: { kind: "empty" }, state };
  }

  const tokens = tokenize(input);
  const cmd = tokens[0]?.toLowerCase() ?? "";

  if (cmd === "clear") {
    return { result: { kind: "clear" }, state };
  }

  if (cmd === "help" || cmd === "?") {
    return { result: { kind: "output", lines: HELP_LINES }, state };
  }

  if (cmd === "systemd-analyze") {
    const sub = tokens[1]?.toLowerCase();
    if (!sub || sub === "time") {
      return {
        result: { kind: "output", lines: formatAnalyzeTime(state) },
        state,
      };
    }
    if (sub === "blame") {
      return {
        result: { kind: "output", lines: formatAnalyzeBlame(state) },
        state,
      };
    }
    if (sub === "critical-chain") {
      return {
        result: { kind: "output", lines: formatCriticalChain(state) },
        state,
      };
    }
    return {
      result: {
        kind: "output",
        lines: [
          `Unknown systemd-analyze verb '${sub}' in this learning terminal.`,
          "Supported: time, blame, critical-chain (or no verb).",
        ],
      },
      state,
    };
  }

  if (cmd === "systemctl") {
    const action = tokens[1]?.toLowerCase();
    if (!action) {
      return {
        result: {
          kind: "output",
          lines: [
            "Usage: systemctl COMMAND …",
            "Try: status, list-units, list-unit-files, is-enabled, is-active",
          ],
        },
        state,
      };
    }

    if (action === "list-units") {
      const failedOnly = tokens.includes("--failed");
      return {
        result: {
          kind: "output",
          lines: formatListUnits(state, failedOnly),
        },
        state,
      };
    }

    if (action === "list-unit-files") {
      return {
        result: { kind: "output", lines: formatListUnitFiles(state) },
        state,
      };
    }

    if (action === "status") {
      const unit = tokens[2];
      if (!unit) {
        return {
          result: {
            kind: "output",
            lines: ["Usage: systemctl status UNIT"],
          },
          state,
        };
      }
      return {
        result: { kind: "output", lines: formatStatus(state, unit) },
        state,
      };
    }

    if (action === "is-enabled") {
      const unit = tokens[2];
      if (!unit) {
        return {
          result: {
            kind: "output",
            lines: ["Usage: systemctl is-enabled UNIT"],
          },
          state,
        };
      }
      return {
        result: { kind: "output", lines: formatIsEnabled(state, unit) },
        state,
      };
    }

    if (action === "is-active") {
      const unit = tokens[2];
      if (!unit) {
        return {
          result: {
            kind: "output",
            lines: ["Usage: systemctl is-active UNIT"],
          },
          state,
        };
      }
      return {
        result: { kind: "output", lines: formatIsActive(state, unit) },
        state,
      };
    }

    if (
      action === "start" ||
      action === "stop" ||
      action === "restart" ||
      action === "enable" ||
      action === "disable"
    ) {
      return {
        result: {
          kind: "output",
          lines: [
            `Refused: systemctl ${action} is not available in this boot-performance lab.`,
            "Use the optimization exercise for session-only simulated changes.",
            "This terminal never modifies host services.",
          ],
        },
        state,
      };
    }

    return {
      result: {
        kind: "output",
        lines: [
          `Unknown systemctl command '${action}' in this learning terminal.`,
          "Supported: list-units, list-unit-files, status, is-enabled, is-active",
        ],
      },
      state,
    };
  }

  if (cmd === "journalctl") {
    const hasBoot = tokens.includes("-b");
    const pIndex = tokens.indexOf("-p");
    const priority =
      pIndex >= 0 ? tokens[pIndex + 1]?.toLowerCase() : undefined;
    const warningOnly =
      priority === "warning" ||
      priority === "warn" ||
      priority === "err" ||
      priority === "error";

    if (!hasBoot && tokens.length > 1 && !priority) {
      return {
        result: {
          kind: "output",
          lines: [
            "In this lab, use journalctl -b or journalctl -b -p warning.",
            "Other journalctl filters are not simulated here.",
          ],
        },
        state,
      };
    }

    return {
      result: {
        kind: "output",
        lines: formatJournal(state, warningOnly),
      },
      state,
    };
  }

  if (cmd === "dmesg") {
    if (tokens.length > 1) {
      return {
        result: {
          kind: "output",
          lines: [
            "Only bare `dmesg` is simulated in this lab (no extra flags).",
          ],
        },
        state,
      };
    }
    return {
      result: { kind: "output", lines: formatDmesg(state) },
      state,
    };
  }

  return {
    result: {
      kind: "output",
      lines: [
        "Command not available in this learning terminal.",
        'Try "help" to see available boot-performance commands.',
      ],
    },
    state,
  };
}

export { formatSeconds as formatBootSeconds };
