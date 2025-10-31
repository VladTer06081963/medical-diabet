// LocalStorage utilities for Diabetes Tracker
// Data model:
// {
//   id: "uuid-v4",
//   timestamp: 1730376600000,
//   date: "31.10.2025",
//   time: "14:30",
//   glucose: 5.6,
//   systolic: 120,
//   diastolic: 80,
//   mealContext: "after_meal", // fasting, before_meal, after_meal, before_sleep
//   medications: "",
//   comment: ""
// }

import { v4 as uuidv4 } from 'uuid'
import { format } from 'date-fns'

const KEY = 'dt_records'
const EXPORTS_KEY = 'dt_exports_history'
const FILTER_KEY = 'dt_date_filter'

export function loadRecords() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

export function saveRecords(records) {
  localStorage.setItem(KEY, JSON.stringify(records))
}

export function addRecord({ glucose, systolic, diastolic, mealContext, medications, comment }) {
  const now = new Date()
  const id = uuidv4()
  const record = {
    id,
    timestamp: now.getTime(),
    date: format(now, 'dd.MM.yyyy'),
    time: format(now, 'HH:mm'),
    glucose: Number(glucose),
    systolic: Number(systolic),
    diastolic: Number(diastolic),
    mealContext,
    medications: medications?.trim() || '',
    comment: comment?.trim() || ''
  }
  const all = loadRecords()
  all.push(record)
  saveRecords(all)
  return record
}

export function deleteRecord(id) {
  const all = loadRecords()
  const next = all.filter(r => r.id !== id)
  saveRecords(next)
  return next
}

export function clearAll() {
  saveRecords([])
}

// Export history
export function loadExports() {
  try {
    const raw = localStorage.getItem(EXPORTS_KEY)
    if (!raw) return []
    const arr = JSON.parse(raw)
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

export function addExportHistory(entry) {
  const arr = loadExports()
  arr.unshift(entry)
  localStorage.setItem(EXPORTS_KEY, JSON.stringify(arr.slice(0, 100)))
}

// Date filter persistence
export function loadFilter() {
  try {
    const raw = localStorage.getItem(FILTER_KEY)
    if (!raw) return null
    const obj = JSON.parse(raw)
    if (obj && obj.from) {
      const d = new Date(obj.from)
      obj.from = isNaN(d.getTime()) ? null : d
    }
    if (obj && obj.to) {
      const d = new Date(obj.to)
      obj.to = isNaN(d.getTime()) ? null : d
    }
    return obj
  } catch {
    return null
  }
}

export function saveFilter(filter) {
  localStorage.setItem(FILTER_KEY, JSON.stringify(filter))
}
