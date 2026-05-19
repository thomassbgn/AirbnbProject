import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, CalendarDays, Receipt, TrendingDown, Menu, X, LogOut } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/reservations', label: 'Réservations', icon: CalendarDays },
  { to: '/expenses', label: 'Charges', icon: Receipt },
  { to: '/depreciations', label: 'Amortissements', icon: TrendingDown },
]

export default function Navbar() {
  const { signOut } = useAuth()
  const [open, setOpen] = useState(false)

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-brand-500 text-white'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14">
        <span className="font-bold text-brand-500 text-lg tracking-tight">LMNP·Dashboard</span>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={linkClass}>
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
          <button
            onClick={signOut}
            className="ml-3 flex items-center gap-1 text-sm text-gray-500 hover:text-red-600 transition-colors"
          >
            <LogOut size={16} />
            Déconnexion
          </button>
        </div>

        {/* Mobile burger */}
        <button className="md:hidden p-2 text-gray-600" onClick={() => setOpen((o) => !o)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 flex flex-col gap-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={linkClass}
              onClick={() => setOpen(false)}
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
          <button
            onClick={signOut}
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-500 hover:text-red-600"
          >
            <LogOut size={16} />
            Déconnexion
          </button>
        </div>
      )}
    </nav>
  )
}
