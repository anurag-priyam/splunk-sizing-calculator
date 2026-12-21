import { useState } from 'react'
import { SSVA_PDF } from '../engine/soar/constants'
import type { SoarInput, SoarResult } from '../engine/soar/types'
import type { CostPeriod } from '../engine/types'
import type { AppSnapshot } from '../utils/share'
import { formatInt, formatMem, formatUsd } from '../utils/format'
import { shareUrl } from '../utils/share'
import { InfoTip } from './InfoTip'

type SoarResultsPanelProps = {
  input: SoarInput
  result: SoarResult
  snapshot: AppSnapshot
  costPeriod: CostPeriod
  setCostPeriod: (p: CostPeriod) => void
  copied: boolean
  setCopied: (v: boolean) => void
}

const PERIOD_MULT: Record<CostPeriod, number> = {
  day: 1,
  month: 30,
  year: 365,
}

export function SoarResultsPanel({
  input,
  result,
  snapshot,
  costPeriod,
  setCostPeriod,
  copied,
  setCopied,
}: SoarResultsPanelProps) {
  const [flash, setFlash] = useState(false)
  const mult = PERIOD_MULT[costPeriod]
  const cost = {
    hosting: result.costPerDay.hosting * mult,
    storage: result.costPerDay.storage * mult,
    total: result.costPerDay.total * mult,
  }

  async function onShare() {
    const url = shareUrl(snapshot)
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this link to share the current sizing:', url)
    }
  }

  return (
    <section className="results-panel">
      <div className="results-toolbar no-print-controls">
        <div className="doc-links">
          <a href={SSVA_PDF} target="_blank" rel="noreferrer">
            Splunk SOAR Validated Architectures
          </a>
          <a
            href="https://help.splunk.com/en/splunk-soar"
            target="_blank"
            rel="noreferrer"
          >
            SOAR documentation
          </a>
        </div>
        <div className="toolbar-actions">
          <button type="button" className="ghost-btn" onClick={onShare}>
            {copied ? 'Copied' : 'Share'}
          </button>
          <button type="button" className="ghost-btn" onClick={() => window.print()}>
            Export PDF
          </button>
        </div>
      </div>

      <div className="print-summary">
        <h2>SOAR Sizing Calculator</h2>
        <p>
          {formatInt(input.eventsPerHour)} events/hour · {formatInt(input.concurrentUsers)} analysts ·{' '}
          {result.code}
        </p>
      </div>

      <div className="soar-code-banner">
        <div>
          <div className="soar-code">{result.code}</div>
          <h2 className="results-h" style={{ margin: '4px 0 0' }}>
            {result.title}
          </h2>
          <p className="soar-summary">{result.summary}</p>
        </div>
        {result.isDevOnly && <span className="dev-pill">Dev-only hardware band</span>}
        {result.isSaas && <span className="dev-pill saas-pill">Splunk-managed</span>}
      </div>

      <h2 className="results-h">Infrastructure</h2>
      <div className={`table-wrap ${flash ? 'flash' : ''}`}>
        <table className="sizing-table">
          <thead>
            <tr>
              <th>Role</th>
              <th>Nodes</th>
              <th>vCPU</th>
              <th>Memory</th>
              <th>Disk</th>
              <th>AWS</th>
            </tr>
          </thead>
          <tbody>
            {result.nodes.map((n) => (
              <tr key={n.role}>
                <th scope="row">
                  {n.role}
                  <div className="role-note">{n.notes}</div>
                </th>
                <td>{n.count}</td>
                <td>{n.cpu}</td>
                <td>{formatMem(n.ramGb)}</td>
                <td>{n.diskGb >= 1024 ? `${(n.diskGb / 1024).toFixed(2)} TB` : `${formatInt(n.diskGb)} GB`}</td>
                <td>{n.awsInstance ?? '—'}</td>
              </tr>
            ))}
            <tr className="total-row">
              <th scope="row">Total</th>
              <td>{result.totalNodes}</td>
              <td>{result.totalCpu}</td>
              <td>{formatMem(result.totalRamGb)}</td>
              <td>
                {result.totalDiskGb >= 1024
                  ? `${(result.totalDiskGb / 1024).toFixed(2)} TB`
                  : `${formatInt(result.totalDiskGb)} GB`}
              </td>
              <td>NA</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="soar-columns">
        <div>
          <h2 className="results-h">Why this topology</h2>
          <ul className="soar-list">
            {result.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          {result.limitations.length > 0 && (
            <>
              <h2 className="results-h">Limitations</h2>
              <ul className="soar-list warn">
                {result.limitations.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div>
          <h2 className="results-h">
            Ports
            <InfoTip text="SSVA diagrams. Restrict management ports to admin networks." />
          </h2>
          <table className="storage-table">
            <thead>
              <tr>
                <th>Port</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              {result.ports.map((p) => (
                <tr key={p.port}>
                  <th scope="row">{p.port}</th>
                  <td>{p.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="results-lower">
        <button
          type="button"
          className="calculate-btn no-print-controls"
          onClick={() => {
            setFlash(true)
            window.setTimeout(() => setFlash(false), 700)
          }}
        >
          CALCULATE
        </button>
        <div className="lower-cards">
          <aside className="explain-box">
            <p className="explain-title">
              <span className="explain-badge">i</span>
              SSVA does not replace Professional Services sizing
            </p>
            <p>
              Splunk states there is no formal SOAR sizing guide. These numbers are the hardware
              bands printed on the SSVA 2.0 topology diagrams (events/hour, users, HA). Playbook
              complexity, asset count, and file volume can change the answer. Validate before you buy.
            </p>
          </aside>
          <aside className="cost-card">
            <div className="cost-head">
              <h3>
                Estimated Cost
                <InfoTip text="Rough hosting + disk. SOAR Cloud control-plane subscription is not included." />
              </h3>
              <select
                className="select select-sm"
                value={costPeriod}
                onChange={(e) => setCostPeriod(e.target.value as CostPeriod)}
                aria-label="Cost period"
              >
                <option value="day">/day</option>
                <option value="month">/month</option>
                <option value="year">/year</option>
              </select>
            </div>
            <dl className="cost-rows">
              <div>
                <dt>Hosting</dt>
                <dd>{formatUsd(cost.hosting)}</dd>
              </div>
              <div>
                <dt>Storage</dt>
                <dd>{formatUsd(cost.storage)}</dd>
              </div>
              <div className="cost-total">
                <dt>Total</dt>
                <dd>{formatUsd(cost.total)}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </section>
  )
}
