import { findInstance } from '../data/instances'
import {
  AVG_SEARCH_SEC,
  BASE_MAX_SEARCHES,
  DAYS_PER_MONTH,
  HOSTING_USD_PER_VCPU_DAY,
  INGEST_CAPACITY_GB_PER_VCPU,
  INGEST_GB_PER_VCPU,
  INDEXED_RATIO,
  LOCAL_STORAGE_USD_PER_GB_MONTH,
  RAWDATA_RATIO,
  REMOTE_STORAGE_USD_PER_GB_MONTH,
  SEARCHES_PER_VCPU_DAY,
  SECONDS_PER_DAY,
  TSIDX_RATIO,
} from './constants'
import type { CalculatorInput, CalculatorResult, RoleSizing } from './types'

function roundMoney(n: number): number {
  return Math.round(n)
}

function hostingCost(
  input: CalculatorInput,
  shNodes: number,
  idxNodes: number,
  shVcpu: number,
  idxVcpu: number,
): number {
  if (input.sokMode) {
    return (shNodes * shVcpu + idxNodes * idxVcpu) * HOSTING_USD_PER_VCPU_DAY
  }

  const shInst = findInstance(input.platform, input.shInstanceId)
  const idxInst = findInstance(input.platform, input.idxInstanceId)

  const shCost = shInst
    ? shInst.hourlyUsd * 24 * shNodes
    : shNodes * shVcpu * HOSTING_USD_PER_VCPU_DAY
  const idxCost = idxInst
    ? idxInst.hourlyUsd * 24 * idxNodes
    : idxNodes * idxVcpu * HOSTING_USD_PER_VCPU_DAY

  return shCost + idxCost
}

function countIndexers(
  ingestUtilVcpu: number,
  idxVcpu: number,
  rf: number,
  utilLimit: number,
): number {
  let nodes = Math.max(rf, 1)
  while (nodes < 200) {
    const allocated = nodes * idxVcpu
    if (allocated > 0 && ingestUtilVcpu / allocated <= utilLimit) break
    nodes++
  }
  return nodes
}

function countSearchHeads(
  input: CalculatorInput,
  shUtilized: number,
  shVcpu: number,
  utilLimit: number,
): number {
  let nodes = input.shCluster ? 3 : 1
  if (!input.concurrencyAware) return nodes

  while (nodes < 50) {
    const allocated = nodes * shVcpu
    if (allocated > 0 && shUtilized / allocated <= utilLimit) break
    nodes++
  }
  if (input.shCluster) nodes = Math.max(3, nodes)
  return nodes
}

export function calculate(input: CalculatorInput): CalculatorResult {
  const ingest = Math.max(0, input.ingestGbPerDay)
  const searches = Math.max(0, input.searchesPerDay)
  const shVcpu = Math.max(1, input.shVcpu)
  const idxVcpu = Math.max(1, input.idxVcpu)
  const rf = Math.max(1, Math.round(input.replicationFactor))
  const sf = Math.min(rf, Math.max(1, Math.round(input.searchFactor)))
  const headroomPct = Math.min(90, Math.max(0, input.headroomPct))
  const utilLimit = (100 - headroomPct) / 100
  const localDays = Math.max(0, input.s2LocalDays)
  const remoteDays = Math.max(0, input.s2RemoteDays)
  const hotDays = Math.max(0, input.s2HotSeconds / SECONDS_PER_DAY)

  const shUtilized = Math.round((searches * AVG_SEARCH_SEC) / SECONDS_PER_DAY)
  const ingestUtilVcpu = ingest / INGEST_GB_PER_VCPU
  const ingestUtilRounded = Math.round(ingestUtilVcpu)

  const idxNodes = countIndexers(ingestUtilRounded, idxVcpu, rf, utilLimit)
  const shNodes = countSearchHeads(input, shUtilized, shVcpu, utilLimit)

  const shAllocated = shNodes * shVcpu
  const idxAllocated = idxNodes * idxVcpu
  const shMem = shNodes * input.shMemGb
  const idxMem = idxNodes * input.idxMemGb
  const shDiskGb = shNodes * input.shStorageGb
  const idxDiskGb = idxNodes * input.idxStorageGb

  const shConcurrency = shNodes * (shVcpu + BASE_MAX_SEARCHES)
  const shUtilPct = shAllocated > 0 ? Math.round((shUtilized / shAllocated) * 100) : 0
  const idxUtilPct = idxAllocated > 0 ? Math.round((ingestUtilRounded / idxAllocated) * 100) : 0

  const ingestCapacity = idxNodes * idxVcpu * INGEST_CAPACITY_GB_PER_VCPU
  const ingestHeadroomGb = Math.round(ingestCapacity - ingest)
  const searchHeadroom = Math.max(0, shAllocated * SEARCHES_PER_VCPU_DAY - searches)

  const indexedPerDay = ingest * INDEXED_RATIO
  let localAllGb: number
  let remoteGb: number

  if (input.smartStore) {
    const cacheGb = indexedPerDay * localDays
    const hotReplicasGb =
      ingest * hotDays * (RAWDATA_RATIO * (rf - 1) + TSIDX_RATIO * (sf - 1))
    localAllGb = cacheGb + hotReplicasGb
    remoteGb = indexedPerDay * remoteDays
  } else {
    localAllGb = ingest * localDays * (RAWDATA_RATIO * rf + TSIDX_RATIO * sf)
    remoteGb = 0
  }

  const localAllTb = localAllGb / 1024
  const localEachTb = idxNodes > 0 ? localAllTb / idxNodes : 0
  const remoteTb = remoteGb / 1024

  const hosting = hostingCost(input, shNodes, idxNodes, shVcpu, idxVcpu)
  const localStorage = (idxDiskGb * LOCAL_STORAGE_USD_PER_GB_MONTH) / DAYS_PER_MONTH
  const remoteStorage = (remoteGb * REMOTE_STORAGE_USD_PER_GB_MONTH) / DAYS_PER_MONTH

  const costPerDay = {
    hosting: roundMoney(hosting),
    localStorage: roundMoney(localStorage),
    remoteStorage: roundMoney(remoteStorage),
    total: 0,
  }
  costPerDay.total = costPerDay.hosting + costPerDay.localStorage + costPerDay.remoteStorage

  const searchHeads: RoleSizing = {
    nodes: shNodes,
    vcpuAllocated: shAllocated,
    memoryGb: shMem,
    concurrency: shConcurrency,
    diskGb: shDiskGb,
    vcpuUtilized: shUtilized,
    vcpuUtilizedPct: shUtilPct,
  }

  const indexCluster: RoleSizing = {
    nodes: idxNodes,
    vcpuAllocated: idxAllocated,
    memoryGb: idxMem,
    concurrency: null,
    diskGb: idxDiskGb,
    vcpuUtilized: ingestUtilRounded,
    vcpuUtilizedPct: idxUtilPct,
  }

  const total: RoleSizing = {
    nodes: shNodes + idxNodes,
    vcpuAllocated: shAllocated + idxAllocated,
    memoryGb: shMem + idxMem,
    concurrency: shConcurrency,
    diskGb: shDiskGb + idxDiskGb,
    vcpuUtilized: null,
    vcpuUtilizedPct: null,
  }

  return {
    searchHeads,
    indexCluster,
    total,
    dailyIngestPerIndexerGb: idxNodes > 0 ? ingest / idxNodes : 0,
    ingestHeadroomGb,
    searchHeadroom,
    localPerIndexerTb: localEachTb,
    localAllIndexersTb: localAllTb,
    remoteTb,
    localDays,
    remoteDays,
    costPerDay,
  }
}
