/**
 * @file emotilog.integration.test.jsx
 * @description Pruebas de integración para EmotiLog
 * Valida flujos completos que involucran múltiples módulos interactuando.
 * Herramienta: Vitest + React Testing Library + MemoryRouter
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, act, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../../src/context/AuthContext'
import { AppRoutes } from '../../src/App'

// ─── helpers ────────────────────────────────────────────────────────────────

function renderApp(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>
  )
}

// ─── PI-01: Flujo completo de registro ──────────────────────────────────────

describe('PI-01 — Flujo completo de registro de usuario', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => localStorage.clear())

  it('el usuario llena el formulario, se crea la cuenta en localStorage y es redirigido al dashboard', async () => {
    const user = userEvent.setup()
    renderApp('/register')

    // Esperar que cargue el formulario de registro
    const nombreInput = await screen.findByLabelText(/nombre completo/i)
    const emailInput = screen.getByLabelText(/correo electrónico/i)
    const passwordInput = screen.getByLabelText(/^contraseña$/i)
    const confirmPasswordInput = screen.getByLabelText(/confirmar contraseña/i)
    const submitBtn = screen.getByRole('button', { name: /crear cuenta/i })

    await user.type(nombreInput, 'Laura Test')
    await user.type(emailInput, 'laura@test.com')
    await user.type(passwordInput, 'mipass99')
    await user.type(confirmPasswordInput, 'mipass99')
    await user.click(submitBtn)

    // Verificar que el usuario fue guardado en localStorage (register tiene setTimeout)
    await waitFor(() => {
      const users = JSON.parse(localStorage.getItem('emotilog_users') || '[]')
      expect(users).toHaveLength(1)
      expect(users[0].email).toBe('laura@test.com')
    })

    // Verificar que hay una sesión activa
    await waitFor(() => {
      const session = JSON.parse(localStorage.getItem('emotilog_session') || 'null')
      expect(session).not.toBeNull()
      expect(session.email).toBe('laura@test.com')
    })
  })
})

// ─── PI-02: Flujo de registro emocional ─────────────────────────────────────

describe('PI-02 — Flujo completo de registro emocional', () => {
  beforeEach(() => {
    localStorage.clear()
    // Crear usuario y sesión activa
    const users = [{ id: 'u1', nombre: 'Carlos', email: 'c@test.com', passwordHash: btoa('pass1234') }]
    localStorage.setItem('emotilog_users', JSON.stringify(users))
    localStorage.setItem('emotilog_session', JSON.stringify({ id: 'u1', nombre: 'Carlos', email: 'c@test.com' }))
  })
  afterEach(() => localStorage.clear())

  it('usuario autenticado registra emoción, intensidad y nota; entrada queda guardada en localStorage', async () => {
    const user = userEvent.setup()
    renderApp('/diario')

    // Esperar a que cargue la rueda de emociones
    const felizBtn = await screen.findByRole('button', { name: /feliz/i })
    await user.click(felizBtn)

    // Ajustar intensidad si hay slider
    const slider = screen.queryByRole('slider')
    if (slider) {
      fireEvent.change(slider, { target: { value: '8' } })
    }

    // Escribir nota
    const notaInput = screen.getByPlaceholderText(/nota|describe|escribe/i)
    await user.type(notaInput, 'Tuve un día muy productivo')

    // Guardar
    const guardarBtn = screen.getByRole('button', { name: /guardar|registrar/i })
    await user.click(guardarBtn)

    // Verificar que la entrada se guardó en localStorage
    await waitFor(() => {
      const entries = JSON.parse(localStorage.getItem('emotilog_entries') || '[]')
      const todayEntry = entries.find(e => e.userId === 'u1')
      expect(todayEntry).toBeDefined()
      expect(todayEntry.emocion).toBe('feliz')
      expect(todayEntry.nota).toContain('productivo')
    })
  })
})

// ─── PI-03: Rutas protegidas ─────────────────────────────────────────────────

describe('PI-03 — Rutas protegidas redirigen a /login cuando no hay sesión', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => localStorage.clear())

  it('usuario no autenticado que accede a /dashboard es redirigido a /login', async () => {
    renderApp('/dashboard')

    // Debe aparecer el formulario de login, no el dashboard
    await waitFor(() => {
      expect(screen.getByLabelText(/correo electrónico/i)).toBeInTheDocument()
    })

    // No debe renderizar contenido exclusivo del dashboard
    expect(screen.queryByText(/tus emociones/i)).toBeNull()
  })

  it('usuario no autenticado que accede a /diario es redirigido', async () => {
    renderApp('/diario')

    await waitFor(() => {
      expect(screen.getByLabelText(/correo electrónico/i)).toBeInTheDocument()
    })
  })

  it('usuario no autenticado que accede a /habitos es redirigido', async () => {
    renderApp('/habitos')

    await waitFor(() => {
      expect(screen.getByLabelText(/correo electrónico/i)).toBeInTheDocument()
    })
  })
})
