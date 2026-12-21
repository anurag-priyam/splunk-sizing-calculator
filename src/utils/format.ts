import type { Platform } from '../engine/types'

const PLATFORM_LABEL: Record<Platform, string> = {
  aws: 'AWS',
  onprem: 'On-Prem',
  gcp: 'GCP',
}

export function platformLabel(platform: Platform): string {
  return PLATFORM_LABEL[platform] ?? platform
}

export function formatInt(n: number): string {
  return Math.round(n).toLocaleString('en-US')
}

export function formatGb(n: number, digits = 0): string {
  if (digits === 0) return `${formatInt(n)} GB`
  return `${n.toFixed(digits)} GB`
}

export function tbFromGb(gb: number): number {
  return gb / 1024
}

export function formatTb(tb: number, digits = 2): string {
  return `${tb.toFixed(digits)} TB`
}

export function formatDisk(gb: number): string {
  if (gb >= 1024) return formatTb(tbFromGb(gb))
  return formatGb(gb)
}

export function formatUsd(n: number): string {
  return `$${Math.round(n).toLocaleString('en-US')}`
}

export function formatMem(gb: number): string {
  return `${formatInt(gb)} GB`
}

export function formatUtil(used: number | null, pct: number | null): string {
  if (used === null || pct === null) return 'NA'
  return `${formatInt(used)} (${pct}%)`
}
