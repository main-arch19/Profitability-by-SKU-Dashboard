// Tiny inline SVG sparkline for a CM% series. Colored by trajectory.
export default function Sparkline({ data, width = 84, height = 26, color, strokeWidth = 1.5 }) {
  if (!data || data.length === 0) return null
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const stepX = width / (data.length - 1)
  const pad = 3
  const usable = height - pad * 2

  const pts = data.map((v, i) => {
    const x = i * stepX
    const y = pad + usable - ((v - min) / range) * usable
    return [x, y]
  })
  const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
  const last = pts[pts.length - 1]
  const auto = data[data.length - 1] >= data[0] ? '#10B981' : '#EF4444'
  const stroke = color || auto

  return (
    <svg width={width} height={height} style={{ display: 'block', overflow: 'visible' }}>
      <path d={path} fill="none" stroke={stroke} strokeWidth={strokeWidth}
        strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r="2.2" fill={stroke} />
    </svg>
  )
}
