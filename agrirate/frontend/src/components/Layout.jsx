import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const NAV = [
  { to: '/dashboard',         icon: '📊', label: 'Dashboard',        roles: ['admin','officer','volunteer'] },
  { to: '/dashboard/analytics',icon: '📈', label: 'Analytics',        roles: ['admin','officer'] },
  { to: '/dashboard/entry',    icon: '✏️', label: 'Price Entry',      roles: ['admin','officer','volunteer'] },
  { to: '/dashboard/records',  icon: '📋', label: 'Records',          roles: ['admin','officer','volunteer'] },
  { to: '/dashboard/alerts',   icon: '🔔', label: 'Alerts',           roles: ['admin','officer'] },
  { to: '/dashboard/msp',      icon: '📌', label: 'MSP Reference',    roles: ['admin','officer','volunteer'] },
  { to: '/dashboard/msp-management', icon: '🔄', label: 'MSP Management',  roles: ['admin'] },
  { to: '/dashboard/reports',  icon: '📄', label: 'Reports',          roles: ['admin','officer'] },
  { to: '/dashboard/users',    icon: '👥', label: 'User Management',  roles: ['admin'] },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out successfully')
    navigate('/')
  }

  const links = NAV.filter(n => n.roles.includes(user?.role))

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* ── Sidebar ── */}
      <aside className="w-56 flex flex-col min-h-screen flex-shrink-0"
        style={{ background: 'linear-gradient(160deg,#1a0a2e 0%,#2d1b4e 60%,#1a3a2e 100%)' }}>

        {/* Logo */}
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm"
              style={{ background: 'linear-gradient(135deg,#f5c842,#f97316)', color: '#1a0a2e' }}>AR</div>
            <div>
              <div className="font-bold text-white text-sm">AgriRate</div>
              <div className="text-white/40 text-xs">MSP Monitor</div>
            </div>
          </div>
          <div className="rounded-lg p-2 text-xs" style={{ background: 'rgba(245,200,66,0.12)', border: '1px solid rgba(245,200,66,0.25)' }}>
            <div className="font-bold" style={{ color: '#f5c842' }}>🏛️ Andhra Pradesh</div>
            <div className="text-white/60">📍 Guntur District</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 space-y-0.5">
          {links.map(l => (
            <NavLink key={l.to} to={l.to} end={l.to === '/dashboard'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium w-full transition-all ${
                  isActive
                    ? 'text-white border-l-2 border-yellow-400'
                    : 'text-white/60 hover:text-white hover:bg-white/10'
                }`
              }
              style={({ isActive }) => isActive ? { background: 'linear-gradient(90deg,rgba(245,200,66,0.2),rgba(34,197,94,0.15))' } : {}}
            >
              <span>{l.icon}</span><span>{l.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User footer */}
        <div className="p-3 border-t border-white/10">
          <div className="rounded-xl p-3" style={{ background: 'rgba(255,255,255,0.06)' }}>
            <div className="text-white/40 text-xs">Logged in as</div>
            <div className="text-white font-bold text-sm my-1">{user?.fullName}</div>
            <div className="flex items-center justify-between">
              <span className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase ${
                user?.role === 'admin' ? 'bg-yellow-400 text-yellow-900'
                : user?.role === 'officer' ? 'bg-teal-500 text-white'
                : 'bg-green-500 text-white'
              }`}>{user?.role}</span>
              <button onClick={handleLogout} className="text-white/40 hover:text-white text-xs transition-colors">Logout</button>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* TopBar */}
        <div className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-6 shadow-sm flex-shrink-0">
          <div>
            <div className="text-xs text-gray-400">AP › <span className="text-green-700 font-bold">Guntur</span></div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold px-2 py-1 rounded text-white" style={{ background: 'linear-gradient(90deg,#ff9933,#138808)' }}>AP</span>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
              style={{ background: 'linear-gradient(135deg,#4a2c7a,#166534)' }}>
              {user?.fullName?.[0]}
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
