import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

const STORAGE_KEY = 'emotilog_entries'

export function useEntries() {
  const { user } = useAuth()
  const [entries, setEntries] = useState([])

  // Cargar entradas del usuario actual
  useEffect(() => {
    if (!user) return
    const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    const userEntries = all.filter(e => e.userId === user.id)
    setEntries(userEntries)
  }, [user])

  // Obtener todas las entradas guardadas (todos los usuarios)
  function getAllRaw() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  }

  // Guardar una nueva entrada
  function addEntry(data) {
    const newEntry = {
      id: crypto.randomUUID(),
      userId: user.id,
      fecha: new Date().toISOString().split('T')[0],
      createdAt: Date.now(),
      ...data,
    }
    const all = getAllRaw()
    all.push(newEntry)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
    setEntries(prev => [...prev, newEntry])
    return newEntry
  }

  // Actualizar una entrada existente
  function updateEntry(id, data) {
    const all = getAllRaw()
    const idx = all.findIndex(e => e.id === id)
    if (idx === -1) return null
    all[idx] = { ...all[idx], ...data }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
    setEntries(prev => prev.map(e => e.id === id ? { ...e, ...data } : e))
    return all[idx]
  }

  // Obtener la entrada de hoy
  function getTodayEntry() {
    const today = new Date().toISOString().split('T')[0]
    return entries.find(e => e.fecha === today) || null
  }

  // Obtener entradas de los últimos N días
  function getLastNDays(n) {
    const dates = []
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      dates.push(d.toISOString().split('T')[0])
    }
    return dates.map(fecha => {
      const entry = entries.find(e => e.fecha === fecha)
      return { fecha, entry: entry || null }
    })
  }

  // Obtener entradas de un mes específico (year, month 0-indexed)
  function getMonthEntries(year, month) {
    return entries.filter(e => {
      const [y, m] = e.fecha.split('-').map(Number)
      return y === year && m - 1 === month
    })
  }

  // Calcular racha de días consecutivos
  function getStreak() {
    let streak = 0
    const today = new Date()
    for (let i = 0; i < 365; i++) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const fecha = d.toISOString().split('T')[0]
      if (entries.find(e => e.fecha === fecha)) {
        streak++
      } else {
        break
      }
    }
    return streak
  }

  // Emoción más frecuente del mes actual
  function getMostFrequentEmotion() {
    const now = new Date()
    const monthEntries = getMonthEntries(now.getFullYear(), now.getMonth())
    if (monthEntries.length === 0) return null
    const freq = {}
    monthEntries.forEach(e => {
      freq[e.emocion] = (freq[e.emocion] || 0) + 1
    })
    return Object.entries(freq).sort((a, b) => b[1] - a[1])[0][0]
  }

  return {
    entries,
    addEntry,
    updateEntry,
    getTodayEntry,
    getLastNDays,
    getMonthEntries,
    getStreak,
    getMostFrequentEmotion,
  }
}
