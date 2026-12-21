import { useCallback, useEffect, useMemo, useState } from 'react'
import { findApp } from '../data/apps'
import { defaultStorageClass, findStorageClass } from '../data/storageClasses'
import { findInstance } from '../data/instances'
import { DEFAULT_INPUT } from '../engine/constants'
import { calculate } from '../engine/calculate'
import type { CalculatorInput, CostPeriod, Platform } from '../engine/types'
import { stateFromLocation, writeHash } from '../utils/share'

export function useCalculator() {
  const [input, setInput] = useState<CalculatorInput>(
    () => stateFromLocation() ?? { ...DEFAULT_INPUT },
  )
  const [costPeriod, setCostPeriod] = useState<CostPeriod>('day')
  const [copied, setCopied] = useState(false)

  const result = useMemo(() => calculate(input), [input])

  useEffect(() => {
    writeHash(input)
  }, [input])

  const update = useCallback((patch: Partial<CalculatorInput>) => {
    setInput((prev) => ({ ...prev, ...patch }))
  }, [])

  const setPlatform = useCallback((platform: Platform) => {
    const storage = defaultStorageClass(platform)
    setInput((prev) => ({
      ...prev,
      platform,
      shInstanceId: '',
      idxInstanceId: '',
      storageClass: storage.id,
      targetIops: storage.iops,
      targetThroughputMib: storage.throughputMib,
    }))
  }, [])

  const setApp = useCallback((appId: string) => {
    const app = findApp(appId)
    setInput((prev) => ({
      ...prev,
      appId,
      ...(app?.searchesPerDay !== undefined ? { searchesPerDay: app.searchesPerDay } : {}),
      ...(app?.s2LocalDays !== undefined ? { s2LocalDays: app.s2LocalDays } : {}),
    }))
  }, [])

  const setShInstance = useCallback((id: string) => {
    setInput((prev) => {
      const inst = findInstance(prev.platform, id)
      if (!inst) return { ...prev, shInstanceId: '' }
      return {
        ...prev,
        shInstanceId: id,
        shVcpu: inst.vcpu,
        shMemGb: inst.memGb,
        ...(inst.storageGb ? { shStorageGb: Math.min(inst.storageGb, 2000) } : {}),
      }
    })
  }, [])

  const setIdxInstance = useCallback((id: string) => {
    setInput((prev) => {
      const inst = findInstance(prev.platform, id)
      if (!inst) return { ...prev, idxInstanceId: '' }
      return {
        ...prev,
        idxInstanceId: id,
        idxVcpu: inst.vcpu,
        idxMemGb: inst.memGb,
        ...(inst.storageGb ? { idxStorageGb: inst.storageGb } : {}),
      }
    })
  }, [])

  const setStorageClass = useCallback((id: string) => {
    setInput((prev) => {
      const sc = findStorageClass(prev.platform, id)
      return {
        ...prev,
        storageClass: id,
        ...(sc ? { targetIops: sc.iops, targetThroughputMib: sc.throughputMib } : {}),
      }
    })
  }, [])

  const setSokMode = useCallback((sokMode: boolean) => {
    setInput((prev) => ({
      ...prev,
      sokMode,
      ...(sokMode ? { smartStore: true, shInstanceId: '', idxInstanceId: '' } : {}),
    }))
  }, [])

  const setRfSf = useCallback((value: number) => {
    const n = Math.max(1, Math.min(5, Math.round(value)))
    setInput((prev) => ({ ...prev, replicationFactor: n, searchFactor: n }))
  }, [])

  return {
    input,
    result,
    costPeriod,
    setCostPeriod,
    copied,
    setCopied,
    update,
    setPlatform,
    setApp,
    setShInstance,
    setIdxInstance,
    setStorageClass,
    setSokMode,
    setRfSf,
  }
}
