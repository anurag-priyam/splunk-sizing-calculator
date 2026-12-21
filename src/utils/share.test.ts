import { describe, expect, it } from 'vitest'
import { DEFAULT_INPUT } from '../engine/constants'
import { decodeState, encodeState } from './share'

describe('share state', () => {
  it('round-trips calculator input through the URL hash payload', () => {
    const encoded = encodeState({ ...DEFAULT_INPUT, ingestGbPerDay: 500, shCluster: true })
    const decoded = decodeState(encoded)
    expect(decoded?.ingestGbPerDay).toBe(500)
    expect(decoded?.shCluster).toBe(true)
    expect(decoded?.searchesPerDay).toBe(DEFAULT_INPUT.searchesPerDay)
  })
})
