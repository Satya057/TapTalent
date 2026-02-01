/**
 * Map WMO Weather interpretation codes (Open-Meteo) to OpenWeatherMap icon names
 * so we can keep using the same icon URLs. Uses "d" (day) as default.
 * @see https://open-meteo.com/en/docs#weathervariables
 */
const WMO_TO_OWM_ICON: Record<number, string> = {
  0: '01d',
  1: '02d',
  2: '03d',
  3: '04d',
  45: '50d',
  48: '50d',
  51: '09d',
  53: '09d',
  55: '09d',
  56: '09d',
  57: '09d',
  61: '10d',
  63: '10d',
  65: '10d',
  66: '10d',
  67: '10d',
  71: '13d',
  73: '13d',
  75: '13d',
  77: '13d',
  80: '09d',
  81: '09d',
  82: '09d',
  85: '13d',
  86: '13d',
  95: '11d',
  96: '11d',
  99: '11d',
}

export function wmoToIcon(code: number): string {
  return WMO_TO_OWM_ICON[code] ?? '01d'
}

export function wmoToCondition(code: number): { id: number; main: string; description: string; icon: string } {
  const icon = wmoToIcon(code)
  const descriptions: Record<number, string> = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Foggy',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    71: 'Slight snow',
    73: 'Moderate snow',
    75: 'Heavy snow',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with hail',
    99: 'Thunderstorm with heavy hail',
  }
  const main = code >= 95 ? 'Thunderstorm' : code >= 80 ? 'Rain' : code >= 71 ? 'Snow' : code >= 51 ? 'Drizzle' : code >= 45 ? 'Fog' : 'Clouds'
  return {
    id: code,
    main,
    description: descriptions[code] ?? 'Unknown',
    icon,
  }
}
