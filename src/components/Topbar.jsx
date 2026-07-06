import { useState } from 'react'
import { FONTS, COLORS } from '../styles/tokens.js'
import { period } from '../data/mockData.js'

function MenuButton({ onClick }) {
  return (
    <button onClick={onClick} aria-label="Open menu" style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      width: '36px', height: '36px', borderRadius: '8px', border: `1px solid ${COLORS.cardBorder}`,
      background: COLORS.cardBg, cursor: 'pointer', flexShrink: 0,
    }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={COLORS.secondary} strokeWidth="2" strokeLinecap="round">
        <path d="M3 6h18M3 12h18M3 18h18" />
      </svg>
    </button>
  )
}

export default function Topbar({ title, subtitle, isMobile, onMenu }) {
  const [hover, setHover] = useState(false)
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      gap: '12px', marginBottom: '26px', flexWrap: 'wrap',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
        {isMobile && <MenuButton onClick={onMenu} />}
        <div style={{ minWidth: 0 }}>
          <h1 style={{
            fontFamily: FONTS.ui, fontSize: isMobile ? '18px' : '22px', fontWeight: '700',
            color: COLORS.heading, margin: '0 0 3px 0', letterSpacing: '-0.02em',
          }}>{title}</h1>
          <p style={{ fontFamily: FONTS.ui, fontSize: '13px', color: COLORS.secondary, margin: 0 }}>{subtitle}</p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
        {/* Period selector (display) */}
        <div
          onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
          style={{
            display: 'flex', alignItems: 'center', gap: '7px', padding: '7px 12px',
            backgroundColor: COLORS.cardBg, border: `1px solid ${hover ? COLORS.indigoBorder : COLORS.cardBorder}`,
            borderRadius: '8px', cursor: 'pointer', transition: 'border-color 0.12s ease',
          }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={COLORS.secondary} strokeWidth="2" strokeLinecap="round">
            <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
          <span style={{ fontFamily: FONTS.ui, fontSize: '13px', fontWeight: '600', color: COLORS.heading }}>{period}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={COLORS.muted} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
        </div>

        {/* Live chip */}
        {!isMobile && (
          <div style={{
            fontFamily: FONTS.mono, fontSize: '11px', color: COLORS.secondary,
            backgroundColor: COLORS.cardBg, border: `1px solid ${COLORS.cardBorder}`,
            borderRadius: '8px', padding: '7px 12px', display: 'flex', alignItems: 'center', gap: '7px',
          }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: COLORS.scale, display: 'inline-block', boxShadow: '0 0 0 2px rgba(16,185,129,0.2)' }} />
            Live · synced
          </div>
        )}
      </div>
    </div>
  )
}
