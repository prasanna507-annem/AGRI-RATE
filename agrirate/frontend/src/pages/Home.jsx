import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function FeatureCard({ icon, title, description, color = 'from-blue-500 to-purple-600' }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-lg transition-all">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 bg-gradient-to-r ${color}`}>
        {icon}
      </div>
      <h3 className="font-bold text-gray-800 mb-2">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  )
}

function StatCard({ icon, value, label, color = 'text-green-600' }) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="text-2xl">{icon}</div>
        <div>
          <div className={`text-2xl font-black ${color}`}>{value}</div>
          <div className="text-xs text-gray-500">{label}</div>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Auto-redirect to dashboard if user is logged in
  useEffect(() => {
    if (user && !loading) {
      console.log('User detected, redirecting to dashboard:', user)
      navigate('/dashboard')
    }
  }, [user, loading, navigate])

  // Show loading while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#1a0a2e 0%,#2d1b4e 40%,#0d3320 100%)' }}>
        <div className="text-center">
          <div className="text-5xl mb-4 text-white">🌾</div>
          <p className="text-white font-semibold">Loading AgriRate...</p>
        </div>
      </div>
    )
  }

  // If user is already logged in, show redirect message briefly
  if (user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#1a0a2e 0%,#2d1b4e 40%,#0d3320 100%)' }}>
        <div className="text-center">
          <div className="text-5xl mb-4 text-white">🌾</div>
          <p className="text-white font-semibold">Redirecting to dashboard...</p>
          <p className="text-white/60 text-sm mt-2">Welcome back, {user.fullName}!</p>
        </div>
      </div>
    )
  }

  const features = [
    {
      icon: '📊',
      title: 'Real-time Analytics',
      description: 'Monitor crop prices and MSP compliance across Guntur district with live data updates.',
      color: 'from-blue-500 to-purple-600'
    },
    {
      icon: '⚠️',
      title: 'Alert System',
      description: 'Get instant notifications when prices fall below MSP thresholds.',
      color: 'from-amber-500 to-orange-600'
    },
    {
      icon: '📋',
      title: 'Price Reporting',
      description: 'Submit and track crop price reports from various markets and buyers.',
      color: 'from-green-500 to-teal-600'
    },
    {
      icon: '🏛️',
      title: 'MSP Reference',
      description: 'Access complete Minimum Support Price database for all Kharif crops.',
      color: 'from-purple-500 to-pink-600'
    },
    {
      icon: '📄',
      title: 'Report Generation',
      description: 'Generate comprehensive compliance reports for officials and stakeholders.',
      color: 'from-indigo-500 to-blue-600'
    },
    {
      icon: '👥',
      title: 'User Management',
      description: 'Manage roles and permissions for admins, officers, and volunteers.',
      color: 'from-teal-500 to-green-600'
    }
  ]

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg,#1a0a2e 0%,#2d1b4e 40%,#0d3320 100%)' }}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-24 h-24 rounded-3xl mx-auto flex items-center justify-center text-5xl mb-6 shadow-2xl"
            style={{ background: 'linear-gradient(135deg,#f5c842,#f97316)' }}>🌾</div>
          <h1 className="text-5xl md:text-6xl font-black text-white mb-4">AgriRate</h1>
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto">
            Andhra Pradesh MSP Compliance Monitoring System
          </p>
          <div className="inline-flex items-center gap-3 px-6 py-3 rounded-xl text-lg font-bold mb-8"
            style={{ background: 'rgba(245,200,66,0.15)', border: '2px solid rgba(245,200,66,0.3)' }}>
            🏛️ Andhra Pradesh &nbsp;|&nbsp; 📍 Guntur District
          </div>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Link 
              to="/login"
              className="bg-white text-green-700 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-green-50 transition-all transform hover:scale-105 shadow-xl"
            >
              🚀 Login to System
            </Link>
            <Link 
              to="/signup"
              className="border-2 border-white text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-white hover:text-green-700 transition-all transform hover:scale-105"
            >
              ✨ Create Account
            </Link>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-black text-yellow-400">40</div>
            <div className="text-sm text-white/70">Mandals Covered</div>
          </div>
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-black text-green-400">15</div>
            <div className="text-sm text-white/70">Crops Tracked</div>
          </div>
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-black text-blue-400">7</div>
            <div className="text-sm text-white/70">APMC Markets</div>
          </div>
          <div className="text-center">
            <div className="text-3xl md:text-4xl font-black text-purple-400">24/7</div>
            <div className="text-sm text-white/70">Price Monitoring</div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-white text-center mb-8">Platform Features</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl mb-4 bg-gradient-to-r ${feature.color}`}>
                  {feature.icon}
                </div>
                <h3 className="font-bold text-white text-lg mb-2">{feature.title}</h3>
                <p className="text-white/80 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* User Roles Section */}
        <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 border border-white/20 mb-16">
          <h2 className="text-3xl font-bold text-white text-center mb-8">Who Uses AgriRate?</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-20 h-20 rounded-2xl mx-auto flex items-center justify-center text-3xl mb-4 bg-green-500/20 border border-green-400/30">
                🧑‍🌾
              </div>
              <h3 className="font-bold text-green-300 text-xl mb-2">Volunteer</h3>
              <p className="text-green-200/80 text-sm">Village level workers who submit price reports from the field</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 rounded-2xl mx-auto flex items-center justify-center text-3xl mb-4 bg-blue-500/20 border border-blue-400/30">
                🧑‍💼
              </div>
              <h3 className="font-bold text-blue-300 text-xl mb-2">Officer</h3>
              <p className="text-blue-200/80 text-sm">Agricultural officers who verify reports and manage alerts</p>
            </div>
            <div className="text-center">
              <div className="w-20 h-20 rounded-2xl mx-auto flex items-center justify-center text-3xl mb-4 bg-purple-500/20 border border-purple-400/30">
                👑
              </div>
              <h3 className="font-bold text-purple-300 text-xl mb-2">Admin</h3>
              <p className="text-purple-200/80 text-sm">District administrators with full system access</p>
            </div>
          </div>
        </div>

        {/* About Section */}
        <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 border border-white/20">
          <h2 className="text-3xl font-bold text-white text-center mb-6">About AgriRate</h2>
          <p className="text-lg text-white/90 leading-relaxed mb-8 text-center max-w-4xl mx-auto">
            AgriRate ensures fair pricing for farmers in Andhra Pradesh by tracking real-time crop prices 
            against government-mandated Minimum Support Prices (MSP) across Guntur district. Our comprehensive 
            monitoring system protects farmers from underpayment and provides valuable insights for agricultural policy.
          </p>
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-black text-green-400 mb-2">100%</div>
              <div className="text-white/70">MSP Compliance Goal</div>
            </div>
            <div>
              <div className="text-3xl font-black text-blue-400 mb-2">24/7</div>
              <div className="text-white/70">Price Monitoring</div>
            </div>
            <div>
              <div className="text-3xl font-black text-purple-400 mb-2">Real-time</div>
              <div className="text-white/70">Alert System</div>
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="text-center mt-16">
          <h2 className="text-2xl font-bold text-white mb-4">Ready to get started?</h2>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/login"
              className="bg-white text-green-700 px-6 py-3 rounded-xl font-bold hover:bg-green-50 transition-all"
            >
              Login Now
            </Link>
            <Link 
              to="/signup"
              className="border-2 border-white text-white px-6 py-3 rounded-xl font-bold hover:bg-white hover:text-green-700 transition-all"
            >
              Sign Up Free
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
