import { useParams, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from 'recharts'
import { WeatherIcon } from '@/components/WeatherIcon'
import { formatTemp, formatTempShort } from '@/utils/temp'
import type { RootState } from '@/store'

function formatHour(ts: number) {
  return new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function formatDay(ts: number) {
  return new Date(ts * 1000).toLocaleDateString([], { weekday: 'short' })
}

export function CityDetail() {
  const { cityName } = useParams<{ cityName: string }>()
  const navigate = useNavigate()
  const unit = useSelector((s: RootState) => s.settings.tempUnit)
  const { byCityId, detailedCityId } = useSelector((s: RootState) => s.weather)

  const cityId = Object.keys(byCityId).find(
    (id) => decodeURIComponent(byCityId[id].summary.name) === decodeURIComponent(cityName || '')
  ) ?? detailedCityId
  const entry = cityId ? byCityId[cityId] : null
  const data = entry?.oneCall
  const summary = entry?.summary

  if (!data || !summary) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 text-center text-slate-400">
        <p>City not found or data not loaded.</p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-4 text-sky-400 hover:text-sky-300"
        >
          Back to dashboard
        </button>
      </div>
    )
  }

  const current = data.current
  const hourly = data.hourly.slice(0, 24)
  const daily = data.daily.slice(0, 7)

  const tempChartData = hourly.map((h) => ({
    time: formatHour(h.dt),
    temp: unit === 'fahrenheit' ? (h.temp * 9) / 5 + 32 : Math.round(h.temp),
    label: formatTemp(h.temp, unit),
  }))

  const dailyTempData = daily.map((d) => ({
    day: formatDay(d.dt),
    min: unit === 'fahrenheit' ? (d.temp.min * 9) / 5 + 32 : Math.round(d.temp.min),
    max: unit === 'fahrenheit' ? (d.temp.max * 9) / 5 + 32 : Math.round(d.temp.max),
  }))

  const precipData = hourly.slice(0, 12).map((h) => ({
    time: formatHour(h.dt),
    pop: Math.round((h.pop ?? 0) * 100),
    rain: (h.rain?.['1h'] ?? 0) * 10,
  }))

  const windDir = (deg: number) => {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
    return dirs[Math.round(deg / 45) % 8]
  }
  const windChartData = hourly.slice(0, 12).map((h) => ({
    time: formatHour(h.dt),
    speed: h.wind_speed,
    direction: windDir(h.wind_deg),
  }))

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <button
        type="button"
        onClick={() => navigate('/')}
        className="mb-4 text-sky-400 hover:text-sky-300 inline-flex items-center gap-2 transition-colors"
      >
        ← Back to dashboard
      </button>

      <header className="rounded-2xl bg-sky-800/60 border border-sky-600/40 p-6 mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <WeatherIcon icon={current.weather[0].icon} size="4x" />
          <div>
            <h1 className="text-2xl font-bold text-white">{summary.name}, {summary.country}</h1>
            <p className="text-4xl font-bold text-white mt-1">{formatTemp(current.temp, unit)}</p>
            <p className="text-slate-400 capitalize">{current.weather[0].description}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 text-sm">
          <div className="bg-sky-900/40 rounded-xl p-3">
            <p className="text-slate-500">Pressure</p>
            <p className="text-white font-medium">{current.pressure} hPa</p>
          </div>
          <div className="bg-sky-900/40 rounded-xl p-3">
            <p className="text-slate-500">Dew point</p>
            <p className="text-white font-medium">
              {current.dew_point != null ? formatTemp(current.dew_point, unit) : '—'}
            </p>
          </div>
          <div className="bg-sky-900/40 rounded-xl p-3">
            <p className="text-slate-500">UV index</p>
            <p className="text-white font-medium">{current.uvi ?? '—'}</p>
          </div>
          <div className="bg-sky-900/40 rounded-xl p-3">
            <p className="text-slate-500">Humidity</p>
            <p className="text-white font-medium">{current.humidity}%</p>
          </div>
        </div>
      </header>

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">5–7 day forecast</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {daily.map((d) => (
            <div
              key={d.dt}
              className="rounded-xl bg-sky-800/60 border border-sky-600/40 p-4 text-center"
            >
              <p className="text-slate-400 text-sm">{formatDay(d.dt)}</p>
              <WeatherIcon icon={d.weather[0].icon} className="my-2 mx-auto" />
              <p className="text-white font-medium">{formatTempShort(d.temp.max, unit)}</p>
              <p className="text-slate-500 text-sm">{formatTempShort(d.temp.min, unit)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">Hour-by-hour</h2>
        <div className="overflow-x-auto flex gap-3 pb-2">
          {hourly.slice(0, 24).map((h) => (
            <div
              key={h.dt}
              className="flex-shrink-0 w-20 rounded-xl bg-sky-800/60 border border-sky-600/40 p-3 text-center"
            >
              <p className="text-slate-400 text-xs">{formatHour(h.dt)}</p>
              <WeatherIcon icon={h.weather[0].icon} size="2x" className="my-1" />
              <p className="text-white font-medium text-sm">{formatTempShort(h.temp, unit)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">Temperature trend (24h)</h2>
        <div className="h-64 rounded-2xl bg-sky-800/60 border border-sky-600/40 p-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={tempChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{ background: '#0f2744', border: '1px solid #334155', borderRadius: 8 }}
                labelStyle={{ color: '#f8fafc' }}
                formatter={(value: number) => [`${value}°`, 'Temp']}
              />
              <Line type="monotone" dataKey="temp" stroke="#38bdf8" strokeWidth={2} dot={{ fill: '#38bdf8' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">Daily min/max</h2>
        <div className="h-64 rounded-2xl bg-sky-800/60 border border-sky-600/40 p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailyTempData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{ background: '#0f2744', border: '1px solid #334155', borderRadius: 8 }}
              />
              <Legend />
              <Bar dataKey="max" fill="#38bdf8" name="Max" radius={[4, 4, 0, 0]} />
              <Bar dataKey="min" fill="#64748b" name="Min" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">Precipitation chance (next 12h)</h2>
        <div className="h-48 rounded-2xl bg-sky-800/60 border border-sky-600/40 p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={precipData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} unit="%" />
              <Tooltip
                contentStyle={{ background: '#0f2744', border: '1px solid #334155', borderRadius: 8 }}
                formatter={(value: number) => [`${value}%`, 'Chance']}
              />
              <Bar dataKey="pop" fill="#0ea5e9" name="Precip %" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">Wind speed (next 12h)</h2>
        <div className="h-64 rounded-2xl bg-sky-800/60 border border-sky-600/40 p-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={windChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{ background: '#0f2744', border: '1px solid #334155', borderRadius: 8 }}
                formatter={(value: number, _name: string, item: { payload?: { direction?: string } }) => [
                  `${value} m/s${item?.payload?.direction ? ` (${item.payload.direction})` : ''}`,
                  'Wind',
                ]}
              />
              <Line type="monotone" dataKey="speed" stroke="#22c55e" strokeWidth={2} name="Wind (m/s)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  )
}
