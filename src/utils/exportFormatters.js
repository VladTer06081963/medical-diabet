import { format } from 'date-fns'
import Papa from 'papaparse'

export function formatPeriod(range, totalDays, totalRecords) {
  return {
    from: range.fromStr,
    to: range.toStr,
    totalDays,
    totalRecords
  }
}

export function buildJSONExport({ patient, period, summary, rawData }) {
  const now = new Date()
  return {
    exportDate: format(now, 'dd.MM.yyyy HH:mm'),
    exportVersion: '1.0',
    patient,
    period,
    summary,
    rawData
  }
}

export function buildTextPrompt({ patient, period, summary, recentRecords }) {
  const lines = []
  lines.push('═══════════════════════════════════════════════════════')
  lines.push('ДАННЫЕ ПАЦИЕНТА ДЛЯ АНАЛИЗА')
  lines.push('═══════════════════════════════════════════════════════\n')
  lines.push('📋 ОБЩАЯ ИНФОРМАЦИЯ')
  lines.push(`Период наблюдения: ${period.from} - ${period.to}`)
  lines.push(`Длительность: ${period.totalDays} дней`)
  lines.push(`Количество измерений: ${period.totalRecords}`)
  if (patient?.diagnosis) lines.push(`Диагноз: ${patient.diagnosis}`)
  if (patient?.treatmentPlan) lines.push(`Терапия: ${patient.treatmentPlan}\n`)

  const g = summary.glucose
  const bp = summary.bloodPressure

  lines.push('───────────────────────────────────────────────────────')
  lines.push('📊 АНАЛИЗ ГЛЮКОЗЫ КРОВИ')
  lines.push('───────────────────────────────────────────────────────\n')
  lines.push('Общие показатели:')
  lines.push(`• Средний уровень: ${g.average.toFixed(1)} ммоль/л`)
  lines.push(`• Диапазон: ${g.min.toFixed(1)} - ${g.max.toFixed(1)} ммоль/л`)
  lines.push(`• Медиана: ${g.median.toFixed(1)} ммоль/л`)
  lines.push(`• Стандартное отклонение: ${g.std.toFixed(1)} ммоль/л`)
  lines.push(`• Коэффициент вариации: ${g.cv.toFixed(1)}% (норма <36%)`)
  lines.push(`• Оценочный HbA1c: ${g.estimatedA1C.toFixed(1)}%\n`)

  const normalPct = summary.period.totalRecords ? (g.normalCount / summary.period.totalRecords) * 100 : 0
  const highPct = summary.period.totalRecords ? (g.highCount / summary.period.totalRecords) * 100 : 0
  const lowPct = summary.period.totalRecords ? (g.lowCount / summary.period.totalRecords) * 100 : 0

  lines.push('Распределение по целевым зонам:')
  lines.push(`✅ В норме (4.0-7.0): ${g.normalCount} измерений (${normalPct.toFixed(1)}%)`)
  lines.push(`⚠️  Повышенная (>7.0): ${g.highCount} измерений (${highPct.toFixed(1)}%)`)
  lines.push(`🔴 Пониженная (<4.0): ${g.lowCount} измерений (${lowPct.toFixed(1)}%)\n`)

  lines.push('Анализ по времени приема пищи:')
  const bc = g.byContext
  const ctxName = {
    fasting: 'Натощак',
    before_meal: 'Перед едой',
    after_meal: 'После еды',
    before_sleep: 'Перед сном'
  }
  Object.keys(bc).forEach(k => {
    const v = bc[k]
    lines.push(`• ${ctxName[k]}:   ${v.avg.toFixed(1)} ммоль/л (${v.count} измерений)`)
  })

  lines.push('\n───────────────────────────────────────────────────────')
  lines.push('💓 АНАЛИЗ АРТЕРИАЛЬНОГО ДАВЛЕНИЯ')
  lines.push('───────────────────────────────────────────────────────\n')
  lines.push('Систолическое давление:')
  lines.push(`• Среднее: ${bp.systolic.average.toFixed(0)} мм рт.ст.`)
  lines.push(`• Диапазон: ${bp.systolic.min} - ${bp.systolic.max} мм рт.ст.`)
  lines.push(`• Нормальное (<130): ${bp.systolic.normalCount} измерений`)
  lines.push(`• Повышенное (130-139): ${bp.systolic.elevatedCount} измерений`)
  lines.push(`• Высокое (≥140): ${bp.systolic.highCount} измерений\n`)
  lines.push('Диастолическое давление:')
  lines.push(`• Среднее: ${bp.diastolic.average.toFixed(0)} мм рт.ст.`)
  lines.push(`• Диапазон: ${bp.diastolic.min} - ${bp.diastolic.max} мм рт.ст.`)
  lines.push(`• Нормальное (<80): ${bp.diastolic.normalCount} измерений`)
  lines.push(`• Повышенное (80-89): ${bp.diastolic.elevatedCount} измерений`)
  lines.push(`• Высокое (≥90): ${bp.diastolic.highCount} измерений\n`)

  lines.push('───────────────────────────────────────────────────────')
  lines.push('📈 ДИНАМИКА И ТРЕНДЫ')
  lines.push('───────────────────────────────────────────────────────\n')
  lines.push(`Тренд глюкозы: ${translateTrend(summary.trends.glucoseDirection)}`)
  lines.push(`Тренд давления: ${translateTrend(summary.trends.bpDirection)}\n`)
  lines.push('Недельная динамика:')
  summary.trends.weeklyAverages.forEach(w => {
    lines.push(`Неделя ${w.week}: Глюкоза ${w.glucoseAvg.toFixed(1)} ммоль/л | Давление ${w.systolicAvg.toFixed(0)}/- мм рт.ст.`)
  })

  lines.push('\n───────────────────────────────────────────────────────')
  lines.push('⚠️  КРИТИЧЕСКИЕ СОБЫТИЯ И ПРЕДУПРЕЖДЕНИЯ')
  lines.push('───────────────────────────────────────────────────────\n')
  summary.alerts.forEach(a => lines.push(`• ${a}`))

  lines.push('\n───────────────────────────────────────────────────────')
  lines.push('📋 ДЕТАЛЬНЫЕ ДАННЫЕ (последние 10 записей)')
  lines.push('───────────────────────────────────────────────────────\n')
  recentRecords.forEach(r => {
    lines.push(`${r.date} ${r.time} | Глюкоза ${r.glucose} ммоль/л | Давление ${r.systolic}/${r.diastolic} | ${mapContext(r.mealContext)}`)
  })

  lines.push('\n═══════════════════════════════════════════════════════')
  lines.push('🤖 ЗАПРОС К ИИ-АССИСТЕНТУ')
  lines.push('═══════════════════════════════════════════════════════\n')
  lines.push('Ты — медицинский ИИ-ассистент, специализирующийся на ')
  lines.push('эндокринологии. Проанализируй представленные данные ')
  lines.push('пациента с сахарным диабетом и предоставь рекомендации согласно шаблону.')

  return lines.join('\n')
}

export function buildCSV(records) {
  const rows = records.map(r => ({
    'Дата': r.date,
    'Время': r.time,
    'Глюкоза (ммоль/л)': r.glucose,
    'Систолическое': r.systolic,
    'Диастолическое': r.diastolic,
    'Контекст': mapContext(r.mealContext),
    'Лекарства': r.medications || '',
    'Комментарий': r.comment || ''
  }))
  return Papa.unparse(rows, { delimiter: ',', newline: '\n' })
}

function mapContext(key) {
  switch (key) {
    case 'fasting': return 'Натощак'
    case 'before_meal': return 'Перед едой'
    case 'after_meal': return 'После еды'
    case 'before_sleep': return 'Перед сном'
    default: return ''
  }
}

function translateTrend(t) {
  return t === 'improving' ? 'Улучшается' : t === 'worsening' ? 'Ухудшается' : 'Стабильный'
}
