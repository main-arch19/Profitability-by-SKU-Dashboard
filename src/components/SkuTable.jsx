import { useState, useMemo } from 'react'
import { skus } from '../data/mockData.js'
import { FONTS, COLORS, CARD_BASE, TABLE_HEADER, TABLE_CELL, SIGNAL, CHIP_BASE, CHIP_ACTIVE } from '../styles/tokens.js'
import { currency, currencyCompact, pct, multiple, number } from '../lib/format.js'
import SignalBadge from './SignalBadge.jsx'
import Sparkline from './Sparkline.jsx'

const CATEGORIES = ['All', 'Skincare', 'Supplements', 'Apparel', 'Accessories']
const CHANNELS   = ['All', 'Shopify', 'Amazon']
const SIGNALS    = ['All', 'scale', 'hold', 'kill']

// column def: key, label, align, render, numeric accessor for sorting
const COLUMNS = [
  { key: 'name',       label: 'SKU',       align: 'left'  },
  { key: 'channel',    label: 'Channel',   align: 'left'  },
  { key: 'units',      label: 'Units',     align: 'right' },
  { key: 'netRevenue', label: 'Net Rev',   align: 'right' },
  { key: 'gmPct',      label: 'GM %',      align: 'right' },
  { key: 'adRoas',     label: 'Ad ROI',    align: 'right' },
  { key: 'returnRate', label: 'Return %',  align: 'right' },
  { key: 'contributionMargin', label: 'CM $', align: 'right' },
  { key: 'cmPct',      label: 'CM %',      align: 'right' },
  { key: 'trendDelta', label: 'Trend',     align: 'center' },
  { key: 'signal',     label: 'Signal',    align: 'center' },
]

const SIGNAL_RANK = { scale: 3, hold: 2, kill: 1 }

function Chips({ options, value, onChange, labelFn }) {
  return (
    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
      {options.map(o => {
        const active = value === o
        return (
          <button key={o} onClick={() => onChange(o)}
            style={{ ...(active ? CHIP_ACTIVE : CHIP_BASE), padding: '5px 11px', fontSize: '12px' }}>
            {labelFn ? labelFn(o) : o}
          </button>
        )
      })}
    </div>
  )
}

export default function SkuTable({ isMobile, initialSignal = 'All' }) {
  const [sortKey, setSortKey] = useState('contributionMargin')
  const [sortDir, setSortDir] = useState('desc')
  const [category, setCategory] = useState('All')
  const [channel, setChannel] = useState('All')
  const [signal, setSignal] = useState(initialSignal)
  const [query, setQuery] = useState('')
  const [hoverRow, setHoverRow] = useState(null)

  const filtered = useMemo(() => {
    let rows = skus.filter(s =>
      (category === 'All' || s.category === category) &&
      (channel === 'All'  || s.channel === channel) &&
      (signal === 'All'   || s.signal === signal) &&
      (query === '' || s.name.toLowerCase().includes(query.toLowerCase()) || s.id.toLowerCase().includes(query.toLowerCase()))
    )
    const val = s => sortKey === 'signal' ? SIGNAL_RANK[s.signal]
      : sortKey === 'name' ? s.name.toLowerCase()
      : s[sortKey]
    rows = [...rows].sort((a, b) => {
      const va = val(a), vb = val(b)
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return rows
  }, [sortKey, sortDir, category, channel, signal, query])

  const toggleSort = key => {
    if (sortKey === key) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir(key === 'name' ? 'asc' : 'desc') }
  }

  // rollups for the filtered set
  const fNet = filtered.reduce((a, s) => a + s.netRevenue, 0)
  const fCm  = filtered.reduce((a, s) => a + s.contributionMargin, 0)
  const fCmPct = fNet ? (fCm / fNet) * 100 : 0

  return (
    <div style={{ ...CARD_BASE, padding: '20px 20px 8px' }}>
      {/* Filter bar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <input
            value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Search SKU name or code…"
            style={{
              flex: '1 1 220px', maxWidth: '320px', padding: '9px 13px', fontSize: '13px',
              fontFamily: FONTS.ui, color: COLORS.bodyText, border: `1px solid ${COLORS.cardBorder}`,
              borderRadius: '8px', outline: 'none', backgroundColor: '#FBFCFE',
            }}
          />
          <div style={{ fontFamily: FONTS.mono, fontSize: '12px', color: COLORS.secondary }}>
            {number(filtered.length)} SKUs · {currencyCompact(fCm)} CM · {pct(fCmPct)} blended
          </div>
        </div>
        <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap' }}>
          <Chips options={CHANNELS} value={channel} onChange={setChannel} />
          <Chips options={SIGNALS} value={signal} onChange={setSignal} labelFn={o => o === 'All' ? 'All signals' : SIGNAL[o].label} />
          {!isMobile && <Chips options={CATEGORIES} value={category} onChange={setCategory} />}
        </div>
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto', margin: '0 -20px' }}>
        <table style={{ width: '100%', minWidth: '860px', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {COLUMNS.map((c, idx) => {
                const active = sortKey === c.key
                return (
                  <th key={c.key} onClick={() => toggleSort(c.key)}
                    style={{ ...TABLE_HEADER, textAlign: c.align, paddingLeft: idx === 0 ? '20px' : '14px', color: active ? COLORS.indigoDark : TABLE_HEADER.color }}>
                    {c.label}
                    <span style={{ marginLeft: '4px', opacity: active ? 1 : 0.25 }}>
                      {active ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}
                    </span>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {filtered.map((s, i) => {
              const hover = hoverRow === s.id
              return (
                <tr key={s.id}
                  onMouseEnter={() => setHoverRow(s.id)} onMouseLeave={() => setHoverRow(null)}
                  style={{ backgroundColor: hover ? COLORS.tableRowHover : (i % 2 ? COLORS.tableRowAlt : 'transparent') }}>
                  {/* SKU */}
                  <td style={{ ...TABLE_CELL, paddingLeft: '20px' }}>
                    <div style={{ fontWeight: '600', color: COLORS.heading }}>{s.name}</div>
                    <div style={{ fontFamily: FONTS.mono, fontSize: '10.5px', color: COLORS.muted }}>{s.id} · {s.category}</div>
                  </td>
                  <td style={{ ...TABLE_CELL, color: COLORS.secondary }}>{s.channel}</td>
                  <td style={{ ...TABLE_CELL, textAlign: 'right', fontFamily: FONTS.mono }}>{number(s.units)}</td>
                  <td style={{ ...TABLE_CELL, textAlign: 'right', fontFamily: FONTS.mono }}>{currencyCompact(s.netRevenue)}</td>
                  <td style={{ ...TABLE_CELL, textAlign: 'right', fontFamily: FONTS.mono }}>{pct(s.gmPct)}</td>
                  <td style={{ ...TABLE_CELL, textAlign: 'right', fontFamily: FONTS.mono, color: s.adRoas >= 2.5 ? COLORS.scaleDark : s.adRoas < 1.5 ? COLORS.kill : COLORS.bodyText }}>{multiple(s.adRoas)}</td>
                  <td style={{ ...TABLE_CELL, textAlign: 'right', fontFamily: FONTS.mono, color: s.returnRate >= 12 ? COLORS.kill : COLORS.bodyText }}>{pct(s.returnRate)}</td>
                  <td style={{ ...TABLE_CELL, textAlign: 'right', fontFamily: FONTS.mono, fontWeight: '600', color: s.contributionMargin >= 0 ? COLORS.heading : COLORS.kill }}>{currency(s.contributionMargin)}</td>
                  <td style={{ ...TABLE_CELL, textAlign: 'right', fontFamily: FONTS.mono, fontWeight: '600', color: s.cmPct >= 22 ? COLORS.scaleDark : s.cmPct < 5 ? COLORS.kill : COLORS.hold }}>{pct(s.cmPct)}</td>
                  {/* Trend */}
                  <td style={{ ...TABLE_CELL, textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                      <Sparkline data={s.trend} width={70} height={22} />
                      <span style={{ fontFamily: FONTS.mono, fontSize: '10px', color: s.trendDelta >= 0 ? COLORS.scale : COLORS.kill }}>
                        {s.trendDelta >= 0 ? '+' : ''}{s.trendDelta.toFixed(1)}
                      </span>
                    </div>
                  </td>
                  <td style={{ ...TABLE_CELL, textAlign: 'center' }}><SignalBadge signal={s.signal} size="sm" /></td>
                </tr>
              )
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={COLUMNS.length} style={{ ...TABLE_CELL, textAlign: 'center', padding: '40px', color: COLORS.muted }}>
                No SKUs match these filters.
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
