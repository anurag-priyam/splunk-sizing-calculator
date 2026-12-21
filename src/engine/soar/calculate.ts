import {
  BROKER,
  CLUSTER_TIERS,
  DAYS_PER_MONTH,
  HAPROXY,
  NFS_SINGLE,
  ONPREM_USD_PER_VCPU_DAY,
  POSTGRES_X,
  SINGLE_TIERS,
  STORAGE_USD_PER_GB_MONTH,
  TITLES,
} from './constants'
import type {
  SoarCore,
  SoarInput,
  SoarNode,
  SoarResult,
  SoarSize,
} from './types'

function roundMoney(n: number): number {
  return Math.round(n)
}

function pickSingleTier(eph: number) {
  return SINGLE_TIERS.find((t) => eph <= t.maxEph) ?? SINGLE_TIERS[SINGLE_TIERS.length - 1]
}

function pickClusterTier(eph: number) {
  return CLUSTER_TIERS.find((t) => eph <= t.maxEph) ?? CLUSTER_TIERS[CLUSTER_TIERS.length - 1]
}

function reportingSuffix(input: SoarInput, clustered: boolean): string {
  let suffix = ''
  if (input.reporting === 'cloud') suffix = 'CE'
  else if (input.reporting === 'enterprise') suffix = 'E'

  const plus =
    input.byoSharedServices ||
    (input.platform === 'aws' && (clustered || input.disasterRecovery || input.multiSite))
  if (!plus) return suffix
  if (suffix === 'CE') return 'CE+'
  if (suffix === 'E') return 'E+'
  if (input.platform === 'aws') return suffix ? `${suffix}+` : 'E+'
  return suffix
}

function selectArchitecture(input: SoarInput): {
  core: SoarCore
  instanceReq: 0 | 1 | 2
  suffix: string
  reasons: string[]
} {
  const reasons: string[] = []
  const eph = Math.max(0, input.eventsPerHour)
  const users = Math.max(0, input.concurrentUsers)

  if (input.platform === 'soar-cloud') {
    reasons.push('SOAR Cloud: Splunk-managed control plane (S0). Size an Automation Broker for on-prem actions.')
    if (users > 20) {
      reasons.push('Cloud SOAR is typically constrained around ~20 concurrent users.')
    }
    return {
      core: 'S',
      instanceReq: 0,
      suffix: reportingSuffix(input, false),
      reasons,
    }
  }

  const needsCluster = eph > 500 || users > 10
  if (eph > 500) reasons.push(`Ingest ${eph.toLocaleString()} events/hour exceeds the ~500/hour single-node threshold.`)
  if (users > 10) reasons.push(`${users} concurrent users exceeds the ~10-user cluster threshold.`)

  if (needsCluster && input.multiSite) {
    reasons.push('Multiple sites with cluster-scale load → multi-site clustered topology (M).')
    return { core: 'M', instanceReq: 2, suffix: reportingSuffix(input, true), reasons }
  }
  if (needsCluster) {
    reasons.push('Clustered automation/case-management tier with externalized Postgres and file services.')
    return { core: 'C', instanceReq: 1, suffix: reportingSuffix(input, true), reasons }
  }

  if (input.disasterRecovery || input.multiSite) {
    reasons.push(
      input.multiSite
        ? 'Multi-site recovery → warm standby (D), two SOAR instances.'
        : 'Disaster recovery → warm standby (D), primary + standby.',
    )
    return {
      core: 'D',
      instanceReq: input.multiSite ? 2 : 1,
      suffix: reportingSuffix(input, false),
      reasons,
    }
  }

  if (eph > 100 || (input.useMode === 'case-management' && users > 0)) {
    reasons.push(
      eph > 100
        ? 'Ingest over ~100 events/hour: externalize database and file services (X) before clustering.'
        : 'Case management with a small analyst team: external shared services (X) for headroom.',
    )
    return { core: 'X', instanceReq: 1, suffix: reportingSuffix(input, false), reasons }
  }

  reasons.push('Low ingest and no HA requirement: single-server topology (S).')
  return { core: 'S', instanceReq: 1, suffix: reportingSuffix(input, false), reasons }
}

function awsLabel(platform: SoarInput['platform'], name: string | null): string | null {
  return platform === 'aws' ? name : null
}

function hostingFor(platform: SoarInput['platform'], nodes: SoarNode[]): number {
  if (platform === 'soar-cloud') {
    return nodes.reduce((s, n) => s + (n.awsInstance ? n.count * (n.role.includes('Broker') ? BROKER.awsHourly * 24 : 0) : 0), 0)
  }
  if (platform === 'aws') {
    return nodes.reduce((sum, n) => {
      const hourly =
        n.awsInstance === BROKER.awsInstance && n.role.includes('Broker')
          ? BROKER.awsHourly
          : n.awsInstance === HAPROXY.awsInstance
            ? HAPROXY.awsHourly
            : n.awsInstance === NFS_SINGLE.awsInstance
              ? NFS_SINGLE.awsHourly
              : n.awsInstance === POSTGRES_X.awsInstance
                ? POSTGRES_X.awsHourly
                : n.awsInstance
                  ? lookupHourly(n.awsInstance)
                  : 0
      return sum + hourly * 24 * n.count
    }, 0)
  }
  const vcpu = nodes.reduce((s, n) => s + n.cpu * n.count, 0)
  return vcpu * ONPREM_USD_PER_VCPU_DAY
}

function lookupHourly(instance: string): number {
  const single = SINGLE_TIERS.find((t) => t.awsInstance === instance)
  if (single) return single.awsHourly
  const clusterSoar = CLUSTER_TIERS.find((t) => t.awsSoar === instance)
  if (clusterSoar) return clusterSoar.awsSoarHourly
  const clusterDb = CLUSTER_TIERS.find((t) => t.awsDb === instance)
  if (clusterDb) return clusterDb.awsDbHourly
  if (instance === BROKER.awsInstance) return BROKER.awsHourly
  if (instance === HAPROXY.awsInstance) return HAPROXY.awsHourly
  if (instance === NFS_SINGLE.awsInstance) return NFS_SINGLE.awsHourly
  if (instance === POSTGRES_X.awsInstance) return POSTGRES_X.awsHourly
  return 0
}

function portsFor(core: SoarCore, isSaas: boolean, hasSplunk: boolean): { port: string; purpose: string }[] {
  const ports = [
    { port: 'TCP 443', purpose: 'SOAR web UI and REST' },
    { port: 'TCP 22', purpose: 'OS administration (restrict to admin networks)' },
  ]
  if (isSaas) {
    ports.push({ port: 'TCP 443 gRPC', purpose: 'Automation Broker ↔ SOAR Cloud (Spacebridge)' })
  }
  if (core === 'X' || core === 'C' || core === 'M') {
    ports.push({ port: 'TCP 5432', purpose: 'PostgreSQL' })
    ports.push({ port: 'TCP 2049 / 111', purpose: 'NFS / Gluster file services' })
  }
  if (core === 'C' || core === 'M') {
    ports.push({
      port: 'TCP 4369, 5671, 15672, 25672',
      purpose: 'RabbitMQ cluster',
    })
    ports.push({ port: 'TCP 8300–8302', purpose: 'Consul cluster' })
  }
  if (core === 'D') {
    ports.push({ port: 'TCP 22, 5432', purpose: 'Warm-standby rsync and Postgres WAL' })
  }
  if (hasSplunk) {
    ports.push({ port: 'TCP 8088', purpose: 'Splunk HEC' })
    ports.push({ port: 'TCP 8089', purpose: 'Splunk management REST' })
    ports.push({ port: 'TCP 9996–9997', purpose: 'Splunk forwarding' })
  }
  return ports
}

export function calculateSoar(input: SoarInput): SoarResult {
  const eph = Math.max(0, input.eventsPerHour)
  const { core, instanceReq, suffix, reasons } = selectArchitecture(input)
  const code = `${core}${instanceReq}${suffix}`
  const isSaas = instanceReq === 0
  const hasSplunk = input.reporting !== 'none'
  const clustered = core === 'C' || core === 'M'

  const nodes: SoarNode[] = []
  let size: SoarSize = 'medium'
  let isDevOnly = false
  const limitations: string[] = []

  if (isSaas) {
    size = 'tiny'
    nodes.push({
      role: 'Automation Broker',
      count: 1,
      cpu: BROKER.cpu,
      ramGb: BROKER.ramGb,
      diskGb: BROKER.diskGb,
      awsInstance: awsLabel(input.platform === 'soar-cloud' ? 'aws' : input.platform, BROKER.awsInstance),
      notes: 'On-prem / VPC broker for actions. SOAR Cloud itself is Splunk-managed.',
    })
    limitations.push('Cloud SOAR is regional; ~20 concurrent users is the SSVA planning ceiling.')
    limitations.push('Internet-accessible apps or Automation Broker only.')
    reasons.push('Do not size SOAR Cloud nodes — Splunk operates the control plane.')
  } else if (clustered) {
    const tier = pickClusterTier(eph)
    size = tier.id
    const siteMult = core === 'M' ? 2 : 1
    nodes.push({
      role: 'SOAR node',
      count: tier.soarNodes * siteMult,
      cpu: tier.soarCpu,
      ramGb: tier.soarRamGb,
      diskGb: tier.soarDiskGb,
      awsInstance: awsLabel(input.platform, tier.awsSoar),
      notes: `${tier.soarNodes} peers per site (SSVA ${tier.id}).`,
    })
    nodes.push({
      role: 'PostgreSQL',
      count: 3 * siteMult,
      cpu: tier.dbCpu,
      ramGb: tier.dbRamGb,
      diskGb: tier.dbDiskGb,
      awsInstance: awsLabel(input.platform, tier.awsDb),
      notes: 'Externalized clustered database (required for C/M).',
    })
    nodes.push({
      role: 'NFS / Gluster',
      count: siteMult,
      cpu: NFS_SINGLE.cpu,
      ramGb: NFS_SINGLE.ramGb,
      diskGb: tier.fileDiskGb,
      awsInstance: awsLabel(input.platform, 'EFS / NFS'),
      notes: 'Shared apps, vault, and SCM (~1.5 TB in SSVA tables).',
    })
    nodes.push({
      role: 'HAProxy / load balancer',
      count: siteMult,
      cpu: HAPROXY.cpu,
      ramGb: HAPROXY.ramGb,
      diskGb: HAPROXY.diskGb,
      awsInstance: awsLabel(input.platform, 'ALB / NLB'),
      notes: 'Balances UI and REST across SOAR nodes.',
    })
    limitations.push('No automatic DR across data centers; event data is site-local.')
    limitations.push('Heavier to operate; unused capacity until load catches up.')
  } else {
    const tier = pickSingleTier(eph)
    size = tier.id
    isDevOnly = tier.devOnly
    const soarCount = core === 'D' ? 2 : 1
    nodes.push({
      role: core === 'D' ? 'SOAR (primary / standby)' : 'SOAR server',
      count: soarCount,
      cpu: tier.cpu,
      ramGb: tier.ramGb,
      diskGb: tier.diskGb,
      awsInstance: awsLabel(input.platform, tier.awsInstance),
      notes: core === 'D' ? 'Warm standby pair; failover is scripted, not automatic.' : 'All-in-one automation and case management.',
    })
    if (core === 'X') {
      nodes.push({
        role: 'PostgreSQL',
        count: 1,
        cpu: POSTGRES_X.cpu,
        ramGb: POSTGRES_X.ramGb,
        diskGb: POSTGRES_X.diskGb,
        awsInstance: awsLabel(input.platform, POSTGRES_X.awsInstance),
        notes: 'External DB so the SOAR node can grow toward a cluster later.',
      })
      nodes.push({
        role: 'NFS vault',
        count: 1,
        cpu: NFS_SINGLE.cpu,
        ramGb: NFS_SINGLE.ramGb,
        diskGb: NFS_SINGLE.diskGb,
        awsInstance: awsLabel(input.platform, 'EFS / NFS'),
        notes: 'External file store for vault and app state.',
      })
      limitations.push('No high availability for ingest or automation.')
    } else if (core === 'S') {
      limitations.push('No high availability. Capacity is a single host.')
    } else if (core === 'D') {
      limitations.push('Failover is scripted (DNS / customer load balancer), not a live-live cluster.')
      limitations.push('Scalability still limited by one active node.')
    }
    if (isDevOnly) {
      limitations.push('SSVA marks this CPU/RAM band as development-only; use Medium (16/32) for production.')
    }
  }

  if (hasSplunk) {
    reasons.push(
      input.reporting === 'cloud'
        ? 'Custom metrics / Cloud integration → Splunk Cloud reporting suffix (CE).'
        : 'Custom dashboards require an external Splunk Enterprise reporting tier (E).',
    )
  }

  const totalNodes = nodes.reduce((s, n) => s + n.count, 0)
  const totalCpu = nodes.reduce((s, n) => s + n.cpu * n.count, 0)
  const totalRamGb = nodes.reduce((s, n) => s + n.ramGb * n.count, 0)
  const totalDiskGb = nodes.reduce((s, n) => s + n.diskGb * n.count, 0)

  const hosting = hostingFor(isSaas ? 'soar-cloud' : input.platform, nodes)
  const storage = (totalDiskGb * STORAGE_USD_PER_GB_MONTH) / DAYS_PER_MONTH
  const hostingR = roundMoney(hosting)
  const storageR = roundMoney(isSaas ? storage : storage)

  const baseTitle = TITLES[`${core}${instanceReq}`] ?? code
  const title = suffix ? `${baseTitle} (${code})` : `${baseTitle} (${code})`

  const summary = isSaas
    ? `SOAR Cloud plus ${nodes[0]?.count ?? 1} Automation Broker. Splunk operates the SOAR control plane.`
    : clustered
      ? `${pickClusterTier(eph).soarNodes} SOAR peers per site at SSVA ${size} (${eph.toLocaleString()} events/hour).`
      : `${core === 'D' ? 2 : 1} SOAR instance${core === 'D' ? 's' : ''} at SSVA ${size} (${pickSingleTier(eph).cpu} vCPU / ${pickSingleTier(eph).ramGb} GB).`

  return {
    code,
    core,
    size,
    title,
    summary,
    reasons,
    limitations,
    nodes,
    totalNodes,
    totalCpu,
    totalRamGb,
    totalDiskGb,
    costPerDay: {
      hosting: hostingR,
      storage: storageR,
      total: hostingR + storageR,
    },
    ports: portsFor(core, isSaas, hasSplunk),
    isSaas,
    isDevOnly,
  }
}
