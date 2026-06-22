// ============================================================
// CART STORE — Estado global del carrito con Zustand
// ============================================================
// Zustand es una librería de estado global minimalista.
// A diferencia de Context, no rerenderiza componentes
// innecesariamente y no necesita Provider.
//
// create() recibe una función que devuelve el estado inicial
// y las acciones (funciones que modifican el estado).
// set() es la función de Zustand para actualizar el estado.
// ============================================================

import { create } from 'zustand'

const useCartStore = create((set, get) => ({
  // Estado inicial
  items: [],
  // items = [{ id, titulo, precio, imagen }]
  // Para Unalome, el carrito solo tiene cursos — de a uno o varios

  // Agregar curso al carrito
  addItem: (curso) => {
    const items = get().items
    // CASO LÍMITE: No agregar si ya está en el carrito
    const yaExiste = items.some(item => item.id === curso.id)
    if (yaExiste) return

    set({ items: [...items, curso] })
  },

  // Quitar curso del carrito
  removeItem: (cursoId) => {
    set({ items: get().items.filter(item => item.id !== cursoId) })
  },

  // Vaciar carrito (después de confirmar la orden)
  clearCart: () => set({ items: [] }),

  // Getters derivados del estado
  // (se calculan cada vez que se llaman, no se guardan)
  getTotalItems: () => get().items.length,

  getTotal: () => get().items.reduce((sum, item) => sum + item.precio, 0),

  isInCart: (cursoId) => get().items.some(item => item.id === cursoId),
}))

export default useCartStore