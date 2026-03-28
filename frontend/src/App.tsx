import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import BOQEditor from './pages/BOQEditor'
import UnitRates from './pages/UnitRates'
import ProjectHistory from './pages/ProjectHistory'
import { Toaster } from 'react-hot-toast'
import './App.css'

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/boq/:projectId" element={<BOQEditor />} />
          <Route path="/unit-rates" element={<UnitRates />} />
          <Route path="/history" element={<ProjectHistory />} />
        </Routes>
      </Layout>
      <Toaster position="bottom-right" />
    </Router>
  )
}

export default App
