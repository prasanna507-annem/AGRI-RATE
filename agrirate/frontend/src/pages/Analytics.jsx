import { useState, useEffect } from 'react'
import { Bar, Line } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend } from 'chart.js'
import api from '../api/axios'
import toast from 'react-hot-toast'

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend)

export default function Analytics() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/reports/stats').then(r => setStats(r.data.data))
  }, [])

  const months = ['Jan','Feb','Mar','Apr','May','Jun']
  const monthly = stats?.monthly || []
  const counts = months.map((_, i) => monthly[i]?.count || Math.round(10 + Math.random() * 20))

  const barData = {
    labels: months,
    datasets: [{ label: 'Reports', data: counts, backgroundColor: '#4a2c7a', borderRadius: 6 }]
  }

  const mandals = ['Tenali','Narasaraopet','Sattenapalle','Macherla','Bapatla','Repalle','Tadepalle','Guntur']
  const compliance = mandals.map(() => Math.round(55 + Math.random() * 40))

  const hBarData = {
    labels: mandals,
    datasets: [{ label: 'Compliance %', data: compliance, backgroundColor: compliance.map(v => v >= 80 ? '#166534' : v >= 65 ? '#f59e0b' : '#ef4444'), borderRadius: 5 }]
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4">📊 Monthly Report Volume — Guntur</h3>
          <div style={{ height: 220 }}>
            <Bar data={barData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4">📍 Mandal-wise MSP Compliance</h3>
          <div style={{ height: 220 }}>
            <Bar data={hBarData} options={{ indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { max: 100 } } }} />
          </div>
        </div>
      </div>
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-1">Total Reports: <span className="text-purple-800">{stats?.total || 0}</span> &nbsp;·&nbsp; Below MSP: <span className="text-amber-600">{stats?.belowMSP || 0}</span> &nbsp;·&nbsp; Critical: <span className="text-red-600">{stats?.critical || 0}</span></h3>
        <p className="text-xs text-gray-400">Guntur District, Andhra Pradesh — 2024-25</p>
      </div>
    </div>
  )
}
