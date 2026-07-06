import { useState } from 'react'
import { navItems, signals } from '../data/mockData.js'
import { FONTS, COLORS, SIDEBAR_NAV_ITEM_BASE, SIDEBAR_NAV_ITEM_ACTIVE } from '../styles/tokens.js'

// ─── Brand mark: a coin with an upward margin line ────────────────────────────
function BrandLogo() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="32" height="32" rx="9" fill="url(#g)" />
      <rect x="1" y="1" width="32" height="32" rx="9" stroke="rgba(255,255,255,0.25)" />
      <polyline points="8,22 13,16 18,19 26,10" stroke="#FFFFFF" strokeWidth="2.2"
        strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <polyline points="21,10 26,10 26,15" stroke="#FFFFFF" strokeWidth="2.2"
        strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6366F1" />
          <stop offset="1" stopColor="#4338CA" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function NavIcon({ path, active }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none"
      stroke={active ? COLORS.indigoDark : '#64748B'} strokeWidth="1.9"
      strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      <path d={path} />
    </svg>
  )
}

function CountBadge({ count, color }) {
  return (
    <span style={{
      marginLeft: 'auto', minWidth: '20px', height: '20px', borderRadius: '10px',
      backgroundColor: color, color: '#FFFFFF', fontSize: '11px', fontWeight: '700',
      fontFamily: FONTS.mono, display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '0 5px', lineHeight: '1', flexShrink: 0,
    }}>{count}</span>
  )
}

export default function Sidebar({ activeNav, onNavChange, isOpen, isMobile, onClose }) {
  const [hovered, setHovered] = useState(null)

  // Badge counts: surface actionable SKUs on the relevant nav items.
  const badgeFor = id => {
    if (id === 'explorer') return { count: signals.kill.count, color: COLORS.kill }
    if (id === 'returns')  return { count: signals.scale.count, color: COLORS.scale }
    return null
  }

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '240px', height: '100vh',
      backgroundColor: COLORS.sidebarBg, borderRight: `1px solid ${COLORS.sidebarBorder}`,
      display: 'flex', flexDirection: 'column', overflowY: 'auto', zIndex: 100,
      transform: isOpen ? 'translateX(0)' : 'translateX(-240px)',
      transition: 'transform 0.25s ease',
      boxShadow: isMobile && isOpen ? '4px 0 24px rgba(15,23,42,0.14)' : 'none',
    }}>
      {/* Brand */}
      <div style={{ padding: '20px 16px 16px', borderBottom: `1px solid ${COLORS.sidebarBorder}`, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '11px', marginBottom: '14px' }}>
          <BrandLogo />
          <div>
            <div style={{ fontFamily: FONTS.ui, fontSize: '13px', fontWeight: '700', color: COLORS.heading, letterSpacing: '0.02em', lineHeight: '1.15' }}>
              NORTHBOUND
            </div>
            <div style={{ fontFamily: FONTS.mono, fontSize: '9px', fontWeight: '400', color: COLORS.muted, letterSpacing: '0.10em', textTransform: 'uppercase' }}>
              SKU Profitability
            </div>
          </div>
        </div>

        {/* Margin health pill */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '7px', padding: '7px 10px',
          backgroundColor: COLORS.scaleBg, borderRadius: '8px', border: `1px solid ${COLORS.scaleBorder}`,
        }}>
          <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: COLORS.scale, flexShrink: 0, boxShadow: '0 0 0 2px rgba(16,185,129,0.2)' }} />
          <span style={{ fontFamily: FONTS.ui, fontSize: '11px', fontWeight: '600', color: COLORS.scaleDark }}>
            Portfolio contribution-positive
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: '16px 10px', flex: 1 }}>
        <div style={{ fontFamily: FONTS.ui, fontSize: '10px', fontWeight: '600', letterSpacing: '0.12em', textTransform: 'uppercase', color: COLORS.muted, padding: '0 6px', marginBottom: '8px' }}>
          Views
        </div>
        {navItems.map(item => {
          const isActive = activeNav === item.id
          const isHover = hovered === item.id && !isActive
          const badge = badgeFor(item.id)
          const style = isActive ? SIDEBAR_NAV_ITEM_ACTIVE
            : { ...SIDEBAR_NAV_ITEM_BASE, backgroundColor: isHover ? COLORS.hover : 'transparent' }
          return (
            <div key={item.id} style={style} role="button" tabIndex={0}
              onClick={() => { onNavChange(item.id); if (isMobile) onClose() }}
              onMouseEnter={() => setHovered(item.id)}
              onMouseLeave={() => setHovered(null)}
              onKeyDown={e => { if (e.key === 'Enter') { onNavChange(item.id); if (isMobile) onClose() } }}>
              <NavIcon path={item.iconPath} active={isActive} />
              <span style={{ flex: 1 }}>{item.label}</span>
              {badge && badge.count > 0 && <CountBadge count={badge.count} color={badge.color} />}
            </div>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '14px 16px', borderTop: `1px solid ${COLORS.sidebarBorder}`, flexShrink: 0 }}>
        <div style={{ fontFamily: FONTS.ui, fontSize: '11px', color: COLORS.muted, lineHeight: '1.5' }}>
          <div style={{ fontWeight: '600', color: COLORS.secondary, marginBottom: '2px' }}>July 2026</div>
          Reporting period · MTD
        </div>
      </div>
    </div>
  )
}
