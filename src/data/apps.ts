export interface AppPreset {
  id: string
  name: string
  searchesPerDay?: number
  s2LocalDays?: number
}

export const APP_PRESETS: AppPreset[] = [
  { id: '', name: 'Choose an App' },
  { id: 'enterprise', name: 'Splunk Enterprise' },
  { id: 'es', name: 'Enterprise Security', searchesPerDay: 120_000, s2LocalDays: 90 },
  { id: 'itsi', name: 'ITSI', searchesPerDay: 90_000 },
]

export function findApp(id: string): AppPreset | undefined {
  return APP_PRESETS.find((a) => a.id === id)
}
