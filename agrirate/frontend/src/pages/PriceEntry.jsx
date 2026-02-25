import { useState, useEffect } from 'react'
import api from '../api/axios'
import toast from 'react-hot-toast'

const MANDALS = ['Atchampet','Bapatla','Bellamkonda','Chebrolu','Chilakaluripet','Dachepalle','Duggirala','Guntur','Gurazala','Macherla','Mangalagiri','Narasaraopet','Pedakakani','Piduguralla','Ponnur','Prathipadu','Repalle','Sattenapalle','Tadepalle','Tenali','Thulluru','Tsunduru','Vinukonda','Yerragondapalem']
const BUYERS  = ['APMC Guntur','APMC Tenali','APMC Narasaraopet','Private Trader','FPO','Direct Sale','ITC','NCDEX']

export default function PriceEntry() {
  const [mspList, setMspList] = useState([])
  const [form, setForm] = useState({ farmerName:'', farmerPhone:'', village:'', mandal:'', crop:'', quantity:'', priceReceived:'', buyerType:'APMC Guntur', saleDate: new Date().toISOString().split('T')[0], notes:'' })
  const [loading, setLoading] = useState(false)
  const [liveAlert, setLiveAlert] = useState(null)
  const [selectedMSP, setSelectedMSP] = useState(null)

  useEffect(() => { api.get('/msp').then(r => setMspList(r.data.data)) }, [])

  const set = (k, v) => {
    const newForm = { ...form, [k]: v }
    setForm(newForm)
    if (k === 'crop' || k === 'priceReceived') {
      const cropName = k === 'crop' ? v : newForm.crop
      const price    = k === 'priceReceived' ? parseFloat(v) : parseFloat(newForm.priceReceived)
      const msp = mspList.find(m => m.cropName === cropName)
      setSelectedMSP(msp || null)
      if (msp && price) {
        const ratio = price / msp.mspPrice
        if (ratio < 0.85)      setLiveAlert({ type: 'critical', pct: Math.round((1 - ratio) * 100) })
        else if (ratio < 0.95) setLiveAlert({ type: 'warning',  pct: Math.round((1 - ratio) * 100) })
        else setLiveAlert(null)
      } else setLiveAlert(null)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.farmerName || !form.mandal || !form.crop || !form.quantity || !form.priceReceived) {
      toast.error('Please fill all required fields'); return
    }
    setLoading(true)
    try {
      await api.post('/reports', { ...form, quantity: Number(form.quantity), priceReceived: Number(form.priceReceived) })
      toast.success('Report submitted! Alert system processed.')
      setForm({ farmerName:'', farmerPhone:'', village:'', mandal:'', crop:'', quantity:'', priceReceived:'', buyerType:'APMC Guntur', saleDate: new Date().toISOString().split('T')[0], notes:'' })
      setLiveAlert(null); setSelectedMSP(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl p-7 border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-black text-gray-900">New Price Report</h2>
          <span className="bg-green-50 border border-green-200 text-green-700 text-xs font-bold px-3 py-1.5 rounded-lg">📍 Guntur District, AP</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Farmer Name *</label>
              <input value={form.farmerName} onChange={e => set('farmerName', e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-yellow-400 transition-colors"
                placeholder="రైతు పేరు" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Phone (Optional)</label>
              <input value={form.farmerPhone} onChange={e => set('farmerPhone', e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-yellow-400 transition-colors"
                placeholder="+91 XXXXX XXXXX" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Mandal * / మండలం</label>
              <select value={form.mandal} onChange={e => set('mandal', e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-yellow-400 transition-colors">
                <option value="">Select Mandal</option>
                {MANDALS.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Village / గ్రామం</label>
              <input value={form.village} onChange={e => set('village', e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-yellow-400 transition-colors"
                placeholder="Enter village name" />
            </div>
          </div>

          {/* Crop selection */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Crop * / పంట</label>
            <select value={form.crop} onChange={e => set('crop', e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-yellow-400 transition-colors">
              <option value="">Select Crop / పంట ఎంచుకోండి</option>
              {mspList.map(m => <option key={m.cropName} value={m.cropName}>{m.cropName} ({m.cropTelugu})</option>)}
            </select>
          </div>

          {/* MSP Preview */}
          {selectedMSP && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-sm font-semibold text-green-800">
              📌 Current MSP for <strong>{selectedMSP.cropName}</strong>: <strong>₹{selectedMSP.mspPrice.toLocaleString('en-IN')}</strong>/{selectedMSP.unit || 'quintal'} &nbsp;·&nbsp; {selectedMSP.season} · {selectedMSP.category}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Quantity * (Quintals)</label>
              <input type="number" value={form.quantity} onChange={e => set('quantity', e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-yellow-400 transition-colors"
                placeholder="e.g. 50" min="1" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Price Received * (₹/quintal)</label>
              <input type="number" value={form.priceReceived} onChange={e => set('priceReceived', e.target.value)}
                className={`w-full border-2 rounded-xl px-3 py-2.5 text-sm outline-none transition-colors ${
                  liveAlert?.type === 'critical' ? 'border-red-300 bg-red-50' :
                  liveAlert?.type === 'warning'  ? 'border-amber-300 bg-amber-50' : 'border-gray-200 focus:border-yellow-400'}`}
                placeholder="e.g. 2100" min="1" />
            </div>
          </div>

          {/* Live Alert */}
          {liveAlert && (
            <div className={`rounded-xl p-3 text-sm font-bold ${liveAlert.type === 'critical' ? 'bg-red-50 border border-red-200 text-red-700' : 'bg-amber-50 border border-amber-200 text-amber-700'}`}>
              {liveAlert.type === 'critical' ? '🚨 Critical' : '⚠️ Warning'}: Price is {liveAlert.pct}% below MSP. Auto-alert will be generated on submit!
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Buyer / కొనుగోలుదారు</label>
              <select value={form.buyerType} onChange={e => set('buyerType', e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-yellow-400 transition-colors">
                {BUYERS.map(b => <option key={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Sale Date / అమ్మకపు తేదీ</label>
              <input type="date" value={form.saleDate} onChange={e => set('saleDate', e.target.value)}
                className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-yellow-400 transition-colors" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Notes (Optional)</label>
            <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={2}
              className="w-full border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-yellow-400 transition-colors resize-none"
              placeholder="Any additional notes..." />
          </div>

          <button type="submit" disabled={loading}
            className="w-full text-white font-black py-3.5 rounded-xl transition-all disabled:opacity-70 text-sm"
            style={{ background: 'linear-gradient(135deg,#4a2c7a,#166534)' }}>
            {loading ? '⏳ Submitting...' : '✅ Submit Report'}
          </button>
        </form>
      </div>
    </div>
  )
}
