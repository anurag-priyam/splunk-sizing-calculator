import { DEFAULT_SOAR_INPUT } from './constants'
import type { SoarInput } from './types'

const KEYS = Object.keys(DEFAULT_SOAR_INPUT) as (keyof SoarInput)[]

export function mergeSoarInput(src: Record<string, unknown> | undefined): SoarInput {
  const next: SoarInput = { ...DEFAULT_SOAR_INPUT }
  if (!src) return next
  for (const key of KEYS) {
    if (src[key] !== undefined) {
      ;(next as unknown as Record<string, unknown>)[key] = src[key]
    }
  }
  return next
}
