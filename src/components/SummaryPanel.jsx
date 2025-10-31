import React from 'react'

function kpiColorGlucose(avg) {
  if (avg < 4) return { bg: 'highlight-red', label: 'Ниже цели' }
  if (avg > 10) return { bg: 'highlight-red', label: 'Выше цели' }
  if (avg > 7) return { bg: 'highlight-orange', label: 'Чуть выше' }
  return { bg: '', label: 'В норме' }
}

export default function SummaryPanel({ summary }) {
  if (!summary) return null
  const g = summary.glucose
  const bp = summary.bloodPressure
  const kcolor = kpiColorGlucose(g.average)

  return (
    <div className="card">
      <h3 style={{marginTop:0}}>📊 Статистика ({summary.period.from || 'все'} - {summary.period.to || 'все'})</h3>
      <div className="kpi">
        <div className={`card ${kcolor.bg}`}>
          <div className="muted">📈 Средняя глюкоза</div>
          <div style={{fontSize:22, fontWeight:700}}>{g.average.toFixed(1)} ммоль/л</div>
          <div className="muted">{kcolor.label}</div>
        </div>
        <div className="card">
          <div className="muted">💉 Оценочный HbA1c</div>
          <div style={{fontSize:22, fontWeight:700}}>{g.estimatedA1C.toFixed(1)}%</div>
          <div className="muted">по ADAG</div>
        </div>
        <div className="card">
          <div className="muted">🎯 TIR (4.0-7.0)</div>
          <div style={{fontSize:22, fontWeight:700}}>{g.tir.toFixed(1)}%</div>
          <div className="muted">{g.normalCount} измерений в диапазоне</div>
        </div>
        <div className="card">
          <div className="muted">💓 Среднее давление</div>
          <div style={{fontSize:22, fontWeight:700}}>{Math.round(bp.systolic.average)}/{Math.round(bp.diastolic.average)}</div>
          <div className="muted">мм рт.ст.</div>
        </div>
        <div className="card">
          <div className="muted">📅 Диапазон</div>
          <div style={{fontSize:16, fontWeight:600}}>{summary.period.from || '—'} — {summary.period.to || '—'}</div>
          <div className="muted">{summary.period.totalDays || '—'} дней</div>
        </div>
        <div className="card">
          <div className="muted">📝 Кол-во записей</div>
          <div style={{fontSize:22, fontWeight:700}}>{summary.period.totalRecords}</div>
        </div>
      </div>

      {summary.alerts?.length > 0 && (
        <div style={{marginTop:12}}>
          <div className="muted" style={{marginBottom:6}}>⚠️ Критические события</div>
          <ul>
            {summary.alerts.map((a,i)=>(<li key={i}>{a}</li>))}
          </ul>
        </div>
      )}
    </div>
  )
}
