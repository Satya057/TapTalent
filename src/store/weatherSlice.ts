import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { fetchOneCall } from '@/services/weatherApi'
import type { OneCallResponse, CityWeatherSummary } from '@/types/weather'

export const fetchWeatherByCoords = createAsyncThunk<
  { data: OneCallResponse; cityName: string; country: string; cityId: string },
  { lat: number; lon: number; cityName: string; country: string; cityId?: number }
>('weather/fetchByCoords', async ({ lat, lon, cityName, country, cityId }) => {
  const data = await fetchOneCall(lat, lon)
  const id = cityId ?? `${lat.toFixed(2)}_${lon.toFixed(2)}`
  return { data, cityName, country, cityId: String(id) }
})

interface WeatherState {
  byCityId: Record<string, { summary: CityWeatherSummary; oneCall: OneCallResponse }>
  detailedCityId: string | null
  loading: Record<string, boolean>
  error: string | null
}

const initialState: WeatherState = {
  byCityId: {},
  detailedCityId: null,
  loading: {},
  error: null,
}

function toSummary(
  data: OneCallResponse,
  cityName: string,
  country: string,
  cityId: string
): CityWeatherSummary {
  const c = data.current
  return {
    id: cityId,
    cityId: Number(cityId) || 0,
    name: cityName,
    country,
    coord: { lat: data.lat, lon: data.lon },
    temp: c.temp,
    feels_like: c.feels_like,
    condition: c.weather[0],
    humidity: c.humidity,
    wind_speed: c.wind_speed,
    updatedAt: Date.now(),
  }
}

const weatherSlice = createSlice({
  name: 'weather',
  initialState,
  reducers: {
    setDetailedCity(state, action: { payload: string | null }) {
      state.detailedCityId = action.payload
    },
    clearError(state) {
      state.error = null
    },
    removeCity(state, action: { payload: string }) {
      delete state.byCityId[action.payload]
      delete state.loading[action.payload]
      if (state.detailedCityId === action.payload) state.detailedCityId = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWeatherByCoords.pending, (state, action) => {
        const id = action.meta.arg.cityId
          ? String(action.meta.arg.cityId)
          : `${action.meta.arg.lat}_${action.meta.arg.lon}`
        state.loading[id] = true
        state.error = null
      })
      .addCase(fetchWeatherByCoords.fulfilled, (state, action) => {
        const { data, cityName, country, cityId } = action.payload
        const summary = toSummary(data, cityName, country, cityId)
        state.byCityId[cityId] = { summary, oneCall: data }
        state.loading[cityId] = false
        state.error = null
      })
      .addCase(fetchWeatherByCoords.rejected, (state, action) => {
        const id = action.meta.arg.cityId
          ? String(action.meta.arg.cityId)
          : `${action.meta.arg.lat}_${action.meta.arg.lon}`
        state.loading[id] = false
        state.error = action.error.message ?? 'Failed to fetch weather'
      })
  },
})

export const { setDetailedCity, clearError, removeCity } = weatherSlice.actions
export default weatherSlice.reducer
