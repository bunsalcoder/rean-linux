/**
 * Frontend-only disk I/O simulation for Stage 05 Lesson 4.
 * Never reads host disks, filesystems, or /proc.
 * Never runs iostat, iotop, lsblk, df, du, vmstat, findmnt, or benchmarks.
 * All devices, workloads, and command output are fictional in-memory data.
 *
 * Throughput in this lab uses iostat-style units: 1 kB = 1024 bytes,
 * and MB/s on the dashboard is kB/s ÷ 1024. These figures illustrate
 * relationships. They are not hardware benchmarks.
 */

import type { SimulateResult } from "@/lib/simulate-terminal-command";

export const SIMULATED_DISK_USER = "bunsal";
export const SIMULATED_DISK_HOST = "disk-lab";

export type DiskConditionId =
  | "healthy"
  | "sequential-read"
  | "sequential-write"
  | "random-io"
  | "high-latency"
  | "queue-saturation"
  | "disk-full"
  | "app-io";

export type DeviceKind = "hdd" | "sata-ssd" | "nvme";

export type DiskDeviceId = "sda" | "sdb" | "nvme0n1";

export type MetricStatus = "normal" | "warning" | "critical";

export type SimulatedDiskDevice = {
  id: DiskDeviceId;
  name: string;
  path: string;
  partition: string;
  kind: DeviceKind;
  kindLabel: string;
  model: string;
  transport: "sata" | "nvme";
  rotational: boolean;
  sizeGiB: number;
  usedGiB: number;
  availGiB: number;
  usePercent: number;
  mount: string;
  fsType: string;
  /** Kilobytes per second (1024-byte kB, matching iostat rkB/s). */
  readKbps: number;
  writeKbps: number;
  readIops: number;
  writeIops: number;
  readLatencyMs: number;
  writeLatencyMs: number;
  avgReadKiB: number;
  avgWriteKiB: number;
  /** Average in-flight requests. Approximates IOPS × latency (seconds). */
  queueDepth: number;
  utilPercent: number;
  focus: boolean;
};

export type DiskIoProcess = {
  tid: number;
  prio: string;
  user: string;
  readKbps: number;
  writeKbps: number;
  ioPercent: number;
  command: string;
};

export type SimulatedDirectoryUsage = {
  path: string;
  usedGiB: number;
};

export type SimulatedDiskIoState = {
  conditionId: DiskConditionId;
  hostname: string;
  clockTime: string;
  uptimeHuman: string;
  devices: readonly SimulatedDiskDevice[];
  cpuUser: number;
  cpuSystem: number;
  cpuIdle: number;
  cpuWait: number;
  cpuSteal: number;
  memoryTotalMiB: number;
  memoryAvailableMiB: number;
  memoryFreeMiB: number;
  swapUsedMiB: number;
  appResponseMs: number;
  workloadPattern: string;
  processes: readonly DiskIoProcess[];
  directories: readonly SimulatedDirectoryUsage[];
  interpretation: string;
  appNote: string;
  writeError: string | null;
};

export type DiskConditionMeta = {
  id: DiskConditionId;
  label: string;
  symptom: string;
  rootCause: string;
};

export type SimulateDiskIoResult = {
  result: SimulateResult;
  state: SimulatedDiskIoState;
};

export type WorkloadId =
  | "sequential-read"
  | "sequential-write"
  | "random-read"
  | "random-write"
  | "mixed"
  | "database";

export type WorkloadDeviceResult = {
  kind: DeviceKind;
  label: string;
  throughputMBps: number;
  iops: number;
  latencyMs: number;
  queueDepth: number;
  utilPercent: number;
  note: string;
};

export type WorkloadProfile = {
  id: WorkloadId;
  label: string;
  description: string;
  pattern: string;
  devices: readonly WorkloadDeviceResult[];
};

type DeviceMeta = {
  id: DiskDeviceId;
  name: string;
  path: string;
  partition: string;
  kind: DeviceKind;
  kindLabel: string;
  model: string;
  transport: "sata" | "nvme";
  rotational: boolean;
  sizeGiB: number;
  mount: string;
  fsType: string;
};

type DeviceActivity = {
  usedGiB: number;
  readIops: number;
  writeIops: number;
  avgReadKiB: number;
  avgWriteKiB: number;
  readLatencyMs: number;
  writeLatencyMs: number;
  utilPercent: number;
  focus: boolean;
};

type ProcessShare = {
  tid: number;
  prio: string;
  user: string;
  command: string;
  readShare: number;
  writeShare: number;
  ioPercent: number;
};

type ConditionDraft = {
  cpuUser: number;
  cpuSystem: number;
  cpuIdle: number;
  cpuWait: number;
  cpuSteal: number;
  memoryAvailableMiB: number;
  appResponseMs: number;
  workloadPattern: string;
  interpretation: string;
  appNote: string;
  writeError: string | null;
  devices: Record<DiskDeviceId, DeviceActivity>;
  processes: readonly ProcessShare[];
};

const DEVICE_META: Record<DiskDeviceId, DeviceMeta> = {
  sda: {
    id: "sda",
    name: "sda",
    path: "/dev/sda",
    partition: "sda1",
    kind: "hdd",
    kindLabel: "HDD",
    model: "SIM-HDD-7200",
    transport: "sata",
    rotational: true,
    sizeGiB: 2048,
    mount: "/var/backups",
    fsType: "ext4",
  },
  sdb: {
    id: "sdb",
    name: "sdb",
    path: "/dev/sdb",
    partition: "sdb1",
    kind: "sata-ssd",
    kindLabel: "SATA SSD",
    model: "SIM-SATA-SSD",
    transport: "sata",
    rotational: false,
    sizeGiB: 1024,
    mount: "/var/lib/postgresql",
    fsType: "ext4",
  },
  nvme0n1: {
    id: "nvme0n1",
    name: "nvme0n1",
    path: "/dev/nvme0n1",
    partition: "nvme0n1p1",
    kind: "nvme",
    kindLabel: "NVMe SSD",
    model: "SIM-NVME-SSD",
    transport: "nvme",
    rotational: false,
    sizeGiB: 1024,
    mount: "/",
    fsType: "ext4",
  },
};

const DEVICE_ORDER: readonly DiskDeviceId[] = ["sda", "sdb", "nvme0n1"];

export const DISK_CONDITIONS: readonly DiskConditionMeta[] = [
  {
    id: "healthy",
    label: "Healthy Storage",
    symptom:
      "Low latency, short queues, and plenty of free space on every device.",
    rootCause: "Light mixed I/O with headroom on HDD, SATA SSD, and NVMe.",
  },
  {
    id: "sequential-read",
    label: "High Sequential Read Workload",
    symptom:
      "The backup HDD streams a large read: high MB/s, large requests, high %util.",
    rootCause:
      "A fictional restore reads /var/backups sequentially. The database SSD stays quiet.",
  },
  {
    id: "sequential-write",
    label: "High Sequential Write Workload",
    symptom:
      "The backup HDD accepts a large sequential write near its illustrative streaming rate.",
    rootCause:
      "A fictional backup job writes large blocks to /dev/sda. Latency stays modest because requests are sequential.",
  },
  {
    id: "random-io",
    label: "Random I/O Bottleneck",
    symptom:
      "Database queries are slow. Throughput in MB/s looks modest, but IOPS, latency, and queue depth on the SATA SSD are high.",
    rootCause:
      "PostgreSQL issues many 4 KiB random reads against /dev/sdb. Small requests saturate the device without a huge MB/s figure.",
  },
  {
    id: "high-latency",
    label: "High Disk Latency",
    symptom:
      "Application responses take about two seconds. The HDD shows very high await while moving little data.",
    rootCause:
      "A report job issues small reads on the spinning backup disk. Seek time dominates, so latency rises and throughput stays low.",
  },
  {
    id: "queue-saturation",
    label: "Storage Queue Saturation",
    symptom:
      "Queue depth and latency on the database SSD climb together. I/O wait is high while CPU user time stays moderate.",
    rootCause:
      "More database requests arrive than /dev/sdb can finish. The queue builds, and each request waits longer.",
  },
  {
    id: "disk-full",
    label: "Disk Space Exhaustion",
    symptom:
      "The database cannot write new files. Latency and %util still look healthy.",
    rootCause:
      "The PostgreSQL filesystem is at 99% capacity. This is a free-space problem, not a slow-disk problem.",
  },
  {
    id: "app-io",
    label: "Application I/O Bottleneck",
    symptom:
      "One report job generates most of the reads, but device latency and queue depth stay low.",
    rootCause:
      "report-export reads inefficiently. The SATA SSD still has headroom, so the hardware is not the limiting factor.",
  },
] as const;

const HEALTHY_ACTIVITY: Record<DiskDeviceId, DeviceActivity> = {
  sda: {
    usedGiB: 640,
    readIops: 12,
    writeIops: 4,
    avgReadKiB: 64,
    avgWriteKiB: 32,
    readLatencyMs: 7.5,
    writeLatencyMs: 9,
    utilPercent: 3,
    focus: false,
  },
  sdb: {
    usedGiB: 380,
    readIops: 220,
    writeIops: 60,
    avgReadKiB: 16,
    avgWriteKiB: 8,
    readLatencyMs: 0.28,
    writeLatencyMs: 0.35,
    utilPercent: 5,
    focus: false,
  },
  nvme0n1: {
    usedGiB: 180,
    readIops: 400,
    writeIops: 90,
    avgReadKiB: 32,
    avgWriteKiB: 16,
    readLatencyMs: 0.07,
    writeLatencyMs: 0.1,
    utilPercent: 3,
    focus: true,
  },
};

const QUIET_SHARES: readonly ProcessShare[] = [
  {
    tid: 1840,
    prio: "be/4",
    user: "postgres",
    command: "postgres: checkpointer",
    readShare: 0.52,
    writeShare: 0.39,
    ioPercent: 4,
  },
  {
    tid: 2214,
    prio: "be/4",
    user: "www-data",
    command: "nginx: worker",
    readShare: 0.29,
    writeShare: 0.1,
    ioPercent: 1,
  },
  {
    tid: 908,
    prio: "be/4",
    user: "root",
    command: "backup-cron",
    readShare: 0.19,
    writeShare: 0.51,
    ioPercent: 2,
  },
];

const CONDITION_DRAFTS: Record<DiskConditionId, ConditionDraft> = {
  healthy: {
    cpuUser: 8,
    cpuSystem: 2,
    cpuIdle: 89,
    cpuWait: 1,
    cpuSteal: 0,
    memoryAvailableMiB: 6400,
    appResponseMs: 48,
    workloadPattern: "Light mixed I/O",
    interpretation:
      "Every device has short queues and low latency for its type. Filesystems have ample free space. CPU I/O wait is about 1%. Nothing here indicates a storage bottleneck.",
    appNote: "The API responds in under 50 ms. No process dominates disk time.",
    writeError: null,
    devices: HEALTHY_ACTIVITY,
    processes: QUIET_SHARES,
  },
  "sequential-read": {
    cpuUser: 16,
    cpuSystem: 4,
    cpuIdle: 64,
    cpuWait: 16,
    cpuSteal: 0,
    memoryAvailableMiB: 6200,
    appResponseMs: 110,
    workloadPattern: "Large sequential read",
    interpretation:
      "/dev/sda is streaming a large sequential read: about 128 KiB requests, high MB/s, and high %util. IOPS stay far below a random SSD workload because each operation moves a large block. /dev/sdb and /dev/nvme0n1 remain healthy, so the database path is not the busy device.",
    appNote:
      "backup-restore is reading /var/backups. The API on the NVMe root disk is only mildly affected.",
    writeError: null,
    devices: {
      sda: {
        usedGiB: 640,
        readIops: 1100,
        writeIops: 20,
        avgReadKiB: 128,
        avgWriteKiB: 32,
        readLatencyMs: 2.4,
        writeLatencyMs: 8,
        utilPercent: 94,
        focus: true,
      },
      sdb: { ...HEALTHY_ACTIVITY.sdb, focus: false },
      nvme0n1: { ...HEALTHY_ACTIVITY.nvme0n1, focus: false },
    },
    processes: [
      {
        tid: 3301,
        prio: "be/4",
        user: "backup",
        command: "backup-restore",
        readShare: 0.9,
        writeShare: 0.15,
        ioPercent: 71,
      },
      {
        tid: 1840,
        prio: "be/4",
        user: "postgres",
        command: "postgres: checkpointer",
        readShare: 0.07,
        writeShare: 0.55,
        ioPercent: 3,
      },
      {
        tid: 2214,
        prio: "be/4",
        user: "www-data",
        command: "nginx: worker",
        readShare: 0.03,
        writeShare: 0.3,
        ioPercent: 1,
      },
    ],
  },
  "sequential-write": {
    cpuUser: 14,
    cpuSystem: 5,
    cpuIdle: 62,
    cpuWait: 19,
    cpuSteal: 0,
    memoryAvailableMiB: 6100,
    appResponseMs: 120,
    workloadPattern: "Large sequential write",
    interpretation:
      "/dev/sda is taking a large sequential write. Throughput is high, request size is about 128 KiB, and latency stays in the low milliseconds because the drive can stream. This is busy storage, and it is the pattern an HDD is comparatively good at.",
    appNote:
      "backup-write owns the HDD. Database latency on /dev/sdb is unchanged from the healthy baseline.",
    writeError: null,
    devices: {
      sda: {
        usedGiB: 710,
        readIops: 40,
        writeIops: 1000,
        avgReadKiB: 64,
        avgWriteKiB: 128,
        readLatencyMs: 8,
        writeLatencyMs: 3.2,
        utilPercent: 96,
        focus: true,
      },
      sdb: { ...HEALTHY_ACTIVITY.sdb, focus: false },
      nvme0n1: { ...HEALTHY_ACTIVITY.nvme0n1, focus: false },
    },
    processes: [
      {
        tid: 3308,
        prio: "be/4",
        user: "backup",
        command: "backup-write",
        readShare: 0.2,
        writeShare: 0.9,
        ioPercent: 74,
      },
      {
        tid: 1840,
        prio: "be/4",
        user: "postgres",
        command: "postgres: checkpointer",
        readShare: 0.55,
        writeShare: 0.06,
        ioPercent: 3,
      },
      {
        tid: 2214,
        prio: "be/4",
        user: "www-data",
        command: "nginx: worker",
        readShare: 0.25,
        writeShare: 0.04,
        ioPercent: 1,
      },
    ],
  },
  "random-io": {
    cpuUser: 31,
    cpuSystem: 7,
    cpuIdle: 38,
    cpuWait: 24,
    cpuSteal: 0,
    memoryAvailableMiB: 5100,
    appResponseMs: 940,
    workloadPattern: "Small random database I/O",
    interpretation:
      "/dev/sdb serves about 4 KiB reads. IOPS are in the thousands while throughput is only about 19 MB/s, and both await and aqu-sz are elevated. That combination is a random I/O bottleneck. CPU user time is 31% and memory available is still above 5 GiB, so the CPUs and RAM are not the scarce resource. The filesystem is under half full.",
    appNote:
      "postgres accounts for most of the reads. Queries wait on storage. Swap is not in use.",
    writeError: null,
    devices: {
      sda: { ...HEALTHY_ACTIVITY.sda, focus: false },
      sdb: {
        usedGiB: 470,
        readIops: 4800,
        writeIops: 900,
        avgReadKiB: 4,
        avgWriteKiB: 4,
        readLatencyMs: 3.1,
        writeLatencyMs: 4.2,
        utilPercent: 98,
        focus: true,
      },
      nvme0n1: { ...HEALTHY_ACTIVITY.nvme0n1, focus: false },
    },
    processes: [
      {
        tid: 1840,
        prio: "be/4",
        user: "postgres",
        command: "postgres: query worker",
        readShare: 0.91,
        writeShare: 0.86,
        ioPercent: 64,
      },
      {
        tid: 2214,
        prio: "be/4",
        user: "www-data",
        command: "nginx: worker",
        readShare: 0.06,
        writeShare: 0.08,
        ioPercent: 2,
      },
      {
        tid: 908,
        prio: "be/4",
        user: "root",
        command: "backup-cron",
        readShare: 0.03,
        writeShare: 0.06,
        ioPercent: 1,
      },
    ],
  },
  "high-latency": {
    cpuUser: 22,
    cpuSystem: 6,
    cpuIdle: 34,
    cpuWait: 38,
    cpuSteal: 0,
    memoryAvailableMiB: 5800,
    appResponseMs: 2100,
    workloadPattern: "Small reads on a spinning disk",
    interpretation:
      "/dev/sda latency is near 100 ms while throughput is about 1 MB/s. The disk is busy (%util near 100) but moving little data because the reads are small and random on a HDD. CPU user time is only moderate. Free space is fine. High latency plus high I/O wait explains the slow responses.",
    appNote:
      "report-job reads /var/backups. The NVMe root disk and the SATA database disk are quiet.",
    writeError: null,
    devices: {
      sda: {
        usedGiB: 640,
        readIops: 80,
        writeIops: 18,
        avgReadKiB: 16,
        avgWriteKiB: 8,
        readLatencyMs: 95,
        writeLatencyMs: 120,
        utilPercent: 99,
        focus: true,
      },
      sdb: { ...HEALTHY_ACTIVITY.sdb, focus: false },
      nvme0n1: { ...HEALTHY_ACTIVITY.nvme0n1, focus: false },
    },
    processes: [
      {
        tid: 4410,
        prio: "be/4",
        user: "app",
        command: "report-job",
        readShare: 0.72,
        writeShare: 0.2,
        ioPercent: 81,
      },
      {
        tid: 1840,
        prio: "be/4",
        user: "postgres",
        command: "postgres: checkpointer",
        readShare: 0.2,
        writeShare: 0.6,
        ioPercent: 4,
      },
      {
        tid: 2214,
        prio: "be/4",
        user: "www-data",
        command: "nginx: worker",
        readShare: 0.08,
        writeShare: 0.2,
        ioPercent: 1,
      },
    ],
  },
  "queue-saturation": {
    cpuUser: 24,
    cpuSystem: 7,
    cpuIdle: 27,
    cpuWait: 42,
    cpuSteal: 0,
    memoryAvailableMiB: 4900,
    appResponseMs: 1600,
    workloadPattern: "Queued database I/O",
    interpretation:
      "/dev/sdb queue depth is very high and average latency is above 10 ms. Requests are arriving faster than the SSD finishes them, so each new request waits in the queue. %util is 100. CPU user time is still only 24%, and available memory is healthy. The saturated resource is the database disk, not the CPU.",
    appNote:
      "postgres is the main source of requests. aqu-sz and await should be read together: both are elevated.",
    writeError: null,
    devices: {
      sda: { ...HEALTHY_ACTIVITY.sda, focus: false },
      sdb: {
        usedGiB: 470,
        readIops: 6400,
        writeIops: 1200,
        avgReadKiB: 8,
        avgWriteKiB: 8,
        readLatencyMs: 11,
        writeLatencyMs: 15,
        utilPercent: 100,
        focus: true,
      },
      nvme0n1: { ...HEALTHY_ACTIVITY.nvme0n1, focus: false },
    },
    processes: [
      {
        tid: 1840,
        prio: "be/4",
        user: "postgres",
        command: "postgres: query worker",
        readShare: 0.88,
        writeShare: 0.84,
        ioPercent: 77,
      },
      {
        tid: 1844,
        prio: "be/4",
        user: "postgres",
        command: "postgres: wal writer",
        readShare: 0.04,
        writeShare: 0.12,
        ioPercent: 8,
      },
      {
        tid: 2214,
        prio: "be/4",
        user: "www-data",
        command: "nginx: worker",
        readShare: 0.08,
        writeShare: 0.04,
        ioPercent: 1,
      },
    ],
  },
  "disk-full": {
    cpuUser: 9,
    cpuSystem: 2,
    cpuIdle: 88,
    cpuWait: 1,
    cpuSteal: 0,
    memoryAvailableMiB: 6000,
    appResponseMs: 400,
    workloadPattern: "Quiet I/O, full filesystem",
    interpretation:
      "/var/lib/postgresql is 99% full (about 10 GiB left on a 1024 GiB filesystem). Read and write rates, latency, queue depth, and %util match a healthy idle disk. Writes fail because there is no room for new blocks, not because the device is slow.",
    appNote:
      "postgres reports that it cannot create or extend a file. I/O wait stays near 1%.",
    writeError:
      "postgres: could not write to file base/16384/24631: No space left on device",
    devices: {
      sda: { ...HEALTHY_ACTIVITY.sda, focus: false },
      sdb: {
        ...HEALTHY_ACTIVITY.sdb,
        usedGiB: 1014,
        focus: true,
      },
      nvme0n1: { ...HEALTHY_ACTIVITY.nvme0n1, focus: false },
    },
    processes: QUIET_SHARES,
  },
  "app-io": {
    cpuUser: 18,
    cpuSystem: 4,
    cpuIdle: 72,
    cpuWait: 6,
    cpuSteal: 0,
    memoryAvailableMiB: 5600,
    appResponseMs: 900,
    workloadPattern: "One application, device still has headroom",
    interpretation:
      "report-export produces most of the disk reads, and the application is slow. /dev/sdb latency stays under 1 ms, queue depth stays below 1, and %util is about 26%. The device is not saturated. The next investigation is the application's read pattern, not a disk replacement.",
    appNote:
      "iotop isolates the cost to one command. iostat does not show a saturated device.",
    writeError: null,
    devices: {
      sda: { ...HEALTHY_ACTIVITY.sda, focus: false },
      sdb: {
        usedGiB: 470,
        readIops: 1600,
        writeIops: 40,
        avgReadKiB: 4,
        avgWriteKiB: 4,
        readLatencyMs: 0.4,
        writeLatencyMs: 0.5,
        utilPercent: 26,
        focus: true,
      },
      nvme0n1: { ...HEALTHY_ACTIVITY.nvme0n1, focus: false },
    },
    processes: [
      {
        tid: 5122,
        prio: "be/4",
        user: "app",
        command: "report-export",
        readShare: 0.84,
        writeShare: 0.22,
        ioPercent: 58,
      },
      {
        tid: 1840,
        prio: "be/4",
        user: "postgres",
        command: "postgres: checkpointer",
        readShare: 0.12,
        writeShare: 0.68,
        ioPercent: 4,
      },
      {
        tid: 2214,
        prio: "be/4",
        user: "www-data",
        command: "nginx: worker",
        readShare: 0.04,
        writeShare: 0.1,
        ioPercent: 1,
      },
    ],
  },
};

/**
 * Illustrative comparisons only. Not measured on real hardware and not a
 * purchasing guide. Queue depth is IOPS × latency in seconds, rounded.
 */
export const DISK_WORKLOADS: readonly WorkloadProfile[] = [
  {
    id: "sequential-read",
    label: "Sequential read",
    description:
      "Large blocks read in order, such as streaming a backup or scanning a big file.",
    pattern: "High bytes per operation. HDDs can look strong here.",
    devices: [
      {
        kind: "hdd",
        label: "HDD",
        throughputMBps: 150,
        iops: 1200,
        latencyMs: 2.5,
        queueDepth: 3,
        utilPercent: 92,
        note: "Streaming large blocks. Throughput is high for a spinning disk.",
      },
      {
        kind: "sata-ssd",
        label: "SATA SSD",
        throughputMBps: 520,
        iops: 4160,
        latencyMs: 0.4,
        queueDepth: 1.66,
        utilPercent: 35,
        note: "Higher throughput and much lower latency than the HDD.",
      },
      {
        kind: "nvme",
        label: "NVMe SSD",
        throughputMBps: 2800,
        iops: 22400,
        latencyMs: 0.12,
        queueDepth: 2.69,
        utilPercent: 18,
        note: "Parallel queues keep latency low. %util alone understates remaining capacity.",
      },
    ],
  },
  {
    id: "sequential-write",
    label: "Sequential write",
    description:
      "Large blocks written in order, such as a backup or log archive.",
    pattern: "Similar shape to sequential read, often a bit lower throughput.",
    devices: [
      {
        kind: "hdd",
        label: "HDD",
        throughputMBps: 130,
        iops: 1040,
        latencyMs: 3.2,
        queueDepth: 3.33,
        utilPercent: 95,
        note: "A spinning disk can sustain this stream. Random writes cannot.",
      },
      {
        kind: "sata-ssd",
        label: "SATA SSD",
        throughputMBps: 470,
        iops: 3760,
        latencyMs: 0.45,
        queueDepth: 1.69,
        utilPercent: 40,
        note: "Steady large writes with sub-millisecond latency.",
      },
      {
        kind: "nvme",
        label: "NVMe SSD",
        throughputMBps: 2400,
        iops: 19200,
        latencyMs: 0.15,
        queueDepth: 2.88,
        utilPercent: 22,
        note: "Still far from an illustrative NVMe ceiling.",
      },
    ],
  },
  {
    id: "random-read",
    label: "Random read",
    description:
      "Many small reads at unrelated offsets, such as uncached index lookups.",
    pattern: "IOPS and latency matter more than MB/s.",
    devices: [
      {
        kind: "hdd",
        label: "HDD",
        throughputMBps: 1,
        iops: 180,
        latencyMs: 18,
        queueDepth: 3.24,
        utilPercent: 99,
        note: "Seeks dominate. Throughput collapses even though the disk is busy.",
      },
      {
        kind: "sata-ssd",
        label: "SATA SSD",
        throughputMBps: 80,
        iops: 20000,
        latencyMs: 0.25,
        queueDepth: 5,
        utilPercent: 48,
        note: "No seek penalty. Thousands of small reads with modest latency.",
      },
      {
        kind: "nvme",
        label: "NVMe SSD",
        throughputMBps: 480,
        iops: 120000,
        latencyMs: 0.08,
        queueDepth: 9.6,
        utilPercent: 22,
        note: "High IOPS with low latency. %util stays moderate because of parallelism.",
      },
    ],
  },
  {
    id: "random-write",
    label: "Random write",
    description: "Many small writes at unrelated offsets.",
    pattern: "Often harder than random reads, especially on HDDs.",
    devices: [
      {
        kind: "hdd",
        label: "HDD",
        throughputMBps: 0.8,
        iops: 140,
        latencyMs: 22,
        queueDepth: 3.08,
        utilPercent: 99,
        note: "Seek plus rotational delay. A poor fit for random write bursts.",
      },
      {
        kind: "sata-ssd",
        label: "SATA SSD",
        throughputMBps: 70,
        iops: 18000,
        latencyMs: 0.35,
        queueDepth: 6.3,
        utilPercent: 55,
        note: "Flash handles random writes far better than a HDD.",
      },
      {
        kind: "nvme",
        label: "NVMe SSD",
        throughputMBps: 400,
        iops: 100000,
        latencyMs: 0.1,
        queueDepth: 10,
        utilPercent: 25,
        note: "Latency stays low while IOPS are very high in this illustration.",
      },
    ],
  },
  {
    id: "mixed",
    label: "Mixed read/write",
    description:
      "A blend of reads and writes, neither purely streaming nor purely 4 KiB random.",
    pattern:
      "Real servers often look like this. Compare latency, not a single MB/s number.",
    devices: [
      {
        kind: "hdd",
        label: "HDD",
        throughputMBps: 8,
        iops: 400,
        latencyMs: 14,
        queueDepth: 5.6,
        utilPercent: 96,
        note: "Mixed offsets prevent a clean stream. Latency rises quickly.",
      },
      {
        kind: "sata-ssd",
        label: "SATA SSD",
        throughputMBps: 90,
        iops: 14000,
        latencyMs: 0.4,
        queueDepth: 5.6,
        utilPercent: 50,
        note: "Comfortable latency at this illustrative load.",
      },
      {
        kind: "nvme",
        label: "NVMe SSD",
        throughputMBps: 600,
        iops: 80000,
        latencyMs: 0.09,
        queueDepth: 7.2,
        utilPercent: 20,
        note: "Headroom remains. Queue depth is modest for the IOPS.",
      },
    ],
  },
  {
    id: "database",
    label: "Database-like workload",
    description:
      "Small random reads with a smaller share of writes, similar to an index-heavy database.",
    pattern:
      "Request size stays small. Device choice changes latency dramatically.",
    devices: [
      {
        kind: "hdd",
        label: "HDD",
        throughputMBps: 1.2,
        iops: 280,
        latencyMs: 20,
        queueDepth: 5.6,
        utilPercent: 99,
        note: "A poor fit. Queries would wait on seeks.",
      },
      {
        kind: "sata-ssd",
        label: "SATA SSD",
        throughputMBps: 40,
        iops: 9000,
        latencyMs: 1.6,
        queueDepth: 14.4,
        utilPercent: 88,
        note: "Workable, and close to saturation if concurrency grows.",
      },
      {
        kind: "nvme",
        label: "NVMe SSD",
        throughputMBps: 180,
        iops: 40000,
        latencyMs: 0.15,
        queueDepth: 6,
        utilPercent: 28,
        note: "Same fictional query mix, much more latency headroom.",
      },
    ],
  },
];

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function queueDepthFor(activity: DeviceActivity): number {
  const total = activity.readIops + activity.writeIops;
  if (total <= 0) {
    return 0;
  }
  const avgMs =
    (activity.readIops * activity.readLatencyMs +
      activity.writeIops * activity.writeLatencyMs) /
    total;
  return round2(total * (avgMs / 1000));
}

function buildDevice(
  meta: DeviceMeta,
  activity: DeviceActivity,
): SimulatedDiskDevice {
  const availGiB = meta.sizeGiB - activity.usedGiB;
  return {
    ...meta,
    usedGiB: activity.usedGiB,
    availGiB,
    usePercent: Math.round((activity.usedGiB / meta.sizeGiB) * 100),
    readKbps: Math.round(activity.readIops * activity.avgReadKiB),
    writeKbps: Math.round(activity.writeIops * activity.avgWriteKiB),
    readIops: activity.readIops,
    writeIops: activity.writeIops,
    readLatencyMs: activity.readLatencyMs,
    writeLatencyMs: activity.writeLatencyMs,
    avgReadKiB: activity.avgReadKiB,
    avgWriteKiB: activity.avgWriteKiB,
    queueDepth: queueDepthFor(activity),
    utilPercent: activity.utilPercent,
    focus: activity.focus,
  };
}

function buildProcesses(
  devices: readonly SimulatedDiskDevice[],
  shares: readonly ProcessShare[],
): DiskIoProcess[] {
  const readKbps = devices.reduce((sum, device) => sum + device.readKbps, 0);
  const writeKbps = devices.reduce((sum, device) => sum + device.writeKbps, 0);
  return shares.map((share) => ({
    tid: share.tid,
    prio: share.prio,
    user: share.user,
    command: share.command,
    readKbps: Math.round(readKbps * share.readShare),
    writeKbps: Math.round(writeKbps * share.writeShare),
    ioPercent: share.ioPercent,
  }));
}

function buildDirectories(
  devices: readonly SimulatedDiskDevice[],
): SimulatedDirectoryUsage[] {
  const byId = Object.fromEntries(devices.map((device) => [device.id, device]));
  return [
    { path: "/", usedGiB: byId.nvme0n1?.usedGiB ?? 0 },
    { path: "/home", usedGiB: 8.2 },
    { path: "/var/log", usedGiB: 2.4 },
    { path: "/var/lib/postgresql", usedGiB: byId.sdb?.usedGiB ?? 0 },
    { path: "/var/backups", usedGiB: byId.sda?.usedGiB ?? 0 },
  ];
}

export function createInitialDiskIoState(
  conditionId: DiskConditionId = "healthy",
): SimulatedDiskIoState {
  const draft = CONDITION_DRAFTS[conditionId];
  const devices = DEVICE_ORDER.map((id) =>
    buildDevice(DEVICE_META[id], draft.devices[id]),
  );
  return {
    conditionId,
    hostname: SIMULATED_DISK_HOST,
    clockTime: "14:22:08",
    uptimeHuman: "14 days, 3:12",
    devices,
    cpuUser: draft.cpuUser,
    cpuSystem: draft.cpuSystem,
    cpuIdle: draft.cpuIdle,
    cpuWait: draft.cpuWait,
    cpuSteal: draft.cpuSteal,
    memoryTotalMiB: 8192,
    memoryAvailableMiB: draft.memoryAvailableMiB,
    memoryFreeMiB: 920,
    swapUsedMiB: 0,
    appResponseMs: draft.appResponseMs,
    workloadPattern: draft.workloadPattern,
    processes: buildProcesses(devices, draft.processes),
    directories: buildDirectories(devices),
    interpretation: draft.interpretation,
    appNote: draft.appNote,
    writeError: draft.writeError,
  };
}

export function isDiskConditionId(value: string): value is DiskConditionId {
  return DISK_CONDITIONS.some((condition) => condition.id === value);
}

export function getDiskCondition(id: DiskConditionId): DiskConditionMeta {
  return DISK_CONDITIONS.find((item) => item.id === id) ?? DISK_CONDITIONS[0]!;
}

export function focusDevice(state: SimulatedDiskIoState): SimulatedDiskDevice {
  return state.devices.find((device) => device.focus) ?? state.devices[0]!;
}

export function kbpsToMBps(kbps: number): number {
  return Math.round((kbps / 1024) * 10) / 10;
}

export function averageRequestKiB(device: SimulatedDiskDevice): number {
  const iops = device.readIops + device.writeIops;
  if (iops <= 0) {
    return 0;
  }
  return (
    Math.round(
      ((device.readIops * device.avgReadKiB +
        device.writeIops * device.avgWriteKiB) /
        iops) *
        10,
    ) / 10
  );
}

export function diskMetricStatus(
  metric:
    | "read-latency"
    | "write-latency"
    | "queue"
    | "util"
    | "iowait"
    | "capacity"
    | "app-response",
  state: SimulatedDiskIoState,
  device: SimulatedDiskDevice = focusDevice(state),
): MetricStatus {
  if (metric === "read-latency" || metric === "write-latency") {
    const latency =
      metric === "read-latency" ? device.readLatencyMs : device.writeLatencyMs;
    if (device.kind === "hdd") {
      if (latency >= 50) return "critical";
      if (latency >= 20) return "warning";
      return "normal";
    }
    if (device.kind === "nvme") {
      if (latency >= 2) return "critical";
      if (latency >= 0.5) return "warning";
      return "normal";
    }
    if (latency >= 5) return "critical";
    if (latency >= 1) return "warning";
    return "normal";
  }
  if (metric === "queue") {
    const limit = device.kind === "nvme" ? 32 : device.kind === "hdd" ? 8 : 12;
    if (device.queueDepth >= limit * 2) return "critical";
    if (device.queueDepth >= limit) return "warning";
    return "normal";
  }
  if (metric === "util") {
    if (device.kind === "nvme") {
      if (device.utilPercent >= 95 && device.queueDepth >= 16)
        return "critical";
      if (device.utilPercent >= 80) return "warning";
      return "normal";
    }
    if (device.utilPercent >= 95) return "critical";
    if (device.utilPercent >= 80) return "warning";
    return "normal";
  }
  if (metric === "iowait") {
    if (state.cpuWait >= 30) return "critical";
    if (state.cpuWait >= 10) return "warning";
    return "normal";
  }
  if (metric === "capacity") {
    if (device.usePercent >= 95) return "critical";
    if (device.usePercent >= 85) return "warning";
    return "normal";
  }
  if (state.appResponseMs >= 1500) return "critical";
  if (state.appResponseMs >= 400) return "warning";
  return "normal";
}

export function formatDiskIoPrompt(): string {
  return `${SIMULATED_DISK_USER}@${SIMULATED_DISK_HOST}:~$`;
}

export const DEFAULT_DISK_IO_SUGGESTIONS = [
  "lsblk",
  "df -h",
  "du -sh /var/lib/postgresql",
  "iostat -x",
  "iotop",
  "vmstat 1 5",
  "findmnt",
  "help",
] as const;

const HELP_OUTPUT = [
  "Simulated disk lab — commands never inspect this computer.",
  "",
  "  lsblk                          Block devices, transport, and rotational flag",
  "  df -h                          Filesystem capacity (not speed)",
  "  du -sh <path>                  Directory usage for a known fictional path",
  "  iostat                         Short throughput snapshot",
  "  iostat -x                      Latency, queue depth, request size, %util",
  "  iostat -x 1 3                  Three extended samples",
  "  iotop                          Which fictional processes generate I/O",
  "  vmstat                         CPU wa column and block I/O rates",
  "  vmstat 1 5                     Five vmstat samples",
  "  findmnt                        Mount points and their source devices",
  "  hostname                       Simulated host name",
  "  help                           This message",
  "  clear                          Clear the screen",
  "",
  "du paths: /  /home  /var/log  /var/lib/postgresql  /var/backups",
] as const;

const UNSUPPORTED_MESSAGE = [
  "Command not available in this disk I/O lab.",
  "This terminal never runs real shell commands or reads real disks.",
  'Try "help" for lsblk, df, du, iostat, iotop, vmstat, and findmnt.',
] as const;

function pad(value: string | number, width: number): string {
  const text = String(value);
  return text.length >= width ? text : text + " ".repeat(width - text.length);
}

function padStart(value: string | number, width: number): string {
  const text = String(value);
  return text.length >= width ? text : " ".repeat(width - text.length) + text;
}

function formatDfSize(gib: number): string {
  if (gib >= 1024) {
    const tb = Math.round((gib / 1024) * 10) / 10;
    return `${tb.toFixed(1)}T`;
  }
  if (gib >= 10) {
    return `${Math.round(gib)}G`;
  }
  return `${gib.toFixed(1)}G`;
}

function formatDuSize(gib: number): string {
  if (gib >= 100) {
    return `${Math.round(gib)}G`;
  }
  if (gib >= 10) {
    return `${Math.round(gib)}G`;
  }
  return `${gib.toFixed(1)}G`;
}

function formatRate(value: number): string {
  return value.toFixed(2);
}

function fieldGuide(lines: readonly string[]): string[] {
  return ["", "How to read this (simulated):", ...lines];
}

function formatLsblk(state: SimulatedDiskIoState): string[] {
  const header = [
    pad("NAME", 14),
    pad("SIZE", 6),
    pad("TYPE", 6),
    pad("TRAN", 6),
    pad("ROTA", 5),
    pad("MODEL", 14),
    "MOUNTPOINT",
  ].join(" ");
  const lines = [
    header,
    ...state.devices.flatMap((device) => [
      [
        pad(device.name, 14),
        pad(formatDfSize(device.sizeGiB), 6),
        pad("disk", 6),
        pad(device.transport, 6),
        pad(device.rotational ? "1" : "0", 5),
        pad(device.model, 14),
        "",
      ].join(" "),
      [
        pad(`└─${device.partition}`, 14),
        pad(formatDfSize(device.sizeGiB), 6),
        pad("part", 6),
        pad(device.transport, 6),
        pad(device.rotational ? "1" : "0", 5),
        pad("", 14),
        device.mount,
      ].join(" "),
    ]),
  ];
  return [
    ...lines,
    ...fieldGuide([
      "  NAME / TYPE   disk is the whole device; part is a partition",
      "  TRAN          sata or nvme — how the device is attached",
      "  ROTA          1 = spinning HDD, 0 = SSD (no platter)",
      "  MOUNTPOINT    where the filesystem is attached",
      "  A rotational HDD and an NVMe SSD can share a server and behave very differently.",
    ]),
  ];
}

function formatDf(state: SimulatedDiskIoState): string[] {
  const header = `${pad("Filesystem", 18)} ${pad("Size", 6)} ${pad("Used", 6)} ${pad("Avail", 6)} ${padStart("Use%", 5)} Mounted on`;
  const rows = [...state.devices]
    .sort((a, b) => a.mount.localeCompare(b.mount))
    .map((device) =>
      [
        pad(`/dev/${device.partition}`, 18),
        pad(formatDfSize(device.sizeGiB), 6),
        pad(formatDfSize(device.usedGiB), 6),
        pad(formatDfSize(device.availGiB), 6),
        padStart(`${device.usePercent}%`, 5),
        device.mount,
      ].join(" "),
    );
  return [
    header,
    ...rows,
    ...fieldGuide([
      "  Size / Used / Avail   filesystem capacity, not throughput",
      "  Use%                  how full the filesystem is",
      "  A filesystem can be 99% full while iostat latency is still excellent.",
      "  A fast device can still make applications slow when await and aqu-sz rise.",
    ]),
  ];
}

function formatDu(state: SimulatedDiskIoState, path: string): string[] {
  const entry = state.directories.find((item) => item.path === path);
  if (!entry) {
    return [
      `du: cannot access '${path}': No such file or directory`,
      "Simulated paths: /  /home  /var/log  /var/lib/postgresql  /var/backups",
      "This lab does not read your real directories.",
    ];
  }
  return [
    `${formatDuSize(entry.usedGiB)}\t${entry.path}`,
    ...fieldGuide([
      "  du -sh reports how much fictional data is under that path.",
      "  df -h reports how full the filesystem is, including metadata and reserved space.",
      "  In this lab, /var/lib/postgresql lives on /dev/sdb1 and /var/backups lives on /dev/sda1.",
      "  Directory size does not tell you latency, IOPS, or queue depth.",
    ]),
  ];
}

function iostatRow(device: SimulatedDiskDevice, scale: number): string {
  const readIops = device.readIops * scale;
  const writeIops = device.writeIops * scale;
  const readKbps = device.readKbps * scale;
  const writeKbps = device.writeKbps * scale;
  return [
    pad(device.name, 10),
    padStart(formatRate(readIops), 8),
    padStart(formatRate(writeIops), 8),
    padStart(formatRate(readKbps), 10),
    padStart(formatRate(writeKbps), 10),
    padStart(formatRate(device.readLatencyMs), 9),
    padStart(formatRate(device.writeLatencyMs), 9),
    padStart(formatRate(device.queueDepth), 8),
    padStart(formatRate(device.avgReadKiB), 10),
    padStart(formatRate(device.avgWriteKiB), 10),
    padStart(formatRate(device.utilPercent), 7),
  ].join(" ");
}

const IOSTAT_HEADER = [
  pad("Device", 10),
  padStart("r/s", 8),
  padStart("w/s", 8),
  padStart("rkB/s", 10),
  padStart("wkB/s", 10),
  padStart("r_await", 9),
  padStart("w_await", 9),
  padStart("aqu-sz", 8),
  padStart("rareq-sz", 10),
  padStart("wareq-sz", 10),
  padStart("%util", 7),
].join(" ");

const IOSTAT_GUIDE = [
  "  r/s, w/s          read and write operations per second (IOPS)",
  "  rkB/s, wkB/s      throughput in kilobytes per second",
  "  r_await, w_await  average milliseconds to finish a read or write, including queue time",
  "  aqu-sz            average number of requests in service or waiting (queue depth)",
  "  rareq-sz, wareq-sz  average request size in kilobytes",
  "  %util             percent of time the device had at least one request outstanding",
  "  Throughput ≈ IOPS × request size. High IOPS with a 4 KiB rareq-sz can still be a modest rkB/s.",
  "  %util near 100 on a HDD usually means the disk is busy. On NVMe, parallel queues can",
  "  keep serving more work after %util hits 100 — confirm with aqu-sz and await.",
];

function formatIostat(state: SimulatedDiskIoState, samples: number): string[] {
  const lines = [
    `Linux 6.8.0-rean (${state.hostname}) \t${state.clockTime} \t${state.uptimeHuman}`,
    "",
    "avg-cpu:  %user   %nice %system %iowait  %steal   %idle",
    `           ${padStart(state.cpuUser.toFixed(2), 6)}   0.00 ${padStart(state.cpuSystem.toFixed(2), 7)} ${padStart(state.cpuWait.toFixed(2), 7)} ${padStart(state.cpuSteal.toFixed(2), 7)} ${padStart(state.cpuIdle.toFixed(2), 7)}`,
    "",
  ];
  for (let sample = 0; sample < samples; sample += 1) {
    const scale = samples === 1 ? 1 : 1 + (sample - 1) * 0.03;
    lines.push(`Device sample ${sample + 1} of ${samples}`);
    lines.push(IOSTAT_HEADER);
    for (const device of state.devices) {
      lines.push(iostatRow(device, scale));
    }
    lines.push("");
  }
  return [...lines, ...fieldGuide(IOSTAT_GUIDE)];
}

function formatIostatBasic(state: SimulatedDiskIoState): string[] {
  const header = `${pad("Device", 10)} ${padStart("tps", 8)} ${padStart("kB_read/s", 12)} ${padStart("kB_wrtn/s", 12)} ${padStart("kB_read", 10)} ${padStart("kB_wrtn", 10)}`;
  const rows = state.devices.map((device) => {
    const tps = device.readIops + device.writeIops;
    return [
      pad(device.name, 10),
      padStart(formatRate(tps), 8),
      padStart(formatRate(device.readKbps), 12),
      padStart(formatRate(device.writeKbps), 12),
      padStart(Math.round(device.readKbps), 10),
      padStart(Math.round(device.writeKbps), 10),
    ].join(" ");
  });
  return [
    `Linux 6.8.0-rean (${state.hostname}) \t${state.clockTime}`,
    "",
    header,
    ...rows,
    ...fieldGuide([
      "  tps         transactions per second — r/s + w/s in this snapshot",
      "  kB_read/s   same idea as rkB/s: read throughput",
      "  kB_wrtn/s   same idea as wkB/s: write throughput",
      "  kB_read and kB_wrtn here are the one-second sample, not lifetime totals",
      "  This short view has no await or aqu-sz. Use iostat -x for latency and queue depth.",
    ]),
  ];
}

function formatIotop(state: SimulatedDiskIoState): string[] {
  const totalRead = state.devices.reduce(
    (sum, device) => sum + device.readKbps,
    0,
  );
  const totalWrite = state.devices.reduce(
    (sum, device) => sum + device.writeKbps,
    0,
  );
  const readLabel = `${kbpsToMBps(totalRead).toFixed(2)} M/s`;
  const writeLabel = `${kbpsToMBps(totalWrite).toFixed(2)} M/s`;
  const header = `${pad("TID", 6)} ${pad("PRIO", 6)} ${pad("USER", 10)} ${pad("DISK READ", 12)} ${pad("DISK WRITE", 12)} ${pad("SWAPIN", 8)} ${pad("IO>", 8)} COMMAND`;
  const rows = [...state.processes]
    .sort((a, b) => b.readKbps + b.writeKbps - (a.readKbps + a.writeKbps))
    .map((process) =>
      [
        pad(String(process.tid), 6),
        pad(process.prio, 6),
        pad(process.user, 10),
        pad(`${kbpsToMBps(process.readKbps).toFixed(2)} M/s`, 12),
        pad(`${kbpsToMBps(process.writeKbps).toFixed(2)} M/s`, 12),
        pad("0.00 %", 8),
        pad(`${process.ioPercent.toFixed(2)} %`, 8),
        process.command,
      ].join(" "),
    );
  const lines = [
    `Total DISK READ: ${readLabel} | Total DISK WRITE: ${writeLabel}`,
    "SWAPIN is 0.00 % in every sample — swap is not active in this lab.",
    "",
    header,
    ...rows,
  ];
  if (state.writeError) {
    lines.push("", `Application log: ${state.writeError}`);
  }
  return [
    ...lines,
    ...fieldGuide([
      "  DISK READ / DISK WRITE   how much data that process moved in the sample",
      "  IO>                      share of the sample the process spent waiting on I/O (simplified)",
      "  iotop names the process. iostat names the device. Use both.",
      "  A single busy process with a short device queue points at the application.",
      "  A long device queue with high await points at storage saturation.",
    ]),
  ];
}

function formatVmstat(state: SimulatedDiskIoState, samples: number): string[] {
  const bi = state.devices.reduce((sum, device) => sum + device.readKbps, 0);
  const bo = state.devices.reduce((sum, device) => sum + device.writeKbps, 0);
  const blocked = state.cpuWait >= 30 ? 4 : state.cpuWait >= 10 ? 2 : 0;
  const lines = [
    "procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----",
    " r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st",
  ];
  for (let index = 0; index < samples; index += 1) {
    const scale = 1 + index * 0.02;
    lines.push(
      [
        padStart(1, 2),
        padStart(blocked, 2),
        padStart(0, 7),
        padStart(state.memoryFreeMiB * 1024, 7),
        padStart(180 * 1024, 7),
        padStart(3600 * 1024, 7),
        padStart(0, 5),
        padStart(0, 5),
        padStart(Math.round(bi * scale), 6),
        padStart(Math.round(bo * scale), 6),
        padStart(420, 5),
        padStart(860, 5),
        padStart(state.cpuUser, 3),
        padStart(state.cpuSystem, 3),
        padStart(state.cpuIdle, 3),
        padStart(state.cpuWait, 3),
        padStart(state.cpuSteal, 3),
      ].join(" "),
    );
  }
  return [
    ...lines,
    ...fieldGuide([
      "  wa    percent of CPU time spent idle while waiting for I/O",
      "  us    user time. Moderate us plus high wa is not a CPU-bound server.",
      "  id    idle time that is not I/O wait",
      "  b     processes in uninterruptible sleep, often blocked on disk in this lab",
      "  bi/bo block throughput rates (simulated on the same kB/s scale as iostat)",
      "  si/so are 0 — swap is not creating extra disk traffic in these scenarios",
      "  wa tells you CPUs are waiting. iostat tells you which device and why.",
    ]),
  ];
}

function formatFindmnt(state: SimulatedDiskIoState): string[] {
  const header = `${pad("TARGET", 22)} ${pad("SOURCE", 18)} ${pad("FSTYPE", 8)} OPTIONS`;
  const rows = [...state.devices]
    .sort((a, b) => a.mount.localeCompare(b.mount))
    .map((device) =>
      [
        pad(device.mount, 22),
        pad(`/dev/${device.partition}`, 18),
        pad(device.fsType, 8),
        "rw,relatime",
      ].join(" "),
    );
  return [
    header,
    ...rows,
    ...fieldGuide([
      "  TARGET    mount point the application uses",
      "  SOURCE    partition that holds that filesystem",
      "  Match SOURCE to lsblk, then match the disk name to iostat.",
      "  /var/lib/postgresql is the database disk. /var/backups is the HDD. / is the NVMe root disk.",
    ]),
  ];
}

function normalizeCommand(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

function cloneState(state: SimulatedDiskIoState): SimulatedDiskIoState {
  return {
    ...state,
    devices: state.devices.map((device) => ({ ...device })),
    processes: state.processes.map((process) => ({ ...process })),
    directories: state.directories.map((entry) => ({ ...entry })),
  };
}

export function simulateDiskIoCommand(
  raw: string,
  state: SimulatedDiskIoState,
): SimulateDiskIoResult {
  const nextState = cloneState(state);
  const command = normalizeCommand(raw);

  if (command === "") {
    return { result: { kind: "empty" }, state: nextState };
  }
  if (command === "clear") {
    return { result: { kind: "clear" }, state: nextState };
  }
  if (command === "help") {
    return {
      result: { kind: "output", lines: [...HELP_OUTPUT] },
      state: nextState,
    };
  }
  if (command === "hostname") {
    return {
      result: { kind: "output", lines: [nextState.hostname] },
      state: nextState,
    };
  }
  if (command === "lsblk") {
    return {
      result: { kind: "output", lines: formatLsblk(nextState) },
      state: nextState,
    };
  }
  if (command === "df" || command === "df -h" || command === "df -hT") {
    return {
      result: { kind: "output", lines: formatDf(nextState) },
      state: nextState,
    };
  }
  if (command === "du -sh" || command === "du -sh /") {
    return {
      result: { kind: "output", lines: formatDu(nextState, "/") },
      state: nextState,
    };
  }
  if (command.startsWith("du -sh ")) {
    const path = command.slice("du -sh ".length).trim();
    return {
      result: { kind: "output", lines: formatDu(nextState, path) },
      state: nextState,
    };
  }
  if (command === "iostat") {
    return {
      result: { kind: "output", lines: formatIostatBasic(nextState) },
      state: nextState,
    };
  }
  if (
    command === "iostat -x" ||
    command === "iostat -xz" ||
    command === "iostat -dx"
  ) {
    return {
      result: { kind: "output", lines: formatIostat(nextState, 1) },
      state: nextState,
    };
  }
  if (command === "iostat 1 3") {
    return {
      result: { kind: "output", lines: formatIostatBasic(nextState) },
      state: nextState,
    };
  }
  if (
    command === "iostat -x 1 3" ||
    command === "iostat -xz 1 3" ||
    command === "iostat 1 3 -x"
  ) {
    return {
      result: { kind: "output", lines: formatIostat(nextState, 3) },
      state: nextState,
    };
  }
  if (
    command === "iotop" ||
    command === "iotop -o" ||
    command === "sudo iotop"
  ) {
    return {
      result: { kind: "output", lines: formatIotop(nextState) },
      state: nextState,
    };
  }
  if (command === "vmstat") {
    return {
      result: { kind: "output", lines: formatVmstat(nextState, 1) },
      state: nextState,
    };
  }
  if (command === "vmstat 1 5" || command === "vmstat 1 3") {
    const samples = command.endsWith("3") ? 3 : 5;
    return {
      result: { kind: "output", lines: formatVmstat(nextState, samples) },
      state: nextState,
    };
  }
  if (command === "findmnt" || command === "findmnt -A") {
    return {
      result: { kind: "output", lines: formatFindmnt(nextState) },
      state: nextState,
    };
  }

  return {
    result: { kind: "output", lines: [...UNSUPPORTED_MESSAGE] },
    state: nextState,
  };
}
