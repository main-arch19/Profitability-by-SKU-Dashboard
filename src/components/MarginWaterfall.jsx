import { useState } from 'react'
import { waterfall, totals } from '../data/mockData.js'
import { FONTS, COLORS, CARD_BASE, SECTION_LABEL } from '../styles/tokens.js'
import { currencyCompact, pct } from '../lib/format.js'

// Horizontal floating-bar waterfall: Net Revenue → costs → Contribution Margin.
// Each cost bar "floats" showing exactly what it strips off the running total.
export default function MarginWaterfall({ isMobile }) {
  const [hover, setHover] = useState(null)
  const max = totals.netRevenue

  // Precompute running total + geometry for each step.
  let running = 0
  const rows = waterfall.map((step, i) => {
    let leftPct, widthPct, before
    if (step.type === 'start') {
      before = 0; running = step.value
      leftPct = 0; widthPct = 100
    } else if (step.type === 'end') {
      before = running
      leftPct = 0; widthPct = (step.value / max) * 100
    } else {
      before = running
      running = running + step.value               // value is negative for costs
      leftPct = (running / max) * 100
      widthPct = (Math.abs(step.value) / max) * 100
    }
    return { ...step, leftPct, widthPct, runningAfter: running, pctOfRev: (Math.abs(step.value) / max) * 100 }
  })

  return (
    <div style={{ ...CARD_BASE, padding: '22px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '4px' }}>
        <div>
          <div style={SECTION_LABEL}>Margin Waterfall</div>
          <div style={{ fontFamily: FONTS.ui, fontSize: '15px', fontWeight: '600', color: COLORS.heading, marginTop: '4px' }}>
            Where every revenue dollar goes
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: FONTS.mono, fontSize: '22px', fontWeight: '600', color: COLORS.scale, letterSpacing: '-0.02em' }}>
            {currencyCompact(totals.contributionMargin)}
          </div>
          <div style={{ fontFamily: FONTS.ui, fontSize: '11px', color: COLORS.secondary }}>
            {pct(totals.blendedCmPct)} contribution margin
          </div>
        </div>
      </div>

      <div style={{ marginTop: '18px', display: 'flex', flexDirection: 'column', gap: '9px' }}>
        {rows.map((r, i) => {
          const isTotal = r.type === 'start' || r.type === 'end'
          const isHover = hover === i
          return (
            <div key={r.label}
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}
              style={{ display: 'grid', gridTemplateColumns: isMobile ? '108px 1fr' : '150px 1fr 88px', alignItems: 'center', gap: '12px' }}>
              {/* Label */}
              <div style={{ fontFamily: FONTS.ui, fontSize: '12.5px', fontWeight: isTotal ? '700' : '500', color: isTotal ? COLORS.heading : COLORS.secondary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {r.label}
              </div>
              {/* Track + bar */}
              <div style={{ position: 'relative', height: '26px', backgroundColor: '#F1F3FA', borderRadius: '6px', overflow: 'hidden' }}>
                <div style={{
                  position: 'absolute', top: 0, bottom: 0,
                  left: `${r.leftPct}%`, width: `${Math.max(r.widthPct, 0.6)}%`,
                  backgroundColor: r.color, borderRadius: '6px',
                  opacity: isHover ? 1 : (isTotal ? 0.95 : 0.85),
                  transition: 'opacity 0.12s ease',
                }} />
                {/* Running-total marker line for cost rows */}
                {!isTotal && (
                  <div style={{ position: 'absolute', top: '-3px', bottom: '-3px', left: `${r.runningAfter / max * 100}%`, width: '2px', backgroundColor: 'rgba(15,23,42,0.28)' }} />
                )}
              </div>
              {/* Value */}
              {!isMobile && (
                <div style={{ fontFamily: FONTS.mono, fontSize: '12.5px', fontWeight: isTotal ? '600' : '500', color: r.type === 'cost' ? COLORS.kill : (r.type === 'end' ? COLORS.scale : COLORS.heading), textAlign: 'right', whiteSpace: 'nowrap' }}>
                  {r.type === 'cost' ? '−' : ''}{currencyCompact(Math.abs(r.value))}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Mobile value legend */}
      {isMobile && (
        <div style={{ marginTop: '14px', display: 'flex', flexWrap: 'wrap', gap: '8px 16px' }}>
          {rows.map(r => (
            <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '9px', height: '9px', borderRadius: '2px', backgroundColor: r.color }} />
              <span style={{ fontFamily: FONTS.mono, fontSize: '11px', color: COLORS.secondary }}>
                {r.type === 'cost' ? '−' : ''}{currencyCompact(Math.abs(r.value))}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
