import React, { useMemo, useState, useEffect } from 'react'
import { format } from 'date-fns'

function toInputValue(date) {
  const d = typeof date === 'string' ? new Date(date) : date
  if (!(d instanceof Date) || isNaN(d.getTime())) return ''
  return format(d, 'yyyy-MM-dd')
}

function parseInput(val) {
  const d = new Date(val + 'T00:00:00')
  return isNaN(d.getTime()) ? null : d
}

export default function DateRangePicker({ value, onChange, onApply }) {
  // value: { from: Date|null, to: Date|null, fromStr, toStr }
  const [from, setFrom] = useState(value?.from ? toInputValue(value.from) : '')
  const [to, setTo] = useState(value?.to ? toInputValue(value.to) : '')

  useEffect(()=>{
    setFrom(value?.from ? toInputValue(value.from) : '')
    setTo(value?.to ? toInputValue(value.to) : '')
  }, [value])

  function applyRange(f, t) {
    const fd = f ? parseInput(f) : null
    const td = t ? parseInput(t) : null
    const fromStr = fd ? format(fd, 'dd.MM.yyyy') : ''
    const toStr = td ? format(td, 'dd.MM.yyyy') : ''
    onChange?.({ from: fd, to: td, fromStr, toStr })
    onApply?.()
  }

  function quick(days) {
    const now = new Date()
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const start = new Date(end.getTime() - (days-1)*24*60*60*1000)
    applyRange(toInputValue(start), toInputValue(end))
  }

  function allTime() {
    onChange?.({ from: null, to: null, fromStr: '', toStr: '' })
    onApply?.()
  }

  return (
    <div className="card">
      <h3 style={{marginTop:0}}>🔍 Фильтр по датам</h3>
      <div className="row">
        <div className="col">
          <label>От</label>
          <input type="date" value={from} onChange={e=>setFrom(e.target.value)} />
        </div>
        <div className="col">
          <label>До</label>
          <input type="date" value={to} onChange={e=>setTo(e.target.value)} />
        </div>
      </div>
      <div className="actions" style={{marginTop:12}}>
        <button className="btn" onClick={()=>quick(7)}>7 дней</button>
        <button className="btn" onClick={()=>quick(14)}>14 дней</button>
        <button className="btn" onClick={()=>quick(30)}>Месяц</button>
        <button className="btn" onClick={()=>quick(90)}>3 месяца</button>
        <button className="btn" onClick={allTime}>Весь период</button>
        <div style={{flex:1}} />
        <button className="btn primary" onClick={()=>applyRange(from, to)}>Применить фильтр</button>
      </div>
    </div>
  )
}
