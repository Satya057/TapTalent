import { useSelector, useDispatch } from 'react-redux'
import { Link } from 'react-router-dom'
import { setTempUnit } from '@/store/settingsSlice'
import type { RootState } from '@/store'
import type { TempUnit } from '@/types/weather'

export function Settings() {
  const unit = useSelector((s: RootState) => s.settings.tempUnit)
  const dispatch = useDispatch()

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold text-white mb-6">Settings</h1>
      <section className="rounded-2xl bg-sky-800/60 border border-sky-600/40 p-6">
        <h2 className="text-lg font-medium text-slate-200 mb-4">Temperature unit</h2>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => dispatch(setTempUnit('celsius' as TempUnit))}
            className={`px-4 py-2 rounded-xl border transition-colors ${
              unit === 'celsius'
                ? 'bg-sky-500 border-sky-400 text-white'
                : 'bg-sky-800/60 border-sky-600/40 text-slate-400 hover:border-sky-500'
            }`}
          >
            Celsius (°C)
          </button>
          <button
            type="button"
            onClick={() => dispatch(setTempUnit('fahrenheit' as TempUnit))}
            className={`px-4 py-2 rounded-xl border transition-colors ${
              unit === 'fahrenheit'
                ? 'bg-sky-500 border-sky-400 text-white'
                : 'bg-sky-800/60 border-sky-600/40 text-slate-400 hover:border-sky-500'
            }`}
          >
            Fahrenheit (°F)
          </button>
        </div>
        <p className="mt-3 text-sm text-slate-500">Or use the toggle in the header.</p>
      </section>
      <div className="mt-6">
        <Link
          to="/"
          className="text-sky-400 hover:text-sky-300 transition-colors inline-flex items-center gap-2"
        >
          ← Back to dashboard
        </Link>
      </div>
    </div>
  )
}
