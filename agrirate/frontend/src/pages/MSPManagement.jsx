import { useState, useEffect } from 'react'
import api from '../api/axios'
import toast from 'react-hot-toast'

export default function MSPManagement() {
  const [mspData, setMSPData] = useState([])
  const [updateStatus, setUpdateStatus] = useState(null)
  const [loading, setLoading] = useState(false)
  const [manualUpdate, setManualUpdate] = useState({
    cropName: '',
    mspPrice: '',
    year: '2024-25'
  })
  const [showManualForm, setShowManualForm] = useState(false)

  useEffect(() => {
    fetchMSPStatus()
    fetchMSPData()
  }, [])

  const fetchMSPStatus = async () => {
    try {
      const response = await api.get('/msp-update/status')
      setUpdateStatus(response.data.data)
    } catch (error) {
      console.error('Failed to fetch MSP status:', error)
    }
  }

  const fetchMSPData = async () => {
    try {
      const response = await api.get('/msp')
      setMSPData(response.data.data)
    } catch (error) {
      console.error('Failed to fetch MSP data:', error)
    }
  }

  const handleRefreshMSP = async () => {
    setLoading(true)
    try {
      const response = await api.post('/msp-update/refresh')
      if (response.data.success) {
        toast.success('MSP prices updated successfully!')
        await fetchMSPStatus()
        await fetchMSPData()
      } else {
        toast.error('Failed to update MSP prices')
      }
    } catch (error) {
      toast.error('Error updating MSP prices')
      console.error('MSP refresh error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleManualUpdate = async (e) => {
    e.preventDefault()
    
    if (!manualUpdate.cropName || !manualUpdate.mspPrice) {
      toast.error('Please fill in all fields')
      return
    }

    if (manualUpdate.mspPrice <= 0) {
      toast.error('MSP price must be greater than 0')
      return
    }

    setLoading(true)
    try {
      const response = await api.post('/msp-update/manual', {
        cropUpdates: [manualUpdate]
      })
      
      if (response.data.success) {
        toast.success('MSP price updated successfully!')
        setManualUpdate({ cropName: '', mspPrice: '', year: '2024-25' })
        setShowManualForm(false)
        await fetchMSPStatus()
        await fetchMSPData()
      } else {
        toast.error('Failed to update MSP price')
      }
    } catch (error) {
      toast.error('Error updating MSP price')
      console.error('Manual MSP update error:', error)
    } finally {
      setLoading(false)
    }
  }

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

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price)
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">MSP Price Management</h1>
        <p className="text-gray-600">Monitor and update Minimum Support Prices automatically from government APIs</p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Crops</p>
              <p className="text-2xl font-bold text-gray-900">{updateStatus?.totalCrops || 0}</p>
            </div>
            <div className="text-3xl">🌾</div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Latest Year</p>
              <p className="text-2xl font-bold text-gray-900">{updateStatus?.latestYear || 'N/A'}</p>
            </div>
            <div className="text-3xl">📅</div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Last Update</p>
              <p className="text-lg font-bold text-gray-900">
                {formatLastUpdate(updateStatus?.lastUpdate)}
              </p>
            </div>
            <div className="text-3xl">🔄</div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4 mb-8">
        <button
          onClick={handleRefreshMSP}
          disabled={loading}
          className="bg-green-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
        >
          {loading ? '🔄 Updating...' : '🔄 Refresh MSP Prices'}
        </button>

        <button
          onClick={() => setShowManualForm(!showManualForm)}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors"
        >
          ✏️ Manual Update
        </button>
      </div>

      {/* Manual Update Form */}
      {showManualForm && (
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm mb-8">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Manual MSP Update</h3>
          <form onSubmit={handleManualUpdate} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Crop Name</label>
              <input
                type="text"
                value={manualUpdate.cropName}
                onChange={(e) => setManualUpdate({...manualUpdate, cropName: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="e.g., Red Chilli"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">MSP Price (₹/quintal)</label>
              <input
                type="number"
                value={manualUpdate.mspPrice}
                onChange={(e) => setManualUpdate({...manualUpdate, mspPrice: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="e.g., 10800"
                min="0"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
              <select
                value={manualUpdate.year}
                onChange={(e) => setManualUpdate({...manualUpdate, year: e.target.value})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="2024-25">2024-25</option>
                <option value="2025-26">2025-26</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={loading}
                className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
              >
                {loading ? 'Updating...' : 'Update'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Recent Updates */}
      {updateStatus?.recentUpdates && updateStatus.recentUpdates.length > 0 && (
        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Updates</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Crop</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Updated</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {updateStatus.recentUpdates.map((update, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {update.crop}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatPrice(update.price)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatLastUpdate(update.updated)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        update.source === 'Government API' 
                          ? 'bg-green-100 text-green-800'
                          : update.source === 'Manual Update'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {update.source}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Current MSP Prices */}
      <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Current MSP Prices</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mspData.map((msp, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-medium text-gray-900">{msp.cropName}</h4>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  msp.source === 'Government API' 
                    ? 'bg-green-100 text-green-800'
                    : msp.source === 'Manual Update'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {msp.source}
                </span>
              </div>
              <div className="space-y-1">
                <p className="text-2xl font-bold text-green-600">{formatPrice(msp.mspPrice)}</p>
                <p className="text-sm text-gray-500">{msp.season} • {msp.category}</p>
                <p className="text-xs text-gray-400">Year: {msp.year}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* API Information */}
      <div className="mt-8 bg-blue-50 rounded-xl p-6 border border-blue-200">
        <h3 className="text-lg font-bold text-blue-900 mb-4">🔄 Automatic Updates</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-blue-800 mb-2">Data Sources</h4>
            <ul className="space-y-1 text-sm text-blue-700">
              <li>• AP Agriculture Portal API</li>
              <li>• MSP Dashboard API</li>
              <li>• eNAM Market API</li>
              <li>• Fallback to verified data</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-blue-800 mb-2">Update Schedule</h4>
            <ul className="space-y-1 text-sm text-blue-700">
              <li>• Every 6 hours automatically</li>
              <li>• Midnight daily refresh</li>
              <li>• Manual refresh available</li>
              <li>• Real-time price monitoring</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
