import { useState } from 'react'
import AuthModal from './components/AuthModal'
import Dashboard from './components/Dashboard'
import Feedback from './components/Feedback'
import FoodMap from './components/FoodMap'
import Footer from './components/Footer'
import Header from './components/Header'
import Hero from './components/Hero'
import Impact from './components/Impact'
import Problem from './components/Problem'
import ReportForm from './components/ReportForm'
import Team from './components/Team'
import { ToastProvider } from './components/Toast'
import { useHealth, useStats } from './hooks/useApiStatus'
import { AuthProvider } from './hooks/useAuth'

export default function App() {
  const apiState = useHealth()
  // `version` changes after any write, so the dashboard and stats refetch together.
  const { stats, error, version, refresh } = useStats()
  const [authOpen, setAuthOpen] = useState(false)
  const [trackedRecordId, setTrackedRecordId] = useState<number | null>(null)

  function trackOnMap(id: number) {
    setTrackedRecordId(id)
    document.getElementById('map')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <ToastProvider>
      <AuthProvider>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:shadow-lg"
        >
          Skip to main content
        </a>
        <Header apiState={apiState} onOpenAuth={() => setAuthOpen(true)} />
        <main id="main">
          <Hero stats={stats} error={error} />
          <Problem />
          <ReportForm onCreated={refresh} onTrack={trackOnMap} />
          <FoodMap
            version={version}
            selectedRecordId={trackedRecordId}
            onSelectRecord={setTrackedRecordId}
          />
          <Dashboard version={version} onChanged={refresh} onTrack={trackOnMap} />
          <Impact stats={stats} />
          <Team />
          <Feedback onSubmitted={refresh} />
        </main>
        <Footer />
        <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      </AuthProvider>
    </ToastProvider>
  )
}
