import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!username || !password) { toast.error('Please enter username and password'); return }
    setLoading(true)
    try {
      await login(username, password)
      toast.success('Welcome to AgriRate!')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'linear-gradient(135deg,#1a0a2e 0%,#2d1b4e 40%,#0d3320 100%)' }}>

      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-9">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-3xl mb-4 shadow-lg"
            style={{ background: 'linear-gradient(135deg,#f5c842,#f97316)' }}>🌾</div>
          <h1 className="text-2xl font-black text-gray-900">AgriRate</h1>
          <p className="text-gray-400 text-sm mt-1">Crop Price Monitoring Platform</p>
          <div className="inline-flex items-center gap-2 mt-3 px-3 py-1.5 rounded-lg text-xs font-bold"
            style={{ background: '#fff7ed', border: '1px solid #fed7aa', color: '#9a3412' }}>
            🏛️ Andhra Pradesh &nbsp;|&nbsp; 📍 Guntur District
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
              Username / వినియోగదారు పేరు
            </label>
            <input
              value={username} onChange={e => setUsername(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm outline-none transition-all focus:border-yellow-400"
              placeholder="e.g. admin" autoFocus
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
              Password / పాస్వర్డ్
            </label>
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm outline-none transition-all focus:border-yellow-400"
              placeholder="Enter password"
            />
          </div>

          <button type="submit" disabled={loading}
            className="w-full text-white font-bold py-3 rounded-xl transition-all disabled:opacity-70 mt-2"
            style={{ background: 'linear-gradient(135deg,#4a2c7a,#166534)' }}>
            {loading ? 'Logging in...' : 'Login to AgriRate →'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Don't have an account? 
            <button 
              onClick={() => navigate('/signup')}
              className="text-blue-600 hover:text-blue-700 font-bold ml-1"
            >
              Sign up here
            </button>
          </p>
        </div>

        <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
          <p className="text-xs font-bold text-gray-500 mb-2">Demo Credentials:</p>
          <div className="space-y-1 text-xs text-gray-600">
            <div>👑 Admin: <strong>admin</strong> / <strong>admin123</strong></div>
            <div>🧑‍💼 Officer: <strong>kpadma</strong> / <strong>officer123</strong></div>
            <div>🧑‍🌾 Volunteer: <strong>vravi</strong> / <strong>vol123</strong></div>
          </div>
        </div>
      </div>
    </div>
  )
}
