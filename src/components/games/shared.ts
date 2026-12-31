import { useEffect, useState } from 'react'

const memory = new Map<string, unknown>()
export function readSaved<T>(key: string, fallback: T, valid: (value: unknown) => value is T): T {
  const cached = memory.get(key)
  if (valid(cached)) return cached
  try {
    const value: unknown = JSON.parse(localStorage.getItem(`games:v1:${key}`) ?? 'null')
    if (valid(value)) { memory.set(key, value); return value }
  } catch { /* Storage can be disabled. */ }
  const value = memory.get(key)
  return valid(value) ? value : fallback
}
export function save(key: string, value: unknown) {
  memory.set(key, value)
  try { localStorage.setItem(`games:v1:${key}`, JSON.stringify(value)) } catch { /* Keep the in-memory copy. */ }
}
export function useVisible() {
  const [visible, setVisible] = useState(!document.hidden)
  useEffect(() => {
    const update = () => setVisible(!document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])
  return visible
}
export function useBest(key: string) {
  const valid = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0
  const [, refresh] = useState(0)
  const best = readSaved(key, 0, valid)
  return [best, (score: number) => { save(key, Math.max(readSaved(key, 0, valid), score)); refresh(n => n + 1) }] as const
}
