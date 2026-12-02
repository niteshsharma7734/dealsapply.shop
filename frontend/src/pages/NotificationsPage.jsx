import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import api from '../services/api'
import { useToast } from '../context/ToastContext'
import { formatShortDate } from '../utils/format'

export default function NotificationsPage() {
  const { addToast } = useToast()
  const [notifications, setNotifications] = useState([])
  const [typeFilter, setTypeFilter] = useState('')
  const [loading, setLoading] = useState(true)

  const loadNotifications = () => {
    setLoading(true)
    api
      .get('/notifications', { params: { type: typeFilter || undefined } })
      .then(({ data }) => setNotifications(data.data?.data || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadNotifications()
  }, [typeFilter])

  const markRead = async (id) => {
    await api.post(`/notifications/${id}/read`)
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n)))
  }

  const markAllRead = async () => {
    await api.post('/notifications/read-all')
    setNotifications((prev) => prev.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() })))
    addToast('All notifications marked as read.')
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-slate-950 dark:text-white">Notifications</h1>
          <p className="text-sm text-slate-500">Price alerts, coupon updates, deal notifications, and system messages.</p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
          >
            <option value="">All Types</option>
            <option value="price_alert">Price Alerts</option>
            <option value="coupon">Coupons</option>
            <option value="deal">Deals</option>
            <option value="system">System</option>
          </select>
          <button
            type="button"
            onClick={markAllRead}
            className="rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 hover:border-violet-400"
          >
            <CheckCheck className="w-4 h-4 text-emerald-600" /> Mark All Read
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <Bell className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="font-semibold">You&apos;re all caught up!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-4 ${
                n.read_at
                  ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                  : 'border-violet-300 dark:border-violet-700 bg-violet-50/50 dark:bg-violet-950/30'
              }`}
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="rounded-full bg-violet-100 dark:bg-violet-900 text-violet-700 dark:text-violet-300 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                    {n.type.replace('_', ' ')}
                  </span>
                  <span className="text-[11px] text-slate-400">{formatShortDate(n.created_at)}</span>
                </div>
                <h2 className="font-display font-bold text-sm">{n.title}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{n.message}</p>
              </div>
              <div className="flex items-center gap-2">
                {n.action_url && (
                  <Link
                    to={n.action_url}
                    className="rounded-lg bg-violet-700 text-white px-3 py-1.5 text-xs font-semibold"
                  >
                    View
                  </Link>
                )}
                {!n.read_at && (
                  <button
                    type="button"
                    onClick={() => markRead(n.id)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
