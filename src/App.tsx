import { useEffect, useMemo, useState } from 'react'
import { LeftPanel } from './components/LeftPanel'
import { ProductTabs } from './components/ProductTabs'
import { ResultsPanel } from './components/ResultsPanel'
import { SoarLeftPanel } from './components/SoarLeftPanel'
import { SoarResultsPanel } from './components/SoarResultsPanel'
import { useCalculator } from './state/useCalculator'
import { useSoarCalculator } from './state/useSoarCalculator'
import {
  defaultSnapshot,
  stateFromLocation,
  writeHash,
  type AppSnapshot,
  type ProductTab,
} from './utils/share'

const INITIAL = stateFromLocation() ?? defaultSnapshot()

export default function App() {
  const [tab, setTab] = useState<ProductTab>(INITIAL.tab)
  const [copied, setCopied] = useState(false)
  const enterprise = useCalculator(INITIAL.enterprise)
  const soar = useSoarCalculator(INITIAL.soar)

  const snapshot: AppSnapshot = useMemo(
    () => ({
      v: 2,
      tab,
      enterprise: enterprise.input,
      soar: soar.input,
    }),
    [tab, enterprise.input, soar.input],
  )

  useEffect(() => {
    writeHash(snapshot)
  }, [snapshot])

  return (
    <div className="page">
      <ProductTabs tab={tab} onChange={setTab} />
      {tab === 'enterprise' ? (
        <div className="app-shell">
          <LeftPanel
            input={enterprise.input}
            update={enterprise.update}
            setPlatform={enterprise.setPlatform}
            setApp={enterprise.setApp}
            setShInstance={enterprise.setShInstance}
            setIdxInstance={enterprise.setIdxInstance}
            setStorageClass={enterprise.setStorageClass}
            setSokMode={enterprise.setSokMode}
            setRfSf={enterprise.setRfSf}
          />
          <ResultsPanel
            input={enterprise.input}
            result={enterprise.result}
            snapshot={snapshot}
            costPeriod={enterprise.costPeriod}
            setCostPeriod={enterprise.setCostPeriod}
            copied={copied}
            setCopied={setCopied}
          />
        </div>
      ) : (
        <div className="app-shell">
          <SoarLeftPanel input={soar.input} update={soar.update} />
          <SoarResultsPanel
            input={soar.input}
            result={soar.result}
            snapshot={snapshot}
            costPeriod={enterprise.costPeriod}
            setCostPeriod={enterprise.setCostPeriod}
            copied={copied}
            setCopied={setCopied}
          />
        </div>
      )}
    </div>
  )
}
