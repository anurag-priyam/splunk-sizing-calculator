import { LeftPanel } from './components/LeftPanel'
import { ResultsPanel } from './components/ResultsPanel'
import { useCalculator } from './state/useCalculator'

export default function App() {
  const calc = useCalculator()

  return (
    <div className="app-shell">
      <LeftPanel
        input={calc.input}
        update={calc.update}
        setPlatform={calc.setPlatform}
        setApp={calc.setApp}
        setShInstance={calc.setShInstance}
        setIdxInstance={calc.setIdxInstance}
        setStorageClass={calc.setStorageClass}
        setSokMode={calc.setSokMode}
        setRfSf={calc.setRfSf}
      />
      <ResultsPanel
        input={calc.input}
        result={calc.result}
        costPeriod={calc.costPeriod}
        setCostPeriod={calc.setCostPeriod}
        copied={calc.copied}
        setCopied={calc.setCopied}
      />
    </div>
  )
}
