import type { TempUnit } from '@/types/weather'

export function toFahrenheit(c: number): number {
  return (c * 9) / 5 + 32
}

export function formatTemp(temp: number, unit: TempUnit): string {
  const value = unit === 'fahrenheit' ? toFahrenheit(temp) : temp
  return `${Math.round(value)}°${unit === 'fahrenheit' ? 'F' : 'C'}`
}

export function formatTempShort(temp: number, unit: TempUnit): string {
  const value = unit === 'fahrenheit' ? toFahrenheit(temp) : temp
  return `${Math.round(value)}°`
}
