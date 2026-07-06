import { useState } from 'react'
import { COLORS, FONTS } from './styles/tokens.js'
import { useWindowWidth } from './hooks/useWindowWidth.js'
import Sidebar from './components/Sidebar.jsx'
import Topbar from './components/Topbar.jsx'
import DataSourceStatus from './components/DataSourceStatus.jsx'
import KpiRow from './components/KpiRow.jsx'
import MarginWaterfall from './components/MarginWaterfall.jsx'
import SignalSummary from './components/SignalSummary.jsx'
import TopBottomSkus from './components/TopBottomSkus.jsx'
import SkuTable from './components/SkuTable.jsx'
import MarginTrendChart from './components/MarginTrendChart.jsx'
import ReturnsAdRoi from './components/ReturnsAdRoi.jsx'

const VIEW_META = {
  overview: { title: 'Contribution Margin Overview', subtitle: 'True profitability after COGS, fulfillment, ad spend, returns & fees' },
  explorer: { title: 'SKU Explorer',                 subtitle: 'Every SKU ranked on real contribution margin — sort, filter, decide' },
  trends:   { title: 'Margin Trends',                subtitle: 'Which products are getting more — or less — profitable over time' },
  returns:  { title: 'Returns & Ad ROI',             subtitle: 'The two variable costs most likely to flip a SKU negative' },
}

function SectionDivider({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '30px 0 16px' }}>
      <span style={{ fontFamily: FONTS.ui, fontSize: '10px', fontWeight: '600', letterSpacing: '0.12em', textTransform: 'uppercase', color: COLORS.muted }}>{label}</span>
      <div style={{ height: '1px', flex: 1, backgroundColor: COLORS.cardBorder }} />
    </div>
  )
}

export default function App() {
  const { isMobile } = useWindowWidth()
  const [view, setView] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [explorerSignal, setExplorerSignal] = useState('All')

  const sidebarVisible = !isMobile || sidebarOpen
  const meta = VIEW_META[view]

  const goExplorer = signal => { setExplorerSignal(signal === 'All' ? 'All' : signal); setView('explorer') }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: COLORS.pageBg }}>
      <Sidebar
        activeNav={view}
        onNavChange={v => { setView(v); if (v !== 'explorer') setExplorerSignal('All') }}
        isOpen={sidebarVisible}
        isMobile={isMobile}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Mobile scrim */}
      {isMobile && sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.4)', zIndex: 90 }} />
      )}

      <main style={{
        marginLeft: isMobile ? 0 : '240px',
        padding: isMobile ? '20px 16px 48px' : '28px 32px 56px',
        maxWidth: '1320px',
      }}>
        <Topbar title={meta.title} subtitle={meta.subtitle} isMobile={isMobile} onMenu={() => setSidebarOpen(true)} />

        {view === 'overview' && (
          <>
            <DataSourceStatus isMobile={isMobile} />
            <KpiRow isMobile={isMobile} />
            <SectionDivider label="Where the money goes" />
            <MarginWaterfall isMobile={isMobile} />
            <SectionDivider label="Decisions" />
            <SignalSummary isMobile={isMobile} onDrill={goExplorer} />
            <SectionDivider label="Best & worst SKUs" />
            <TopBottomSkus isMobile={isMobile} />
          </>
        )}

        {view === 'explorer' && (
          <SkuTable isMobile={isMobile} key={explorerSignal} initialSignal={explorerSignal} />
        )}

        {view === 'trends' && (
          <MarginTrendChart isMobile={isMobile} />
        )}

        {view === 'returns' && (
          <ReturnsAdRoi isMobile={isMobile} />
        )}
      </main>
    </div>
  )
}
