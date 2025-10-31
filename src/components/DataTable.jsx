import React from 'react'
import { isCriticalGlucose, isElevatedBP } from '../utils/validation.js'

export default function DataTable({ records, onDelete }) {
  const sorted = [...records].sort((a,b)=>b.timestamp - a.timestamp)
  return (
    <div className="card">
      <h3 style={{marginTop:0}}>📋 История измерений</h3>
      <div style={{overflowX:'auto'}}>
        <table>
          <thead>
            <tr>
              <th>Дата</th>
              <th>Время</th>
              <th>Глюкоза</th>
              <th>Давление</th>
              <th>Контекст</th>
              <th>Лекарства</th>
              <th>Комментарий</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(r => {
              const gCrit = isCriticalGlucose(r.glucose)
              const bpCrit = isElevatedBP(r.systolic, r.diastolic)
              return (
                <tr key={r.id} className={gCrit ? 'highlight-red' : bpCrit ? 'highlight-orange' : ''}>
                  <td>{r.date}</td>
                  <td>{r.time}</td>
                  <td>{Number(r.glucose).toFixed(1)}</td>
                  <td>{Number(r.systolic)}/{Number(r.diastolic)}</td>
                  <td className="tag">{contextLabel(r.mealContext)}</td>
                  <td className="tag">{r.medications}</td>
                  <td className="tag">{r.comment}</td>
                  <td>
                    <button className="btn" onClick={()=>onDelete(r.id)} title="Удалить">❌</button>
                  </td>
                </tr>
              )
            })}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={8} className="muted">Нет записей</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function contextLabel(key) {
  switch (key) {
    case 'fasting': return 'Натощак'
    case 'before_meal': return 'Перед едой'
    case 'after_meal': return 'После еды'
    case 'before_sleep': return 'Перед сном'
    default: return ''
  }
}
