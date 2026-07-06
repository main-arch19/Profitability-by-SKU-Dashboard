import { SIGNAL, FONTS } from '../styles/tokens.js'

// Kill / Hold / Scale pill. Pass size="sm" for table rows.
export default function SignalBadge({ signal, size = 'md' }) {
  const s = SIGNAL[signal]
  const sm = size === 'sm'
  return (
    <span style={{
      display:         'inline-flex',
      alignItems:      'center',
      gap:             '5px',
      backgroundColor: s.bg,
      color:           s.dark,
      border:          `1px solid ${s.border}`,
      borderRadius:    '999px',
      padding:         sm ? '2px 8px' : '4px 11px',
      fontSize:        sm ? '11px' : '12px',
      fontWeight:      '600',
      fontFamily:      FONTS.ui,
      letterSpacing:   '0.01em',
      whiteSpace:      'nowrap',
    }}>
      <span style={{
        width: sm ? '6px' : '7px',
        height: sm ? '6px' : '7px',
        borderRadius: '50%',
        backgroundColor: s.color,
        flexShrink: 0,
      }} />
      {s.label}
    </span>
  )
}
