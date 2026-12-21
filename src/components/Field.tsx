import type { ReactNode } from 'react'
import { InfoTip } from './InfoTip'

type FieldProps = {
  id?: string
  label: string
  tip?: string
  children: ReactNode
}

export function Field({ id, label, tip, children }: FieldProps) {
  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        <span>{label}</span>
        {tip ? <InfoTip text={tip} /> : null}
      </label>
      {children}
    </div>
  )
}
