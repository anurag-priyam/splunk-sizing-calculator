import type { Platform } from '../engine/types'

export interface InstanceType {
  id: string
  name: string
  vcpu: number
  memGb: number
  storageGb: number | null
  hourlyUsd: number
  role: 'search' | 'indexer' | 'both'
}

export const INSTANCES: Record<Platform, InstanceType[]> = {
  aws: [
    { id: 'c6i.2xlarge', name: 'c6i.2xlarge', vcpu: 8, memGb: 16, storageGb: null, hourlyUsd: 0.34, role: 'search' },
    { id: 'c6i.4xlarge', name: 'c6i.4xlarge', vcpu: 16, memGb: 32, storageGb: null, hourlyUsd: 0.68, role: 'search' },
    { id: 'c6i.8xlarge', name: 'c6i.8xlarge', vcpu: 32, memGb: 64, storageGb: null, hourlyUsd: 1.36, role: 'search' },
    { id: 'm6i.2xlarge', name: 'm6i.2xlarge', vcpu: 8, memGb: 32, storageGb: null, hourlyUsd: 0.384, role: 'both' },
    { id: 'm6i.4xlarge', name: 'm6i.4xlarge', vcpu: 16, memGb: 64, storageGb: null, hourlyUsd: 0.768, role: 'both' },
    { id: 'm6i.8xlarge', name: 'm6i.8xlarge', vcpu: 32, memGb: 128, storageGb: null, hourlyUsd: 1.536, role: 'both' },
    { id: 'r6i.2xlarge', name: 'r6i.2xlarge', vcpu: 8, memGb: 64, storageGb: null, hourlyUsd: 0.504, role: 'indexer' },
    { id: 'r6i.4xlarge', name: 'r6i.4xlarge', vcpu: 16, memGb: 128, storageGb: null, hourlyUsd: 1.008, role: 'indexer' },
    { id: 'r6i.8xlarge', name: 'r6i.8xlarge', vcpu: 32, memGb: 256, storageGb: null, hourlyUsd: 2.016, role: 'indexer' },
    { id: 'i3en.2xlarge', name: 'i3en.2xlarge', vcpu: 8, memGb: 64, storageGb: 2500, hourlyUsd: 1.084, role: 'indexer' },
    { id: 'i3en.3xlarge', name: 'i3en.3xlarge', vcpu: 12, memGb: 96, storageGb: 7500, hourlyUsd: 1.626, role: 'indexer' },
    { id: 'i3en.6xlarge', name: 'i3en.6xlarge', vcpu: 24, memGb: 192, storageGb: 15000, hourlyUsd: 3.252, role: 'indexer' },
    { id: 'i4i.4xlarge', name: 'i4i.4xlarge', vcpu: 16, memGb: 128, storageGb: 3750, hourlyUsd: 1.373, role: 'indexer' },
    { id: 'i4i.8xlarge', name: 'i4i.8xlarge', vcpu: 32, memGb: 256, storageGb: 7500, hourlyUsd: 2.746, role: 'indexer' },
  ],
  onprem: [
    { id: 'sh-standard', name: 'SH Standard', vcpu: 16, memGb: 32, storageGb: 300, hourlyUsd: 0.38, role: 'search' },
    { id: 'sh-performance', name: 'SH Performance', vcpu: 32, memGb: 64, storageGb: 500, hourlyUsd: 0.72, role: 'search' },
    { id: 'idx-standard', name: 'IDX Standard', vcpu: 16, memGb: 64, storageGb: 7500, hourlyUsd: 0.76, role: 'indexer' },
    { id: 'idx-mid', name: 'IDX Mid-range', vcpu: 24, memGb: 64, storageGb: 12000, hourlyUsd: 1.05, role: 'indexer' },
    { id: 'idx-high', name: 'IDX High-performance', vcpu: 48, memGb: 128, storageGb: 20000, hourlyUsd: 1.85, role: 'indexer' },
  ],
  gcp: [
    { id: 'n2-standard-8', name: 'n2-standard-8', vcpu: 8, memGb: 32, storageGb: null, hourlyUsd: 0.389, role: 'both' },
    { id: 'n2-standard-16', name: 'n2-standard-16', vcpu: 16, memGb: 64, storageGb: null, hourlyUsd: 0.778, role: 'both' },
    { id: 'n2-highmem-8', name: 'n2-highmem-8', vcpu: 8, memGb: 64, storageGb: null, hourlyUsd: 0.525, role: 'indexer' },
    { id: 'n2-highmem-16', name: 'n2-highmem-16', vcpu: 16, memGb: 128, storageGb: null, hourlyUsd: 1.05, role: 'indexer' },
    { id: 'c3-standard-8', name: 'c3-standard-8', vcpu: 8, memGb: 32, storageGb: null, hourlyUsd: 0.424, role: 'search' },
    { id: 'c3-standard-16', name: 'c3-standard-16', vcpu: 16, memGb: 64, storageGb: null, hourlyUsd: 0.848, role: 'both' },
  ],
}

export function findInstance(platform: Platform, id: string): InstanceType | undefined {
  if (!id) return undefined
  return INSTANCES[platform]?.find((i) => i.id === id)
}

export function instancesForRole(platform: Platform, role: 'search' | 'indexer'): InstanceType[] {
  return (INSTANCES[platform] ?? []).filter((i) => i.role === role || i.role === 'both')
}
