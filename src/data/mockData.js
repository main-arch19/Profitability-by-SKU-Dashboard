// ─── Mock Data — Profitability by SKU ─────────────────────────────────────────
// A DTC/ecommerce brand ("NORTHBOUND", a wellness + lifestyle label) selling ~60
// SKUs across Shopify and Amazon. Every SKU's margin is DERIVED from raw inputs
// using the contribution-margin model below, so the numbers are internally
// consistent — the same math the real platform would run on live data.
//
//   Net Revenue   = units × price − discounts
//   COGS          = units × unitCost
//   Gross Margin  = Net Revenue − COGS
//   − Fulfillment = units × 3plPerUnit           (3PL portal)
//   − Ad Spend    = attributed Meta + Google spend
//   − Return Cost = returned units × (reverse logistics + lost COGS)
//   − Platform    = channelFee% × Net Revenue    (Shopify ~4% · Amazon ~15%)
//   = Contribution Margin  →  CM% = CM / Net Revenue
//   Ad ROI (ROAS) = ad-attributed revenue / Ad Spend
//
// Signal:  Scale  → CM% ≥ 22 · not eroding · ROAS ≥ 2.5
//          Kill   → CM% < 5 (or negative), or CM% < 12 while eroding fast
//          Hold   → everything in between

// ─── Deterministic RNG (mulberry32) so figures are stable across reloads ──────
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(20260706)
const rng = (min, max) => min + rand() * (max - min)
const pick = arr => arr[Math.floor(rand() * arr.length)]
const round2 = n => Math.round(n * 100) / 100

// ─── Catalog scaffolding ──────────────────────────────────────────────────────
const CATALOG = {
  Skincare: {
    prefix: 'SKN',
    products: ['Vitamin C Serum', 'Hydra Gel Moisturizer', 'Retinol Night Cream', 'Gentle Foam Cleanser',
               'Niacinamide Toner', 'SPF 50 Day Fluid', 'Clay Detox Mask', 'Peptide Eye Cream'],
    variants: ['30ml', '50ml', 'Travel', 'Refill'],
    priceBand: [22, 68], costPct: [0.24, 0.40], returnBand: [1, 6],
  },
  Supplements: {
    prefix: 'SUP',
    products: ['Daily Greens Powder', 'Magnesium Glycinate', 'Omega-3 Softgels', 'Collagen Peptides',
               'Sleep Complex', 'Probiotic 40B', 'Ashwagandha Caps', 'Electrolyte Sticks'],
    variants: ['30ct', '60ct', '90ct', 'Family'],
    priceBand: [26, 74], costPct: [0.20, 0.36], returnBand: [1, 4],
  },
  Apparel: {
    prefix: 'APL',
    products: ['Everyday Hoodie', 'Performance Tee', 'Lounge Jogger', 'Merino Beanie',
               'Rib Tank', 'Fleece Crew', 'Studio Legging'],
    variants: ['S', 'M', 'L', 'XL'],
    priceBand: [34, 118], costPct: [0.30, 0.52], returnBand: [8, 24],
  },
  Accessories: {
    prefix: 'ACC',
    products: ['Insulated Bottle', 'Canvas Tote', 'Yoga Strap', 'Travel Pouch',
               'Ceramic Mug', 'Resistance Band Set', 'Cork Blocks'],
    variants: ['Std', 'Pro', 'Ltd'],
    priceBand: [18, 62], costPct: [0.28, 0.46], returnBand: [2, 9],
  },
}

const CHANNELS = [
  { name: 'Shopify', feeRate: 0.041, weight: 0.62 },
  { name: 'Amazon',  feeRate: 0.152, weight: 0.38 },
]

const MONTHS = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul']

// ─── Build a 12-month CM% trend that lands on `endCm` with a chosen slope ──────
function buildTrend(endCm) {
  const slope = rng(-9, 8)                 // total pts of drift across the year
  const start = endCm - slope
  const series = []
  for (let i = 0; i < 12; i++) {
    const base = start + (slope * i) / 11
    const noise = rng(-2.2, 2.2)
    series.push(round2(Math.max(-30, base + noise)))
  }
  series[11] = round2(endCm)               // pin the last point to the true value
  const delta = round2(series[11] - series[0])
  return { series, delta }
}

// ─── Generate one SKU with fully-derived economics ────────────────────────────
function makeSku(id, category, product, variant) {
  const c = CATALOG[category]
  const channel = rand() < CHANNELS[0].weight ? CHANNELS[0] : CHANNELS[1]

  const price      = round2(rng(c.priceBand[0], c.priceBand[1]))
  const units      = Math.round(rng(180, 5200))
  const unitCost   = round2(price * rng(c.costPct[0], c.costPct[1]))
  const discRate   = rng(0.03, 0.17)
  const per3pl     = round2(rng(3.4, 8.6))
  const returnRate = round2(rng(c.returnBand[0], c.returnBand[1]) / 100)  // as fraction

  // Revenue & gross margin
  const grossRevenue = units * price
  const discounts    = grossRevenue * discRate
  const netRevenue   = grossRevenue - discounts
  const cogs         = units * unitCost
  const grossMargin  = netRevenue - cogs
  const gmPct        = (grossMargin / netRevenue) * 100

  // Variable costs
  const fulfillment  = units * per3pl
  const returnedU    = units * returnRate
  const unsellable   = 0.45                                  // share of returns that can't be resold
  const returnCost   = returnedU * (rng(5.5, 9.5) + unitCost * unsellable)
  const platformFees = netRevenue * channel.feeRate

  // Ad spend is derived from a realistic ROAS so ad ROI is meaningful
  const adRoas       = round2(rng(1.15, 6.2))
  const adAttrShare  = rng(0.30, 0.82)
  const adRevenue    = netRevenue * adAttrShare
  const adSpend      = adRevenue / adRoas

  // Contribution margin
  const contributionMargin = grossMargin - fulfillment - adSpend - returnCost - platformFees
  const cmPct = (contributionMargin / netRevenue) * 100

  const { series: trend, delta: trendDelta } = buildTrend(cmPct)
  const eroding = trendDelta <= -1.5

  // Signal
  let signal
  if (cmPct < 5 || (cmPct < 12 && trendDelta < -4)) signal = 'kill'
  else if (cmPct >= 22 && trendDelta >= -0.5 && adRoas >= 2.5) signal = 'scale'
  else signal = 'hold'

  return {
    id,
    name: `${product} · ${variant}`,
    category,
    channel: channel.name,
    units,
    price,
    unitCost,
    // dollars
    grossRevenue:  Math.round(grossRevenue),
    discounts:     Math.round(discounts),
    netRevenue:    Math.round(netRevenue),
    cogs:          Math.round(cogs),
    grossMargin:   Math.round(grossMargin),
    fulfillment:   Math.round(fulfillment),
    adSpend:       Math.round(adSpend),
    returnCost:    Math.round(returnCost),
    platformFees:  Math.round(platformFees),
    contributionMargin: Math.round(contributionMargin),
    // percentages / ratios
    gmPct:      round2(gmPct),
    cmPct:      round2(cmPct),
    returnRate: round2(returnRate * 100),
    adRoas,
    adRevenue:  Math.round(adRevenue),
    // trend
    trend,
    trendDelta,
    eroding,
    signal,
  }
}

// ─── Build the SKU catalog (~60 rows) ─────────────────────────────────────────
function buildCatalog() {
  const skus = []
  let n = 0
  const cats = Object.keys(CATALOG)
  // Round-robin through categories/products/variants until we hit ~60 SKUs.
  outer: for (let pass = 0; pass < 4; pass++) {
    for (const cat of cats) {
      const c = CATALOG[cat]
      for (const product of c.products) {
        const variant = c.variants[(pass) % c.variants.length]
        n += 1
        const id = `${c.prefix}-${String(1000 + n).slice(1)}`
        skus.push(makeSku(id, cat, product, variant))
        if (skus.length >= 60) break outer
      }
    }
  }
  return skus
}

export const skus = buildCatalog()

// ─── Aggregations ─────────────────────────────────────────────────────────────
const sum = (arr, key) => arr.reduce((a, s) => a + s[key], 0)

const totNetRevenue  = sum(skus, 'netRevenue')
const totCogs        = sum(skus, 'cogs')
const totGrossMargin = sum(skus, 'grossMargin')
const totFulfillment = sum(skus, 'fulfillment')
const totAdSpend     = sum(skus, 'adSpend')
const totReturnCost  = sum(skus, 'returnCost')
const totPlatform    = sum(skus, 'platformFees')
const totCM          = sum(skus, 'contributionMargin')
const totAdRevenue   = sum(skus, 'adRevenue')

export const totals = {
  netRevenue:   totNetRevenue,
  cogs:         totCogs,
  grossMargin:  totGrossMargin,
  fulfillment:  totFulfillment,
  adSpend:      totAdSpend,
  returnCost:   totReturnCost,
  platformFees: totPlatform,
  contributionMargin: totCM,
  blendedCmPct: round2((totCM / totNetRevenue) * 100),
  blendedGmPct: round2((totGrossMargin / totNetRevenue) * 100),
  blendedRoas:  round2(totAdRevenue / totAdSpend),
  returnDragPct: round2((totReturnCost / totNetRevenue) * 100),
  skuCount:     skus.length,
}

// Signal breakdown with $ at stake
function signalGroup(key) {
  const rows = skus.filter(s => s.signal === key)
  return {
    key,
    count: rows.length,
    cm: sum(rows, 'contributionMargin'),
    netRevenue: sum(rows, 'netRevenue'),
    adSpend: sum(rows, 'adSpend'),
  }
}
export const signals = {
  scale: signalGroup('scale'),
  hold:  signalGroup('hold'),
  kill:  signalGroup('kill'),
}

// ─── KPI cards (Overview) ─────────────────────────────────────────────────────
export const kpis = [
  {
    id: 'cm',
    label: 'Total Contribution Margin',
    value: totals.contributionMargin,
    kind: 'currency',
    delta: '+8.4% vs last month',
    deltaPositive: true,
    theme: 'scale',
    sub: `${totals.blendedCmPct}% blended CM · after all variable costs`,
  },
  {
    id: 'cmpct',
    label: 'Blended CM %',
    value: totals.blendedCmPct,
    kind: 'pct',
    delta: '+1.6pts vs last month',
    deltaPositive: true,
    theme: 'indigo',
    sub: 'True margin after COGS, 3PL, ads, returns & fees',
  },
  {
    id: 'gmpct',
    label: 'Blended Gross Margin %',
    value: totals.blendedGmPct,
    kind: 'pct',
    delta: '-0.4pts vs last month',
    deltaPositive: false,
    theme: 'indigo',
    sub: 'After COGS only — the number most brands stop at',
  },
  {
    id: 'roas',
    label: 'Ad ROI (blended ROAS)',
    value: totals.blendedRoas,
    kind: 'multiple',
    delta: '+0.3× vs last month',
    deltaPositive: true,
    theme: 'scale',
    sub: `${formatK(totals.adSpend)} attributed ad spend`,
  },
  {
    id: 'returndrag',
    label: 'Return-Cost Drag',
    value: totals.returnDragPct,
    kind: 'pct',
    delta: '+0.5pts vs last month',
    deltaPositive: false,
    theme: 'kill',
    sub: `${formatK(totals.returnCost)} of margin lost to returns`,
  },
  {
    id: 'decisions',
    label: 'SKUs to Act On',
    value: signals.kill.count + signals.scale.count,
    kind: 'number',
    delta: `${signals.kill.count} kill · ${signals.scale.count} scale`,
    deltaPositive: true,
    theme: 'hold',
    sub: `${signals.hold.count} holding steady`,
  },
]

function formatK(n) {
  const abs = Math.abs(n)
  if (abs >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (abs >= 1_000) return `$${Math.round(n / 1_000)}K`
  return `$${n}`
}

// ─── Margin waterfall (Overview) ──────────────────────────────────────────────
// Net Revenue → subtract each cost bucket → Contribution Margin.
export const waterfall = [
  { label: 'Net Revenue',        value: totals.netRevenue,          type: 'start', color: '#6366F1' },
  { label: 'COGS',               value: -totals.cogs,               type: 'cost',  color: '#8B5CF6' },
  { label: 'Fulfillment (3PL)',  value: -totals.fulfillment,        type: 'cost',  color: '#0EA5E9' },
  { label: 'Ad Spend',           value: -totals.adSpend,            type: 'cost',  color: '#F97316' },
  { label: 'Return Costs',       value: -totals.returnCost,         type: 'cost',  color: '#EC4899' },
  { label: 'Platform Fees',      value: -totals.platformFees,       type: 'cost',  color: '#64748B' },
  { label: 'Contribution Margin', value: totals.contributionMargin, type: 'end',   color: '#10B981' },
]

// ─── Category rollup (Overview + Returns view) ────────────────────────────────
export const categories = Object.keys(CATALOG).map(cat => {
  const rows = skus.filter(s => s.category === cat)
  const nr = sum(rows, 'netRevenue')
  return {
    category: cat,
    skuCount: rows.length,
    netRevenue: nr,
    contributionMargin: sum(rows, 'contributionMargin'),
    cmPct: round2((sum(rows, 'contributionMargin') / nr) * 100),
    returnCost: sum(rows, 'returnCost'),
    avgReturnRate: round2(sum(rows, 'returnRate') / rows.length),
  }
}).sort((a, b) => b.contributionMargin - a.contributionMargin)

// ─── Portfolio 12-month CM$ trend (Margin Trends view) ────────────────────────
export const portfolioTrend = MONTHS.map((m, i) => {
  // Weighted blend of every SKU's CM% at month i, applied to its net revenue.
  let cm = 0, nr = 0
  for (const s of skus) {
    cm += (s.trend[i] / 100) * s.netRevenue
    nr += s.netRevenue
  }
  return { month: m, cmDollars: Math.round(cm), cmPct: round2((cm / nr) * 100) }
})

export const months = MONTHS

// Improving vs eroding leaders (Margin Trends view)
export const improving = [...skus].filter(s => s.trendDelta > 0)
  .sort((a, b) => b.trendDelta - a.trendDelta).slice(0, 6)
export const eroding = [...skus].filter(s => s.trendDelta < 0)
  .sort((a, b) => a.trendDelta - b.trendDelta).slice(0, 6)

// Top & bottom SKUs by contribution margin (Overview)
export const topSkus = [...skus].sort((a, b) => b.contributionMargin - a.contributionMargin).slice(0, 6)
export const bottomSkus = [...skus].sort((a, b) => a.contributionMargin - b.contributionMargin).slice(0, 6)

// ─── Data-source connection status (chrome) ───────────────────────────────────
export const dataSources = [
  { id: 'shopify',  label: 'Shopify',       detail: 'Revenue · orders · refunds', status: 'live',  synced: '2 min ago' },
  { id: '3pl',      label: '3PL Portal',    detail: 'Fulfillment cost / unit',    status: 'live',  synced: '14 min ago' },
  { id: 'meta',     label: 'Meta Ads',      detail: 'Spend attributed per SKU',   status: 'live',  synced: '6 min ago' },
  { id: 'google',   label: 'Google Ads',    detail: 'Spend attributed per SKU',   status: 'live',  synced: '9 min ago' },
  { id: 'cogs',     label: 'COGS Database',  detail: 'Manufacturer invoices',      status: 'syncing', synced: 'syncing…' },
  { id: 'returns',  label: 'Returns System', detail: 'Return rate & reverse cost', status: 'live',  synced: '21 min ago' },
]

// ─── Sidebar navigation ───────────────────────────────────────────────────────
export const navItems = [
  { id: 'overview', label: 'Overview',      iconPath: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z' },
  { id: 'explorer', label: 'SKU Explorer',  iconPath: 'M3 6h18M3 12h18M3 18h18' },
  { id: 'trends',   label: 'Margin Trends', iconPath: 'M3 3v18h18M7 14l4-4 3 3 5-6' },
  { id: 'returns',  label: 'Returns & Ad ROI', iconPath: 'M21 12a9 9 0 1 1-3-6.7M21 3v6h-6' },
]

export const period = 'July 2026'
