// ─── Design Tokens ──────────────────────────────────────────────────────────
// Single source of truth for all hex values, fonts, and base style objects.
// Every component imports from here — never hardcode colors inline.
//
// Chrome/brand   → indigo (analytical, neutral platform surface)
// Signal palette → green = Scale/profit · amber = Hold · red = Kill/loss

export const COLORS = {
  // Brand / chrome
  indigo:        '#6366F1',
  indigoDark:    '#4338CA',
  indigoDeep:    '#312E81',
  indigoBg:      'rgba(99,102,241,0.08)',
  indigoBorder:  'rgba(99,102,241,0.20)',

  // Signal: Scale (good)
  scale:         '#10B981',
  scaleDark:     '#065F46',
  scaleBg:       '#ECFDF5',
  scaleBorder:   '#D1FAE5',

  // Signal: Hold (watch)
  hold:          '#F59E0B',
  holdDark:      '#92400E',
  holdBg:        '#FFFBEB',
  holdBorder:    '#FDE68A',

  // Signal: Kill (bad / losing money)
  kill:          '#EF4444',
  killDark:      '#991B1B',
  killBg:        '#FEF2F2',
  killBorder:    '#FECACA',

  // Cost-bucket accents (waterfall / breakdowns)
  cogs:          '#8B5CF6',
  fulfillment:   '#0EA5E9',
  adspend:       '#F97316',
  returns:       '#EC4899',
  fees:          '#64748B',

  // Text
  bodyText:      '#0F172A',
  heading:       '#1E293B',
  secondary:     '#64748B',
  muted:         '#94A3B8',

  // Surfaces
  pageBg:        '#F7F8FB',
  cardBg:        '#FFFFFF',
  cardBorder:    '#E7EAF3',
  sidebarBg:     '#FFFFFF',
  sidebarBorder: '#ECEEF6',
  hover:         '#F5F6FB',

  // Table
  tableHeaderBg: '#FAFBFF',
  tableRowAlt:   '#FBFCFE',
  tableRowHover: '#F5F6FB',
  tableBorder:   '#EEF0F7',
}

export const FONTS = {
  ui:   "'IBM Plex Sans', sans-serif",
  mono: "'IBM Plex Mono', monospace",
}

// Signal → color set. Keyed by 'scale' | 'hold' | 'kill'.
export const SIGNAL = {
  scale: { key: 'scale', label: 'Scale', color: COLORS.scale, dark: COLORS.scaleDark, bg: COLORS.scaleBg, border: COLORS.scaleBorder },
  hold:  { key: 'hold',  label: 'Hold',  color: COLORS.hold,  dark: COLORS.holdDark,  bg: COLORS.holdBg,  border: COLORS.holdBorder },
  kill:  { key: 'kill',  label: 'Kill',  color: COLORS.kill,  dark: COLORS.killDark,  bg: COLORS.killBg,  border: COLORS.killBorder },
}

// ─── Card base ────────────────────────────────────────────────────────────────
export const CARD_BASE = {
  backgroundColor: COLORS.cardBg,
  border:          `1px solid ${COLORS.cardBorder}`,
  borderRadius:    '12px',
  boxShadow:       '0 1px 3px rgba(15,23,42,0.05)',
  padding:         '22px',
  fontFamily:      FONTS.ui,
}

// ─── Typography ───────────────────────────────────────────────────────────────
export const KPI_LABEL = {
  fontFamily:    FONTS.ui,
  fontSize:      '11px',
  fontWeight:    '600',
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color:         COLORS.secondary,
  marginBottom:  '10px',
}

export const KPI_VALUE = {
  fontFamily:    FONTS.mono,
  fontSize:      '28px',
  fontWeight:    '600',
  color:         COLORS.bodyText,
  letterSpacing: '-0.02em',
  lineHeight:    '1.15',
  margin:        '0 0 8px 0',
}

export const SECTION_LABEL = {
  fontFamily:    FONTS.ui,
  fontSize:      '10px',
  fontWeight:    '600',
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color:         COLORS.muted,
}

export const MONO_VALUE = {
  fontFamily: FONTS.mono,
  fontWeight: '500',
}

// ─── Table ────────────────────────────────────────────────────────────────────
export const TABLE_HEADER = {
  fontFamily:      FONTS.ui,
  fontSize:        '11px',
  fontWeight:      '600',
  letterSpacing:   '0.06em',
  textTransform:   'uppercase',
  color:           COLORS.secondary,
  padding:         '11px 14px',
  textAlign:       'left',
  borderBottom:    `1px solid ${COLORS.cardBorder}`,
  cursor:          'pointer',
  userSelect:      'none',
  whiteSpace:      'nowrap',
  backgroundColor: COLORS.tableHeaderBg,
  position:        'sticky',
  top:             0,
  zIndex:          2,
}

export const TABLE_CELL = {
  fontFamily:    FONTS.ui,
  fontSize:      '13px',
  color:         COLORS.bodyText,
  padding:       '11px 14px',
  borderBottom:  `1px solid ${COLORS.tableBorder}`,
  verticalAlign: 'middle',
  whiteSpace:    'nowrap',
}

// ─── Sidebar nav ──────────────────────────────────────────────────────────────
export const SIDEBAR_NAV_ITEM_BASE = {
  display:        'flex',
  alignItems:     'center',
  gap:            '10px',
  padding:        '0 12px',
  height:         '40px',
  borderRadius:   '8px',
  cursor:         'pointer',
  fontSize:       '14px',
  fontWeight:     '500',
  color:          '#475569',
  fontFamily:     FONTS.ui,
  borderLeft:     '2px solid transparent',
  marginBottom:   '2px',
  transition:     'background-color 0.12s ease',
  textDecoration: 'none',
  listStyle:      'none',
}

export const SIDEBAR_NAV_ITEM_ACTIVE = {
  ...SIDEBAR_NAV_ITEM_BASE,
  backgroundColor: COLORS.indigoBg,
  borderLeft:      `2px solid ${COLORS.indigo}`,
  color:           COLORS.indigoDark,
  fontWeight:      '600',
}

// ─── Buttons / chips ──────────────────────────────────────────────────────────
export const CHIP_BASE = {
  fontFamily:   FONTS.ui,
  fontSize:     '12px',
  fontWeight:   '600',
  padding:      '6px 12px',
  borderRadius: '8px',
  border:       `1px solid ${COLORS.cardBorder}`,
  cursor:       'pointer',
  lineHeight:   '1.3',
  whiteSpace:   'nowrap',
  backgroundColor: COLORS.cardBg,
  color:        COLORS.secondary,
  transition:   'all 0.12s ease',
}

export const CHIP_ACTIVE = {
  ...CHIP_BASE,
  backgroundColor: COLORS.indigo,
  borderColor:     COLORS.indigo,
  color:           '#FFFFFF',
}
