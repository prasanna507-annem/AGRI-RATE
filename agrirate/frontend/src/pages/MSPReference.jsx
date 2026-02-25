import { useState, useEffect } from 'react'
import api from '../api/axios'

export default function MSPReference() {
  const [msp, setMsp] = useState([])
  const [season, setSeason] = useState('')
  const [cat, setCat] = useState('')
  const [loading, setLoading] = useState(false)
  const [lastUpdate, setLastUpdate] = useState(null)
  const [lastFetch, setLastFetch] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0) // Force re-render

  const fetchMSP = async (forceRefresh = false) => {
    setLoading(true)
    try {
      // Clear any cached data
      setMsp([])
      
      // Add timestamp to prevent caching
      const timestamp = new Date().getTime()
      const response = await api.get('/msp', { 
        params: { 
          season, 
          category: cat, 
          _t: timestamp, 
          force: forceRefresh,
          _nocache: Math.random().toString(36).substring(7)
        }
      })
      
      console.log('MSP Response:', response.data)
      console.log('MSP Data length:', response.data.data?.length || 0)
      
      setMsp(response.data.data || [])
      
      // Force re-render by updating key
      setRefreshKey(prev => prev + 1)
      
      // Get update status
      const statusResponse = await api.get('/msp-update/status', { 
        params: { 
          _t: timestamp,
          _nocache: Math.random().toString(36).substring(7)
        } 
      })
      setLastUpdate(statusResponse.data.data.lastUpdate)
      
      console.log('MSP Data fetched:', response.data.data?.length || 0, 'items')
      console.log('Sample MSP price:', response.data.data?.[0]?.cropName, '₹', response.data.data?.[0]?.mspPrice)
      
      // Check if Red Chilli price is correct
      const redChilli = response.data.data?.find(item => item.cropName === 'Red Chilli')
      if (redChilli) {
        console.log('🌶️ Red Chilli MSP:', redChilli.mspPrice, redChilli.mspPrice === 10800 ? '✅ Correct' : '❌ Still old')
      }
      
      // Update last fetch time
      setLastFetch(new Date())
    } catch (error) {
      console.error('MSP fetch error:', error)
    } finally {
      setLoading(false)
    }
  }

  const refreshMSP = async () => {
    try {
      const response = await api.post('/msp-update/refresh')
      if (response.data.success) {
        // Force refresh after a short delay to ensure database is updated
        setTimeout(() => {
          fetchMSP()
        }, 1000)
      } else {
        console.error('Failed to refresh MSP prices')
      }
    } catch (error) {
      console.error('MSP refresh error:', error)
    }
  }

  const forceRefresh = () => {
    // Clear local state and force fresh fetch
    setMsp([])
    setLastUpdate(null)
    fetchMSP(true) // Force refresh
  }

  useEffect(() => {
    fetchMSP()
  }, [season, cat])

  // Add auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchMSP()
    }, 30000) // 30 seconds

    return () => clearInterval(interval)
  }, [season, cat])

  // Also fetch when component mounts or when filters change
  useEffect(() => {
    fetchMSP()
  }, []) // Empty dependency array means run once on mount

  const formatLastUpdate = (date) => {
    if (!date) return 'Never'
    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex gap-3 items-center">
        <select value={season} onChange={e => setSeason(e.target.value)} className="border-2 border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-yellow-400">
          <option value="">Season: All</option>
          <option value="Kharif">🌧️ Kharif</option>
          <option value="Rabi">☀️ Rabi</option>
        </select>
        <select value={cat} onChange={e => setCat(e.target.value)} className="border-2 border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-yellow-400">
          <option value="">Category: All</option>
          {['Cereals','Spices','Fibre','Oilseeds','Pulses','Commercial'].map(c => <option key={c}>{c}</option>)}
        </select>
        <span className="ml-auto text-xs font-bold text-gray-400">📌 MSP 2024-25 · Guntur, AP</span>
      </div>

      {/* Cards */}
      <div key={refreshKey} className="grid grid-cols-4 gap-4">
        {msp.map(m => (
          <div key={`${m._id}-${refreshKey}`} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:border-yellow-300 hover:shadow-md transition-all cursor-default">
            <div className="flex justify-between items-start mb-3">
              <span className="text-2xl">{m.category === 'Cereals' ? '🌾' : m.category === 'Spices' ? '🌶️' : m.category === 'Fibre' ? '☁️' : m.category === 'Oilseeds' ? '🌻' : m.category === 'Pulses' ? '🫘' : '🍃'}</span>
              <span className="bg-green-100 text-green-700 border border-green-200 text-xs font-bold px-2 py-0.5 rounded-full">{m.season}</span>
            </div>
            <div className="font-black text-gray-900">{m.cropName}</div>
            <div className="tel text-xs text-gray-400 mb-1">{m.cropTelugu}</div>
            <div className="text-xs text-gray-400 mb-3">{m.category}</div>
            <div className="text-2xl font-black text-green-700">₹{m.mspPrice?.toLocaleString('en-IN')}</div>
            <div className="text-xs text-gray-400">{m.unit || 'per quintal'} · {m.year}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead style={{ background: 'linear-gradient(90deg,#f0f9f4,#f5f3ff)' }}>
            <tr>
              {['Crop','తెలుగు','Category','Season','MSP 2024-25','Unit'].map(h => (
                <th key={h} className="px-5 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {msp.map(m => (
              <tr key={m._id} className="hover:bg-slate-50 transition-colors">
                <td className="px-5 py-3 font-bold">{m.cropName}</td>
                <td className="px-5 py-3 text-gray-500 tel text-xs">{m.cropTelugu}</td>
                <td className="px-5 py-3 text-gray-500">{m.category}</td>
                <td className="px-5 py-3"><span className="bg-green-100 text-green-700 border border-green-200 text-xs font-bold px-2 py-0.5 rounded-full">{m.season}</span></td>
                <td className="px-5 py-3 text-green-700 font-black text-base">₹{m.mspPrice?.toLocaleString('en-IN')}</td>
                <td className="px-5 py-3 text-gray-400 text-xs">{m.unit || 'per quintal'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
