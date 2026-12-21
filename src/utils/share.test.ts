import { describe, expect, it } from 'vitest'
import { DEFAULT_INPUT } from '../engine/constants'
import { DEFAULT_SOAR_INPUT } from '../engine/soar/constants'
import { decodeState, encodeState, type AppSnapshot } from './share'

describe('share state', () => {
  it('round-trips v2 snapshot including the SOAR tab', () => {
    const snap: AppSnapshot = {
      v: 2,
      tab: 'soar',
      enterprise: { ...DEFAULT_INPUT, ingestGbPerDay: 500, shCluster: true },
      soar: { ...DEFAULT_SOAR_INPUT, eventsPerHour: 800, disasterRecovery: true },
    }
    const decoded = decodeState(encodeState(snap))
    expect(decoded?.tab).toBe('soar')
    expect(decoded?.enterprise.ingestGbPerDay).toBe(500)
    expect(decoded?.enterprise.shCluster).toBe(true)
    expect(decoded?.soar.eventsPerHour).toBe(800)
    expect(decoded?.soar.disasterRecovery).toBe(true)
  })

  it('loads legacy enterprise-only hashes', () => {
    const encoded = encodeURIComponent(JSON.stringify({ ...DEFAULT_INPUT, ingestGbPerDay: 500 }))
    const decoded = decodeState(encoded)
    expect(decoded?.tab).toBe('enterprise')
    expect(decoded?.enterprise.ingestGbPerDay).toBe(500)
    expect(decoded?.soar.eventsPerHour).toBe(DEFAULT_SOAR_INPUT.eventsPerHour)
  })
})
