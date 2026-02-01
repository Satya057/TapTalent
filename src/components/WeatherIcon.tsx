import { getIconUrl } from '@/services/weatherApi'

interface WeatherIconProps {
  icon: string
  alt?: string
  size?: '2x' | '4x'
  className?: string
}

export function WeatherIcon({ icon, alt = 'Weather', size = '2x', className = '' }: WeatherIconProps) {
  return (
    <img
      src={getIconUrl(icon, size)}
      alt={alt}
      className={`inline-block ${size === '4x' ? 'w-16 h-16' : 'w-12 h-12'} ${className}`}
      loading="lazy"
    />
  )
}
