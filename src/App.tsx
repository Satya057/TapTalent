import { Routes, Route } from 'react-router-dom'
import { Header } from './components/Header'
import { Dashboard } from './pages/Dashboard'
import { CityDetail } from './pages/CityDetail'
import { Settings } from './pages/Settings'

export default function App() {
  return (
    <div className="min-h-screen bg-sky-950">
      <Header />
      <main className="pb-12">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/city/:cityName" element={<CityDetail />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  )
}
