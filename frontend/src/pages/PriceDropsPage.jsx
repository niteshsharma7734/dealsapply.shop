import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, TrendingDown } from 'lucide-react'
import { Line, LineChart, ResponsiveContainer, Tooltip } from 'recharts'
import api from '../services/api'
import { formatPrice, formatShortDate } from '../utils/format'

export default function PriceDropsPage() {
  const [drops, setDrops] = useState([])
  const [stores, setStores] = useState([])
  const [store, setStore] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/stores').then(({ data }) => setStores(data.data || []))
  }, [])

  useEffect(() => {
    setLoading(true)
    api
      .get('/deals/recent-drops', { params: { store: store || undefined, per_page: 20 } })
      .then(({ data }) => setDrops(data.data?.data || []))
      .finally(() => setLoading(false))
  }, [store])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-slate-950 dark:text-white">Recent Price Drops</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time log of products whose tracked prices recently dropped.
          </p>
        </div>

        <select
          value={store}
          onChange={(e) => setStore(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
        >
          <option value="">All Retailers</option>
          {stores.map((s) => (
            <option key={s.id} value={s.slug}>{s.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {drops.map((product) => (
            <div
              key={product.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 grid md:grid-cols-12 gap-4 items-center shadow-xs"
            >
              <div className="md:col-span-5 flex items-center gap-4">
                <img
                  src={product.primary_image || '/assets/products/smartphone.svg'}
                  alt={product.title}
                  className="w-20 h-20 rounded-xl bg-slate-50 dark:bg-slate-800 object-contain p-2 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-violet-700 dark:text-violet-300">{product.store?.name}</span>
                    <span className="text-[11px] text-slate-400">· Dropped {formatShortDate(product.last_price_drop_at)}</span>
                  </div>
                  <Link
                    to={`/product/${product.slug}`}
                    className="font-display font-bold text-base text-slate-950 dark:text-white hover:text-violet-700 line-clamp-2"
                  >
                    {product.title}
                  </Link>
                </div>
              </div>

              <div className="md:col-span-3 flex items-center gap-4">
                <div>
                  <p className="text-xs text-slate-400">Previous</p>
                  <p className="text-sm font-semibold line-through text-slate-500">
                    {formatPrice(product.previous_price)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Current</p>
                  <p className="font-display font-extrabold text-lg text-emerald-600">
                    {formatPrice(product.current_price)}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 text-xs font-bold">
                  <TrendingDown className="w-3.5 h-3.5" /> -{product.drop_percentage}%
                </span>
              </div>

              <div className="md:col-span-2 h-14">
                {product.sparkline?.length > 1 && (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={product.sparkline}>
                      <Tooltip formatter={(v) => formatPrice(v)} labelFormatter={() => ''} />
                      <Line type="monotone" dataKey="price" stroke="#10B981" strokeWidth={2.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="md:col-span-2 flex justify-end gap-2">
                <Link
                  to={`/product/${product.slug}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold hover:border-violet-400"
                >
                  Graph
                </Link>
                <a
                  href={product.affiliate_url || product.product_url}
                  target="_blank"
                  rel="noreferrer"
                  className="smart-gradient-btn rounded-xl px-3.5 py-2 text-xs font-semibold text-white inline-flex items-center gap-1"
                >
                  Get Deal <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
