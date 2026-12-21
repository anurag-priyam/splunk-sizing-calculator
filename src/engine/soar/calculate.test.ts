import { describe, expect, it } from 'vitest'
import { DEFAULT_SOAR_INPUT } from './constants'
import { calculateSoar } from './calculate'
import type { SoarInput } from './types'

function input(patch: Partial<SoarInput>): SoarInput {
  return { ...DEFAULT_SOAR_INPUT, ...patch }
}

describe('calculateSoar', () => {
  it('defaults to X1 for modest ingest with case management', () => {
    const r = calculateSoar(DEFAULT_SOAR_INPUT)
    expect(r.code).toBe('X1')
    expect(r.core).toBe('X')
    expect(r.nodes.some((n) => n.role === 'PostgreSQL')).toBe(true)
    expect(r.nodes.some((n) => n.role.startsWith('NFS'))).toBe(true)
  })

  it('uses S1 for very small headless ingest without HA', () => {
    const r = calculateSoar(
      input({ eventsPerHour: 40, concurrentUsers: 0, useMode: 'headless' }),
    )
    expect(r.code).toBe('S1')
    expect(r.nodes.filter((n) => n.role.includes('SOAR'))[0]?.count).toBe(1)
  })

  it('clusters when events/hour exceed 500', () => {
    const r = calculateSoar(input({ eventsPerHour: 600 }))
    expect(r.core).toBe('C')
    expect(r.code.startsWith('C1')).toBe(true)
    expect(r.nodes.find((n) => n.role === 'SOAR node')?.count).toBe(3)
  })

  it('clusters when concurrent users exceed 10', () => {
    const r = calculateSoar(input({ eventsPerHour: 200, concurrentUsers: 15 }))
    expect(r.core).toBe('C')
  })

  it('uses warm standby when DR is required', () => {
    const r = calculateSoar(input({ disasterRecovery: true }))
    expect(r.core).toBe('D')
    expect(r.nodes.find((n) => n.role.includes('SOAR'))?.count).toBe(2)
  })

  it('uses M2 when cluster-scale load is multi-site', () => {
    const r = calculateSoar(input({ eventsPerHour: 800, multiSite: true }))
    expect(r.core).toBe('M')
    expect(r.code.startsWith('M2')).toBe(true)
    expect(r.nodes.find((n) => n.role === 'SOAR node')?.count).toBe(6)
  })

  it('selects SOAR Cloud S0 with a broker', () => {
    const r = calculateSoar(input({ platform: 'soar-cloud' }))
    expect(r.code.startsWith('S0')).toBe(true)
    expect(r.isSaas).toBe(true)
    expect(r.nodes[0]?.role).toBe('Automation Broker')
  })

  it('adds E suffix for Splunk Enterprise reporting', () => {
    const r = calculateSoar(input({ reporting: 'enterprise' }))
    expect(r.code).toBe('X1E')
  })

  it('adds CE suffix for Splunk Cloud reporting', () => {
    const r = calculateSoar(input({ platform: 'soar-cloud', reporting: 'cloud' }))
    expect(r.code).toBe('S0CE')
  })

  it('picks cluster medium at 20k events/hour', () => {
    const r = calculateSoar(input({ eventsPerHour: 20_000 }))
    expect(r.size).toBe('medium')
    expect(r.nodes.find((n) => n.role === 'SOAR node')?.count).toBe(5)
  })
})
