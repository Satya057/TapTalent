export type TempUnit = 'celsius' | 'fahrenheit'

export interface Coord {
  lat: number
  lon: number
}

export interface CityBasic {
  id: number
  name: string
  country: string
  coord?: Coord
}

export interface WeatherCondition {
  id: number
  main: string
  description: string
  icon: string
}

export interface CurrentWeather {
  dt: number
  temp: number
  feels_like: number
  pressure: number
  humidity: number
  dew_point?: number
  uvi?: number
  clouds: number
  visibility: number
  wind_speed: number
  wind_deg: number
  wind_gust?: number
  weather: WeatherCondition[]
  pop?: number
  rain?: { '1h'?: number }
  snow?: { '1h'?: number }
}

export interface HourlyForecastItem {
  dt: number
  temp: number
  feels_like: number
  pressure: number
  humidity: number
  dew_point: number
  uvi: number
  clouds: number
  visibility: number
  wind_speed: number
  wind_deg: number
  wind_gust?: number
  weather: WeatherCondition[]
  pop: number
  rain?: { '1h'?: number }
  snow?: { '1h'?: number }
}

export interface DailyForecastItem {
  dt: number
  sunrise: number
  sunset: number
  moonrise: number
  moonset: number
  moon_phase: number
  summary?: string
  temp: { day: number; min: number; max: number; night: number; eve: number; morn: number }
  feels_like: { day: number; night: number; eve: number; morn: number }
  pressure: number
  humidity: number
  dew_point: number
  wind_speed: number
  wind_deg: number
  wind_gust?: number
  weather: WeatherCondition[]
  clouds: number
  pop: number
  uvi: number
  rain?: number
  snow?: number
}

export interface OneCallResponse {
  lat: number
  lon: number
  timezone: string
  timezone_offset: number
  current: CurrentWeather
  hourly: HourlyForecastItem[]
  daily: DailyForecastItem[]
}

export interface CityWeatherSummary {
  id: string
  cityId: number
  name: string
  country: string
  coord: Coord
  temp: number
  feels_like: number
  condition: WeatherCondition
  humidity: number
  wind_speed: number
  updatedAt: number
}

export interface GeoCity {
  name: string
  local_names?: Record<string, string>
  lat: number
  lon: number
  country: string
  state?: string
}

// Free API: current weather response
export interface CurrentWeatherResponse {
  coord: Coord
  weather: WeatherCondition[]
  base: string
  main: {
    temp: number
    feels_like: number
    pressure: number
    humidity: number
    temp_min: number
    temp_max: number
    sea_level?: number
    grnd_level?: number
  }
  visibility: number
  wind: { speed: number; deg: number; gust?: number }
  clouds: { all: number }
  dt: number
  sys: { country: string; sunrise: number; sunset: number }
  timezone: number
  id: number
  name: string
  cod: number
}

// Free API: 5-day forecast list item (3-hour step)
export interface ForecastListItem {
  dt: number
  main: {
    temp: number
    feels_like: number
    pressure: number
    humidity: number
    temp_min: number
    temp_max: number
    sea_level?: number
    grnd_level?: number
  }
  weather: WeatherCondition[]
  clouds: { all: number }
  wind: { speed: number; deg: number; gust?: number }
  visibility: number
  pop: number
  rain?: { '3h': number }
  snow?: { '3h': number }
  sys: { pod: string }
  dt_txt: string
}

export interface Forecast5Response {
  cod: string
  message: number
  cnt: number
  list: ForecastListItem[]
  city: {
    id: number
    name: string
    coord: Coord
    country: string
    timezone: number
    sunrise: number
    sunset: number
  }
}
