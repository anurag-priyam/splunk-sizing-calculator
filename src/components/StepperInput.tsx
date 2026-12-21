type StepperInputProps = {
  id: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  disabled?: boolean
}

export function StepperInput({
  id,
  value,
  onChange,
  min = 0,
  max = 1_000_000,
  step = 1,
  disabled,
}: StepperInputProps) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n))

  return (
    <div className="stepper">
      <input
        id={id}
        type="number"
        value={Number.isFinite(value) ? value : 0}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onChange={(e) => onChange(clamp(Number(e.target.value)))}
        className="stepper-input"
      />
      <div className="stepper-btns">
        <button
          type="button"
          aria-label="Increment"
          disabled={disabled}
          onClick={() => onChange(clamp(value + step))}
        >
          <svg viewBox="0 0 10 6" aria-hidden="true">
            <polygon points="5,1 9,5.5 1,5.5" fill="currentColor" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Decrement"
          disabled={disabled}
          onClick={() => onChange(clamp(value - step))}
        >
          <svg viewBox="0 0 10 6" aria-hidden="true">
            <polygon points="1,0.5 9,0.5 5,5" fill="currentColor" />
          </svg>
        </button>
      </div>
    </div>
  )
}
