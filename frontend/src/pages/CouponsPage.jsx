import { useEffect, useState } from 'react'
import { BadgeCheck, Copy, ExternalLink, ThumbsDown, ThumbsUp } from 'lucide-react'
import api from '../services/api'
import { useToast } from '../context/ToastContext'
import { formatPrice, formatShortDate } from '../utils/format'

export default function CouponsPage() {
  const { addToast } = useToast()
  const [coupons, setCoupons] = useState([])
  const [stores, setStores] = useState([])
  const [selectedStore, setSelectedStore] = useState('')
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/stores').then(({ data }) => setStores(data.data || []))
  }, [])

  useEffect(() => {
    setLoading(true)
    api
      .get('/coupons', {
        params: {
          store: selectedStore || undefined,
          verified_only: verifiedOnly ? 1 : undefined,
          q: search || undefined,
          per_page: 24,
        },
      })
      .then(({ data }) => setCoupons(data.data?.data || []))
      .finally(() => setLoading(false))
  }, [selectedStore, verifiedOnly, search])

  const handleCopy = (coupon) => {
    navigator.clipboard?.writeText(coupon.code)
    addToast(`Copied ${coupon.code} to clipboard!`)
  }

  const handleFeedback = async (coupon, worked) => {
    try {
      const { data } = await api.post(`/coupons/${coupon.id}/feedback`, { worked })
      setCoupons((prev) => prev.map((c) => (c.id === coupon.id ? data.data : c)))
      addToast(data.message)
    } catch {
      addToast('Could not submit feedback.', 'error')
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-display font-extrabold text-3xl text-slate-950 dark:text-white">Verified Promo Codes & Coupons</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Store-specific coupons with verification badges, minimum order rules, and live community feedback.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search coupon code or store offer..."
          className="flex-1 min-w-[220px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm"
        />
        <select
          value={selectedStore}
          onChange={(e) => setSelectedStore(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm"
        >
          <option value="">All Retailers</option>
          {stores.map((s) => (
            <option key={s.id} value={s.slug}>{s.name}</option>
          ))}
        </select>
        <label className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="rounded text-violet-600"
          />
          Verified Only
        </label>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-56 rounded-2xl border border-slate-200 dark:border-slate-800 animate-pulse bg-slate-50 dark:bg-slate-900" />
          ))}
        </div>
      ) : coupons.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <p className="font-semibold">No active coupons match your current filter.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {coupons.map((coupon) => (
            <div
              key={coupon.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    {coupon.store?.logo_url && <img src={coupon.store.logo_url} alt={coupon.store.name} className="h-6 rounded" />}
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{coupon.store?.name}</span>
                  </div>
                  {coupon.is_verified ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 text-[11px] font-bold">
                      <BadgeCheck className="w-3.5 h-3.5" /> Verified
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 px-2.5 py-0.5 text-[11px] font-semibold">
                      Pending Check
                    </span>
                  )}
                </div>

                <div className="inline-block rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-extrabold px-2.5 py-1 mb-2">
                  {coupon.discount_type === 'percentage' ? `${coupon.discount_value}% OFF` : `${formatPrice(coupon.discount_value)} OFF`}
                </div>

                <h2 className="font-display font-bold text-base text-slate-950 dark:text-white">{coupon.title}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{coupon.terms || coupon.description}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                  <span>Min Order: {formatPrice(coupon.min_order_amount)}</span>
                  {coupon.max_discount && <span>Max Cap: {formatPrice(coupon.max_discount)}</span>}
                  {coupon.expires_at && <span>Expires: {formatShortDate(coupon.expires_at)}</span>}
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-dashed border-violet-300 dark:border-violet-700 bg-violet-50/60 dark:bg-violet-950/30 px-3 py-2">
                  <code className="font-mono font-bold text-sm tracking-wider text-violet-800 dark:text-violet-200">
                    {coupon.code}
                  </code>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(coupon)}
                      className="inline-flex items-center gap-1 rounded-lg bg-violet-700 text-white px-3 py-1.5 text-xs font-semibold hover:bg-violet-800"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </button>
                    {coupon.affiliate_url && (
                      <a
                        href={coupon.affiliate_url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-violet-700"
                        title="Visit Store"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Did this code work?</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleFeedback(coupon, true)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-600 font-semibold"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" /> {coupon.success_count}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFeedback(coupon, false)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-500 font-semibold"
                    >
                      <ThumbsDown className="w-3.5 h-3.5" /> {coupon.failure_count}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
