import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BellRing, Check, Edit3, Trash2 } from 'lucide-react'
import api from '../services/api'
import { useToast } from '../context/ToastContext'
import { formatPrice, formatShortDate } from '../utils/format'

export default function AlertsPage() {
  const { addToast } = useToast()
  const [alerts, setAlerts] = useState([])
  const [history, setHistory] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [editTarget, setEditTarget] = useState('')
  const [editDropPct, setEditDropPct] = useState('')
  const [loading, setLoading] = useState(true)

  const loadAlerts = () => {
    setLoading(true)
    api
      .get('/alerts')
      .then(({ data }) => {
        setAlerts(data.data?.alerts || [])
        setHistory(data.data?.history || [])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadAlerts()
  }, [])

  const toggleActive = async (alert) => {
    try {
      const { data } = await api.put(`/alerts/${alert.id}`, { is_active: !alert.is_active })
      setAlerts((prev) => prev.map((a) => (a.id === alert.id ? data.data : a)))
      addToast(data.data.is_active ? 'Alert enabled.' : 'Alert paused.')
    } catch {
      addToast('Failed to update alert.', 'error')
    }
  }

  const saveEdit = async (id) => {
    try {
      const { data } = await api.put(`/alerts/${id}`, {
        target_price: Number(editTarget),
        drop_percentage_threshold: editDropPct ? Number(editDropPct) : null,
      })
      setAlerts((prev) => prev.map((a) => (a.id === id ? data.data : a)))
      setEditingId(null)
      addToast('Alert target updated.')
    } catch {
      addToast('Could not update alert.', 'error')
    }
  }

  const deleteAlert = async (id) => {
    try {
      await api.delete(`/alerts/${id}`)
      setAlerts((prev) => prev.filter((a) => a.id !== id))
      addToast('Alert deleted.')
    } catch {
      addToast('Could not delete alert.', 'error')
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-slate-950 dark:text-white">Price Alerts</h1>
          <p className="text-sm text-slate-500">Manage target prices, drop thresholds, and triggered alert history.</p>
        </div>
        <Link to="/price-tracker" className="smart-gradient-btn rounded-xl px-5 py-2.5 text-xs font-semibold text-white">
          + Track Another Product
        </Link>
      </div>

      {loading ? (
        <div className="h-44 rounded-2xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
      ) : alerts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <BellRing className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="font-display font-bold text-lg">No price alerts configured yet</p>
          <p className="text-sm text-slate-500 mt-1">Open any deal or product page and click Set Price Alert.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-[240px] flex-1">
                <img
                  src={alert.product?.primary_image || '/assets/products/smartphone.svg'}
                  alt={alert.product?.title}
                  className="w-16 h-16 rounded-xl bg-slate-50 dark:bg-slate-800 object-contain p-1.5"
                />
                <div>
                  <Link
                    to={`/product/${alert.product?.slug}`}
                    className="font-display font-bold text-sm hover:text-violet-700"
                  >
                    {alert.product?.title}
                  </Link>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {alert.product?.store?.name} · Current: <strong>{formatPrice(alert.product?.current_price)}</strong>
                  </p>
                </div>
              </div>

              {editingId === alert.id ? (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    value={editTarget}
                    onChange={(e) => setEditTarget(e.target.value)}
                    className="w-28 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs"
                    placeholder="Target ₹"
                  />
                  <input
                    type="number"
                    value={editDropPct}
                    onChange={(e) => setEditDropPct(e.target.value)}
                    className="w-24 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs"
                    placeholder="Drop %"
                  />
                  <button
                    type="button"
                    onClick={() => saveEdit(alert.id)}
                    className="rounded-xl bg-emerald-600 text-white px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> Save
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-6">
                  <div>
                    <p className="text-[11px] text-slate-400">Target Price</p>
                    <p className="font-display font-bold text-base text-violet-700 dark:text-violet-300">
                      {formatPrice(alert.target_price)}
                    </p>
                  </div>
                  {alert.drop_percentage_threshold && (
                    <div>
                      <p className="text-[11px] text-slate-400">Drop Threshold</p>
                      <p className="font-semibold text-sm">{alert.drop_percentage_threshold}%+</p>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleActive(alert)}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    alert.is_active
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
                  }`}
                >
                  {alert.is_active ? 'Active' : 'Paused'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(alert.id)
                    setEditTarget(alert.target_price)
                    setEditDropPct(alert.drop_percentage_threshold || '')
                  }}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-violet-700"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteAlert(alert.id)}
                  className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Triggered Alert History */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <h2 className="font-display font-bold text-lg mb-4">Alert Trigger History</h2>
        {history.length === 0 ? (
          <p className="text-sm text-slate-500">No alert triggers recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-4">Product</th>
                  <th className="py-2 pr-4">Triggered Price</th>
                  <th className="py-2 pr-4">Channel</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {history.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4 font-semibold">{log.product?.title}</td>
                    <td className="py-2.5 pr-4 font-bold text-emerald-600">{formatPrice(log.triggered_price)}</td>
                    <td className="py-2.5 pr-4">{log.channel}</td>
                    <td className="py-2.5 pr-4 uppercase font-bold">{log.status}</td>
                    <td className="py-2.5">{formatShortDate(log.sent_at || log.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
