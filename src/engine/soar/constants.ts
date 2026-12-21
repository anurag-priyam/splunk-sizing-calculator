import type { SoarInput, SoarSize } from './types'

export const DEFAULT_SOAR_INPUT: SoarInput = {
  eventsPerHour: 200,
  concurrentUsers: 5,
  useMode: 'case-management',
  disasterRecovery: false,
  multiSite: false,
  reporting: 'none',
  byoSharedServices: false,
  platform: 'onprem',
}

export const SSVA_PDF =
  'https://www.splunk.com/en_us/pdfs/tech-brief/splunk-phantom-validated-architectures.pdf'

export const DAYS_PER_MONTH = 30
export const STORAGE_USD_PER_GB_MONTH = 0.084
export const ONPREM_USD_PER_VCPU_DAY = 1.875

export interface SingleTier {
  id: SoarSize
  maxEph: number
  cpu: number
  ramGb: number
  diskGb: number
  awsInstance: string
  awsHourly: number
  devOnly: boolean
}

/** Single-node / warm-standby tiers from SSVA S1 / D2 diagrams. */
export const SINGLE_TIERS: SingleTier[] = [
  {
    id: 'tiny',
    maxEph: 500,
    cpu: 8,
    ramGb: 8,
    diskGb: 200,
    awsInstance: 'c5.2xlarge',
    awsHourly: 0.34,
    devOnly: true,
  },
  {
    id: 'small',
    maxEph: 4000,
    cpu: 8,
    ramGb: 16,
    diskGb: 200,
    awsInstance: 'c5.2xlarge',
    awsHourly: 0.34,
    devOnly: true,
  },
  {
    id: 'medium',
    maxEph: 7000,
    cpu: 16,
    ramGb: 32,
    diskGb: 1024,
    awsInstance: 'c5.4xlarge',
    awsHourly: 0.68,
    devOnly: false,
  },
  {
    id: 'large',
    maxEph: Infinity,
    cpu: 48,
    ramGb: 96,
    diskGb: 1024,
    awsInstance: 'c5.12xlarge',
    awsHourly: 2.04,
    devOnly: false,
  },
]

export interface ClusterTier {
  id: SoarSize
  maxEph: number
  soarNodes: number
  soarCpu: number
  soarRamGb: number
  soarDiskGb: number
  dbCpu: number
  dbRamGb: number
  dbDiskGb: number
  fileDiskGb: number
  awsSoar: string
  awsSoarHourly: number
  awsDb: string
  awsDbHourly: number
}

/** Cluster tiers from SSVA C1 / C1E / C1E+ tables. */
export const CLUSTER_TIERS: ClusterTier[] = [
  {
    id: 'small',
    maxEph: 10_000,
    soarNodes: 3,
    soarCpu: 4,
    soarRamGb: 8,
    soarDiskGb: 211,
    dbCpu: 8,
    dbRamGb: 32,
    dbDiskGb: 1160,
    fileDiskGb: 1536,
    awsSoar: 'c5.xlarge',
    awsSoarHourly: 0.17,
    awsDb: 'db.m5.2xlarge',
    awsDbHourly: 0.452,
  },
  {
    id: 'medium',
    maxEph: 25_000,
    soarNodes: 5,
    soarCpu: 8,
    soarRamGb: 16,
    soarDiskGb: 211,
    dbCpu: 16,
    dbRamGb: 32,
    dbDiskGb: 1160,
    fileDiskGb: 1536,
    awsSoar: 'c5.2xlarge',
    awsSoarHourly: 0.34,
    awsDb: 'db.r4.8xlarge',
    awsDbHourly: 2.016,
  },
  {
    id: 'large',
    maxEph: 50_000,
    soarNodes: 8,
    soarCpu: 8,
    soarRamGb: 16,
    soarDiskGb: 211,
    dbCpu: 16,
    dbRamGb: 64,
    dbDiskGb: 1160,
    fileDiskGb: 1536,
    awsSoar: 'c5.2xlarge',
    awsSoarHourly: 0.34,
    awsDb: 'db.m5.4xlarge',
    awsDbHourly: 0.904,
  },
  {
    id: 'xlarge',
    maxEph: Infinity,
    soarNodes: 8,
    soarCpu: 16,
    soarRamGb: 32,
    soarDiskGb: 211,
    dbCpu: 32,
    dbRamGb: 64,
    dbDiskGb: 1160,
    fileDiskGb: 1536,
    awsSoar: 'c5.4xlarge',
    awsSoarHourly: 0.68,
    awsDb: 'db.m5.16xlarge',
    awsDbHourly: 3.616,
  },
]

export const BROKER = {
  cpu: 4,
  ramGb: 8,
  diskGb: 100,
  awsInstance: 'c5.xlarge',
  awsHourly: 0.17,
}

export const HAPROXY = {
  cpu: 2,
  ramGb: 4,
  diskGb: 50,
  awsInstance: 'c5.large',
  awsHourly: 0.085,
}

export const NFS_SINGLE = {
  cpu: 4,
  ramGb: 8,
  diskGb: 500,
  awsInstance: 'm5.xlarge',
  awsHourly: 0.192,
}

export const POSTGRES_X = {
  cpu: 8,
  ramGb: 16,
  diskGb: 500,
  awsInstance: 'db.m5.xlarge',
  awsHourly: 0.226,
}

export const TITLES: Record<string, string> = {
  S0: 'SOAR Cloud (SaaS)',
  S1: 'Single server',
  X1: 'Single server with external shared services',
  D1: 'Warm standby (two instances)',
  D2: 'Warm standby, multi-site',
  C1: 'High-capacity cluster, single site',
  M2: 'High-capacity cluster, multi-site',
}
