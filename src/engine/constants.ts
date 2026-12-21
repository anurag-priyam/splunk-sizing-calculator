import type { CalculatorInput } from './types'

/** Average ad-hoc/scheduled search duration used to convert searches/day → vCPU. */
export const AVG_SEARCH_SEC = 10

export const SECONDS_PER_DAY = 86_400

/** Splunk limits.conf default: max concurrent searches ≈ vCPU + base_max_searches. */
export const BASE_MAX_SEARCHES = 6

/** Remaining search capacity per Search Head vCPU (matches field calculator). */
export const SEARCHES_PER_VCPU_DAY = 8_000

/**
 * Splunk capacity guidance: ~150 GB/day of ingest uses ~4 indexer cores.
 * 150 / 4 = 37.5 GB/day per vCPU (utilization).
 */
export const INGEST_GB_PER_VCPU = 37.5

/**
 * Ingest throughput capacity used for headroom.
 * 849.5 GB/day per 16-vCPU indexer (≈ 850 GB/day) reproduces 949 GB headroom
 * on the 750 GB/day × 2 indexer screenshot.
 */
export const INGEST_CAPACITY_GB_PER_VCPU = 849.5 / 16

export const RAWDATA_RATIO = 0.15
export const TSIDX_RATIO = 0.35
export const INDEXED_RATIO = RAWDATA_RATIO + TSIDX_RATIO

/** Generic hosting when no instance type is selected: $90 / 48 vCPU. */
export const HOSTING_USD_PER_VCPU_DAY = 1.875

/** gp3-equivalent including a small IOPS premium, $42 / 15,000 GB / 30 days. */
export const LOCAL_STORAGE_USD_PER_GB_MONTH = 0.084

/** S3 / equivalent object storage list price. */
export const REMOTE_STORAGE_USD_PER_GB_MONTH = 0.023

export const DAYS_PER_MONTH = 30

export const DEFAULT_INPUT: CalculatorInput = {
  sokMode: false,
  version: '10.5.x',
  appId: '',
  ingestGbPerDay: 750,
  searchesPerDay: 60_000,
  concurrencyAware: true,
  platform: 'aws',
  shInstanceId: '',
  shCluster: false,
  shVcpu: 16,
  shMemGb: 32,
  shStorageGb: 300,
  idxInstanceId: '',
  idxVcpu: 16,
  idxMemGb: 64,
  storageClass: 'gp3',
  targetIops: 5000,
  targetThroughputMib: 125,
  idxStorageGb: 7500,
  hyperthreading: true,
  headroomPct: 20,
  smartStore: true,
  replicationFactor: 2,
  searchFactor: 2,
  s2HotSeconds: 86_400,
  s2LocalDays: 30,
  s2RemoteDays: 30,
}

export const SPLUNK_VERSIONS = ['10.5.x', '10.0.x', '9.4.x', '9.3.x'] as const
