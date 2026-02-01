import { createSlice } from '@reduxjs/toolkit'
import type { Coord } from '@/types/weather'

const FAV_KEY = 'weather_favorites'

export interface FavoriteCity {
  id: number
  name: string
  country: string
  coord: Coord
}

function loadFavorites(): FavoriteCity[] {
  try {
    const s = localStorage.getItem(FAV_KEY)
    if (s) return JSON.parse(s)
  } catch {}
  return []
}

function saveFavorites(list: FavoriteCity[]) {
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(list))
  } catch {}
}

const initialState = { list: loadFavorites() }

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    addFavorite(state, action: { payload: FavoriteCity }) {
      const exists = state.list.some((f) => f.id === action.payload.id)
      if (!exists) {
        state.list.push(action.payload)
        saveFavorites(state.list)
      }
    },
    removeFavorite(state, action: { payload: number }) {
      state.list = state.list.filter((f) => f.id !== action.payload)
      saveFavorites(state.list)
    },
    toggleFavorite(state, action: { payload: FavoriteCity }) {
      const idx = state.list.findIndex((f) => f.id === action.payload.id)
      if (idx >= 0) {
        state.list.splice(idx, 1)
      } else {
        state.list.push(action.payload)
      }
      saveFavorites(state.list)
    },
  },
})

export const { addFavorite, removeFavorite, toggleFavorite } = favoritesSlice.actions
export default favoritesSlice.reducer
