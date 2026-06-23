import { NavLink, Outlet } from 'react-router-dom'

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/api-demo', label: 'API Demo' },
  { to: '/users', label: 'Team' },
  { to: '/products', label: 'Products' },
  { to: '/orders', label: 'Orders' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/tools', label: 'Tools' },
  { to: '/settings', label: 'Settings' },
]

export function AppLayout() {
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">N</span>
          <div>
            <strong>NexusOps</strong>
            <small>Admin Console</small>
          </div>
        </div>

        
          <nav className="sidebar-nav">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
      

        <div className="sidebar-footer">
          <p>Signed in as</p>
          <strong>Alice Chen</strong>
          <NavLink to="/users/alex/overview" className="profile-link">
            View Alex's profile →
          </NavLink>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div>
            <p className="topbar-eyebrow">Operations Portal</p>
            <h1 className="topbar-title">Welcome back, Alice</h1>
          </div>
          <div className="topbar-actions">
            <span className="pill">Live</span>
            <span className="date-badge">Jun 19, 2026</span>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
