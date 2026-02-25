import { useState, useEffect, useCallback } from 'react'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const MANDALS = ['','Atchampet','Bapatla','Chebrolu','Chilakaluripet','Guntur','Macherla','Mangalagiri','Narasaraopet','Repalle','Sattenapalle','Tadepalle','Tenali','Thulluru','Vinukonda']

function Badge({ type, children }) {
  const s = { critical:'bg-red-100 text-red-700', warning:'bg-amber-100 text-amber-700', compliant:'bg-green-100 text-green-700', verified:'bg-blue-100 text-blue-700' }
  return <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${s[type]||'bg-gray-100 text-gray-600'}`}>{children}</span>
}

export default function Records() {
  const { user } = useAuth()
  const [reports, setReports]     = useState([])
  const [pagination, setPagination] = useState({ total: 0, pages: 1 })
  const [page, setPage]           = useState(1)
  const [loading, setLoading]     = useState(true)
  const [filters, setFilters]     = useState({ search: '', crop: '', mandal: '', compliance: '' })

  const fetchReports = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 10, ...filters }
      const res = await api.get('/reports', { params })
      setReports(res.data.data)
      setPagination(res.data.pagination)
    } catch { toast.error('Failed to load reports') }
    finally { setLoading(false) }
  }, [page, filters])

  useEffect(() => { fetchReports() }, [fetchReports])

  const handleVerify = async (id) => {
    try {
      await api.patch(`/reports/verify/${id}`)
      toast.success('Report verified!')
      fetchReports()
    } catch { toast.error('Verification failed') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this report?')) return
    try {
      await api.delete(`/reports/${id}`)
      toast.success('Report deleted')
      fetchReports()
    } catch { toast.error('Delete failed') }
  }

  const handleExportCSV = async () => {
    try {
      const res = await api.get('/export/csv', { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a'); a.href = url
      a.download = `guntur_agrirate_${Date.now()}.csv`; a.click()
      toast.success('CSV downloaded!')
    } catch { toast.error('Export failed') }
  }

  const setFilter = (k, v) => { setFilters(f => ({ ...f, [k]: v })); setPage(1) }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-wrap gap-3">
        <input value={filters.search} onChange={e => setFilter('search', e.target.value)}
          placeholder="Search farmer / village / mandal..."
          className="flex-1 min-w-40 border-2 border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-yellow-400 transition-colors" />
        <select value={filters.mandal} onChange={e => setFilter('mandal', e.target.value)}
          className="border-2 border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-yellow-400">
          <option value="">Mandal: All</option>
          {MANDALS.filter(Boolean).map(m => <option key={m}>{m}</option>)}
        </select>
        <select value={filters.compliance} onChange={e => setFilter('compliance', e.target.value)}
          className="border-2 border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-yellow-400">
          <option value="">Compliance: All</option>
          <option value="compliant">✅ Compliant</option>
          <option value="warning">⚠️ Warning</option>
          <option value="critical">🚨 Critical</option>
        </select>
        <button onClick={handleExportCSV}
          className="px-4 py-2 rounded-xl text-sm font-bold text-white transition-all"
          style={{ background: 'linear-gradient(135deg,#4a2c7a,#166534)' }}>
          📊 Export CSV
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-400">
            <div className="text-3xl mb-3">⏳</div>Loading reports...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead style={{ background: 'linear-gradient(90deg,#f0f9f4,#f5f3ff)' }}>
                <tr>
                  {['Farmer','Mandal','Crop','Qty','Price','MSP','Buyer','Date','Status','Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {reports.length === 0 && (
                  <tr><td colSpan={10} className="py-12 text-center text-gray-400">No reports found</td></tr>
                )}
                {reports.map(r => (
                  <tr key={r._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-bold text-gray-800">{r.farmerName}</td>
                    <td className="px-4 py-3"><span className="bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded">{r.mandal}</span></td>
                    <td className="px-4 py-3 font-semibold">{r.crop}</td>
                    <td className="px-4 py-3 text-gray-600">{r.quantity}q</td>
                    <td className={`px-4 py-3 font-black ${r.compliance === 'critical' ? 'text-red-600' : r.compliance === 'warning' ? 'text-amber-600' : 'text-green-700'}`}>
                      ₹{r.priceReceived?.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-gray-500">₹{r.mspPrice?.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{r.buyerType}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{new Date(r.saleDate).toLocaleDateString('en-IN')}</td>
                    <td className="px-4 py-3"><Badge type={r.compliance}>{r.compliance}</Badge></td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        {(user?.role === 'admin' || user?.role === 'officer') && !r.verified && (
                          <button onClick={() => handleVerify(r._id)} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-lg font-semibold hover:bg-green-200 transition-colors">Verify</button>
                        )}
                        {r.verified && <span className="text-xs text-green-600 font-semibold">✓ Verified</span>}
                        {user?.role === 'admin' && (
                          <button onClick={() => handleDelete(r._id)} className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-lg font-semibold hover:bg-red-200 transition-colors">Delete</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-slate-50">
          <span className="text-xs text-gray-400">{pagination.total} records — Guntur District</span>
          <div className="flex gap-1">
            {Array.from({ length: pagination.pages }, (_, i) => (
              <button key={i} onClick={() => setPage(i + 1)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-colors ${page === i + 1 ? 'bg-purple-800 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-purple-50'}`}>
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
