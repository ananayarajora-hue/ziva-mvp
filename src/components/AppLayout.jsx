import {
  Bell,
  ClipboardList,
  Home,
  LogOut,
  Map,
  Package,
  Radio,
  Route,
  Smartphone,
  Users,
} from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/responder', label: 'Responder App', icon: Smartphone },
  { to: '/reports', label: 'Reports', icon: ClipboardList },
  { to: '/shared-info', label: 'Shared Info', icon: Radio },
  { to: '/resource-requests', label: 'Resource Requests', icon: Bell },
  { to: '/organisations', label: 'Organisations', icon: Users },
  { to: '/inventory', label: 'Inventory', icon: Package },
  { to: '/planner', label: 'AI Planner', icon: Route },
]

export default function AppLayout() {
  const { profile, signOut, useDemoAuth } = useAuth()
  const { useDemoWorkspace } = useData()
  const location = useLocation()

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <div className="brand-mark">Z</div>
          <div>
            <strong>Ziva</strong>
            <span>Disaster coordination</span>
          </div>
        </div>
        <nav className="nav-list" aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon }) => {
            const isActive = location.pathname === to || location.pathname.startsWith(`${to}/`)

            return (
              <NavLink key={to} to={to} className={isActive ? 'active' : undefined}>
                <Icon size={20} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            )
          })}
        </nav>
        <div className="sidebar-footer">
          <div>
            <strong>{profile?.full_name || 'Ziva user'}</strong>
            <span>{profile?.role?.replaceAll('_', ' ')}</span>
          </div>
          <button className="icon-button light" onClick={signOut} title="Sign out">
            <LogOut size={20} />
          </button>
        </div>
      </aside>

      <main className="main-shell">
        <header className="topbar">
          <div className="topbar-title">
            <Map size={22} />
            <span>Operational workspace</span>
          </div>
          <div className="status-row">
            {(useDemoAuth || useDemoWorkspace) && <span className="pill blue">Demo data</span>}
            <span className="pill blue">Manager approval required</span>
          </div>
        </header>
        <Outlet />
      </main>
    </div>
  )
}
