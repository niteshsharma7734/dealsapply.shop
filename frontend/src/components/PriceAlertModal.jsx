import { useState } from 'react'
import { BellRing, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { formatPrice } from '../utils/format'

export default function PriceAlertModal({ product, isOpen, onClose, onSaved }) {
  const { user } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const suggestedTarget = Math.max(99, Math.round((product?.current_price || 1000) * 0.9))
  const [targetPrice, setTargetPrice] = useState(suggestedTarget)
  const [dropPct, setDropPct] = useState(10)
  const [notifyEmail, setNotifyEmail] = useState(true)
  const [notifyPush, setNotifyPush] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  if (!isOpen || !product) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) {
      onClose()
      addToast('Please sign in to create price alerts.', 'info')
      navigate('/login')
      return
    }

    setSubmitting(true)
    try {
      const { data } = await api.post('/alerts', {
        product_id: product.id,
        target_price: Number(targetPrice),
        drop_percentage_threshold: dropPct ? Number(dropPct) : null,
        notify_email: notifyEmail,
        notify_push: notifyPush,
      })
      addToast(data.message || 'Price alert activated!')
      onSaved?.(data.data)
      onClose()
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not save alert.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 flex items-center justify-center">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-slate-900 dark:text-white">Set Price Drop Alert</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Get notified instantly when price drops</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 mb-5 flex items-center gap-3">
          <img
            src={product.primary_image || '/assets/products/smartphone.svg'}
            alt={product.title}
            className="w-12 h-12 rounded-lg object-contain bg-white p-1"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">{product.title}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Current: <span className="font-semibold text-violet-700 dark:text-violet-300">{formatPrice(product.current_price)}</span>
              {product.lowest_price ? ` · Lowest: ${formatPrice(product.lowest_price)}` : ''}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Target Price (₹)
            </label>
            <input
              type="number"
              min="1"
              required
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Or Notify on Drop Percentage (%)
            </label>
            <select
              value={dropPct}
              onChange={(e) => setDropPct(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="5">At least 5% drop</option>
              <option value="10">At least 10% drop</option>
              <option value="20">At least 20% drop</option>
              <option value="30">At least 30% drop</option>
            </select>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.checked)}
                className="rounded text-violet-600 focus:ring-violet-500"
              />
              Email alerts
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={notifyPush}
                onChange={(e) => setNotifyPush(e.target.checked)}
                className="rounded text-violet-600 focus:ring-violet-500"
              />
              Push / In-App alerts
            </label>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 smart-gradient-btn rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Activate Alert'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
