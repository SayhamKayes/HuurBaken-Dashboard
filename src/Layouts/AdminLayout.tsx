import { AnimatePresence, motion } from 'framer-motion'
import {
  BarChart3,
  Building2,
  ExternalLink,
  HelpCircle,
  Home,
  Inbox,
  LogOut,
  Menu,
  MessageSquareQuote,
  PhoneCall,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: Home, end: true },
  { to: '/inquiries', label: 'Property Leads', icon: Inbox },
  { to: '/callbacks', label: 'Callback Requests', icon: PhoneCall },
  { to: '/acquisitions', label: 'Case Studies', icon: Building2 },
  { to: '/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { to: '/faqs', label: 'FAQs (NL & EN)', icon: HelpCircle },
  { to: '/metrics', label: 'Site KPIs', icon: BarChart3 },
]

export function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const publicSiteUrl = import.meta.env.VITE_PUBLIC_SITE_URL ?? 'http://localhost:5173'

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-pine text-alabaster">
      <div>
        <div className="flex items-center justify-between px-6 py-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pine-light border border-brass-light/40">
              <Building2 className="h-5 w-5 text-brass-light" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-xl font-semibold leading-none tracking-wide">
                Huurbaken
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brass-light mt-1">
                Admin Portal
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden rounded-lg p-1.5 text-alabaster/80 hover:bg-white/10 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Admin Navigation" className="px-3 py-5 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brass-light text-pine font-semibold shadow-xs'
                    : 'text-alabaster/80 hover:bg-white/8 hover:text-alabaster'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-white/10 space-y-3">
        <a
          href={publicSiteUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-medium text-alabaster/85 hover:bg-white/10 transition-colors"
        >
          <span>View Public Website</span>
          <ExternalLink className="h-3.5 w-3.5 text-brass-light" aria-hidden="true" />
        </a>

        <div className="flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-alabaster truncate">
              {user?.first_name} {user?.last_name}
            </p>
            <p className="text-[11px] text-alabaster/60 truncate">@{user?.username}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-semibold text-alabaster/85 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5 text-brass-light" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-dvh flex bg-alabaster text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-dvh">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-pine-deep/60 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-72 lg:hidden shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-stone-border bg-alabaster/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 h-16">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-border bg-white text-pine cursor-pointer"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Huurbaken Direct Acquisition Operations · Port 5174
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-stone-border bg-white px-3 py-1 text-xs font-medium text-pine">
            <span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
            Live Django Sync
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

