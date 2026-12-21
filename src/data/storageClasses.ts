import type { Platform } from '../engine/types'

export interface StorageClass {
  id: string
  name: string
  iops: number
  throughputMib: number
}

export const STORAGE_CLASSES: Record<Platform, StorageClass[]> = {
  aws: [
    { id: 'gp3', name: 'gp3', iops: 5000, throughputMib: 125 },
    { id: 'gp2', name: 'gp2', iops: 3000, throughputMib: 125 },
    { id: 'io2', name: 'io2', iops: 16000, throughputMib: 1000 },
  ],
  onprem: [
    { id: 'nvme', name: 'NVMe SSD', iops: 5000, throughputMib: 500 },
    { id: 'sas-ssd', name: 'SAS SSD', iops: 3000, throughputMib: 250 },
    { id: 'sas-hdd', name: 'SAS HDD', iops: 800, throughputMib: 125 },
  ],
  gcp: [
    { id: 'pd-ssd', name: 'pd-ssd', iops: 5000, throughputMib: 240 },
    { id: 'pd-balanced', name: 'pd-balanced', iops: 3000, throughputMib: 140 },
    { id: 'pd-extreme', name: 'pd-extreme', iops: 15000, throughputMib: 240 },
  ],
}

export function defaultStorageClass(platform: Platform): StorageClass {
  return STORAGE_CLASSES[platform]?.[0] ?? STORAGE_CLASSES.aws[0]
}

export function findStorageClass(platform: Platform, id: string): StorageClass | undefined {
  return STORAGE_CLASSES[platform]?.find((c) => c.id === id)
}
