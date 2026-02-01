import { createSlice } from '@reduxjs/toolkit'
import type { TempUnit } from '@/types/weather'

const loadUnit = (): TempUnit => {
  try {
    const s = localStorage.getItem('tempUnit')
    if (s === 'fahrenheit' || s === 'celsius') return s
  } catch {}
  return 'celsius'
}

const initialState = { tempUnit: loadUnit() as TempUnit }

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setTempUnit(state, action: { payload: TempUnit }) {
      state.tempUnit = action.payload
      try {
        localStorage.setItem('tempUnit', action.payload)
      } catch {}
    },
    toggleTempUnit(state) {
      state.tempUnit = state.tempUnit === 'celsius' ? 'fahrenheit' : 'celsius'
      try {
        localStorage.setItem('tempUnit', state.tempUnit)
      } catch {}
    },
  },
})

export const { setTempUnit, toggleTempUnit } = settingsSlice.actions
export default settingsSlice.reducer
