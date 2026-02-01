import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { SearchBar } from '@/components/SearchBar'
import { CityCard } from '@/components/CityCard'
import { fetchWeatherByCoords } from '@/store/weatherSlice'
import { useAppDispatch, type RootState } from '@/store'
import type { FavoriteCity } from '@/store/favoritesSlice'

const REFRESH_INTERVAL_MS = 60 * 1000 // 60s real-time

function isFavorite(fav: FavoriteCity, summary: { cityId: number; coord: { lat: number; lon: number } }) {
  if (fav.id === summary.cityId) return true
  return (
    Math.abs(fav.coord.lat - summary.coord.lat) < 0.02 &&
    Math.abs(fav.coord.lon - summary.coord.lon) < 0.02
  )
}

export function Dashboard() {
  const dispatch = useAppDispatch()
  const { byCityId, loading, error } = useSelector((s: RootState) => s.weather)
  const favorites = useSelector((s: RootState) => s.favorites.list)

  const summaries = Object.values(byCityId).map((x) => x.summary)

  useEffect(() => {
    favorites.forEach((fav) => {
      dispatch(
        fetchWeatherByCoords({
          lat: fav.coord.lat,
          lon: fav.coord.lon,
          cityName: fav.name,
          country: fav.country,
          cityId: fav.id || undefined,
        })
      )
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps -- load favorites once

  useEffect(() => {
    if (favorites.length === 0) return
    const interval = setInterval(() => {
      favorites.forEach((fav) => {
        dispatch(
          fetchWeatherByCoords({
            lat: fav.coord.lat,
            lon: fav.coord.lon,
            cityName: fav.name,
            country: fav.country,
            cityId: fav.id || undefined,
          })
        )
      })
    }, REFRESH_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [favorites, dispatch])

  if (favorites.length === 0 && summaries.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6">
          <SearchBar />
        </div>
        <div className="rounded-2xl border border-sky-600/40 bg-sky-800/30 border-dashed p-12 text-center text-slate-400">
          <p className="text-lg">Search for a city and add it to favorites to see your dashboard.</p>
          <p className="mt-2 text-sm">Your favorite cities will appear here with live weather.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <SearchBar />
      </div>
      {error && (
        <div className="mb-4 px-4 py-2 rounded-lg bg-red-900/30 border border-red-500/50 text-red-200 text-sm">
          {error}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {summaries.map((summary) => (
          <CityCard
            key={summary.id}
            summary={summary}
            isFavorite={favorites.some((f) => isFavorite(f, summary))}
          />
        ))}
      </div>
      {Object.keys(loading).some((k) => loading[k]) && (
        <p className="mt-4 text-sm text-slate-500">Updating…</p>
      )}
    </div>
  )
}
