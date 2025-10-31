import React from 'react'
import DataForm from './components/DataForm.jsx'
import DataTable from './components/DataTable.jsx'
import DateRangePicker from './components/DateRangePicker.jsx'
import SummaryPanel from './components/SummaryPanel.jsx'
import ExportPanel from './components/ExportPanel.jsx'
import ExportHistory from './components/ExportHistory.jsx'
import { addRecord, deleteRecord as deleteRec, loadRecords, loadFilter, saveFilter } from './utils/storage.js'
import { summarize } from './utils/analytics.js'

function withinRange(ts, from, to) {
  if (from && ts < new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime()) return false
  if (to && ts > new Date(to.getFullYear(), to.getMonth(), to.getDate(), 23,59,59,999).getTime()) return false
  return true
}

function daysBetween(start, end) {
  if (!start || !end) return 0
  const ms = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime() - new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime()
  return Math.floor(ms / (24*60*60*1000)) + 1
}

export default function App() {
  const [records, setRecords] = React.useState([])
  const [filter, setFilter] = React.useState(()=> loadFilter() || { from: null, to: null, fromStr: '', toStr: '' })

  React.useEffect(()=>{
    setRecords(loadRecords())
  }, [])

  React.useEffect(()=>{
    saveFilter(filter)
  }, [filter])

  function onAdd(formData) {
    const r = addRecord(formData)
    setRecords(prev => [...prev, r])
  }

  function onDelete(id) {
    const next = deleteRec(id)
    setRecords(next)
  }

  const filtered = React.useMemo(()=>{
    return records.filter(r => withinRange(r.timestamp, filter.from, filter.to))
  }, [records, filter])

  const period = React.useMemo(()=>{
    const totalRecords = filtered.length
    const totalDays = filter.from && filter.to ? daysBetween(filter.from, filter.to) : 0
    return { from: filter.fromStr || '', to: filter.toStr || '', totalDays, totalRecords }
  }, [filtered.length, filter])

  const summary = React.useMemo(()=> summarize(filtered, period), [filtered, period])

  // Optional patient meta; could be extended with settings UI later
  const patient = { diagnosis: 'Сахарный диабет 2 типа', treatmentPlan: 'Метформин 500мг x2' }

  return (
    <div className="container">
      <h1 style={{fontSize:22}}>DIABETES TRACKER — Дневник диабетика</h1>

      <div className="row">
        <div className="col">
          <DataForm onAdd={onAdd} />
        </div>
        <div className="col">
          <DateRangePicker value={filter} onChange={setFilter} />
        </div>
      </div>

      <SummaryPanel summary={summary} />

      <ExportPanel period={period} summary={summary} records={filtered} patient={patient} />

      <DataTable records={filtered} onDelete={onDelete} />

      <ExportHistory />

      <div className="muted" style={{marginTop:16, fontSize:12}}>
        Данные сохраняются локально в вашем браузере (LocalStorage). Очистка кеша/данных сайта удалит записи.
      </div>
    </div>
  )
}
