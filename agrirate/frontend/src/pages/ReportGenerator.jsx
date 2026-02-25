import { useState } from 'react'
import api from '../api/axios'
import toast from 'react-hot-toast'

const MANDALS = ['','Atchampet','Bapatla','Chebrolu','Guntur','Macherla','Mangalagiri','Narasaraopet','Repalle','Sattenapalle','Tenali','Vinukonda']

export default function ReportGenerator() {
  const [type, setType]       = useState('summary')
  const [mandal, setMandal]   = useState('')
  const [from, setFrom]       = useState('2024-01-01')
  const [to, setTo]           = useState('2024-12-31')
  const [loading, setLoading] = useState(false)

  const exportPDF = async () => {
    setLoading(true)
    try {
      const res = await api.get('/export/pdf', { params: { type, mandal, from, to }, responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const a = document.createElement('a'); a.href = url
      a.download = `agrirate_guntur_${type}_${Date.now()}.pdf`; a.click()
      toast.success('PDF downloaded!')
    } catch { toast.error('PDF generation failed') }
    finally { setLoading(false) }
  }

  const exportCSV = async () => {
    try {
      const res = await api.get('/export/csv', { params: { mandal, from, to }, responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a'); a.href = url
      a.download = `agrirate_guntur_${Date.now()}.csv`; a.click()
      toast.success('CSV downloaded!')
    } catch { toast.error('CSV export failed') }
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white rounded-2xl p-7 border border-slate-100 shadow-sm space-y-5">
        <h2 className="text-xl font-black text-gray-900">Generate Report</h2>

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Report Type</label>
          <div className="grid grid-cols-3 gap-2">
            {[['summary','📊 Summary'],['detailed','📋 Detailed'],['alerts','🚨 Alerts Only']].map(([v,l]) => (
              <button key={v} onClick={() => setType(v)}
                className={`py-2.5 rounded-xl text-sm font-bold transition-all border-2 ${type === v ? 'border-purple-800 text-white' : 'border-gray-200 text-gray-600 hover:border-purple-300'}`}
                style={type === v ? { background: '#2d1b4e' } : {}}>
                {l}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Mandal Filter</label>
          <select value={mandal} onChange={e => setMandal(e.target.value)} className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-yellow-400">
            <option value="">All Mandals (Guntur District)</option>
            {MANDALS.filter(Boolean).map(m => <option key={m}>{m}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">From Date</label>
            <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-yellow-400" />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">To Date</label>
            <input type="date" value={to} onChange={e => setTo(e.target.value)} className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-yellow-400" />
          </div>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <p className="text-sm font-bold text-green-800 mb-2">📋 Guntur District Preview</p>
          <div className="text-xs text-green-700 space-y-1">
            <p>📍 State: Andhra Pradesh | District: Guntur</p>
            <p>📅 Period: {from} → {to}</p>
            {mandal && <p>🏘️ Mandal: {mandal}</p>}
            <p>📊 Type: {type.charAt(0).toUpperCase() + type.slice(1)} Report</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button onClick={exportPDF} disabled={loading}
            className="text-white font-bold py-3 rounded-xl transition-all disabled:opacity-70"
            style={{ background: 'linear-gradient(135deg,#4a2c7a,#166534)' }}>
            {loading ? '⏳ Generating...' : '📄 Export PDF'}
          </button>
          <button onClick={exportCSV}
            className="font-bold py-3 rounded-xl border-2 border-purple-800 text-purple-800 hover:bg-purple-50 transition-colors">
            📊 Export CSV
          </button>
        </div>
      </div>
    </div>
  )
}
