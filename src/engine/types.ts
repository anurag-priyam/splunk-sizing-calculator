export type Platform = 'aws' | 'onprem' | 'gcp'
export type CostPeriod = 'day' | 'month' | 'year'

export interface CalculatorInput {
  sokMode: boolean
  version: string
  appId: string
  ingestGbPerDay: number
  searchesPerDay: number
  concurrencyAware: boolean
  platform: Platform
  shInstanceId: string
  shCluster: boolean
  shVcpu: number
  shMemGb: number
  shStorageGb: number
  idxInstanceId: string
  idxVcpu: number
  idxMemGb: number
  storageClass: string
  targetIops: number
  targetThroughputMib: number
  idxStorageGb: number
  hyperthreading: boolean
  headroomPct: number
  smartStore: boolean
  replicationFactor: number
  searchFactor: number
  s2HotSeconds: number
  s2LocalDays: number
  s2RemoteDays: number
}

export interface RoleSizing {
  nodes: number
  vcpuAllocated: number
  memoryGb: number
  concurrency: number | null
  diskGb: number
  vcpuUtilized: number | null
  vcpuUtilizedPct: number | null
}

export interface CostBreakdown {
  hosting: number
  localStorage: number
  remoteStorage: number
  total: number
}

export interface CalculatorResult {
  searchHeads: RoleSizing
  indexCluster: RoleSizing
  total: RoleSizing
  dailyIngestPerIndexerGb: number
  ingestHeadroomGb: number
  searchHeadroom: number
  localPerIndexerTb: number
  localAllIndexersTb: number
  remoteTb: number
  localDays: number
  remoteDays: number
  costPerDay: CostBreakdown
}
