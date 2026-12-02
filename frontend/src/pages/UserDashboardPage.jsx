import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, BellRing, Heart, IndianRupee, Search, Settings, TrendingDown } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import ProductCard from '../components/ProductCard'
import { formatPrice, formatShortDate } from '../utils/format'

export default function UserDashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/dashboard')
      .then(({ data: res }) => setData(res.data))
      .finally(() => setLoading(false))
  }, [])

  const stats = data?.stats || {}

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="smart-gradient rounded-3xl p-7 text-white flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-300">Shopper Dashboard</p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl mt-1">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-sm text-violet-100 mt-1">
            Monitor your tracked products, active price alerts, wishlist savings, and notifications.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/price-tracker" className="rounded-xl bg-amber-400 text-slate-950 font-bold text-xs px-4 py-2.5 inline-flex items-center gap-1.5">
            <Search className="w-4 h-4" /> Track New URL
          </Link>
          <Link to="/profile" className="rounded-xl bg-white/15 border border-white/25 text-white font-semibold text-xs px-4 py-2.5 inline-flex items-center gap-1.5">
            <Settings className="w-4 h-4" /> Profile &amp; Extension
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <TrendingDown className="w-6 h-6 text-violet-600 mb-2" />
          <p className="text-xs text-slate-500">Tracked Products</p>
          <p className="font-display font-extrabold text-2xl mt-1">{loading ? '—' : stats.tracked_products ?? 0}</p>
        </div>
        <Link to="/alerts" className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-violet-400 transition">
          <BellRing className="w-6 h-6 text-amber-500 mb-2" />
          <p className="text-xs text-slate-500">Active Price Alerts</p>
          <p className="font-display font-extrabold text-2xl mt-1">{loading ? '—' : stats.active_alerts ?? 0}</p>
        </Link>
        <Link to="/wishlist" className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-violet-400 transition">
          <Heart className="w-6 h-6 text-rose-500 mb-2" />
          <p className="text-xs text-slate-500">Wishlist Items</p>
          <p className="font-display font-extrabold text-2xl mt-1">{loading ? '—' : stats.wishlist_count ?? 0}</p>
        </Link>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <IndianRupee className="w-6 h-6 text-emerald-600 mb-2" />
          <p className="text-xs text-slate-500">Est. Verified Savings</p>
          <p className="font-display font-extrabold text-2xl text-emerald-600 mt-1">
            {loading ? '—' : formatPrice(stats.estimated_savings ?? 0)}
          </p>
        </div>
      </div>

      {/* Recent Notifications & Recent Drops */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg flex items-center gap-2">
              <Bell className="w-5 h-5 text-violet-600" /> Recent Notifications
            </h2>
            <Link to="/notifications" className="text-xs font-bold text-violet-700 dark:text-violet-400 hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {(data?.notifications || []).length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No notifications yet.</p>
            ) : (
              data.notifications.map((n) => (
                <Link
                  key={n.id}
                  to={n.action_url || '/notifications'}
                  className={`block rounded-xl border p-3 transition ${
                    n.read_at
                      ? 'border-slate-100 dark:border-slate-800'
                      : 'border-violet-200 dark:border-violet-800 bg-violet-50/50 dark:bg-violet-950/30'
                  }`}
                >
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{n.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{formatShortDate(n.created_at)}</p>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg">Recent Price Drops</h2>
            <Link to="/price-drops" className="text-xs font-bold text-violet-700 dark:text-violet-400 hover:underline">
              See All →
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {(data?.recent_price_drops || []).slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
