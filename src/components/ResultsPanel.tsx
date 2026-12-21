import { useState } from 'react'
import type { CalculatorInput, CalculatorResult, CostPeriod } from '../engine/types'
import type { AppSnapshot } from '../utils/share'
import {
  formatDisk,
  formatGb,
  formatInt,
  formatMem,
  formatTb,
  formatUsd,
  formatUtil,
  platformLabel,
  tbFromGb,
} from '../utils/format'
import { shareUrl } from '../utils/share'
import { InfoTip } from './InfoTip'

type ResultsPanelProps = {
  input: CalculatorInput
  result: CalculatorResult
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

export function ResultsPanel({
  input,
  result,
  snapshot,
  costPeriod,
  setCostPeriod,
  copied,
  setCopied,
}: ResultsPanelProps) {
  const [flash, setFlash] = useState(false)
  const mult = PERIOD_MULT[costPeriod]
  const cost = {
    hosting: result.costPerDay.hosting * mult,
    localStorage: result.costPerDay.localStorage * mult,
    remoteStorage: result.costPerDay.remoteStorage * mult,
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
          <a
            href="https://www.splunk.com/en_us/pdfs/white-paper/splunk-validated-architectures.pdf"
            target="_blank"
            rel="noreferrer"
          >
            Splunk Validated Architectures
          </a>
          <a href="https://help.splunk.com" target="_blank" rel="noreferrer">
            Field Enablement Guide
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
        <h2>Splunk Sizing Calculator</h2>
        <p>
          {input.ingestGbPerDay.toLocaleString()} GB/day · {input.searchesPerDay.toLocaleString()}{' '}
          searches/day · {platformLabel(input.platform)}
          {input.smartStore ? ' · SmartStore' : ''}
          {input.sokMode ? ' · SoK' : ''} · Splunk {input.version}
        </p>
      </div>

      <h2 className="results-h">Infrastructure Sizing</h2>
      <div className={`table-wrap ${flash ? 'flash' : ''}`}>
        <table className="sizing-table">
          <thead>
            <tr>
              <th />
              <th>Nodes</th>
              <th>vCPU Allocated</th>
              <th>Memory</th>
              <th>Concurrency</th>
              <th>Disk Allocated</th>
              <th className="util-col">vCPU Utilized(%)</th>
            </tr>
          </thead>
          <tbody>
            <SizingRow
              label="Search Heads"
              nodes={result.searchHeads.nodes}
              vcpu={result.searchHeads.vcpuAllocated}
              memory={formatMem(result.searchHeads.memoryGb)}
              concurrency={formatInt(result.searchHeads.concurrency ?? 0)}
              disk={formatDisk(result.searchHeads.diskGb)}
              util={formatUtil(result.searchHeads.vcpuUtilized, result.searchHeads.vcpuUtilizedPct)}
            />
            <SizingRow
              label="Index Cluster"
              nodes={result.indexCluster.nodes}
              vcpu={result.indexCluster.vcpuAllocated}
              memory={formatMem(result.indexCluster.memoryGb)}
              concurrency="NA"
              disk={formatTb(tbFromGb(result.indexCluster.diskGb))}
              util={formatUtil(
                result.indexCluster.vcpuUtilized,
                result.indexCluster.vcpuUtilizedPct,
              )}
            />
            <SizingRow
              label="Total"
              nodes={result.total.nodes}
              vcpu={result.total.vcpuAllocated}
              memory={formatMem(result.total.memoryGb)}
              concurrency={formatInt(result.total.concurrency ?? 0)}
              disk={formatTb(tbFromGb(result.total.diskGb))}
              util="NA"
              total
            />
          </tbody>
        </table>
      </div>

      <dl className="metrics-list">
        <div>
          <dt>Daily ingest per indexer:</dt>
          <dd>{formatGb(result.dailyIngestPerIndexerGb)}</dd>
        </div>
        <div>
          <dt>
            Ingest Headroom:
            <InfoTip text="Remaining daily ingest capacity at current node count." />
          </dt>
          <dd>{formatGb(result.ingestHeadroomGb)}</dd>
        </div>
        <div>
          <dt>
            Search Headroom:
            <InfoTip text="Additional searches/day the search tier can absorb." />
          </dt>
          <dd>{formatInt(result.searchHeadroom)}</dd>
        </div>
      </dl>

      <h2 className="results-h">
        Storage Sizing
        <InfoTip text="SmartStore local cache plus hot replicas; remote object store is a single copy." />
      </h2>
      <div className="table-wrap">
        <table className="storage-table">
          <thead>
            <tr>
              <th />
              <th>Per Indexer</th>
              <th>All Indexers</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Local Total ({result.localDays} days)</th>
              <td>{formatTb(result.localPerIndexerTb)}</td>
              <td>{formatTb(result.localAllIndexersTb)}</td>
            </tr>
            <tr>
              <th scope="row">Remote Total ({result.remoteDays} days)</th>
              <td />
              <td>{input.smartStore ? formatTb(result.remoteTb) : '—'}</td>
            </tr>
          </tbody>
        </table>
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
              Explanation on Indexer VCPUs{' '}
              <button type="button" className="linkish" onClick={() => window.print()}>
                Click here to view PDF
              </button>
            </p>
            <p className="explain-kicker">Clarification on Resource Metrics:</p>
            <ul>
              <li>
                <strong>vCPU Allocated</strong>: Indicates <em>total</em> vCPU provided by
                indexer/search heads.
              </li>
              <li>
                <strong>vCPU Utilized (%)</strong>: Indicates <em>minimum required</em> vCPUs &amp; % of
                total allocated vCPUs used.
              </li>
              <li>
                <strong>Memory</strong>: Reflects memory capacity provided by the indexers/search heads.
              </li>
              <li>
                <strong>Storage</strong>: Indicates <em>minimum required</em> storage.
              </li>
            </ul>
            <p className="explain-foot">
              For more details or help, contact #sizing-calc-feedback in Slack.
            </p>
          </aside>

          <aside className="cost-card">
            <div className="cost-head">
              <h3>
                Estimated Cost
                <InfoTip text="Planning estimate from static list prices. Not a quote." />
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
                <dt>Local Storage</dt>
                <dd>{formatUsd(cost.localStorage)}</dd>
              </div>
              <div>
                <dt>Remote Storage</dt>
                <dd>{formatUsd(cost.remoteStorage)}</dd>
              </div>
              <div className="cost-total">
                <dt>Total</dt>
                <dd>{formatUsd(cost.total)}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>

      <p className="disclaimer">
        Independent planning estimate based on published Splunk capacity guidance. Not an official
        Splunk product. Validate with a pilot or Professional Services before buying hardware.
      </p>
    </section>
  )
}

function SizingRow({
  label,
  nodes,
  vcpu,
  memory,
  concurrency,
  disk,
  util,
  total,
}: {
  label: string
  nodes: number
  vcpu: number
  memory: string
  concurrency: string
  disk: string
  util: string
  total?: boolean
}) {
  return (
    <tr className={total ? 'total-row' : undefined}>
      <th scope="row">{label}</th>
      <td>{nodes}</td>
      <td>{vcpu}</td>
      <td>{memory}</td>
      <td>{concurrency}</td>
      <td>{disk}</td>
      <td className="util-col">{util}</td>
    </tr>
  )
}
