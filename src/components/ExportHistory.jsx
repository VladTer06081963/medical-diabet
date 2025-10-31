import React from 'react'
import { loadExports } from '../utils/storage.js'

export default function ExportHistory() {
  const [items, setItems] = React.useState([])

  React.useEffect(()=>{
    setItems(loadExports())
    const onStorage = () => setItems(loadExports())
    window.addEventListener('storage', onStorage)
    return ()=> window.removeEventListener('storage', onStorage)
  }, [])

  if (!items.length) return (
    <div className="card">
      <h3 style={{marginTop:0}}>🗂 История экспортов</h3>
      <div className="muted">Пока нет экспортов</div>
    </div>
  )

  return (
    <div className="card">
      <h3 style={{marginTop:0}}>🗂 История экспортов</h3>
      <div style={{overflowX:'auto'}}>
        <table>
          <thead>
            <tr>
              <th>Экспорт</th>
              <th>Дата</th>
              <th>Тип</th>
              <th>Период</th>
              <th>Записей</th>
              <th>Сводка</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, idx)=>(
              <tr key={idx}>
                <td className="tag">{it.exportId}</td>
                <td>{new Date(it.timestamp).toLocaleString()}</td>
                <td>{it.type}</td>
                <td className="tag">{(it.period?.from || '—')} — {(it.period?.to || '—')}</td>
                <td>{it.recordsCount}</td>
                <td className="tag">{it.summarySnapshot?.avgGlucose} | {it.summarySnapshot?.avgBP}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
