import { useCallback, useState } from 'react'
import { calculateSoar } from '../engine/soar/calculate'
import { DEFAULT_SOAR_INPUT } from '../engine/soar/constants'
import type { SoarInput } from '../engine/soar/types'

export function useSoarCalculator(initial?: SoarInput) {
  const [input, setInput] = useState<SoarInput>(initial ?? { ...DEFAULT_SOAR_INPUT })
  const result = calculateSoar(input)

  const update = useCallback((patch: Partial<SoarInput>) => {
    setInput((prev) => ({ ...prev, ...patch }))
  }, [])

  return { input, result, update }
}
