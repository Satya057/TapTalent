import { useState, useRef, useEffect } from 'react'
import { searchCities } from '@/services/weatherApi'
import { fetchWeatherByCoords } from '@/store/weatherSlice'
import { addFavorite } from '@/store/favoritesSlice'
import { useAppDispatch } from '@/store'
import type { GeoCity } from '@/types/weather'

export function SearchBar() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GeoCity[]>([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()
  const wrapperRef = useRef<HTMLDivElement>(null)

  const dispatch = useAppDispatch()

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      setOpen(false)
      return
    }
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setLoading(true)
      try {
        const list = await searchCities(query)
        setResults(list)
        setOpen(true)
      } catch {
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 300)
    return () => clearTimeout(debounceRef.current)
  }, [query])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectCity = (city: GeoCity) => {
    const coordId = Math.abs((city.lat * 1e4 + city.lon * 1e4) | 0)
    dispatch(
      fetchWeatherByCoords({
        lat: city.lat,
        lon: city.lon,
        cityName: city.name,
        country: city.country,
        cityId: coordId,
      })
    )
    dispatch(
      addFavorite({
        id: coordId,
        name: city.name,
        country: city.country,
        coord: { lat: city.lat, lon: city.lon },
      })
    )
    setQuery('')
    setResults([])
    setOpen(false)
  }

  return (
    <div className="relative w-full max-w-md" ref={wrapperRef}>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query && setOpen(true)}
          placeholder="Search city..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-sky-800/60 border border-sky-600/40 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500"
        />
        {loading && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2">
            <svg className="animate-spin w-5 h-5 text-sky-400" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </span>
        )}
      </div>
      {open && results.length > 0 && (
        <ul className="absolute top-full left-0 right-0 mt-1 py-2 rounded-xl bg-sky-800 border border-sky-600/40 shadow-xl z-50 max-h-64 overflow-auto">
          {results.map((city) => (
            <li key={`${city.lat}-${city.lon}`}>
              <button
                type="button"
                onClick={() => selectCity(city)}
                className="w-full px-4 py-2.5 text-left text-slate-200 hover:bg-sky-700/60 transition-colors flex justify-between"
              >
                <span>{city.name}</span>
                <span className="text-slate-500 text-sm">{city.country}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
