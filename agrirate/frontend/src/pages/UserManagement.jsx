import { useState, useEffect } from 'react'
import api from '../api/axios'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const MANDALS = ['Atchampet','Bapatla','Chebrolu','Guntur','Macherla','Mangalagiri','Narasaraopet','Repalle','Sattenapalle','Tadepalle','Tenali','Vinukonda']

export default function UserManagement() {
  const { user: me } = useAuth()
  const [users, setUsers]     = useState([])
  const [showAdd, setShowAdd] = useState(false)
  const [loading, setLoading] = useState(true)
  const [form, setForm]       = useState({ fullName:'', username:'', email:'', password:'', role:'volunteer', mandal:'' })

  const fetchUsers = async () => {
    setLoading(true)
    try { const r = await api.get('/users'); setUsers(r.data.data) }
    catch { toast.error('Failed to load users') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchUsers() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      await api.post('/users', form)
      toast.success('User created!')
      setShowAdd(false)
      setForm({ fullName:'', username:'', email:'', password:'', role:'volunteer', mandal:'' })
      fetchUsers()
    } catch (err) { toast.error(err.response?.data?.message || 'Creation failed') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return
    try { await api.delete(`/users/${id}`); toast.success('User deleted'); fetchUsers() }
    catch (err) { toast.error(err.response?.data?.message || 'Delete failed') }
  }

  const handleRoleChange = async (id, role) => {
    try { await api.patch(`/users/${id}/role`, { role }); toast.success('Role updated'); fetchUsers() }
    catch { toast.error('Role update failed') }
  }

  const s = f => setForm(p => ({ ...p, ...f }))

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">Guntur District field staff &amp; officers</p>
        <button onClick={() => setShowAdd(!showAdd)}
          className="text-white font-bold px-4 py-2 rounded-xl text-sm transition-all"
          style={{ background: 'linear-gradient(135deg,#4a2c7a,#166534)' }}>
          {showAdd ? '✕ Cancel' : '+ Add User'}
        </button>
      </div>

      {showAdd && (
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4">Add New User — Guntur District</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-3 gap-4">
            {[['Full Name','fullName','text','రైతు పేరు / Full Name'],['Username','username','text','username'],['Email','email','email','@agrirate.ap.gov.in'],['Password','password','password','Min 6 chars']].map(([l,k,t,ph]) => (
              <div key={k}>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">{l}</label>
                <input type={t} value={form[k]} onChange={e => s({ [k]: e.target.value })} placeholder={ph} required
                  className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-yellow-400" />
              </div>
            ))}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Role</label>
              <select value={form.role} onChange={e => s({ role: e.target.value })} className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-yellow-400">
                <option value="admin">Admin</option>
                <option value="officer">Officer</option>
                <option value="volunteer">Volunteer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Mandal</label>
              <select value={form.mandal} onChange={e => s({ mandal: e.target.value })} className="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-yellow-400">
                <option value="">Select Mandal</option>
                {MANDALS.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div className="flex items-end">
              <button type="submit" className="w-full text-white font-bold py-2 rounded-xl text-sm" style={{ background: '#166534' }}>Create User</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? <div className="p-12 text-center text-gray-400">⏳ Loading users...</div> : (
          <table className="w-full text-sm">
            <thead style={{ background: 'linear-gradient(90deg,#f0f9f4,#f5f3ff)' }}>
              <tr>
                {['Name','Username','Email','Role','Mandal','Reports','Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {users.map(u => (
                <tr key={u._id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-bold text-gray-800">{u.fullName}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{u.username}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{u.email}</td>
                  <td className="px-4 py-3">
                    <select value={u.role} onChange={e => handleRoleChange(u._id, e.target.value)}
                      disabled={u._id === me?._id}
                      className={`text-xs font-bold px-2 py-1 rounded-lg border-0 outline-none cursor-pointer ${u.role === 'admin' ? 'bg-yellow-100 text-yellow-800' : u.role === 'officer' ? 'bg-teal-100 text-teal-800' : 'bg-green-100 text-green-800'}`}>
                      <option value="admin">admin</option>
                      <option value="officer">officer</option>
                      <option value="volunteer">volunteer</option>
                    </select>
                  </td>
                  <td className="px-4 py-3"><span className="bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded">{u.mandal || '—'}</span></td>
                  <td className="px-4 py-3 font-bold text-gray-700">{u.reportCount || 0}</td>
                  <td className="px-4 py-3">
                    {u._id !== me?._id && (
                      <button onClick={() => handleDelete(u._id)} className="text-xs bg-red-100 text-red-600 px-3 py-1.5 rounded-lg font-semibold hover:bg-red-200 transition-colors">Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
