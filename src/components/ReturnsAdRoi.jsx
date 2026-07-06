import { useState } from 'react'
import { skus, categories } from '../data/mockData.js'
import { FONTS, COLORS, CARD_BASE, SECTION_LABEL, SIGNAL } from '../styles/tokens.js'
import { pct, multiple, currencyCompact } from '../lib/format.js'

// ─── Ad ROI vs true margin scatter ────────────────────────────────────────────
// x = ROAS, y = CM%, bubble size = net revenue, color = signal.
function RoiScatter({ isMobile }) {
  const [active, setActive] = useState(null)
  const W = isMobile ? 320 : 640
  const H = 320
  const pad = { t: 18, r: 18, b: 40, l: 46 }
  const plotW = W - pad.l - pad.r
  const plotH = H - pad.t - pad.b

  const xMin = 1, xMax = 6.5
  const yMin = Math.min(0, Math.floor(Math.min(...skus.map(s => s.cmPct)) - 2))
  const yMax = Math.ceil(Math.max(...skus.map(s => s.cmPct)) + 3)
  const maxRev = Math.max(...skus.map(s => s.netRevenue))

  const x = v => pad.l + ((Math.min(v, xMax) - xMin) / (xMax - xMin)) * plotW
  const y = v => pad.t + plotH - ((v - yMin) / (yMax - yMin)) * plotH
  const r = rev => 4 + Math.sqrt(rev / maxRev) * 14

  const roasTarget = 2.5, cmTarget = 22

  return (
    <div style={{ ...CARD_BASE, padding: '22px 24px' }}>
      <div style={{ marginBottom: '10px' }}>
        <div style={SECTION_LABEL}>Ad ROI vs True Margin</div>
        <div style={{ fontFamily: FONTS.ui, fontSize: '15px', fontWeight: '600', color: COLORS.heading, marginTop: '4px' }}>
          Every SKU by ROAS and contribution margin
        </div>
        <div style={{ fontFamily: FONTS.ui, fontSize: '12px', color: COLORS.secondary, marginTop: '3px' }}>
          Bubble size = net revenue · top-right is the scale zone
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <svg width={W} height={H} style={{ display: 'block', maxWidth: '100%' }} onMouseLeave={() => setActive(null)}>
          {/* scale-zone shading */}
          <rect x={x(roasTarget)} y={pad.t} width={pad.l + plotW - x(roasTarget)} height={y(cmTarget) - pad.t} fill="rgba(16,185,129,0.05)" />
          {/* target guides */}
          <line x1={x(roasTarget)} y1={pad.t} x2={x(roasTarget)} y2={pad.t + plotH} stroke={COLORS.scaleBorder} strokeWidth="1" strokeDasharray="4 4" />
          <line x1={pad.l} y1={y(cmTarget)} x2={W - pad.r} y2={y(cmTarget)} stroke={COLORS.scaleBorder} strokeWidth="1" strokeDasharray="4 4" />
          {/* zero-margin line */}
          {yMin < 0 && <line x1={pad.l} y1={y(0)} x2={W - pad.r} y2={y(0)} stroke={COLORS.killBorder} strokeWidth="1" />}
          {/* axes labels */}
          {[1, 2, 3, 4, 5, 6].map(t => (
            <text key={t} x={x(t)} y={H - 20} textAnchor="middle" style={{ fontFamily: FONTS.mono, fontSize: '10px', fill: COLORS.muted }}>{t}×</text>
          ))}
          {[yMin, Math.round((yMin + yMax) / 2), yMax].map((t, i) => (
            <text key={i} x={pad.l - 8} y={y(t) + 3} textAnchor="end" style={{ fontFamily: FONTS.mono, fontSize: '10px', fill: COLORS.muted }}>{t}%</text>
          ))}
          <text x={pad.l + plotW / 2} y={H - 4} textAnchor="middle" style={{ fontFamily: FONTS.ui, fontSize: '11px', fill: COLORS.secondary }}>Ad ROI (ROAS)</text>

          {/* bubbles */}
          {skus.map((s, i) => {
            const sig = SIGNAL[s.signal]
            const on = active === i
            return (
              <circle key={s.id} cx={x(s.adRoas)} cy={y(s.cmPct)} r={r(s.netRevenue)}
                fill={sig.color} fillOpacity={on ? 0.9 : 0.42} stroke={sig.color} strokeWidth={on ? 2 : 1}
                onMouseEnter={() => setActive(i)} style={{ cursor: 'pointer', transition: 'fill-opacity 0.1s' }} />
            )
          })}

          {/* tooltip */}
          {active !== null && (() => {
            const s = skus[active]
            const tx = Math.min(x(s.adRoas) + 10, W - 150)
            const ty = Math.max(y(s.cmPct) - 52, 4)
            return (
              <g transform={`translate(${tx}, ${ty})`}>
                <rect width="142" height="48" rx="6" fill="#0F172A" />
                <text x="8" y="16" style={{ fontFamily: FONTS.ui, fontSize: '11px', fontWeight: 600, fill: '#FFFFFF' }}>{s.name.slice(0, 20)}</text>
                <text x="8" y="31" style={{ fontFamily: FONTS.mono, fontSize: '10px', fill: '#94A3B8' }}>{multiple(s.adRoas)} ROAS · {pct(s.cmPct)} CM</text>
                <text x="8" y="43" style={{ fontFamily: FONTS.mono, fontSize: '10px', fill: '#94A3B8' }}>{currencyCompact(s.netRevenue)} rev · {SIGNAL[s.signal].label}</text>
              </g>
            )
          })()}
        </svg>
      </div>
    </div>
  )
}

// ─── Return-cost impact ranked list ───────────────────────────────────────────
function ReturnsImpact({ isMobile }) {
  const top = [...skus].sort((a, b) => b.returnCost - a.returnCost).slice(0, 8)
  const max = Math.max(...top.map(s => s.returnCost))
  return (
    <div style={{ ...CARD_BASE, padding: '22px 24px' }}>
      <div style={{ marginBottom: '16px' }}>
        <div style={SECTION_LABEL}>Return-Cost Impact</div>
        <div style={{ fontFamily: FONTS.ui, fontSize: '15px', fontWeight: '600', color: COLORS.heading, marginTop: '4px' }}>
          SKUs bleeding the most to returns
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
        {top.map(s => {
          const w = (s.returnCost / max) * 100
          return (
            <div key={s.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'center', gap: '12px' }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '5px' }}>
                  <span style={{ fontFamily: FONTS.ui, fontSize: '12.5px', fontWeight: '600', color: COLORS.heading, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</span>
                  <span style={{ fontFamily: FONTS.mono, fontSize: '11px', color: s.returnRate >= 12 ? COLORS.kill : COLORS.secondary, flexShrink: 0 }}>{pct(s.returnRate)} returned</span>
                </div>
                <div style={{ height: '7px', backgroundColor: '#F1F3FA', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${w}%`, backgroundColor: COLORS.returns, borderRadius: '4px' }} />
                </div>
              </div>
              <div style={{ fontFamily: FONTS.mono, fontSize: '13px', fontWeight: '600', color: COLORS.returns, minWidth: '54px', textAlign: 'right' }}>
                {currencyCompact(s.returnCost)}
              </div>
            </div>
          )
        })}
      </div>

      {/* Category return rates */}
      <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: `1px solid ${COLORS.tableBorder}` }}>
        <div style={{ ...SECTION_LABEL, marginBottom: '12px' }}>Avg return rate by category</div>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4, 1fr)', gap: '10px' }}>
          {categories.map(c => (
            <div key={c.category} style={{ backgroundColor: COLORS.hover, borderRadius: '8px', padding: '11px 13px' }}>
              <div style={{ fontFamily: FONTS.ui, fontSize: '11px', color: COLORS.secondary, marginBottom: '5px' }}>{c.category}</div>
              <div style={{ fontFamily: FONTS.mono, fontSize: '16px', fontWeight: '600', color: c.avgReturnRate >= 12 ? COLORS.kill : COLORS.heading }}>{pct(c.avgReturnRate)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function ReturnsAdRoi({ isMobile }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1.15fr 1fr', gap: '16px', alignItems: 'start' }}>
      <RoiScatter isMobile={isMobile} />
      <ReturnsImpact isMobile={isMobile} />
    </div>
  )
}
