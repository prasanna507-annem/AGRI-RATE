import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/axios'

export default function SignUp() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'volunteer',
    phone: '',
    mandal: ''
  })
  const [loading, setLoading] = useState(false)

  const mandals = [
    'Guntur', 'Tenali', 'Bapatla', 'Narsaraopet', 'Vinukonda',
    'Macherla', 'Narasaraopet', 'Piduguralla', 'Sattenapalle', 'Chilakaluripet',
    'Tadikonda', 'Durgi', 'Rentachintala', 'Muppalla', 'Atchampet',
    'Krosuru', 'Amaravathi', 'Tadepalle', 'Pedakakani', 'Mangalagiri',
    'Tulluru', 'Duggirala', 'Ponnur', 'Chebrolu', 'Bhattiprolu',
    'Repalle', 'Kollipara', 'Kolluru', 'Nizampatnam', 'Karempudi',
    'Veldurthi', 'Ipur', 'Bellamkonda', 'Savalyapuram', 'Karampudi',
    'Gurazala', 'Macherla', 'Dachepalli', 'Karempudi', 'Pedanandipadu'
  ]

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validation
    if (!formData.fullName || !formData.username || !formData.email || !formData.password) {
      toast.error('Please fill all required fields')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters long')
      return
    }

    setLoading(true)
    try {
      const response = await api.post('/auth/register', {
        fullName: formData.fullName,
        username: formData.username,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        phone: formData.phone,
        mandal: formData.mandal
      })

      toast.success('Account created successfully! Please login.')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'linear-gradient(135deg,#1a0a2e 0%,#2d1b4e 40%,#0d3320 100%)' }}>

      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl p-9">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-3xl mb-4 shadow-lg"
            style={{ background: 'linear-gradient(135deg,#f5c842,#f97316)' }}>🌾</div>
          <h1 className="text-2xl font-black text-gray-900">Join AgriRate</h1>
          <p className="text-gray-400 text-sm mt-1">Create your account for MSP Monitoring</p>
          <div className="inline-flex items-center gap-2 mt-3 px-3 py-1.5 rounded-lg text-xs font-bold"
            style={{ background: '#fff7ed', border: '1px solid #fed7aa', color: '#9a3412' }}>
            🏛️ Andhra Pradesh &nbsp;|&nbsp; 📍 Guntur District
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Full Name / పూర్తి పేరు *
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm outline-none transition-all focus:border-yellow-400"
                placeholder="Enter your full name"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Username / వినియోగదారు పేరు *
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm outline-none transition-all focus:border-yellow-400"
                placeholder="Choose username"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Email / ఇమెయిల్ *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm outline-none transition-all focus:border-yellow-400"
                placeholder="your@email.com"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Phone / ఫోన్
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm outline-none transition-all focus:border-yellow-400"
                placeholder="+91 98765 43210"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Role / పాత్ర *
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm outline-none transition-all focus:border-yellow-400"
                required
              >
                <option value="volunteer">🧑‍🌾 Volunteer</option>
                <option value="officer">🧑‍💼 Officer</option>
                <option value="admin">👑 Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Mandal / మండలం
              </label>
              <select
                name="mandal"
                value={formData.mandal}
                onChange={handleChange}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm outline-none transition-all focus:border-yellow-400"
              >
                <option value="">Select Mandal</option>
                {mandals.map(mandal => (
                  <option key={mandal} value={mandal}>{mandal}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Password / పాస్వర్డ్ *
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm outline-none transition-all focus:border-yellow-400"
                placeholder="Min. 6 characters"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Confirm Password / పాస్వర్డ్ నిర్ధారించండి *
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm outline-none transition-all focus:border-yellow-400"
                placeholder="Re-enter password"
                required
              />
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
            <p className="text-xs font-bold text-gray-700 mb-2">📋 Account Types:</p>
            <div className="space-y-1 text-xs text-gray-600">
              <div>🧑‍🌾 <strong>Volunteer:</strong> Submit price reports and basic monitoring</div>
              <div>🧑‍💼 <strong>Officer:</strong> Review reports, manage alerts, generate reports</div>
              <div>👑 <strong>Admin:</strong> Full system access and user management</div>
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="w-full text-white font-bold py-3 rounded-xl transition-all disabled:opacity-70 mt-2"
            style={{ background: 'linear-gradient(135deg,#4a2c7a,#166534)' }}>
            {loading ? 'Creating Account...' : 'Create Account →'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Already have an account? 
            <button 
              onClick={() => navigate('/login')}
              className="text-blue-600 hover:text-blue-700 font-bold ml-1"
            >
              Login here
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
