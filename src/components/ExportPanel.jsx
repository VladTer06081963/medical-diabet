import React from 'react'
import copy from 'clipboard-copy'
import { buildCSV, buildJSONExport, buildTextPrompt } from '../utils/exportFormatters.js'
import { addExportHistory } from '../utils/storage.js'

function download(filename, content, mime) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export default function ExportPanel({ period, summary, records, patient }) {
  const disabled = !records?.length

  function onExportJSON() {
    const data = buildJSONExport({ patient, period, summary, rawData: records })
    const json = JSON.stringify(data, null, 2)
    const id = `export_${period.from?.replaceAll('.','') || 'all'}_${period.to?.replaceAll('.','') || 'all'}`
    download(`${id}.json`, json, 'application/json')
    addExportHistory({
      exportId: id,
      timestamp: Date.now(),
      type: 'json',
      period: { from: period.from, to: period.to },
      recordsCount: period.totalRecords,
      summarySnapshot: { avgGlucose: Number(summary.glucose.average.toFixed(1)), avgBP: `${Math.round(summary.bloodPressure.systolic.average)}/${Math.round(summary.bloodPressure.diastolic.average)}` }
    })
  }

  async function onCopyPrompt() {
    const text = buildTextPrompt({ patient, period, summary, recentRecords: [...records].sort((a,b)=>b.timestamp-a.timestamp).slice(0,10) })
    await copy(text)
    alert('Промпт скопирован в буфер обмена')
    const id = `export_prompt_${Date.now()}`
    addExportHistory({
      exportId: id,
      timestamp: Date.now(),
      type: 'text',
      period: { from: period.from, to: period.to },
      recordsCount: period.totalRecords,
      summarySnapshot: { avgGlucose: Number(summary.glucose.average.toFixed(1)), avgBP: `${Math.round(summary.bloodPressure.systolic.average)}/${Math.round(summary.bloodPressure.diastolic.average)}` }
    })
  }

  function onExportCSV() {
    const csv = buildCSV(records)
    const id = `export_${period.from?.replaceAll('.','') || 'all'}_${period.to?.replaceAll('.','') || 'all'}`
    download(`${id}.csv`, csv, 'text/csv;charset=utf-8;')
    addExportHistory({
      exportId: id,
      timestamp: Date.now(),
      type: 'csv',
      period: { from: period.from, to: period.to },
      recordsCount: period.totalRecords,
      summarySnapshot: { avgGlucose: Number(summary.glucose.average.toFixed(1)), avgBP: `${Math.round(summary.bloodPressure.systolic.average)}/${Math.round(summary.bloodPressure.diastolic.average)}` }
    })
  }

  return (
    <div className="card">
      <h3 style={{marginTop:0}}>💾 Экспорт</h3>
      <div className="actions">
        <button className="btn" onClick={onExportJSON} disabled={disabled}>📄 JSON для ИИ</button>
        <button className="btn" onClick={onCopyPrompt} disabled={disabled}>📋 Промпт для ИИ</button>
        <button className="btn" onClick={onExportCSV} disabled={disabled}>📊 CSV</button>
      </div>
      <div className="muted" style={{marginTop:8}}>Экспорт включает текущий отфильтрованный период.</div>
    </div>
  )
}
