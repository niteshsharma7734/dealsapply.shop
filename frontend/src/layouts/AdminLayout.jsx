import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  BadgePercent,
  BellRing,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShieldCheck,
  Store as StoreIcon,
  Tag,
  Users,
} from 'lucide-react'
import BrandLogo from '../components/BrandLogo'
import { useAuth } from '../context/AuthContext'

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products & Prices', icon: Package },
  { id: 'deals', label: 'Deals', icon: Tag },
  { id: 'coupons', label: 'Coupons', icon: BadgePercent },
  { id: 'stores', label: 'Stores & Integrations', icon: StoreIcon },
  { id: 'users', label: 'Users & Roles', icon: Users },
  { id: 'alerts', label: 'Alerts & Logs', icon: BellRing },
  { id: 'settings', label: 'Settings, SEO & Audit', icon: Settings },
]

export default function AdminLayout({ activeTab, onTabChange, children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0a16] text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 bg-[#1e0b4b] text-white flex flex-col justify-between p-5">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Link to="/">
              <BrandLogo light size="sm" />
            </Link>
            <span className="rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold px-2 py-0.5">
              ADMIN
            </span>
          </div>

          <nav className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
            {TABS.map((tab) => {
              const Icon = tab.icon
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-left transition ${
                    active
                      ? 'bg-amber-400 text-slate-950 shadow-sm'
                      : 'text-violet-100 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-white/10 mt-6 space-y-2 text-xs">
          <div className="flex items-center gap-2 text-violet-200">
            <ShieldCheck className="w-4 h-4 text-amber-300" />
            <span className="truncate">{user?.email}</span>
          </div>
          <div className="flex gap-2">
            <Link to="/" className="flex-1 text-center rounded-lg bg-white/10 hover:bg-white/20 py-2 font-semibold">
              Public Site
            </Link>
            <button
              type="button"
              onClick={() => {
                logout()
                navigate('/login')
              }}
              className="rounded-lg bg-rose-500/20 hover:bg-rose-500/30 px-3 py-2 text-rose-200 inline-flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-8 overflow-x-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                SmartShop Control Center
              </p>
              <h1 className="font-display font-extrabold text-2xl">
                {TABS.find((t) => t.id === activeTab)?.label}
              </h1>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-3 py-1 text-xs font-bold">
              <Activity className="w-3.5 h-3.5" /> System Operational
            </span>
          </div>
          {children}
        </div>
      </main>
    </div>
  )
}
