import { dataSources } from '../data/mockData.js'
import { FONTS, COLORS } from '../styles/tokens.js'

// Horizontal strip of connected data sources — the raw inputs the platform fuses.
export default function DataSourceStatus({ isMobile }) {
  return (
    <div style={{
      display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '4px', marginBottom: '22px',
    }}>
      {dataSources.map(src => {
        const live = src.status === 'live'
        const color = live ? COLORS.scale : COLORS.hold
        return (
          <div key={src.id} style={{
            display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0,
            backgroundColor: COLORS.cardBg, border: `1px solid ${COLORS.cardBorder}`,
            borderRadius: '10px', padding: '10px 14px', minWidth: isMobile ? '190px' : 'auto',
          }}>
            <span style={{
              position: 'relative', width: '8px', height: '8px', borderRadius: '50%',
              backgroundColor: color, flexShrink: 0,
              boxShadow: `0 0 0 3px ${live ? 'rgba(16,185,129,0.15)' : 'rgba(245,158,11,0.15)'}`,
            }} />
            <div>
              <div style={{ fontFamily: FONTS.ui, fontSize: '12.5px', fontWeight: '600', color: COLORS.heading, lineHeight: '1.25' }}>
                {src.label}
              </div>
              <div style={{ fontFamily: FONTS.ui, fontSize: '11px', color: COLORS.muted, lineHeight: '1.3' }}>
                {src.detail}
              </div>
            </div>
            <div style={{ fontFamily: FONTS.mono, fontSize: '10px', color: live ? COLORS.secondary : COLORS.holdDark, marginLeft: 'auto', paddingLeft: '10px', whiteSpace: 'nowrap' }}>
              {src.synced}
            </div>
          </div>
        )
      })}
    </div>
  )
}
