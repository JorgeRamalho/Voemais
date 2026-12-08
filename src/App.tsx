import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider'
import { LegalConsentProvider } from './context/LegalConsentContext'
import LegalConsentBanner from './components/LegalConsentBanner'
import LegalPolicyHost from './components/LegalPolicyHost'
import Header from './components/Header'
import Footer from './components/Footer'
import SkipLink from './components/SkipLink'
import ScrollToTop from './components/ScrollToTop'
import ProtectedRoute from './components/ProtectedRoute'
const Home = lazy(() => import('./pages/Home'))
const Login = lazy(() => import('./pages/Login'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))
const Register = lazy(() => import('./pages/Register'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const DashboardActivity = lazy(() => import('./pages/DashboardActivity'))
const Booking = lazy(() => import('./pages/Booking'))
const Contact = lazy(() => import('./pages/Contact'))
const Help = lazy(() => import('./pages/Help'))
const About = lazy(() => import('./pages/About'))
const NotFound = lazy(() => import('./pages/NotFound'))

function PageFallback() {
  return (
    <div className="page-loading" role="status" aria-live="polite">
      Carregando…
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <LegalConsentProvider>
        <div className="page-wrapper">
          <ScrollToTop />
          <SkipLink />
          <LegalConsentBanner />
          <LegalPolicyHost />
          <Suspense fallback={<PageFallback />}>
            <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/redefinir-senha" element={<ResetPassword />} />
          <Route path="/cadastro" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <>
                  <Header />
                  <Dashboard />
                  <Footer />
                </>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/atividade"
            element={
              <ProtectedRoute>
                <>
                  <Header />
                  <DashboardActivity />
                  <Footer />
                </>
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
            path="/sobre"
            element={
              <>
                <Header />
                <About />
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
          </Suspense>
        </div>
      </LegalConsentProvider>
    </AuthProvider>
  )
}

export default App