import { Link } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { toggleTempUnit } from '@/store/settingsSlice'
import type { RootState } from '@/store'

export function Header() {
  const unit = useSelector((s: RootState) => s.settings.tempUnit)
  const dispatch = useDispatch()

  return (
    <header className="sticky top-0 z-40 border-b border-sky-700/50 bg-sky-950/80 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="text-xl font-semibold text-white hover:text-sky-300 transition-colors">
          Weather Analytics
        </Link>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => dispatch(toggleTempUnit())}
            className="px-3 py-1.5 rounded-lg bg-sky-800/60 border border-sky-600/40 text-sm text-slate-200 hover:bg-sky-700/60 transition-colors"
            title="Toggle °C / °F"
          >
            °{unit === 'celsius' ? 'C' : 'F'}
          </button>
          <Link
            to="/settings"
            className="p-2 rounded-lg hover:bg-sky-800/60 transition-colors text-slate-400 hover:text-white"
            aria-label="Settings"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  )
}
