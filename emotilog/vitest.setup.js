/**
 * @file vitest.setup.js
 * @description Setup global para Vitest — limpia localStorage entre tests
 * y configura los matchers de React Testing Library.
 */

import '@testing-library/jest-dom'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// jsdom 29+ no expone localStorage.clear() correctamente en el global.
// Proveemos un mock en memoria que implementa la Web Storage API completa.
const localStorageMock = (() => {
  let store = {}
  return {
    getItem:    (key)        => store[key] ?? null,
    setItem:    (key, value) => { store[key] = String(value) },
    removeItem: (key)        => { delete store[key] },
    clear:      ()           => { store = {} },
    get length()             { return Object.keys(store).length },
    key:        (i)          => Object.keys(store)[i] ?? null,
  }
})()

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
})

afterEach(() => {
  cleanup()
  localStorage.clear()
})
