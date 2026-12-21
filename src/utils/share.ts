import { DEFAULT_INPUT } from '../engine/constants'
import type { CalculatorInput } from '../engine/types'

const KEYS = Object.keys(DEFAULT_INPUT) as (keyof CalculatorInput)[]

export function encodeState(input: CalculatorInput): string {
  return encodeURIComponent(JSON.stringify(input))
}

export function decodeState(hash: string): CalculatorInput | null {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash
  if (!raw) return null
  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(raw))
    if (!parsed || typeof parsed !== 'object') return null
    const src = parsed as Record<string, unknown>
    const next: CalculatorInput = { ...DEFAULT_INPUT }
    for (const key of KEYS) {
      if (src[key] !== undefined) {
        ;(next as unknown as Record<string, unknown>)[key] = src[key]
      }
    }
    if (src.platform === 'azure') next.platform = 'onprem'
    return next
  } catch {
    return null
  }
}

export function stateFromLocation(): CalculatorInput | null {
  if (typeof window === 'undefined') return null
  return decodeState(window.location.hash)
}

export function writeHash(input: CalculatorInput): void {
  if (typeof window === 'undefined') return
  const next = `#${encodeState(input)}`
  if (window.location.hash !== next) {
    window.history.replaceState(null, '', next)
  }
}

export function shareUrl(input: CalculatorInput): string {
  const url = new URL(window.location.href)
  url.hash = encodeState(input)
  return url.toString()
}
