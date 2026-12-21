import { APP_PRESETS } from '../data/apps'
import { instancesForRole } from '../data/instances'
import { STORAGE_CLASSES } from '../data/storageClasses'
import { SPLUNK_VERSIONS } from '../engine/constants'
import type { CalculatorInput, Platform } from '../engine/types'
import { Field } from './Field'
import { InfoTip } from './InfoTip'
import { StepperInput } from './StepperInput'
import { Switch } from './Switch'

type LeftPanelProps = {
  input: CalculatorInput
  update: (patch: Partial<CalculatorInput>) => void
  setPlatform: (platform: Platform) => void
  setApp: (appId: string) => void
  setShInstance: (id: string) => void
  setIdxInstance: (id: string) => void
  setStorageClass: (id: string) => void
  setSokMode: (on: boolean) => void
  setRfSf: (value: number) => void
}

const PLATFORMS: { id: Platform; label: string; title: string }[] = [
  { id: 'aws', label: 'AWS', title: 'Amazon Web Services' },
  { id: 'onprem', label: 'On-Prem', title: 'On-premises' },
  { id: 'gcp', label: 'GCP', title: 'Google Cloud' },
]

export function LeftPanel({
  input,
  update,
  setPlatform,
  setApp,
  setShInstance,
  setIdxInstance,
  setStorageClass,
  setSokMode,
  setRfSf,
}: LeftPanelProps) {
  const shInstances = instancesForRole(input.platform, 'search')
  const idxInstances = instancesForRole(input.platform, 'indexer')
  const storageClasses = STORAGE_CLASSES[input.platform] ?? []

  return (
    <aside className="left-panel no-print-controls">
      <header className="brand">
        <div className="brand-mark" aria-hidden="true">
          S
        </div>
        <h1>Splunk Sizing Calculator</h1>
      </header>

      <div className="row-between sok-row">
        <span className="section-kicker">SoK Mode</span>
        <Switch
          checked={input.sokMode}
          onChange={setSokMode}
          label="Splunk Operator for Kubernetes mode"
        />
      </div>

      <hr className="panel-rule" />

      <section>
        <h2 className="section-title">Workload</h2>
        <div className="split-selects">
          <select
            id="version"
            className="select"
            value={input.version}
            onChange={(e) => update({ version: e.target.value })}
            aria-label="Splunk version"
          >
            {SPLUNK_VERSIONS.map((v) => (
              <option key={v} value={v}>
                Splunk {v}
              </option>
            ))}
          </select>
          <select
            id="app"
            className="select"
            value={input.appId}
            onChange={(e) => setApp(e.target.value)}
            aria-label="Choose an app"
          >
            {APP_PRESETS.map((a) => (
              <option key={a.id || 'none'} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        <Field id="ingest" label="Data Ingest per day (GB)">
          <input
            id="ingest"
            className="text-input"
            type="number"
            min={0}
            value={input.ingestGbPerDay}
            onChange={(e) => update({ ingestGbPerDay: Number(e.target.value) })}
          />
        </Field>

        <Field id="searches" label="Searches per day">
          <input
            id="searches"
            className="text-input"
            type="number"
            min={0}
            value={input.searchesPerDay}
            onChange={(e) => update({ searchesPerDay: Number(e.target.value) })}
          />
        </Field>

        <div className="row-between toggle-row">
          <span className="field-label">
            Concurrency-Aware Sizing
            <InfoTip text="Size search heads from searches/day and keep indexer CPU under the headroom cap." />
          </span>
          <Switch
            checked={input.concurrencyAware}
            onChange={(v) => update({ concurrencyAware: v })}
            label="Concurrency-aware sizing"
          />
        </div>
      </section>

      <hr className="panel-rule" />

      <section>
        <h2 className="section-title">Infrastructure</h2>
        <div className="field">
          <span className="field-label">Platform</span>
          <div className="platform-row">
            {PLATFORMS.map((p) => (
              <button
                key={p.id}
                type="button"
                title={p.title}
                className={`platform-btn platform-${p.id} ${input.platform === p.id ? 'active' : ''}`}
                onClick={() => setPlatform(p.id)}
              >
                <PlatformIcon platform={p.id} />
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="role-block">
          {!input.sokMode && (
            <Field id="sh-instance" label="Search Head Instance">
              <select
                id="sh-instance"
                className="select"
                value={input.shInstanceId}
                onChange={(e) => setShInstance(e.target.value)}
              >
                <option value="">Select…</option>
                {shInstances.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} ({i.vcpu} vCPU, {i.memGb} GB)
                  </option>
                ))}
              </select>
            </Field>
          )}

          <div className="row-between toggle-row">
            <span className="field-label">
              Search Head Cluster
              <InfoTip text="Minimum of 3 members when enabled." />
            </span>
            <Switch
              checked={input.shCluster}
              onChange={(v) => update({ shCluster: v })}
              label="Search Head Cluster"
            />
          </div>

          <Field id="sh-vcpu" label="Search Head vCPUs">
            <StepperInput
              id="sh-vcpu"
              value={input.shVcpu}
              min={1}
              max={128}
              onChange={(v) => update({ shVcpu: v, shInstanceId: '' })}
            />
          </Field>
          <Field id="sh-mem" label="Search Head Mem (GB)">
            <StepperInput
              id="sh-mem"
              value={input.shMemGb}
              min={1}
              max={1024}
              onChange={(v) => update({ shMemGb: v, shInstanceId: '' })}
            />
          </Field>
          <Field
            id="sh-disk"
            label="Search Head Storage (GB)"
            tip="Local disk for apps, knowledge objects, and search artifacts."
          >
            <StepperInput
              id="sh-disk"
              value={input.shStorageGb}
              min={50}
              max={10000}
              step={50}
              onChange={(v) => update({ shStorageGb: v })}
            />
          </Field>
        </div>

        <div className="role-block">
          {!input.sokMode && (
            <Field id="idx-instance" label="Indexer Instance">
              <select
                id="idx-instance"
                className="select"
                value={input.idxInstanceId}
                onChange={(e) => setIdxInstance(e.target.value)}
              >
                <option value="">Select…</option>
                {idxInstances.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} ({i.vcpu} vCPU, {i.memGb} GB)
                  </option>
                ))}
              </select>
            </Field>
          )}

          <Field id="idx-vcpu" label="Indexer vCPUs">
            <StepperInput
              id="idx-vcpu"
              value={input.idxVcpu}
              min={1}
              max={128}
              onChange={(v) => update({ idxVcpu: v, idxInstanceId: '' })}
            />
          </Field>
          <Field id="idx-mem" label="Indexer Mem (GB)">
            <StepperInput
              id="idx-mem"
              value={input.idxMemGb}
              min={1}
              max={2048}
              onChange={(v) => update({ idxMemGb: v, idxInstanceId: '' })}
            />
          </Field>
          <Field id="storage-class" label="Storage Class">
            <select
              id="storage-class"
              className="select"
              value={input.storageClass}
              onChange={(e) => setStorageClass(e.target.value)}
            >
              {storageClasses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field id="iops" label="Target IOPs">
            <StepperInput
              id="iops"
              value={input.targetIops}
              min={100}
              max={256000}
              step={100}
              onChange={(v) => update({ targetIops: v })}
            />
          </Field>
          <Field id="throughput" label="Target Throughput (MiB/s)">
            <StepperInput
              id="throughput"
              value={input.targetThroughputMib}
              min={1}
              max={4000}
              step={5}
              onChange={(v) => update({ targetThroughputMib: v })}
            />
          </Field>
          <Field
            id="idx-disk"
            label="Indexer Storage (GB)"
            tip="Provisioned local disk per indexer (cache + hot buckets when SmartStore is on)."
          >
            <StepperInput
              id="idx-disk"
              value={input.idxStorageGb}
              min={100}
              max={100000}
              step={100}
              onChange={(v) => update({ idxStorageGb: v })}
            />
          </Field>
        </div>

        <div className="row-between toggle-row">
          <span className="field-label">
            Hyperthreading
            <InfoTip text="Informational for cloud CPU options. Capacity is sized on vCPU." />
          </span>
          <Switch
            checked={input.hyperthreading}
            onChange={(v) => update({ hyperthreading: v })}
            label="Hyperthreading"
          />
        </div>

        {input.platform === 'aws' && input.hyperthreading && (
          <div className="aws-warn">
            <strong>WARNING:</strong> some AWS instances have fixed threads per core.{' '}
            <a
              href="https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-specify-cpu-options.html"
              target="_blank"
              rel="noreferrer"
            >
              Check limitations here.
            </a>
          </div>
        )}

        <Field
          id="headroom"
          label="Headroom"
          tip="Keep vCPU utilization at or below (100 − headroom) percent when adding nodes."
        >
          <StepperInput
            id="headroom"
            value={input.headroomPct}
            min={0}
            max={50}
            onChange={(v) => update({ headroomPct: v })}
          />
        </Field>
      </section>

      <hr className="panel-rule" />

      <section>
        <h2 className="section-title">Storage</h2>
        <div className="row-between toggle-row">
          <span className="field-label">Smart Store</span>
          <Switch
            checked={input.smartStore}
            onChange={(v) => update({ smartStore: v })}
            label="SmartStore"
            disabled={input.sokMode}
          />
        </div>

        <Field
          id="rf"
          label="Replication/Search Factor"
          tip="Single control sets both RF and SF. Indexer count is at least RF."
        >
          <StepperInput
            id="rf"
            value={input.replicationFactor}
            min={1}
            max={5}
            onChange={setRfSf}
          />
        </Field>

        <Field
          id="hot"
          label="S2 Setting Hot (secs)"
          tip="Hot-bucket window before data rolls to the remote store. 86400 seconds = 1 day."
        >
          <StepperInput
            id="hot"
            value={input.s2HotSeconds}
            min={0}
            max={2_592_000}
            step={3600}
            disabled={!input.smartStore}
            onChange={(v) => update({ s2HotSeconds: v })}
          />
        </Field>
        <Field
          id="local-days"
          label="S2 Setting Local (days)"
          tip="Days of indexed data kept in the local SmartStore cache (or classic retention when SmartStore is off)."
        >
          <StepperInput
            id="local-days"
            value={input.s2LocalDays}
            min={1}
            max={3650}
            onChange={(v) => update({ s2LocalDays: v })}
          />
        </Field>
        <Field
          id="remote-days"
          label="S2 Setting Remote (days)"
          tip="Days of indexed data kept in object storage. One copy; RF does not multiply remote size."
        >
          <StepperInput
            id="remote-days"
            value={input.s2RemoteDays}
            min={0}
            max={3650}
            disabled={!input.smartStore}
            onChange={(v) => update({ s2RemoteDays: v })}
          />
        </Field>
      </section>
    </aside>
  )
}

function PlatformIcon({ platform }: { platform: Platform }) {
  return <span className={`platform-dot platform-dot-${platform}`} aria-hidden="true" />
}
