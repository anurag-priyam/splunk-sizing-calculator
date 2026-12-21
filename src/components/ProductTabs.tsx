import type { ProductTab } from '../utils/share'

type ProductTabsProps = {
  tab: ProductTab
  onChange: (tab: ProductTab) => void
}

export function ProductTabs({ tab, onChange }: ProductTabsProps) {
  return (
    <nav className="product-tabs" aria-label="Product">
      <button
        type="button"
        className={tab === 'enterprise' ? 'active' : ''}
        onClick={() => onChange('enterprise')}
      >
        Enterprise
      </button>
      <button
        type="button"
        className={tab === 'soar' ? 'active' : ''}
        onClick={() => onChange('soar')}
      >
        SOAR
      </button>
    </nav>
  )
}
