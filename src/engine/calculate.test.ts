import { describe, expect, it } from 'vitest'
import { DEFAULT_INPUT } from './constants'
import { calculate } from './calculate'
import type { CalculatorInput } from './types'

function round2(n: number): number {
  return Number(n.toFixed(2))
}

describe('calculate', () => {
  it('matches the 750 GB/day screenshot fixture', () => {
    const r = calculate(DEFAULT_INPUT)

    expect(r.searchHeads.nodes).toBe(1)
    expect(r.searchHeads.vcpuAllocated).toBe(16)
    expect(r.searchHeads.memoryGb).toBe(32)
    expect(r.searchHeads.concurrency).toBe(22)
    expect(r.searchHeads.diskGb).toBe(300)
    expect(r.searchHeads.vcpuUtilized).toBe(7)
    expect(r.searchHeads.vcpuUtilizedPct).toBe(44)

    expect(r.indexCluster.nodes).toBe(2)
    expect(r.indexCluster.vcpuAllocated).toBe(32)
    expect(r.indexCluster.memoryGb).toBe(128)
    expect(r.indexCluster.concurrency).toBeNull()
    expect(round2(r.indexCluster.diskGb / 1024)).toBe(14.65)
    expect(r.indexCluster.vcpuUtilized).toBe(20)
    expect(r.indexCluster.vcpuUtilizedPct).toBe(63)

    expect(r.total.nodes).toBe(3)
    expect(r.total.vcpuAllocated).toBe(48)
    expect(r.total.memoryGb).toBe(160)
    expect(r.total.concurrency).toBe(22)
    expect(round2(r.total.diskGb / 1024)).toBe(14.94)
    expect(r.total.vcpuUtilized).toBeNull()

    expect(r.dailyIngestPerIndexerGb).toBe(375)
    expect(r.ingestHeadroomGb).toBe(949)
    expect(r.searchHeadroom).toBe(68_000)

    expect(round2(r.localPerIndexerTb)).toBe(5.68)
    expect(round2(r.localAllIndexersTb)).toBe(11.35)
    expect(round2(r.remoteTb)).toBe(10.99)

    expect(r.costPerDay.hosting).toBe(90)
    expect(r.costPerDay.localStorage).toBe(42)
    expect(r.costPerDay.remoteStorage).toBe(9)
    expect(r.costPerDay.total).toBe(141)
  })

  it('uses classic clustered storage when SmartStore is off', () => {
    const input: CalculatorInput = { ...DEFAULT_INPUT, smartStore: false }
    const r = calculate(input)
    expect(round2(r.remoteTb)).toBe(0)
    expect(r.costPerDay.remoteStorage).toBe(0)
    // 750 * 30 * (0.15*2 + 0.35*2) = 22500 GB
    expect(round2(r.localAllIndexersTb)).toBe(round2(22500 / 1024))
    expect(round2(r.localPerIndexerTb)).toBe(round2(22500 / 1024 / 2))
  })

  it('enforces a 3-member Search Head Cluster', () => {
    const input: CalculatorInput = { ...DEFAULT_INPUT, shCluster: true }
    const r = calculate(input)
    expect(r.searchHeads.nodes).toBe(3)
    expect(r.searchHeads.vcpuAllocated).toBe(48)
    expect(r.searchHeads.memoryGb).toBe(96)
    expect(r.searchHeads.concurrency).toBe(66)
    expect(r.searchHeads.diskGb).toBe(900)
    expect(r.total.nodes).toBe(5)
  })

  it('sizes RF=3 / SF=2 SmartStore with at least 3 indexers', () => {
    const input: CalculatorInput = {
      ...DEFAULT_INPUT,
      replicationFactor: 3,
      searchFactor: 2,
    }
    const r = calculate(input)
    expect(r.indexCluster.nodes).toBe(3)
    expect(r.dailyIngestPerIndexerGb).toBe(250)

    const cache = 750 * 0.5 * 30
    const hotReplicas = 750 * 1 * (0.15 * 2 + 0.35 * 1)
    expect(round2(r.localAllIndexersTb)).toBe(round2((cache + hotReplicas) / 1024))
    expect(round2(r.remoteTb)).toBe(round2((750 * 0.5 * 30) / 1024))
  })

  it('scales search heads for the Enterprise Security search load', () => {
    const input: CalculatorInput = {
      ...DEFAULT_INPUT,
      appId: 'es',
      searchesPerDay: 120_000,
      s2LocalDays: 90,
    }
    const r = calculate(input)
    expect(r.searchHeads.vcpuUtilized).toBe(14)
    expect(r.searchHeads.nodes).toBe(2)
    expect(r.searchHeadroom).toBe(2 * 16 * 8000 - 120_000)
    expect(round2(r.localAllIndexersTb)).toBeGreaterThan(30)
  })

  it('does not auto-scale search heads when concurrency-aware sizing is off', () => {
    const input: CalculatorInput = {
      ...DEFAULT_INPUT,
      concurrencyAware: false,
      searchesPerDay: 120_000,
    }
    const r = calculate(input)
    expect(r.searchHeads.nodes).toBe(1)
    expect(r.searchHeads.vcpuUtilized).toBe(14)
  })

  it('uses generic vCPU hosting in SoK mode even if an instance is selected', () => {
    const input: CalculatorInput = {
      ...DEFAULT_INPUT,
      sokMode: true,
      shInstanceId: 'c6i.4xlarge',
      idxInstanceId: 'm6i.4xlarge',
    }
    const r = calculate(input)
    expect(r.costPerDay.hosting).toBe(90)
  })
})
