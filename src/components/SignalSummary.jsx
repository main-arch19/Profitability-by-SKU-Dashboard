import { signals } from '../data/mockData.js'
import { FONTS, COLORS, CARD_BASE, SECTION_LABEL, SIGNAL } from '../styles/tokens.js'
import { currencyCompact, number } from '../lib/format.js'

const ORDER = ['scale', 'hold', 'kill']
const COPY = {
  scale: 'Healthy CM% and improving — pour more spend in.',
  hold:  'Profitable but flat — maintain and watch.',
  kill:  'Thin or negative CM% — cut, reprice, or fix.',
}

export default function SignalSummary({ isMobile, onDrill }) {
  const total = ORDER.reduce((a, k) => a + signals[k].count, 0)
  return (
    <div style={{ ...CARD_BASE, padding: '22px 24px' }}>
      <div style={{ marginBottom: '18px' }}>
        <div style={SECTION_LABEL}>Decision Signals</div>
        <div style={{ fontFamily: FONTS.ui, fontSize: '15px', fontWeight: '600', color: COLORS.heading, marginTop: '4px' }}>
          Kill · Hold · Scale across {total} SKUs
        </div>
      </div>

      {/* Distribution bar */}
      <div style={{ display: 'flex', height: '12px', borderRadius: '999px', overflow: 'hidden', marginBottom: '20px', gap: '2px' }}>
        {ORDER.map(k => (
          <div key={k} title={`${SIGNAL[k].label}: ${signals[k].count}`}
            style={{ flex: signals[k].count || 0.01, backgroundColor: SIGNAL[k].color, opacity: 0.9 }} />
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: '12px' }}>
        {ORDER.map(k => {
          const s = signals[k]
          const sig = SIGNAL[k]
          return (
            <div key={k}
              onClick={() => onDrill && onDrill(k)}
              style={{
                backgroundColor: sig.bg, border: `1px solid ${sig.border}`, borderRadius: '10px',
                padding: '15px', cursor: onDrill ? 'pointer' : 'default',
              }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '10px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: sig.color }} />
                <span style={{ fontFamily: FONTS.ui, fontSize: '12px', fontWeight: '700', color: sig.dark, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {sig.label}
                </span>
              </div>
              <div style={{ fontFamily: FONTS.mono, fontSize: '26px', fontWeight: '600', color: sig.dark, lineHeight: '1', marginBottom: '6px' }}>
                {number(s.count)}
              </div>
              <div style={{ fontFamily: FONTS.mono, fontSize: '12px', fontWeight: '500', color: sig.dark, marginBottom: '10px' }}>
                {currencyCompact(s.cm)} CM · {currencyCompact(s.netRevenue)} rev
              </div>
              <div style={{ fontFamily: FONTS.ui, fontSize: '11.5px', color: COLORS.secondary, lineHeight: '1.4' }}>
                {COPY[k]}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
