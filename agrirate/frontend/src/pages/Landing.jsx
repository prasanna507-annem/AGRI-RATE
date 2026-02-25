import { Link } from 'react-router-dom'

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

export default function Landing() {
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
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="rounded-2xl p-8 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg,#1a0a2e 0%,#4a2c7a 40%,#166534 100%)' }}>
        
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black mb-2">AgriRate</h1>
              <p className="text-white/80 text-lg mb-6">Andhra Pradesh MSP Compliance Monitoring System</p>
              <div className="flex gap-4">
                <Link 
                  to="/login"
                  className="bg-white text-green-700 px-6 py-3 rounded-xl font-bold hover:bg-green-50 transition-all"
                >
                  Login to System
                </Link>
                <Link 
                  to="/signup"
                  className="border-2 border-white text-white px-6 py-3 rounded-xl font-bold hover:bg-white/10 transition-all"
                >
                  Create Account
                </Link>
              </div>
            </div>
            <div className="text-right">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-2 shadow-lg"
                style={{ background: 'linear-gradient(135deg,#f5c842,#f97316)' }}>🌾</div>
              <div className="text-sm font-bold">Guntur District</div>
              <div className="text-xs text-white/60">Kharif 2024-25</div>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #f5c842 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #22c55e 0%, transparent 70%)' }} />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard icon="🏛️" value="40" label="Mandals Covered" />
        <StatCard icon="🌾" value="15" label="Crops Tracked" color="text-amber-600" />
        <StatCard icon="🏪" value="7" label="APMC Markets" color="text-blue-600" />
        <StatCard icon="📊" value="24/7" label="Monitoring" color="text-purple-600" />
      </div>

      {/* Features Grid */}
      <div>
        <h2 className="font-bold text-gray-800 mb-4 text-lg">Platform Features</h2>
        <div className="grid grid-cols-3 gap-4">
          {features.map((feature, index) => (
            <FeatureCard key={index} {...feature} />
          ))}
        </div>
      </div>

      {/* About Section */}
      <div className="bg-gradient-to-r from-slate-50 to-blue-50 rounded-2xl p-6 border border-slate-200">
        <h2 className="font-bold text-gray-800 mb-3">About AgriRate</h2>
        <p className="text-sm text-gray-600 leading-relaxed mb-4">
          AgriRate is a comprehensive monitoring system designed to ensure fair pricing for farmers in Andhra Pradesh. 
          Our platform tracks real-time crop prices across Guntur district and compares them against government-mandated 
          Minimum Support Prices (MSP), ensuring farmers receive fair compensation for their produce.
        </p>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-black text-green-600">100%</div>
            <div className="text-xs text-gray-500">MSP Compliance Goal</div>
          </div>
          <div>
            <div className="text-2xl font-black text-blue-600">24/7</div>
            <div className="text-xs text-gray-500">Price Monitoring</div>
          </div>
          <div>
            <div className="text-2xl font-black text-purple-600">Real-time</div>
            <div className="text-xs text-gray-500">Alert System</div>
          </div>
        </div>
      </div>

      {/* User Roles Section */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
        <h2 className="font-bold text-gray-800 mb-4">Who Uses AgriRate?</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-green-50 border border-green-200">
            <div className="text-2xl mb-2">🧑‍🌾</div>
            <h3 className="font-bold text-green-800 mb-1">Volunteer</h3>
            <p className="text-xs text-green-600">Village level workers who submit price reports from the field</p>
          </div>
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
            <div className="text-2xl mb-2">🧑‍💼</div>
            <h3 className="font-bold text-blue-800 mb-1">Officer</h3>
            <p className="text-xs text-blue-600">Agricultural officers who verify reports and manage alerts</p>
          </div>
          <div className="p-4 rounded-xl bg-purple-50 border border-purple-200">
            <div className="text-2xl mb-2">👑</div>
            <h3 className="font-bold text-purple-800 mb-1">Admin</h3>
            <p className="text-xs text-purple-600">District administrators with full system access</p>
          </div>
        </div>
      </div>
    </div>
  )
}
