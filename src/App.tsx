import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider'
import { LegalConsentProvider } from './context/LegalConsentContext'
import LegalConsentBanner from './components/LegalConsentBanner'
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
import Contact from './pages/Contact'
import Help from './pages/Help'
import NotFound from './pages/NotFound'

function App() {
  return (
    <AuthProvider>
      <LegalConsentProvider>
      <div className="page-wrapper">
        <SkipLink />
        <LegalConsentBanner />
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
            path="/contato"
            element={
              <>
                <Header />
                <Contact />
                <Footer />
              </>
            }
          />
          <Route
            path="/ajuda"
            element={
              <>
                <Header />
                <Help />
                <Footer />
              </>
            }
          />
          <Route
            path="/"
            element={
              <>
                <Header />
                <Home />
                <Footer />
              </>
            }
          />
          <Route
            path="*"
            element={
              <>
                <Header />
                <NotFound />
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