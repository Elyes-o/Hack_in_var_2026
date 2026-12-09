import { useEffect, useState } from 'react'

const STEPS = [1, 1.125, 1.25, 1.4, 1.6]
const KEY = 'cap-aidant-text-scale'

export function useTextScale() {
  const [index, setIndex] = useState(() => {
    const saved = Number(localStorage.getItem(KEY))
    return Number.isInteger(saved) && saved >= 0 && saved < STEPS.length ? saved : 0
  })

  useEffect(() => {
    document.documentElement.style.setProperty('--text-scale', STEPS[index])
    localStorage.setItem(KEY, String(index))
  }, [index])

  return {
    canDecrease: index > 0,
    canIncrease: index < STEPS.length - 1,
    decrease: () => setIndex((i) => Math.max(0, i - 1)),
    increase: () => setIndex((i) => Math.min(STEPS.length - 1, i + 1)),
    percent: Math.round(STEPS[index] * 100),
  }
}
