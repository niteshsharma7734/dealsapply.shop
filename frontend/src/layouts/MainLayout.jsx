import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react'
import BrandLogo from '../components/BrandLogo'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/deals', label: 'Deals', hasChevron: true },
  { to: '/coupons', label: 'Coupons', hasChevron: true },
  { to: '/price-drops', label: 'Price Drops' },
  { to: '/stores', label: 'Stores' },
  { to: '/features', label: 'Features' },
  { to: '/faq', label: 'FAQ' },
]

export default function MainLayout({ children }) {
  const { user, isAdmin, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const handleHeaderSearch = (e) => {
    e.preventDefault()
    if (!searchTerm.trim()) return
    navigate(`/deals?q=${encodeURIComponent(searchTerm.trim())}`)
    setMobileOpen(false)
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0b0718] text-[#160c38] dark:text-slate-100">
      {/* Top Navbar matching reference */}
      <header className="sticky top-0 z-40 border-b border-purple-100/80 dark:border-slate-800/80 bg-white/95 dark:bg-[#0b0718]/95 backdrop-blur-md">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <BrandLogo light={theme === 'dark'} />
          </Link>

          <nav className="hidden lg:flex items-center gap-6">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-1 text-[13.5px] font-medium inline-flex items-center gap-1 transition-colors ${
                    isActive
                      ? 'text-[#3B0CA3] dark:text-violet-300 font-semibold after:content-[""] after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-[2px] after:rounded-full after:bg-[#3B0CA3]'
                      : 'text-slate-700 dark:text-slate-300 hover:text-[#3B0CA3] dark:hover:text-white'
                  }`
                }
              >
                {item.label}
                {item.hasChevron && <ChevronDown className="w-3.5 h-3.5 opacity-60" />}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <form onSubmit={handleHeaderSearch} className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search deals..."
                className="w-44 lg:w-48 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900 pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </form>

            <Link
              to={user ? '/notifications' : '/price-drops'}
              title="Price Notifications"
              className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-[#3B0CA3]"
            >
              <Bell className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            {user ? (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/wishlist"
                  title="Wishlist"
                  className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-rose-500"
                >
                  <Heart className="w-4 h-4" />
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 px-3 py-1.5 text-xs font-semibold text-[#3B0CA3] dark:text-violet-300"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-300 px-3 py-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" /> Admin
                  </Link>
                )}
                <button
                  type="button"
                  onClick={logout}
                  title="Sign out"
                  className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-rose-600"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="smart-gradient-btn rounded-full px-5 py-2 text-xs font-semibold text-white shadow-sm"
              >
                Login / Sign Up
              </Link>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-700 flex items-center justify-center"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-3">
            <form onSubmit={handleHeaderSearch} className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search deals..."
                className="w-full rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-9 pr-3 py-2 text-sm"
              />
            </form>
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-medium bg-slate-50 dark:bg-slate-900"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/price-tracker"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300"
              >
                Price Tracker
              </Link>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center rounded-full bg-[#3B0CA3] text-white py-2 text-sm font-semibold"
                  >
                    Dashboard
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 text-center rounded-full bg-amber-400 text-slate-950 py-2 text-sm font-semibold"
                    >
                      Admin
                    </Link>
                  )}
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center smart-gradient-btn rounded-full py-2.5 text-sm font-semibold text-white"
                >
                  Login / Sign Up
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Wavy Deep Violet Footer matching reference */}
      <footer className="relative mt-16 bg-gradient-to-b from-[#23095b] to-[#130438] text-slate-200">
        <div className="overflow-hidden leading-none bg-white dark:bg-[#0b0718]">
          <svg viewBox="0 0 1440 90" className="w-full h-12 sm:h-16" preserveAspectRatio="none">
            <path
              d="M0,45 C220,95 440,5 720,42 C1000,78 1220,10 1440,52 L1440,90 L0,90 Z"
              fill="#6D28D9"
              fillOpacity="0.22"
            />
            <path
              d="M0,58 C260,8 520,88 780,46 C1040,4 1260,72 1440,36 L1440,90 L0,90 Z"
              fill="#23095b"
            />
          </svg>
        </div>

        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-white/10">
            <div className="space-y-4">
              <BrandLogo light />
              <p className="text-sm text-violet-200">Smart Deals. Better Savings.</p>
              <div className="flex items-center gap-2 text-xs">
                {[
                  { label: 'f', url: 'https://facebook.com' },
                  { label: 'ig', url: 'https://instagram.com' },
                  { label: 'X', url: 'https://x.com' },
                  { label: '▶', url: 'https://youtube.com' },
                  { label: 'in', url: 'https://linkedin.com' },
                ].map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="w-7 h-7 rounded-md bg-white/10 hover:bg-white/25 flex items-center justify-center font-bold text-white transition"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-display font-semibold text-white mb-3 text-sm">Quick Links</h4>
              <ul className="space-y-2 text-xs text-violet-200/90">
                <li><Link to="/" className="hover:text-amber-300">Home</Link></li>
                <li><Link to="/deals" className="hover:text-amber-300">Deals</Link></li>
                <li><Link to="/coupons" className="hover:text-amber-300">Coupons</Link></li>
                <li><Link to="/price-drops" className="hover:text-amber-300">Price Drops</Link></li>
                <li><Link to="/stores" className="hover:text-amber-300">Stores</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-display font-semibold text-white mb-3 text-sm">Information</h4>
              <ul className="space-y-2 text-xs text-violet-200/90">
                <li><Link to="/about" className="hover:text-amber-300">About Us</Link></li>
                <li><Link to="/contact" className="hover:text-amber-300">Contact</Link></li>
                <li><Link to="/privacy-policy" className="hover:text-amber-300">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-amber-300">Terms &amp; Conditions</Link></li>
                <li><Link to="/disclaimer" className="hover:text-amber-300">Disclaimer</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-display font-semibold text-white mb-3 text-sm">Support</h4>
              <ul className="space-y-2 text-xs text-violet-200/90">
                <li><Link to="/faq" className="hover:text-amber-300">FAQ</Link></li>
                <li><Link to="/features" className="hover:text-amber-300">Help Center</Link></li>
                <li><Link to="/price-tracker" className="hover:text-amber-300">Price Tracker</Link></li>
                <li><Link to="/affiliate-disclosure" className="hover:text-amber-300">Affiliate Disclosure</Link></li>
                <li><Link to="/dashboard" className="hover:text-amber-300">My Dashboard</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-display font-semibold text-white mb-3 text-sm">Download Our App</h4>
              <div className="space-y-2.5">
                <Link
                  to="/alerts"
                  className="flex items-center gap-2.5 rounded-xl bg-black/75 border border-white/15 px-3.5 py-2 hover:bg-black transition"
                >
                  <span className="text-lg">▶</span>
                  <div className="leading-tight">
                    <span className="block text-[9px] uppercase text-slate-300">Get it on</span>
                    <span className="text-xs font-bold text-white">Google Play</span>
                  </div>
                </Link>
                <Link
                  to="/alerts"
                  className="flex items-center gap-2.5 rounded-xl bg-black/75 border border-white/15 px-3.5 py-2 hover:bg-black transition"
                >
                  <span className="text-lg"></span>
                  <div className="leading-tight">
                    <span className="block text-[9px] text-slate-300">Download on the</span>
                    <span className="text-xs font-bold text-white">App Store</span>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-violet-300/80">
            <p>© {new Date().getFullYear()} Dealsapply. All rights reserved.</p>
            <p>Shop Smart, Save More. 💜</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
