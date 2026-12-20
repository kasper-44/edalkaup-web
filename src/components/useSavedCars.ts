'use client'
import { useEffect, useState } from 'react'

const KEY = 'edalkaup:saved-cars:v1'
const CHANGE = 'edalkaup:saved-cars'
let memory: string[] | undefined

function readSaved(): string[] {
  if (memory) return memory
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) || '[]')
    if (Array.isArray(value)) return [...new Set(value.filter((id): id is string => typeof id === 'string'))].slice(-100)
  } catch {
    // A disabled or malformed store must not block browsing or comparison.
  }
  return []
}

export function useSavedCars() {
  const [saved, setSaved] = useState<string[]>([])
  const [ready, setReady] = useState(false)
  const [persistent, setPersistent] = useState(true)
  useEffect(() => {
    const read = () => {
      setSaved(readSaved())
      setPersistent(!memory)
      setReady(true)
    }
    read()
    window.addEventListener('storage', read)
    window.addEventListener(CHANGE, read)
    return () => {
      window.removeEventListener('storage', read)
      window.removeEventListener(CHANGE, read)
    }
  }, [])
  const toggle = (id: string) => {
    const current = readSaved()
    const next = current.includes(id) ? current.filter(value => value !== id) : [...current, id].slice(-100)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
      memory = undefined
    } catch {
      // Preserve the selection across client-side page changes even without storage.
      memory = next
    }
    window.dispatchEvent(new Event(CHANGE))
  }
  return { saved, ready, toggle, persistent }
}
