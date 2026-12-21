export type SoarPlatform = 'onprem' | 'aws' | 'soar-cloud'
export type SoarReporting = 'none' | 'enterprise' | 'cloud'
export type SoarUseMode = 'headless' | 'case-management'
export type SoarCore = 'S' | 'X' | 'D' | 'C' | 'M'
export type SoarSize = 'tiny' | 'small' | 'medium' | 'large' | 'xlarge'

export interface SoarInput {
  eventsPerHour: number
  concurrentUsers: number
  useMode: SoarUseMode
  disasterRecovery: boolean
  multiSite: boolean
  reporting: SoarReporting
  byoSharedServices: boolean
  platform: SoarPlatform
}

export interface SoarNode {
  role: string
  count: number
  cpu: number
  ramGb: number
  diskGb: number
  awsInstance: string | null
  notes: string
}

export interface SoarResult {
  code: string
  core: SoarCore
  size: SoarSize
  title: string
  summary: string
  reasons: string[]
  limitations: string[]
  nodes: SoarNode[]
  totalNodes: number
  totalCpu: number
  totalRamGb: number
  totalDiskGb: number
  costPerDay: {
    hosting: number
    storage: number
    total: number
  }
  ports: { port: string; purpose: string }[]
  isSaas: boolean
  isDevOnly: boolean
}
