import { useState } from 'react'
import { kpis } from '../data/mockData.js'
import { FONTS, COLORS, CARD_BASE, KPI_LABEL, KPI_VALUE } from '../styles/tokens.js'
import { currencyCompact, pct, multiple, number } from '../lib/format.js'

const THEME = {
  scale:  COLORS.scale,
  hold:   COLORS.hold,
  kill:   COLORS.kill,
  indigo: COLORS.indigo,
}

function formatValue(kind, value) {
  switch (kind) {
    case 'currency': return currencyCompact(value)
    case 'pct':      return pct(value)
    case 'multiple': return multiple(value)
    default:         return number(value)
  }
}

function DeltaBadge({ delta, positive }) {
  const color = positive ? COLORS.scale : COLORS.kill
  const bg    = positive ? COLORS.scaleBg : COLORS.killBg
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '3px', backgroundColor: bg, color,
      borderRadius: '6px', padding: '2px 7px', fontSize: '11px', fontWeight: '600', fontFamily: FONTS.mono,
    }}>
      <span style={{ fontSize: '10px' }}>{positive ? '▲' : '▼'}</span>{delta}
    </span>
  )
}

function KpiCard({ data }) {
  const [hover, setHover] = useState(false)
  const accent = THEME[data.theme]
  return (
    <div
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        ...CARD_BASE, borderTop: `3px solid ${accent}`, padding: '18px 20px',
        transform: hover ? 'translateY(-2px)' : 'none',
        boxShadow: hover ? '0 8px 22px rgba(15,23,42,0.09)' : CARD_BASE.boxShadow,
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
      }}>
      <div style={KPI_LABEL}>{data.label}</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
        <div style={{ ...KPI_VALUE, margin: 0 }}>{formatValue(data.kind, data.value)}</div>
      </div>
      <div style={{ marginTop: '9px', marginBottom: '8px' }}>
        <DeltaBadge delta={data.delta} positive={data.deltaPositive} />
      </div>
      <div style={{ fontFamily: FONTS.ui, fontSize: '12px', color: COLORS.secondary, lineHeight: '1.4' }}>
        {data.sub}
      </div>
    </div>
  )
}

export default function KpiRow({ isMobile }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(auto-fit, minmax(210px, 1fr))',
      gap: '14px',
    }}>
      {kpis.map(k => <KpiCard key={k.id} data={k} />)}
    </div>
  )
}
