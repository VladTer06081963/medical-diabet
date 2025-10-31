// Analytics: compute summary statistics for records
// Records expected sorted or unsorted; functions will handle internally

function average(arr) { return arr.length ? arr.reduce((a,b)=>a+b,0)/arr.length : 0 }
function median(arr) {
  if (!arr.length) return 0
  const s = [...arr].sort((a,b)=>a-b)
  const m = Math.floor(s.length/2)
  return s.length % 2 ? s[m] : (s[m-1] + s[m]) / 2
}
function std(arr) {
  if (arr.length === 0) return 0
  const m = average(arr)
  const v = average(arr.map(x => (x - m) ** 2))
  return Math.sqrt(v)
}

function countInRange(arr, min, max) { return arr.filter(x => x >= min && x <= max).length }

export function computeGlucoseStats(records) {
  const g = records.map(r => Number(r.glucose)).filter(Number.isFinite)
  const avg = average(g)
  const min = g.length ? Math.min(...g) : 0
  const max = g.length ? Math.max(...g) : 0
  const med = median(g)
  const s = std(g)
  const cv = avg ? (s / avg) * 100 : 0
  const normalCount = records.filter(r => r.glucose >= 4 && r.glucose <= 7).length
  const highCount = records.filter(r => r.glucose > 7).length
  const lowCount = records.filter(r => r.glucose < 4).length
  const tir = records.length ? (normalCount / records.length) * 100 : 0
  // estimated A1C using ADAG mmol/L -> mg/dL (*18)
  const estimatedA1C = ((avg * 18) + 46.7) / 28.7

  const byContext = ['fasting','before_meal','after_meal','before_sleep'].reduce((acc, key) => {
    const arr = records.filter(r => r.mealContext === key).map(r => r.glucose)
    acc[key] = { avg: average(arr) || 0, count: arr.length }
    return acc
  }, {})

  return { average: avg, min, max, median: med, std: s, cv, normalCount, highCount, lowCount, tir, estimatedA1C, byContext }
}

export function computeBPStats(records) {
  const sArr = records.map(r => r.systolic)
  const dArr = records.map(r => r.diastolic)
  const systolic = {
    average: average(sArr) || 0,
    min: sArr.length ? Math.min(...sArr) : 0,
    max: sArr.length ? Math.max(...sArr) : 0,
    normalCount: sArr.filter(x => x < 130).length,
    elevatedCount: sArr.filter(x => x >= 130 && x <= 139).length,
    highCount: sArr.filter(x => x >= 140).length
  }
  const diastolic = {
    average: average(dArr) || 0,
    min: dArr.length ? Math.min(...dArr) : 0,
    max: dArr.length ? Math.max(...dArr) : 0,
    normalCount: dArr.filter(x => x < 80).length,
    elevatedCount: dArr.filter(x => x >= 80 && x <= 89).length,
    highCount: dArr.filter(x => x >= 90).length
  }
  return { systolic, diastolic }
}

export function computeTrends(records) {
  if (!records.length) return { glucoseDirection: 'stable', bpDirection: 'stable', weeklyAverages: [] }
  const sorted = [...records].sort((a,b)=>a.timestamp - b.timestamp)
  const half = Math.floor(sorted.length/2)
  const first = sorted.slice(0, half)
  const second = sorted.slice(half)
  const g1 = average(first.map(r=>r.glucose)) || 0
  const g2 = average(second.map(r=>r.glucose)) || 0
  const s1 = average(first.map(r=>r.systolic)) || 0
  const s2 = average(second.map(r=>r.systolic)) || 0
  const trendPct = (a,b)=> a ? ((b - a)/a) * 100 : 0
  const gd = trendPct(g1,g2)
  const bd = trendPct(s1,s2)
  const dir = (t)=> t > 5 ? 'worsening' : (t < -5 ? 'improving' : 'stable')

  // weekly averages naive: group by week index relative to first date
  const start = sorted[0].timestamp
  const weekMs = 7*24*60*60*1000
  const groups = new Map()
  for (const r of sorted) {
    const idx = Math.floor((r.timestamp - start)/weekMs) + 1
    const g = groups.get(idx) || { g: [], s: [] }
    g.g.push(r.glucose)
    g.s.push(r.systolic)
    groups.set(idx, g)
  }
  const weeklyAverages = Array.from(groups.entries()).sort((a,b)=>a[0]-b[0]).map(([week, vals]) => ({ week, glucoseAvg: average(vals.g)||0, systolicAvg: average(vals.s)||0 }))

  return { glucoseDirection: dir(gd), bpDirection: dir(bd), weeklyAverages }
}

export function summarize(records, period) {
  const glucose = computeGlucoseStats(records)
  const bloodPressure = computeBPStats(records)
  const trends = computeTrends(records)
  const alerts = []
  if (glucose.lowCount > 0) alerts.push(`${glucose.lowCount} эпизода гипогликемии (<4 ммоль/л)`) // pluralization simplified
  if (bloodPressure.systolic.highCount > 0 || bloodPressure.diastolic.highCount > 0) {
    const n = Math.max(bloodPressure.systolic.highCount, bloodPressure.diastolic.highCount)
    alerts.push(`${n} случаев повышенного давления (>140/90)`)
  }
  if (glucose.cv > 36) alerts.push(`Высокая вариабельность глюкозы (CV=${glucose.cv.toFixed(1)}%)`)

  return { period, glucose, bloodPressure, trends, alerts }
}
