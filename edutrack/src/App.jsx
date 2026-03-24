import { Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import NewSession from './pages/NewSession'
import ShareLinks from './pages/ShareLinks'
import ParentReport from './pages/ParentReport'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/new" element={<NewSession />} />
      <Route path="/share/:sessionId" element={<ShareLinks />} />
      <Route path="/report/:sessionId/:studentId" element={<ParentReport />} />
    </Routes>
  )
}
