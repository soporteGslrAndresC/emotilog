/**
 * @file emotilog.unit.test.jsx
 * @description Pruebas unitarias para AuthContext, useEntries y emotions.js
 * Herramienta: Vitest + React Testing Library
 * Cobertura objetivo: >85%
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, act, renderHook, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthProvider, useAuth } from '../../src/context/AuthContext'
import { useEntries } from '../../src/hooks/useEntries'
import { getEmotionById, getFraseDelDia, EMOTIONS, FRASES_MOTIVADORAS } from '../../src/utils/emotions'

// ─── helpers ────────────────────────────────────────────────────────────────

/** Wrapper con AuthProvider para los hooks que lo necesitan */
function Wrapper({ children }) {
  return <AuthProvider>{children}</AuthProvider>
}

/** Simula un usuario autenticado en localStorage antes del test */
function seedAuthenticatedUser(user = { id: 'u1', nombre: 'Andrés', email: 'a@test.com' }) {
  const users = [{ ...user, passwordHash: btoa('pass1234') }]
  localStorage.setItem('emotilog_users', JSON.stringify(users))
  localStorage.setItem('emotilog_session', JSON.stringify({ id: user.id, nombre: user.nombre, email: user.email }))
}

// ─── AuthContext ─────────────────────────────────────────────────────────────

describe('AuthContext — register()', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => localStorage.clear())

  it('register() guarda el nuevo usuario en emotilog_users', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper: Wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    let res
    act(() => {
      res = result.current.register({ nombre: 'Ana', email: 'ana@test.com', password: 'secret99' })
    })

    const users = JSON.parse(localStorage.getItem('emotilog_users') || '[]')
    expect(res.success).toBe(true)
    expect(users).toHaveLength(1)
    expect(users[0].email).toBe('ana@test.com')
    expect(users[0].nombre).toBe('Ana')
  })

  it('register() inicia sesión automáticamente tras el registro', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper: Wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => {
      result.current.register({ nombre: 'Bob', email: 'bob@test.com', password: 'abc12345' })
    })

    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.user?.email).toBe('bob@test.com')
  })

  it('register() retorna error si el correo ya está registrado', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper: Wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => {
      result.current.register({ nombre: 'Ana', email: 'dup@test.com', password: 'pass1' })
    })
    let res
    act(() => {
      res = result.current.register({ nombre: 'Ana2', email: 'dup@test.com', password: 'pass2' })
    })

    expect(res.success).toBe(false)
    expect(res.error).toBe('Este correo ya está registrado')
  })
})

describe('AuthContext — login()', () => {
  beforeEach(() => {
    localStorage.clear()
    seedAuthenticatedUser()
  })
  afterEach(() => localStorage.clear())

  it('login() autentica al usuario con credenciales correctas', async () => {
    // Limpiamos la sesión activa para probar login en frío
    localStorage.removeItem('emotilog_session')
    const { result } = renderHook(() => useAuth(), { wrapper: Wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    let res
    act(() => {
      res = result.current.login({ email: 'a@test.com', password: 'pass1234' })
    })

    expect(res.success).toBe(true)
    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.user?.email).toBe('a@test.com')
  })

  it('login() falla con contraseña incorrecta', async () => {
    localStorage.removeItem('emotilog_session')
    const { result } = renderHook(() => useAuth(), { wrapper: Wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    let res
    act(() => {
      res = result.current.login({ email: 'a@test.com', password: 'wrongpass' })
    })

    expect(res.success).toBe(false)
    expect(res.error).toBe('Usuario o contraseña incorrectos')
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('login() falla con email inexistente', async () => {
    localStorage.removeItem('emotilog_session')
    const { result } = renderHook(() => useAuth(), { wrapper: Wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    let res
    act(() => {
      res = result.current.login({ email: 'noexiste@test.com', password: 'cualquiera' })
    })

    expect(res.success).toBe(false)
    expect(result.current.isAuthenticated).toBe(false)
  })
})

describe('AuthContext — logout()', () => {
  beforeEach(() => {
    localStorage.clear()
    seedAuthenticatedUser()
  })
  afterEach(() => localStorage.clear())

  it('logout() limpia la sesión activa y desautentica al usuario', async () => {
    const { result } = renderHook(() => useAuth(), { wrapper: Wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))
    // El usuario debe estar autenticado por seedAuthenticatedUser
    expect(result.current.isAuthenticated).toBe(true)

    act(() => {
      result.current.logout()
    })

    expect(result.current.isAuthenticated).toBe(false)
    expect(result.current.user).toBeNull()
    expect(localStorage.getItem('emotilog_session')).toBeNull()
  })
})

describe('AuthContext — restauración de sesión', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => localStorage.clear())

  it('restaura la sesión desde localStorage al montar', async () => {
    const session = { id: 'u99', nombre: 'Test', email: 'test@x.com' }
    localStorage.setItem('emotilog_session', JSON.stringify(session))

    const { result } = renderHook(() => useAuth(), { wrapper: Wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.isAuthenticated).toBe(true)
    expect(result.current.user?.email).toBe('test@x.com')
  })

  it('elimina sesión corrupta sin lanzar error', async () => {
    localStorage.setItem('emotilog_session', 'json_invalido{{')

    const { result } = renderHook(() => useAuth(), { wrapper: Wrapper })
    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.isAuthenticated).toBe(false)
    expect(localStorage.getItem('emotilog_session')).toBeNull()
  })
})

// ─── useEntries ──────────────────────────────────────────────────────────────

describe('useEntries', () => {
  /** Wrapper que inyecta un usuario autenticado vía AuthProvider */
  function AuthedWrapper({ children }) {
    return (
      <AuthProvider>
        <SessionSeeder>{children}</SessionSeeder>
      </AuthProvider>
    )
  }

  function SessionSeeder({ children }) {
    const { login } = useAuth()
    // Iniciamos sesión en el primer render
    act(() => {
      login({ email: 'e@test.com', password: 'pass1234' })
    })
    return children
  }

  beforeEach(() => {
    localStorage.clear()
    // Crear usuario para login
    const users = [{ id: 'u1', nombre: 'E', email: 'e@test.com', passwordHash: btoa('pass1234') }]
    localStorage.setItem('emotilog_users', JSON.stringify(users))
    localStorage.setItem('emotilog_session', JSON.stringify({ id: 'u1', nombre: 'E', email: 'e@test.com' }))
  })
  afterEach(() => localStorage.clear())

  it('retorna array vacío cuando no hay entradas guardadas', async () => {
    const { result } = renderHook(() => useEntries(), { wrapper: Wrapper })
    await waitFor(() => expect(result.current).toBeDefined())
    expect(result.current.entries).toEqual([])
  })

  it('addEntry() agrega una entrada y actualiza el estado', async () => {
    const { result } = renderHook(() => useEntries(), { wrapper: Wrapper })
    await waitFor(() => expect(result.current).toBeDefined())

    act(() => {
      result.current.addEntry({ emocion: 'feliz', intensidad: 8, nota: 'Buen día', etiquetas: ['Personal'] })
    })

    expect(result.current.entries).toHaveLength(1)
    expect(result.current.entries[0].emocion).toBe('feliz')
  })

  it('getTodayEntry() retorna la entrada del día actual', async () => {
    const { result } = renderHook(() => useEntries(), { wrapper: Wrapper })
    await waitFor(() => expect(result.current).toBeDefined())

    act(() => {
      result.current.addEntry({ emocion: 'tranquilo', intensidad: 6, nota: '', etiquetas: [] })
    })

    const today = result.current.getTodayEntry()
    expect(today).not.toBeNull()
    expect(today.emocion).toBe('tranquilo')
  })

  it('getTodayEntry() retorna null cuando no hay entrada de hoy', async () => {
    const { result } = renderHook(() => useEntries(), { wrapper: Wrapper })
    await waitFor(() => expect(result.current).toBeDefined())

    expect(result.current.getTodayEntry()).toBeNull()
  })

  it('updateEntry() actualiza los campos de una entrada existente', async () => {
    const { result } = renderHook(() => useEntries(), { wrapper: Wrapper })
    await waitFor(() => expect(result.current).toBeDefined())

    let entry
    act(() => {
      entry = result.current.addEntry({ emocion: 'ansioso', intensidad: 5, nota: 'Original' })
    })

    act(() => {
      result.current.updateEntry(entry.id, { nota: 'Actualizada', intensidad: 3 })
    })

    const updated = result.current.entries.find(e => e.id === entry.id)
    expect(updated.nota).toBe('Actualizada')
    expect(updated.intensidad).toBe(3)
  })

  it('getStreak() retorna 0 cuando no hay entradas', async () => {
    const { result } = renderHook(() => useEntries(), { wrapper: Wrapper })
    await waitFor(() => expect(result.current).toBeDefined())
    expect(result.current.getStreak()).toBe(0)
  })

  it('getStreak() retorna 1 cuando hay una entrada de hoy', async () => {
    const { result } = renderHook(() => useEntries(), { wrapper: Wrapper })
    await waitFor(() => expect(result.current).toBeDefined())

    act(() => {
      result.current.addEntry({ emocion: 'motivado', intensidad: 9 })
    })

    expect(result.current.getStreak()).toBe(1)
  })
})

// ─── emotions.js ─────────────────────────────────────────────────────────────

describe('getEmotionById()', () => {
  it('retorna la emoción correcta por ID', () => {
    const emotion = getEmotionById('feliz')
    expect(emotion).toBeDefined()
    expect(emotion.label).toBe('Feliz')
    expect(emotion.emoji).toBe('😊')
    expect(emotion.category).toBe('positiva')
  })

  it('retorna undefined para un ID inexistente', () => {
    expect(getEmotionById('inexistente')).toBeUndefined()
  })

  it('todas las emociones tienen id, label, emoji, color y category', () => {
    EMOTIONS.forEach(e => {
      expect(e.id).toBeTruthy()
      expect(e.label).toBeTruthy()
      expect(e.emoji).toBeTruthy()
      expect(e.color).toMatch(/^#[0-9A-Fa-f]{6}$/)
      expect(['positiva', 'negativa', 'neutra']).toContain(e.category)
    })
  })
})

describe('getFraseDelDia()', () => {
  it('retorna una cadena no vacía', () => {
    const frase = getFraseDelDia()
    expect(typeof frase).toBe('string')
    expect(frase.length).toBeGreaterThan(0)
  })

  it('retorna siempre una frase del array FRASES_MOTIVADORAS', () => {
    const frase = getFraseDelDia()
    expect(FRASES_MOTIVADORAS).toContain(frase)
  })
})
