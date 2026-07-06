import { topSkus, bottomSkus } from '../data/mockData.js'
import { FONTS, COLORS, CARD_BASE, SECTION_LABEL } from '../styles/tokens.js'
import { currencyCompact, pct } from '../lib/format.js'
import SignalBadge from './SignalBadge.jsx'

function Panel({ title, subtitle, rows, positive }) {
  const max = Math.max(...rows.map(r => Math.abs(r.contributionMargin)))
  return (
    <div style={{ ...CARD_BASE, padding: '20px 22px' }}>
      <div style={{ marginBottom: '16px' }}>
        <div style={SECTION_LABEL}>{title}</div>
        <div style={{ fontFamily: FONTS.ui, fontSize: '14px', fontWeight: '600', color: COLORS.heading, marginTop: '4px' }}>{subtitle}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
        {rows.map((r, i) => {
          const w = (Math.abs(r.contributionMargin) / max) * 100
          const barColor = r.contributionMargin >= 0 ? COLORS.scale : COLORS.kill
          return (
            <div key={r.id} style={{ display: 'grid', gridTemplateColumns: '20px 1fr auto', alignItems: 'center', gap: '11px' }}>
              <span style={{ fontFamily: FONTS.mono, fontSize: '11px', color: COLORS.muted, textAlign: 'right' }}>{i + 1}</span>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                  <span style={{ fontFamily: FONTS.ui, fontSize: '12.5px', fontWeight: '600', color: COLORS.heading, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.name}</span>
                  <span style={{ fontFamily: FONTS.mono, fontSize: '10px', color: COLORS.muted, flexShrink: 0 }}>{r.id}</span>
                </div>
                <div style={{ height: '6px', backgroundColor: '#F1F3FA', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${w}%`, backgroundColor: barColor, borderRadius: '3px' }} />
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontFamily: FONTS.mono, fontSize: '13px', fontWeight: '600', color: barColor }}>{currencyCompact(r.contributionMargin)}</div>
                <div style={{ fontFamily: FONTS.ui, fontSize: '11px', color: COLORS.secondary }}>{pct(r.cmPct)} CM</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function TopBottomSkus({ isMobile }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '16px' }}>
      <Panel title="Top Performers" subtitle="Highest contribution margin" rows={topSkus} positive />
      <Panel title="Margin Drains" subtitle="Lowest contribution margin" rows={bottomSkus} />
    </div>
  )
}
