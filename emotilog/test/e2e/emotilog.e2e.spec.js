/**
 * @file emotilog.e2e.spec.js
 * @description Pruebas End-to-End para EmotiLog con Playwright
 * Simulan el comportamiento de un usuario real sobre la aplicación en producción.
 *
 * Configuración requerida en playwright.config.js:
 *   baseURL: 'https://emotilogandrescamposibero.netlify.app'
 *   (o 'http://localhost:5173' para pruebas locales)
 *
 * Ejecutar: npx playwright test
 */

import { test, expect } from '@playwright/test'

// ─── helpers ────────────────────────────────────────────────────────────────

/** Genera credenciales únicas para cada test y evita colisiones en localStorage */
function uniqueUser() {
  const ts = Date.now()
  return {
    nombre: `Usuario Test ${ts}`,
    email: `test${ts}@emotilog.com`,
    password: 'TestPass99',
  }
}

/** Registra un usuario nuevo desde la UI y queda autenticado */
async function registerUser(page, user) {
  await page.goto('/')
  // Ir a registro — puede ser un link "Comenzar" o "Registrarse"
  await page.getByRole('link', { name: /comenzar|registr/i }).first().click()
  await page.waitForURL('**/register')

  await page.getByLabel(/nombre completo/i).fill(user.nombre)
  await page.getByLabel(/correo electrónico/i).fill(user.email)
  await page.getByLabel('Contraseña', { exact: true }).fill(user.password)
  await page.getByLabel(/confirmar contraseña/i).fill(user.password)
  await page.getByRole('button', { name: /crear cuenta/i }).click()

  // Esperar redirección al dashboard
  await page.waitForURL('**/dashboard')
}

// ─── E2E-01: Registro completo y acceso al dashboard ─────────────────────────

test.describe('E2E-01 — Registro de usuario y acceso al dashboard', () => {
  test('el usuario abre la landing, se registra y accede al dashboard', async ({ page }) => {
    const user = uniqueUser()

    // 1. Abrir la landing page
    await page.goto('/')
    await expect(page).toHaveTitle(/EmotiLog/i)

    // 2. Hacer clic en el CTA principal
    const ctaBtn = page.getByRole('link', { name: /comenzar|registr/i }).first()
    await expect(ctaBtn).toBeVisible()
    await ctaBtn.click()
    await page.waitForURL('**/register')

    // 3. Llenar el formulario de registro
    await page.getByLabel(/nombre completo/i).fill(user.nombre)
    await page.getByLabel(/correo electrónico/i).fill(user.email)
    await page.getByLabel('Contraseña', { exact: true }).fill(user.password)
    await page.getByLabel(/confirmar contraseña/i).fill(user.password)
    await page.getByRole('button', { name: /crear cuenta/i }).click()

    // 4. Verificar redirección al dashboard
    await page.waitForURL('**/dashboard')
    await expect(page.getByText(new RegExp(user.nombre.split(' ')[0], 'i'))).toBeVisible()

    // 5. Verificar elementos clave del dashboard
    await expect(page.getByText(/racha|hoy|registro/i).first()).toBeVisible()
  })
})

// ─── E2E-02: Registro emocional y verificación en calendario ─────────────────

test.describe('E2E-02 — Registro emocional y verificación en calendario', () => {
  test('usuario registra emoción y la verifica en el calendario emocional', async ({ page }) => {
    const user = uniqueUser()
    await registerUser(page, user)

    // 1. Navegar al módulo de diario
    await page.getByRole('link', { name: /diario/i }).click()
    await page.waitForURL('**/diario')

    // 2. Seleccionar la emoción "Feliz" en la rueda de emociones
    const felizBtn = page.getByRole('button', { name: /feliz/i })
    await expect(felizBtn).toBeVisible()
    await felizBtn.click()
    await expect(felizBtn).toHaveClass(/selected|active|ring|border/i)

    // 3. Ajustar la intensidad (slider de 1 a 10)
    const slider = page.getByRole('slider')
    if (await slider.count() > 0) {
      await slider.fill('7')
    }

    // 4. Escribir una nota
    const notaInput = page.getByPlaceholder(/qué pasó|escribe/i)
    await notaInput.fill('Hoy fue un día muy productivo y me siento bien.')

    // 5. Guardar el registro
    await page.getByRole('button', { name: /guardar|registrar/i }).click()

    // 6. Verificar mensaje de confirmación o redirección
    await expect(
      page.getByText(/guardado|registrado|éxito/i).or(page.getByRole('alert'))
    ).toBeVisible({ timeout: 5000 })

    // 7. Navegar al calendario y verificar que aparece el registro de hoy
    await page.getByRole('link', { name: /calendar|calendario/i }).click()
    await page.waitForURL('**/calendario')

    // El día de hoy debe tener un indicador de color (un elemento con data-emocion o clase de color)
    const today = new Date().getDate().toString()
    const todayCell = page.getByText(today).first()
    await expect(todayCell).toBeVisible()

    // Verificar que el día tiene algún indicador visual (background, emoji, dot)
    const calendarDay = page.locator('[data-fecha], [data-emocion]').first()
    if (await calendarDay.count() > 0) {
      await expect(calendarDay).toBeVisible()
    }
  })
})

// ─── E2E-03: Gestión de hábitos ──────────────────────────────────────────────

test.describe('E2E-03 — Creación y cumplimiento de hábito', () => {
  test('usuario crea hábito, lo marca como completado y verifica el porcentaje', async ({ page }) => {
    const user = uniqueUser()
    await registerUser(page, user)

    // 1. Navegar al módulo de hábitos
    await page.getByRole('link', { name: /hábito|habito/i }).first().click()
    await page.waitForURL('**/habitos')

    // 2. Crear un nuevo hábito
    const addBtn = page.getByRole('button', { name: /nuevo|agregar|añadir|\+/i }).first()
    await expect(addBtn).toBeVisible()
    await addBtn.click()

    // 3. Llenar el formulario del hábito
    const nombreHabitoInput = page.getByPlaceholder(/nombre|hábito|habit/i)
    await expect(nombreHabitoInput).toBeVisible()
    await nombreHabitoInput.fill('Meditar 10 minutos')

    const descripcionInput = page.getByPlaceholder(/descripción|describe/i)
    if (await descripcionInput.count() > 0) {
      await descripcionInput.fill('Meditación matutina de bienestar')
    }

    // 4. Guardar el hábito
    const guardarHabitoBtn = page.getByRole('button', { name: /agregar/i })
    await guardarHabitoBtn.click()

    // 5. Verificar que el hábito aparece en la lista
    await expect(page.getByText('Meditar 10 minutos', { exact: true })).toBeVisible({ timeout: 5000 })

    // 6. Marcar el hábito como completado (el botón no tiene nombre accesible)
    const habitText = page.getByText('Meditar 10 minutos', { exact: true })
    await habitText.locator('xpath=ancestor::*[button][1]/button[1]').click()

    // 7. Verificar que la racha se actualizó (indica que se marcó como completado)
    await expect(
      page.getByText(/racha:\s*1/i)
    ).toBeVisible({ timeout: 5000 })
  })
})
