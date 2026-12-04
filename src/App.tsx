import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider'
import { LegalConsentProvider } from './context/LegalConsentContext'
import LegalPolicyHost from './components/LegalPolicyHost'
import Header from './components/Header'
import Footer from './components/Footer'
import SkipLink from './components/SkipLink'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Booking from './pages/Booking'

function App() {
  return (
    <AuthProvider>
      <LegalConsentProvider>
      <div className="page-wrapper">
        <SkipLink />
        <LegalPolicyHost />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Header />
                <Dashboard />
                <Footer />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reservas"
            element={
              <>
                <Header />
                <Booking />
                <Footer />
              </>
            }
          />
          <Route
            path="*"
            element={
              <>
                <Header />
                <Home />
                <Footer />
              </>
            }
          />
        </Routes>
      </div>
      </LegalConsentProvider>
    </AuthProvider>
  )
}

export default App