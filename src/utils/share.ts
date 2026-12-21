import { DEFAULT_INPUT } from '../engine/constants'
import { DEFAULT_SOAR_INPUT } from '../engine/soar/constants'
import { mergeSoarInput } from '../engine/soar/session'
import type { SoarInput } from '../engine/soar/types'
import type { CalculatorInput } from '../engine/types'

export type ProductTab = 'enterprise' | 'soar'

export interface AppSnapshot {
  v: 2
  tab: ProductTab
  enterprise: CalculatorInput
  soar: SoarInput
}

const ENTERPRISE_KEYS = Object.keys(DEFAULT_INPUT) as (keyof CalculatorInput)[]

function mergeEnterprise(src: Record<string, unknown> | undefined): CalculatorInput {
  const next: CalculatorInput = { ...DEFAULT_INPUT }
  if (!src) return next
  for (const key of ENTERPRISE_KEYS) {
    if (src[key] !== undefined) {
      ;(next as unknown as Record<string, unknown>)[key] = src[key]
    }
  }
  if (src.platform === 'azure') next.platform = 'onprem'
  return next
}

export function encodeState(snapshot: AppSnapshot): string {
  return encodeURIComponent(JSON.stringify(snapshot))
}

export function decodeState(hash: string): AppSnapshot | null {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash
  if (!raw) return null
  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(raw))
    if (!parsed || typeof parsed !== 'object') return null
    const src = parsed as Record<string, unknown>
    if (src.v === 2) {
      return {
        v: 2,
        tab: src.tab === 'soar' ? 'soar' : 'enterprise',
        enterprise: mergeEnterprise(src.enterprise as Record<string, unknown> | undefined),
        soar: mergeSoarInput(src.soar as Record<string, unknown> | undefined),
      }
    }
    return {
      v: 2,
      tab: 'enterprise',
      enterprise: mergeEnterprise(src),
      soar: { ...DEFAULT_SOAR_INPUT },
    }
  } catch {
    return null
  }
}

export function defaultSnapshot(): AppSnapshot {
  return {
    v: 2,
    tab: 'enterprise',
    enterprise: { ...DEFAULT_INPUT },
    soar: { ...DEFAULT_SOAR_INPUT },
  }
}

export function stateFromLocation(): AppSnapshot | null {
  if (typeof window === 'undefined') return null
  return decodeState(window.location.hash)
}

export function writeHash(snapshot: AppSnapshot): void {
  if (typeof window === 'undefined') return
  const next = `#${encodeState(snapshot)}`
  if (window.location.hash !== next) {
    window.history.replaceState(null, '', next)
  }
}

export function shareUrl(snapshot: AppSnapshot): string {
  const url = new URL(window.location.href)
  url.hash = encodeState(snapshot)
  return url.toString()
}
