// ─── Formatting helpers ───────────────────────────────────────────────────────
// Single source of truth for how numbers render across the dashboard.

export function currency(n, { cents = false } = {}) {
  const neg = n < 0
  const abs = Math.abs(n)
  const str = abs.toLocaleString('en-US', {
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  })
  return `${neg ? '-' : ''}$${str}`
}

// Compact currency: $1.2M, $84.3K, $912
export function currencyCompact(n) {
  const neg = n < 0
  const abs = Math.abs(n)
  let out
  if (abs >= 1_000_000) out = `$${(abs / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1)}M`
  else if (abs >= 1_000) out = `$${(abs / 1_000).toFixed(abs >= 100_000 ? 0 : 1)}K`
  else out = `$${abs.toFixed(0)}`
  return `${neg ? '-' : ''}${out}`
}

export function pct(n, digits = 1) {
  return `${n.toFixed(digits)}%`
}

export function signedPct(n, digits = 1) {
  return `${n >= 0 ? '+' : ''}${n.toFixed(digits)}%`
}

export function signedPts(n, digits = 1) {
  return `${n >= 0 ? '+' : ''}${n.toFixed(digits)}pts`
}

export function number(n) {
  return n.toLocaleString('en-US')
}

export function multiple(n, digits = 2) {
  return `${n.toFixed(digits)}×`
}
