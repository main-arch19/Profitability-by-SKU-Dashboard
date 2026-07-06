import { useState } from 'react'
import { portfolioTrend, improving, eroding } from '../data/mockData.js'
import { FONTS, COLORS, CARD_BASE, SECTION_LABEL } from '../styles/tokens.js'
import { pct, signedPts, currencyCompact } from '../lib/format.js'
import Sparkline from './Sparkline.jsx'

// ─── Portfolio CM% line chart (custom SVG) ────────────────────────────────────
function TrendChart({ isMobile }) {
  const [active, setActive] = useState(null)
  const W = isMobile ? 320 : 720
  const H = 240
  const pad = { t: 20, r: 16, b: 28, l: 40 }
  const data = portfolioTrend
  const vals = data.map(d => d.cmPct)
  const min = Math.floor(Math.min(...vals) - 2)
  const max = Math.ceil(Math.max(...vals) + 2)
  const range = max - min || 1
  const plotW = W - pad.l - pad.r
  const plotH = H - pad.t - pad.b
  const x = i => pad.l + (i / (data.length - 1)) * plotW
  const y = v => pad.t + plotH - ((v - min) / range) * plotH

  const line = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(d.cmPct).toFixed(1)}`).join(' ')
  const area = `${line} L${x(data.length - 1).toFixed(1)},${(pad.t + plotH).toFixed(1)} L${x(0).toFixed(1)},${(pad.t + plotH).toFixed(1)} Z`
  const gridY = [min, min + range / 2, max]

  return (
    <div style={{ ...CARD_BASE, padding: '22px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
        <div>
          <div style={SECTION_LABEL}>Portfolio Margin Trend</div>
          <div style={{ fontFamily: FONTS.ui, fontSize: '15px', fontWeight: '600', color: COLORS.heading, marginTop: '4px' }}>
            Blended contribution margin · trailing 12 months
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: FONTS.mono, fontSize: '22px', fontWeight: '600', color: COLORS.heading }}>{pct(data[data.length - 1].cmPct)}</div>
          <div style={{ fontFamily: FONTS.ui, fontSize: '11px', color: COLORS.scale, fontWeight: '600' }}>
            {signedPts(data[data.length - 1].cmPct - data[0].cmPct)} over the year
          </div>
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <svg width={W} height={H} style={{ display: 'block', maxWidth: '100%' }}
          onMouseLeave={() => setActive(null)}>
          <defs>
            <linearGradient id="cmArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* gridlines */}
          {gridY.map((g, i) => (
            <g key={i}>
              <line x1={pad.l} y1={y(g)} x2={W - pad.r} y2={y(g)} stroke={COLORS.tableBorder} strokeWidth="1" />
              <text x={pad.l - 8} y={y(g) + 3} textAnchor="end" style={{ fontFamily: FONTS.mono, fontSize: '10px', fill: COLORS.muted }}>{g}%</text>
            </g>
          ))}
          {/* area + line */}
          <path d={area} fill="url(#cmArea)" />
          <path d={line} fill="none" stroke={COLORS.indigo} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          {/* points + hover */}
          {data.map((d, i) => (
            <g key={i}>
              <circle cx={x(i)} cy={y(d.cmPct)} r={active === i ? 5 : 3} fill="#FFFFFF" stroke={COLORS.indigo} strokeWidth="2" />
              <rect x={x(i) - (plotW / data.length) / 2} y={pad.t} width={plotW / data.length} height={plotH}
                fill="transparent" onMouseEnter={() => setActive(i)} />
              <text x={x(i)} y={H - 8} textAnchor="middle" style={{ fontFamily: FONTS.ui, fontSize: '10px', fill: COLORS.muted }}>{d.month}</text>
            </g>
          ))}
          {/* tooltip */}
          {active !== null && (
            <g>
              <line x1={x(active)} y1={pad.t} x2={x(active)} y2={pad.t + plotH} stroke={COLORS.indigoBorder} strokeWidth="1" strokeDasharray="3 3" />
              <g transform={`translate(${Math.min(x(active) + 8, W - 96)}, ${y(portfolioTrend[active].cmPct) - 44})`}>
                <rect width="88" height="38" rx="6" fill="#0F172A" />
                <text x="8" y="15" style={{ fontFamily: FONTS.ui, fontSize: '10px', fill: '#94A3B8' }}>{portfolioTrend[active].month}</text>
                <text x="8" y="30" style={{ fontFamily: FONTS.mono, fontSize: '12px', fontWeight: 600, fill: '#FFFFFF' }}>
                  {pct(portfolioTrend[active].cmPct)} · {currencyCompact(portfolioTrend[active].cmDollars)}
                </text>
              </g>
            </g>
          )}
        </svg>
      </div>
    </div>
  )
}

// ─── Improving / Eroding leader lists ─────────────────────────────────────────
function MoverList({ title, rows, up }) {
  return (
    <div style={{ ...CARD_BASE, padding: '20px 22px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: up ? COLORS.scale : COLORS.kill }} />
        <div style={{ fontFamily: FONTS.ui, fontSize: '14px', fontWeight: '600', color: COLORS.heading }}>{title}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {rows.map(s => (
          <div key={s.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', alignItems: 'center', gap: '12px' }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: FONTS.ui, fontSize: '12.5px', fontWeight: '600', color: COLORS.heading, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.name}</div>
              <div style={{ fontFamily: FONTS.mono, fontSize: '10.5px', color: COLORS.muted }}>{s.id} · {pct(s.cmPct)} CM</div>
            </div>
            <Sparkline data={s.trend} width={64} height={22} color={up ? COLORS.scale : COLORS.kill} />
            <div style={{ fontFamily: FONTS.mono, fontSize: '13px', fontWeight: '600', color: up ? COLORS.scale : COLORS.kill, textAlign: 'right', minWidth: '48px' }}>
              {signedPts(s.trendDelta)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function MarginTrendChart({ isMobile }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <TrendChart isMobile={isMobile} />
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '16px' }}>
        <MoverList title="Getting more profitable" rows={improving} up />
        <MoverList title="Margin eroding — investigate" rows={eroding} up={false} />
      </div>
    </div>
  )
}
