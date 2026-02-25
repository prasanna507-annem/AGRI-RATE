import { useState, useEffect } from 'react'
import { Line, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend } from 'chart.js'
import api from '../api/axios'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend)

function StatCard({ icon, value, label, sub, color = 'text-green-800' }) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
      <div className="text-2xl mb-3">{icon}</div>
      <div className={`text-3xl font-black ${color}`}>{value}</div>
      <div className="text-sm font-semibold text-gray-700 mt-1">{label}</div>
      {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
    </div>
  )
}

function Badge({ type, children }) {
  const s = {
    critical: 'bg-red-100 text-red-700 border border-red-200',
    warning:  'bg-amber-100 text-amber-700 border border-amber-200',
    new:      'bg-blue-100 text-blue-700 border border-blue-200',
    acknowledged: 'bg-purple-100 text-purple-700 border border-purple-200',
    resolved: 'bg-green-100 text-green-700 border border-green-200',
  }
  return <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${s[type] || 'bg-gray-100 text-gray-600'}`}>{children}</span>
}

export default function Dashboard() {
  const [stats, setStats]     = useState(null)
  const [alerts, setAlerts]   = useState([])
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Get current year for display
  const currentYear = new Date().getFullYear()
  const yearString = `${currentYear}-${currentYear + 1}`

  useEffect(() => {
    Promise.all([
      api.get('/reports/stats'),
      api.get('/alerts?limit=5'),
      api.get('/reports?limit=5'),
    ]).then(([s, a, r]) => {
      setStats(s.data.data)
      setAlerts(a.data.data)
      setReports(r.data.data)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="text-4xl mb-3">🌾</div>
        <p className="text-gray-400 font-medium">Loading dashboard...</p>
      </div>
    </div>
  )

  const trendData = {
    labels: ['Jan','Feb','Mar','Apr','May','Jun'],
    datasets: [
      { label: 'Reports', data: stats?.monthly?.map(m => m.count) || [12,18,15,22,19,25], borderColor: '#166534', borderWidth: 2.5, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#166534' },
    ]
  }

  const buyerData = {
    labels: ['APMC Guntur','APMC Tenali','Private','FPO','ITC','Direct'],
    datasets: [{ data: [30,20,22,14,8,6], backgroundColor: ['#1a0a2e','#4a2c7a','#166534','#22c55e','#f5c842','#f97316'], borderWidth: 0 }]
  }

  return (
    <div className="space-y-5">
      {/* AP Banner */}
      <div className="rounded-2xl p-5 flex items-center justify-between text-white"
        style={{ background: 'linear-gradient(90deg,#1a0a2e,#4a2c7a,#166534)' }}>
        <div>
          <h2 className="text-lg font-black">🌾 Guntur District — Kharif Season {yearString}</h2>
          <p className="text-white/60 text-sm mt-1">Andhra Pradesh MSP Compliance Monitoring · 40 Mandals</p>
        </div>
        <div className="flex gap-6 text-center">
          {[['40','Mandals'],['15','Crops'],['7','APMCs']].map(([v,l]) => (
            <div key={l}><div className="text-2xl font-black text-yellow-400">{v}</div><div className="text-xs text-white/50">{l}</div></div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard icon="📋" value={stats?.total || 0} label="Total Reports" sub={`Guntur District ${yearString}`} />
        <StatCard icon="⚠️" value={stats?.belowMSP || 0} label="Below MSP" sub="Warning + Critical" color="text-amber-600" />
        <StatCard icon="🚨" value={stats?.critical || 0} label="Critical Alerts" sub="< 85% of MSP" color="text-red-600" />
        <StatCard icon="✅" value={stats?.verified || 0} label="Verified Reports" sub="Officer verified" color="text-blue-700" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4">📈 Monthly Report Trend</h3>
          <div style={{ height: 200 }}>
            <Line data={trendData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4">🏪 Buyer Distribution</h3>
          <div style={{ height: 200 }}>
            <Doughnut data={buyerData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { font: { size: 10 }, boxWidth: 10 } } }, cutout: '60%' }} />
          </div>
        </div>
      </div>

      {/* Recent Alerts + Reports */}
      <div className="grid grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4">🔔 Recent Alerts</h3>
          <div className="space-y-2">
            {alerts.length === 0 && <p className="text-gray-400 text-sm text-center py-4">No alerts found</p>}
            {alerts.map(a => (
              <div key={a._id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <div className="flex items-center gap-3">
                  <span className={`w-2 h-2 rounded-full ${a.severity === 'critical' ? 'bg-red-500' : 'bg-amber-400'}`} />
                  <div>
                    <p className="text-sm font-bold text-gray-800">{a.farmerName} — {a.crop}</p>
                    <p className="text-xs text-gray-400">{a.mandal} · ₹{a.actualPrice} vs ₹{a.mspPrice} MSP</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Badge type={a.severity}>{a.severity}</Badge>
                  <Badge type={a.status}>{a.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4">📋 Latest Reports</h3>
          <div className="space-y-2">
            {reports.length === 0 && <p className="text-gray-400 text-sm text-center py-4">No reports found</p>}
            {reports.map(r => (
              <div key={r._id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                <div>
                  <p className="text-sm font-bold text-gray-800">{r.farmerName}</p>
                  <p className="text-xs text-gray-400">{r.mandal} · {r.crop}</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-black ${r.compliance === 'critical' ? 'text-red-600' : r.compliance === 'warning' ? 'text-amber-600' : 'text-green-700'}`}>
                    ₹{r.priceReceived?.toLocaleString('en-IN')}
                  </p>
                  <p className="text-xs text-gray-400">MSP ₹{r.mspPrice?.toLocaleString('en-IN')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
