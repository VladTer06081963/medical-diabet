// Validation helpers

export const ranges = {
  glucose: { min: 2.0, max: 30.0 }, // mmol/L
  systolic: { min: 70, max: 200 },
  diastolic: { min: 40, max: 130 }
}

export function validateRecord({ glucose, systolic, diastolic, mealContext }) {
  const errors = {}
  const g = Number(glucose)
  const s = Number(systolic)
  const d = Number(diastolic)

  if (!Number.isFinite(g) || g < ranges.glucose.min || g > ranges.glucose.max) {
    errors.glucose = `Глюкоза: ${ranges.glucose.min}-${ranges.glucose.max} ммоль/л`
  }
  if (!Number.isFinite(s) || s < ranges.systolic.min || s > ranges.systolic.max) {
    errors.systolic = `Систолическое: ${ranges.systolic.min}-${ranges.systolic.max} мм рт.ст.`
  }
  if (!Number.isFinite(d) || d < ranges.diastolic.min || d > ranges.diastolic.max) {
    errors.diastolic = `Диастолическое: ${ranges.diastolic.min}-${ranges.diastolic.max} мм рт.ст.`
  }
  if (!mealContext) {
    errors.mealContext = 'Укажите контекст приема пищи'
  }
  return errors
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0
}

export function isCriticalGlucose(glucose) {
  return glucose > 10 || glucose < 4
}

export function isElevatedBP(s, d) {
  return s > 140 || d > 90
}
