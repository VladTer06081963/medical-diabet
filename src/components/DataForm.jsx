import React, { useState } from 'react'
import { validateRecord, hasErrors, ranges } from '../utils/validation.js'

const mealOptions = [
  { value: 'fasting', label: 'Натощак' },
  { value: 'before_meal', label: 'Перед едой' },
  { value: 'after_meal', label: 'После еды' },
  { value: 'before_sleep', label: 'Перед сном' }
]

export default function DataForm({ onAdd }) {
  const [form, setForm] = useState({ glucose: '', systolic: '', diastolic: '', mealContext: 'fasting', medications: '', comment: '' })
  const [errors, setErrors] = useState({})

  function handleChange(e) {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
  }

  function submit(e) {
    e.preventDefault()
    const errs = validateRecord(form)
    setErrors(errs)
    if (hasErrors(errs)) return
    onAdd({ ...form })
    setForm({ glucose: '', systolic: '', diastolic: '', mealContext: 'fasting', medications: '', comment: '' })
  }

  return (
    <div className="card">
      <h3 style={{marginTop:0}}>📝 Ввод данных</h3>
      <form onSubmit={submit} className="grid2">
        <div>
          <label>Глюкоза (ммоль/л) [{ranges.glucose.min}-{ranges.glucose.max}]</label>
          <input name="glucose" type="number" step="0.1" value={form.glucose} onChange={handleChange} />
          {errors.glucose && <div className="error">{errors.glucose}</div>}
        </div>
        <div>
          <label>Систолическое (мм рт.ст.) [{ranges.systolic.min}-{ranges.systolic.max}]</label>
          <input name="systolic" type="number" step="1" value={form.systolic} onChange={handleChange} />
          {errors.systolic && <div className="error">{errors.systolic}</div>}
        </div>
        <div>
          <label>Диастолическое (мм рт.ст.) [{ranges.diastolic.min}-{ranges.diastolic.max}]</label>
          <input name="diastolic" type="number" step="1" value={form.diastolic} onChange={handleChange} />
          {errors.diastolic && <div className="error">{errors.diastolic}</div>}
        </div>
        <div>
          <label>Контекст</label>
          <select name="mealContext" value={form.mealContext} onChange={handleChange}>
            {mealOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {errors.mealContext && <div className="error">{errors.mealContext}</div>}
        </div>
        <div>
          <label>Лекарства</label>
          <input name="medications" value={form.medications} onChange={handleChange} />
        </div>
        <div>
          <label>Комментарий</label>
          <input name="comment" value={form.comment} onChange={handleChange} />
        </div>
        <div style={{gridColumn:'1/-1', display:'flex', justifyContent:'flex-end'}}>
          <button className="btn primary" type="submit">Сохранить</button>
        </div>
      </form>
    </div>
  )
}
