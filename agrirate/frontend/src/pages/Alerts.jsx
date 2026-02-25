// ── ALERTS PAGE ──────────────────────────────────────────────────────────────
import { useState, useEffect } from 'react'
import api from '../api/axios'
import toast from 'react-hot-toast'

export function Alerts() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [sev, setSev]     = useState('')
  const [status, setStatus] = useState('')

  const fetch = async () => {
    setLoading(true)
    try {
      const res = await api.get('/alerts', { params: { severity: sev, status } })
      setAlerts(res.data.data)
    } catch { toast.error('Failed to load alerts') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetch() }, [sev, status])

  const updateStatus = async (id, newStatus) => {
    try {
      await api.patch(`/alerts/${id}`, { status: newStatus })
      setAlerts(a => a.map(x => x._id === id ? { ...x, status: newStatus } : x))
      toast.success('Alert updated')
    } catch { toast.error('Update failed') }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex gap-3">
        <select value={sev} onChange={e => setSev(e.target.value)} className="border-2 border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-yellow-400">
          <option value="">Severity: All</option>
          <option value="critical">🚨 Critical (&lt;85% MSP)</option>
          <option value="warning">⚠️ Warning (85-95% MSP)</option>
        </select>
        <select value={status} onChange={e => setStatus(e.target.value)} className="border-2 border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-yellow-400">
          <option value="">Status: All</option>
          <option value="new">New</option>
          <option value="acknowledged">Acknowledged</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {loading ? <div className="text-center py-12 text-gray-400"><div className="text-4xl mb-3">⏳</div>Loading alerts...</div> :
       alerts.length === 0 ? <div className="text-center py-16 bg-white rounded-2xl border border-slate-100"><div className="text-5xl mb-3">✅</div><p className="text-gray-400 font-medium">No alerts match the filters</p></div> :
       alerts.map(a => (
        <div key={a._id} className={`bg-white rounded-2xl p-5 border-l-4 shadow-sm flex items-center justify-between ${a.severity === 'critical' ? 'border-red-500' : 'border-amber-400'}`}>
          <div className="flex items-center gap-4">
            <span className={`w-3 h-3 rounded-full ${a.severity === 'critical' ? 'bg-red-500' : 'bg-amber-400'}`} />
            <div>
              <p className="font-bold text-gray-900">{a.farmerName} — {a.crop} <span className="bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded ml-1">{a.mandal}</span></p>
              <p className="text-sm text-gray-500 mt-1">
                Received: <strong className="text-red-600">₹{a.actualPrice?.toLocaleString('en-IN')}</strong> &nbsp;|&nbsp;
                MSP: <strong>₹{a.mspPrice?.toLocaleString('en-IN')}</strong>
                <span className="text-red-600 font-black ml-2">(-{a.discrepancyPercent}%)</span>
                &nbsp;·&nbsp; {new Date(a.createdAt).toLocaleDateString('en-IN')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${a.severity === 'critical' ? 'bg-red-100 text-red-700 border-red-200' : 'bg-amber-100 text-amber-700 border-amber-200'}`}>{a.severity}</span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${a.status === 'new' ? 'bg-blue-100 text-blue-700 border-blue-200' : a.status === 'acknowledged' ? 'bg-purple-100 text-purple-700 border-purple-200' : 'bg-green-100 text-green-700 border-green-200'}`}>{a.status}</span>
            <select value={a.status} onChange={e => updateStatus(a._id, e.target.value)}
              className="text-xs border-2 border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-yellow-400">
              <option value="new">New</option>
              <option value="acknowledged">Acknowledge</option>
              <option value="resolved">Resolve</option>
            </select>
          </div>
        </div>
      ))}
    </div>
  )
}

export default Alerts
