import { useState } from 'react'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import ExploreMap from './pages/ExploreMap'
import ReportIssue from './pages/ReportIssue'
import Dashboard from './pages/Dashboard'
import Admin from './pages/Admin'

export default function App() {
  const [page, setPage] = useState('home')

  let content = null
  switch (page) {
    case 'explore':
      content = <ExploreMap />
      break
    case 'report':
      content = <ReportIssue onNavigate={setPage} />
      break
    case 'dashboard':
      content = <Dashboard />
      break
    case 'admin':
      content = <Admin />
      break
    default:
      content = <Landing onNavigate={setPage} />
  }

  return (
    <Layout page={page} onNavigate={setPage}>
      {content}
    </Layout>
  )
}
