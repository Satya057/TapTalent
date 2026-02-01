import axios from 'axios'
import type { OneCallResponse, GeoCity, CurrentWeather, HourlyForecastItem, DailyForecastItem } from '@/types/weather'
import { wmoToCondition } from './wmoIcons'

const CACHE_TTL_MS = 60 * 1000 // 60 seconds - real-time requirement
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'
const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search'

const cache = new Map<string, { data: OneCallResponse; ts: number }>()
const geoCache = new Map<string, { data: GeoCity[]; ts: number }>()
const GEO_CACHE_TTL = 5 * 60 * 1000 // 5 min for autocomplete

function cacheKey(lat: number, lon: number): string {
  return `${lat.toFixed(2)}_${lon.toFixed(2)}`
}

// Open-Meteo forecast response (subset we use)
interface OpenMeteoForecast {
  latitude: number
  longitude: number
  utc_offset_seconds: number
  timezone: string
  current?: {
    time: string
    interval?: number
    temperature_2m?: number
    relative_humidity_2m?: number
    apparent_temperature?: number
    surface_pressure?: number
    weather_code?: number
    wind_speed_10m?: number
    wind_direction_10m?: number
    wind_gusts_10m?: number
  }
  hourly?: {
    time: string[]
    temperature_2m?: number[]
    apparent_temperature?: number[]
    relative_humidity_2m?: number[]
    surface_pressure?: number[]
    precipitation_probability?: number[]
    precipitation?: number[]
    weather_code?: number[]
    wind_speed_10m?: number[]
    wind_direction_10m?: number[]
    wind_gusts_10m?: number[]
  }
  daily?: {
    time: string[]
    weather_code?: number[]
    temperature_2m_max?: number[]
    temperature_2m_min?: number[]
    temperature_2m_mean?: number[]
    sunrise?: string[]
    sunset?: string[]
    uv_index_max?: number[]
    precipitation_probability_max?: number[]
  }
}

// Open-Meteo geocoding response
interface OpenMeteoGeoResult {
  id: number
  name: string
  latitude: number
  longitude: number
  elevation?: number
  feature_code?: string
  country_code?: string
  admin1_id?: number
  timezone: string
  population?: number
  country: string
  admin1?: string
  admin2?: string
}

interface OpenMeteoGeoResponse {
  results?: OpenMeteoGeoResult[]
  generationtime_ms?: number
}

function parseTimeToUnix(iso: string): number {
  return Math.floor(new Date(iso).getTime() / 1000)
}

function buildOneCallFromOpenMeteo(res: OpenMeteoForecast): OneCallResponse {
  const cur = res.current!
  const current: CurrentWeather = {
    dt: parseTimeToUnix(cur.time),
    temp: cur.temperature_2m ?? 0,
    feels_like: cur.apparent_temperature ?? cur.temperature_2m ?? 0,
    pressure: cur.surface_pressure ?? 0,
    humidity: cur.relative_humidity_2m ?? 0,
    clouds: 0,
    visibility: 10000,
    wind_speed: (cur.wind_speed_10m ?? 0) / 3.6, // km/h -> m/s
    wind_deg: cur.wind_direction_10m ?? 0,
    wind_gust: cur.wind_gusts_10m != null ? cur.wind_gusts_10m / 3.6 : undefined,
    weather: [wmoToCondition(cur.weather_code ?? 0)],
  }

  const hourlyData = res.hourly
  const hourly: HourlyForecastItem[] = (hourlyData?.time ?? []).slice(0, 168).map((time, i) => {
    if (!hourlyData) return null as unknown as HourlyForecastItem
    const code = hourlyData.weather_code?.[i] ?? 0
    return {
      dt: parseTimeToUnix(time),
      temp: hourlyData.temperature_2m?.[i] ?? 0,
      feels_like: hourlyData.apparent_temperature?.[i] ?? hourlyData.temperature_2m?.[i] ?? 0,
      pressure: hourlyData.surface_pressure?.[i] ?? 0,
      humidity: hourlyData.relative_humidity_2m?.[i] ?? 0,
      dew_point: 0,
      uvi: 0,
      clouds: 0,
      visibility: 10000,
      wind_speed: (hourlyData.wind_speed_10m?.[i] ?? 0) / 3.6,
      wind_deg: hourlyData.wind_direction_10m?.[i] ?? 0,
      wind_gust: hourlyData.wind_gusts_10m?.[i] != null ? hourlyData.wind_gusts_10m![i]! / 3.6 : undefined,
      weather: [wmoToCondition(code)],
      pop: (hourlyData.precipitation_probability?.[i] ?? 0) / 100,
      rain: (hourlyData.precipitation?.[i] ?? 0) > 0 ? { '1h': hourlyData.precipitation?.[i] } : undefined,
    }
  })

  const dailyData = res.daily
  const daily: DailyForecastItem[] = (dailyData?.time ?? []).slice(0, 7).map((time, i) => {
    if (!dailyData) return null as unknown as DailyForecastItem
    const code = dailyData.weather_code?.[i] ?? 0
    const max = dailyData.temperature_2m_max?.[i] ?? 0
    const min = dailyData.temperature_2m_min?.[i] ?? 0
    const mean = dailyData.temperature_2m_mean?.[i] ?? (max + min) / 2
    const sunrise = dailyData.sunrise?.[i] ? parseTimeToUnix(dailyData.sunrise[i]) : 0
    const sunset = dailyData.sunset?.[i] ? parseTimeToUnix(dailyData.sunset[i]) : 0
    return {
      dt: parseTimeToUnix(time),
      sunrise,
      sunset,
      moonrise: 0,
      moonset: 0,
      moon_phase: 0,
      temp: { day: mean, min, max, night: min, eve: mean, morn: mean },
      feels_like: { day: mean, night: min, eve: mean, morn: mean },
      pressure: 0,
      humidity: 0,
      dew_point: 0,
      wind_speed: 0,
      wind_deg: 0,
      weather: [wmoToCondition(code)],
      clouds: 0,
      pop: (dailyData.precipitation_probability_max?.[i] ?? 0) / 100,
      uvi: dailyData.uv_index_max?.[i] ?? 0,
    }
  })

  return {
    lat: res.latitude,
    lon: res.longitude,
    timezone: res.timezone ?? 'UTC',
    timezone_offset: res.utc_offset_seconds ?? 0,
    current,
    hourly,
    daily,
  }
}

export async function fetchOneCall(lat: number, lon: number): Promise<OneCallResponse> {
  const key = cacheKey(lat, lon)
  const cached = cache.get(key)
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.data
  }
  const { data } = await axios.get<OpenMeteoForecast>(FORECAST_URL, {
    params: {
      latitude: lat,
      longitude: lon,
      timezone: 'auto',
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,surface_pressure,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
      hourly: 'temperature_2m,apparent_temperature,relative_humidity_2m,surface_pressure,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,temperature_2m_mean,sunrise,sunset,uv_index_max,precipitation_probability_max',
      forecast_days: 7,
    },
  })
  const oneCall = buildOneCallFromOpenMeteo(data)
  cache.set(key, { data: oneCall, ts: Date.now() })
  return oneCall
}

export async function searchCities(query: string): Promise<GeoCity[]> {
  if (!query.trim()) return []
  const key = query.trim().toLowerCase()
  const cached = geoCache.get(key)
  if (cached && Date.now() - cached.ts < GEO_CACHE_TTL) return cached.data
  const { data } = await axios.get<OpenMeteoGeoResponse>(GEO_URL, {
    params: { name: query.trim(), count: 8, language: 'en', format: 'json' },
  })
  const results = data.results ?? []
  const list: GeoCity[] = results.map((r) => ({
    name: r.name,
    lat: r.latitude,
    lon: r.longitude,
    country: r.country,
    state: r.admin1,
  }))
  geoCache.set(key, { data: list, ts: Date.now() })
  return list
}

export function getIconUrl(icon: string, size: '2x' | '4x' = '2x'): string {
  return `https://openweathermap.org/img/wn/${icon}@${size}.png`
}
