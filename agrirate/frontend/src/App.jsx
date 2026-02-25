import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import Dashboard from './pages/Dashboard'
import Analytics from './pages/Analytics'
import PriceEntry from './pages/PriceEntry'
import Records from './pages/Records'
import Alerts from './pages/Alerts'
import MSPReference from './pages/MSPReference'
import MSPManagement from './pages/MSPManagement'
import ReportGenerator from './pages/ReportGenerator'
import UserManagement from './pages/UserManagement'

function Protected({ children, roles }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center">
          <div className="text-5xl mb-4">🌾</div>
          <p className="text-gray-500 font-semibold">Loading AgriRate...</p>
        </div>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  const { user, loading } = useAuth()

  // Wait for auth check before rendering anything
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center">
          <div className="text-5xl mb-4">🌾</div>
          <p className="text-gray-500 font-semibold">Loading AgriRate...</p>
        </div>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <Login />}
      />
      <Route
        path="/signup"
        element={user ? <Navigate to="/dashboard" replace /> : <SignUp />}
      />
      <Route path="/dashboard" element={<Protected><Layout /></Protected>}>
        <Route index element={<Dashboard />} />
        <Route path="analytics"
          element={<Protected roles={['admin','officer']}><Analytics /></Protected>} />
        <Route path="entry"
          element={<PriceEntry />} />
        <Route path="records"
          element={<Records />} />
        <Route path="alerts"
          element={<Protected roles={['admin','officer']}><Alerts /></Protected>} />
        <Route path="msp"
          element={<MSPReference />} />
        <Route path="msp-management"
          element={<Protected roles={['admin']}><MSPManagement /></Protected>} />
        <Route path="reports"
          element={<Protected roles={['admin','officer']}><ReportGenerator /></Protected>} />
        <Route path="users"
          element={<Protected roles={['admin']}><UserManagement /></Protected>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      </BrowserRouter>
    </AuthProvider>
  )
}