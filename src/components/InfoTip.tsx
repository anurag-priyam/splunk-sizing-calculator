type InfoTipProps = {
  text: string
}

export function InfoTip({ text }: InfoTipProps) {
  return (
    <span className="info-tip">
      <span className="info-tip-icon" aria-label={text}>
        i
      </span>
      <span className="info-tip-bubble" role="tooltip">
        {text}
      </span>
    </span>
  )
}
