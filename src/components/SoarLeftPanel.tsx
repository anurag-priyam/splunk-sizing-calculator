import { SSVA_PDF } from '../engine/soar/constants'
import type { SoarInput, SoarPlatform, SoarReporting, SoarUseMode } from '../engine/soar/types'
import { Field } from './Field'
import { InfoTip } from './InfoTip'
import { StepperInput } from './StepperInput'
import { Switch } from './Switch'

type SoarLeftPanelProps = {
  input: SoarInput
  update: (patch: Partial<SoarInput>) => void
}

const PLATFORMS: { id: SoarPlatform; label: string; title: string }[] = [
  { id: 'onprem', label: 'On-Prem', title: 'On-premises Splunk SOAR' },
  { id: 'aws', label: 'AWS', title: 'Self-managed SOAR on AWS' },
  { id: 'soar-cloud', label: 'SOAR Cloud', title: 'Splunk-managed SOAR Cloud' },
]

export function SoarLeftPanel({ input, update }: SoarLeftPanelProps) {
  return (
    <aside className="left-panel no-print-controls">
      <header className="brand">
        <div className="brand-mark" aria-hidden="true">
          S
        </div>
        <h1>SOAR Sizing Calculator</h1>
      </header>
      <p className="panel-lead">
        Topology from Splunk SOAR Validated Architectures (SSVA 2.0). This is an architecture
        lookup, not a formal Splunk sizing guide.
      </p>

      <hr className="panel-rule" />

      <section>
        <h2 className="section-title">Workload</h2>
        <Field
          id="soar-eph"
          label="Events per hour"
          tip="Events forwarded into SOAR (not Splunk EPS). SSVA uses ~100 / ~500 / 10,000+ as topology breakpoints."
        >
          <StepperInput
            id="soar-eph"
            value={input.eventsPerHour}
            min={0}
            max={200000}
            step={50}
            onChange={(v) => update({ eventsPerHour: v })}
          />
        </Field>
        <Field
          id="soar-users"
          label="Concurrent analysts"
          tip="Interactive case-management users. SSVA clusters above ~10 concurrent users (~20 on Cloud)."
        >
          <StepperInput
            id="soar-users"
            value={input.concurrentUsers}
            min={0}
            max={500}
            onChange={(v) => update({ concurrentUsers: v })}
          />
        </Field>

        <div className="field">
          <span className="field-label">
            Usage
            <InfoTip text="Headless is playbook automation with little UI. Case management is the full analyst console." />
          </span>
          <select
            className="select"
            value={input.useMode}
            onChange={(e) => update({ useMode: e.target.value as SoarUseMode })}
          >
            <option value="case-management">Case management</option>
            <option value="headless">Headless automation</option>
          </select>
        </div>
      </section>

      <hr className="panel-rule" />

      <section>
        <h2 className="section-title">Availability</h2>
        <div className="row-between toggle-row">
          <span className="field-label">
            Disaster recovery
            <InfoTip text="Warm standby (D): a second SOAR instance. Failover is scripted, not a live-live cluster." />
          </span>
          <Switch
            checked={input.disasterRecovery}
            onChange={(v) => update({ disasterRecovery: v })}
            label="Disaster recovery"
          />
        </div>
        <div className="row-between toggle-row">
          <span className="field-label">
            Multiple sites
            <InfoTip text="A second data center. Combined with cluster-scale load this becomes M2, not D." />
          </span>
          <Switch
            checked={input.multiSite}
            onChange={(v) => update({ multiSite: v })}
            label="Multiple sites"
          />
        </div>
      </section>

      <hr className="panel-rule" />

      <section>
        <h2 className="section-title">Platform &amp; integrations</h2>
        <div className="field">
          <span className="field-label">Platform</span>
          <div className="platform-row">
            {PLATFORMS.map((p) => (
              <button
                key={p.id}
                type="button"
                title={p.title}
                className={`platform-btn platform-${p.id === 'soar-cloud' ? 'gcp' : p.id} ${
                  input.platform === p.id ? 'active' : ''
                }`}
                onClick={() => update({ platform: p.id })}
              >
                <span className={`platform-dot platform-dot-${p.id === 'soar-cloud' ? 'gcp' : p.id}`} />
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        </div>

        <Field
          id="soar-reporting"
          label="Custom Splunk reporting"
          tip="Standard SOAR reports need no extra Splunk. Custom dashboards require an external Splunk (E or CE)."
        >
          <select
            id="soar-reporting"
            className="select"
            value={input.reporting}
            onChange={(e) => update({ reporting: e.target.value as SoarReporting })}
          >
            <option value="none">None (embedded reports)</option>
            <option value="enterprise">Splunk Enterprise (E)</option>
            <option value="cloud">Splunk Cloud (CE)</option>
          </select>
        </Field>

        <div className="row-between toggle-row">
          <span className="field-label">
            BYO NFS / LB / AWS
            <InfoTip text="Adds the SSVA + suffix (E+ / CE+) when you bring load balancers, NFS, or AWS shared services." />
          </span>
          <Switch
            checked={input.byoSharedServices}
            onChange={(v) => update({ byoSharedServices: v })}
            label="Bring your own shared services"
          />
        </div>
      </section>

      <p className="panel-foot">
        <a href={SSVA_PDF} target="_blank" rel="noreferrer">
          Splunk SOAR Validated Architectures (PDF)
        </a>
      </p>
    </aside>
  )
}
