import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { WeatherIcon } from './WeatherIcon'
import { formatTempShort } from '@/utils/temp'
import type { CityWeatherSummary } from '@/types/weather'
import { setDetailedCity } from '@/store/weatherSlice'
import { toggleFavorite } from '@/store/favoritesSlice'
import type { FavoriteCity } from '@/store/favoritesSlice'
import type { RootState } from '@/store'

interface CityCardProps {
  summary: CityWeatherSummary
  isFavorite: boolean
}

export function CityCard({ summary, isFavorite }: CityCardProps) {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const unit = useSelector((s: RootState) => s.settings.tempUnit)

  const handleClick = () => {
    dispatch(setDetailedCity(summary.id))
    navigate(`/city/${encodeURIComponent(summary.name)}`)
  }

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation()
    const fav: FavoriteCity = {
      id: summary.cityId || Number(summary.id) || 0,
      name: summary.name,
      country: summary.country,
      coord: summary.coord,
    }
    dispatch(toggleFavorite(fav))
  }

  return (
    <article
      onClick={handleClick}
      className="bg-sky-800/60 backdrop-blur border border-sky-600/40 rounded-2xl p-5 cursor-pointer hover:border-sky-500/60 hover:bg-sky-800/80 transition-all duration-200 animate-fade-in shadow-lg hover:shadow-xl"
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-semibold text-slate-100">{summary.name}</h3>
          <p className="text-sm text-slate-400">{summary.country}</p>
        </div>
        <button
          onClick={handleFavorite}
          className="p-1.5 rounded-full hover:bg-sky-600/40 transition-colors"
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <svg
            className={`w-5 h-5 ${isFavorite ? 'fill-amber-400 text-amber-400' : 'text-slate-400 fill-none'}`}
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
          </svg>
        </button>
      </div>
      <div className="flex items-center gap-3 mt-4">
        <WeatherIcon icon={summary.condition.icon} size="4x" />
        <div>
          <p className="text-3xl font-bold text-white">{formatTempShort(summary.temp, unit)}</p>
          <p className="text-sm text-slate-400">Feels like {formatTempShort(summary.feels_like, unit)}</p>
        </div>
      </div>
      <div className="flex gap-4 mt-3 text-sm text-slate-400">
        <span>Humidity {summary.humidity}%</span>
        <span>Wind {summary.wind_speed} m/s</span>
      </div>
    </article>
  )
}
