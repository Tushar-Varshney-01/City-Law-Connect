import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { BarChart3, CalendarDays, LayoutDashboard, LogOut, Menu, UserCircle2, X } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

function NavItem({
  to,
  label,
  icon,
  onClick,
}: {
  to: string
  label: string
  icon: React.ReactNode
  onClick?: () => void
}) {
  const location = useLocation()
  const active = location.pathname === to

  return (
    <Link
      to={to}
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-colors ${
        active ? 'bg-primary text-white shadow-md shadow-primary/30' : 'text-secondary hover:bg-primary-soft hover:text-primary'
      }`}
    >
      <span className="w-5 h-5">{icon}</span>
      <span className="font-medium">{label}</span>
    </Link>
  )
}

export default function LawyerNavigation() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <>
      <div className="h-1 w-full bg-gradient-to-r from-primary via-primary-strong to-accent" />

      <header className="border-b border-border/70 bg-white/85 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/lawyer/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center font-bold shadow-md shadow-primary/30">
              CL
            </div>
            <div>
              <div className="text-lg font-bold text-foreground leading-tight">CityLaw Connect</div>
              <div className="text-xs text-accent -mt-0.5">Lawyer Portal</div>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-3">
            <div className="text-right">
              <div className="text-sm font-semibold text-foreground">{profile?.name ?? 'Lawyer'}</div>
              <div className="text-xs text-secondary">{profile?.email ?? ''}</div>
            </div>
            <button
              onClick={handleLogout}
              className="btn-outline px-5 py-2 text-sm"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>

          <button className="md:hidden text-foreground" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      <div className="bg-white/85">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="hidden md:grid grid-cols-4 gap-2">
            <NavItem to="/lawyer/dashboard" label="Dashboard" icon={<LayoutDashboard className="w-5 h-5" />} />
            <NavItem to="/lawyer/appointments" label="Appointments" icon={<CalendarDays className="w-5 h-5" />} />
            <NavItem to="/lawyer/analytics" label="Analytics" icon={<BarChart3 className="w-5 h-5" />} />
            <NavItem to="/lawyer/profile" label="Profile" icon={<UserCircle2 className="w-5 h-5" />} />
          </nav>

          {open && (
            <div className="md:hidden mt-3 space-y-2">
              <div className="p-3 rounded-xl bg-primary-soft border border-border/60 flex items-center gap-2">
                <UserCircle2 className="w-5 h-5 text-primary" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-foreground truncate">{profile?.name ?? 'Lawyer'}</div>
                  <div className="text-xs text-secondary truncate">{profile?.email ?? ''}</div>
                </div>
              </div>

              <NavItem
                to="/lawyer/dashboard"
                label="Dashboard"
                icon={<LayoutDashboard className="w-5 h-5" />}
                onClick={() => setOpen(false)}
              />
              <NavItem
                to="/lawyer/appointments"
                label="Appointments"
                icon={<CalendarDays className="w-5 h-5" />}
                onClick={() => setOpen(false)}
              />
              <NavItem
                to="/lawyer/analytics"
                label="Analytics"
                icon={<BarChart3 className="w-5 h-5" />}
                onClick={() => setOpen(false)}
              />
              <NavItem
                to="/lawyer/profile"
                label="Profile"
                icon={<UserCircle2 className="w-5 h-5" />}
                onClick={() => setOpen(false)}
              />

              <button
                onClick={handleLogout}
                className="btn-outline w-full justify-center"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

