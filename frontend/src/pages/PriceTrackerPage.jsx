import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BellRing, CheckCircle2, Info, Search } from 'lucide-react'
import api from '../services/api'
import { useToast } from '../context/ToastContext'
import PriceHistoryChart from '../components/PriceHistoryChart'
import PriceAlertModal from '../components/PriceAlertModal'
import { formatPrice } from '../utils/format'

const SAMPLE_URLS = [
  { label: 'Amazon — Samsung Galaxy M15 5G', url: 'https://www.amazon.in/dp/B0DEMO-M15' },
  { label: 'Flipkart — boAt Airdopes 121 Pro', url: 'https://www.flipkart.com/boat-airdopes-121-pro/p/itmDEMO121' },
  { label: 'Myntra — Nike Revolution 7 Shoes', url: 'https://www.myntra.com/sports-shoes/nike/nike-revolution-7/24981122/buy' },
]

export default function PriceTrackerPage() {
  const { addToast } = useToast()
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [tracked, setTracked] = useState(null)
  const [alertOpen, setAlertOpen] = useState(false)

  const handleTrack = async (targetUrl) => {
    const clean = (targetUrl ?? url).trim()
    if (!clean) return
    setUrl(clean)
    setLoading(true)
    try {
      const { data } = await api.post('/products/track', { url: clean })
      setTracked(data.data)
      addToast(data.message)
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to track product URL.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const product = tracked?.product

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="text-center max-w-2xl mx-auto mb-8">
        <span className="inline-flex rounded-full bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 px-3.5 py-1 text-xs font-bold mb-3">
          Modular URL Price Tracker
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-950 dark:text-white">
          Paste Any Product URL to Track Its Price
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
          Supports Amazon India, Flipkart, Myntra, Ajio, and Tata CLiQ with SSRF-protected URL validation.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          handleTrack()
        }}
        className="flex flex-col sm:flex-row gap-2.5 p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg max-w-3xl mx-auto"
      >
        <div className="flex items-center gap-2.5 flex-1 px-3">
          <Search className="w-5 h-5 text-violet-600 shrink-0" />
          <input
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.amazon.in/dp/..."
            className="w-full bg-transparent text-sm py-2.5 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="smart-gradient-btn rounded-xl px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {loading ? 'Analyzing URL...' : 'Track Product'}
        </button>
      </form>

      <div className="flex flex-wrap justify-center gap-2 mt-4">
        <span className="text-xs text-slate-400 self-center">Quick sample URLs:</span>
        {SAMPLE_URLS.map((s) => (
          <button
            key={s.url}
            type="button"
            onClick={() => handleTrack(s.url)}
            className="rounded-full border border-slate-200 dark:border-slate-700 px-3 py-1 text-xs font-medium hover:border-violet-400 hover:text-violet-700 transition"
          >
            {s.label}
          </button>
        ))}
      </div>

      {product && (
        <div className="mt-10 space-y-6">
          {tracked.is_demo_data && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <Info className="w-4 h-4 shrink-0" />
              <span>
                Retrieved via SmartShop&apos;s labelled <strong>Demo Retailer Adapter</strong>. Administrators can connect live partner API keys in Admin → Stores &amp; Integrations.
              </span>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 grid md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-3 h-44 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center p-4">
              <img src={product.primary_image || '/assets/products/smartphone.svg'} alt={product.title} className="max-h-36 object-contain" />
            </div>
            <div className="md:col-span-9 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 px-3 py-0.5 text-xs font-bold">
                  {product.store?.name}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" /> Tracking Active
                </span>
              </div>
              <h2 className="font-display font-bold text-2xl text-slate-950 dark:text-white">{product.title}</h2>
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-display font-extrabold text-3xl text-violet-700 dark:text-violet-300">
                  {formatPrice(product.current_price)}
                </span>
                {product.original_price > product.current_price && (
                  <span className="text-sm line-through text-slate-400">{formatPrice(product.original_price)}</span>
                )}
                <span className="text-xs font-semibold text-slate-500">
                  Lowest: {formatPrice(product.lowest_price)} · Avg: {formatPrice(product.average_price)} · Highest: {formatPrice(product.highest_price)}
                </span>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAlertOpen(true)}
                  className="smart-gradient-btn rounded-xl px-5 py-2.5 text-xs font-semibold text-white inline-flex items-center gap-2"
                >
                  <BellRing className="w-4 h-4" /> Set Target Price Alert
                </button>
                <Link
                  to={`/product/${product.slug}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 hover:border-violet-400"
                >
                  Full Product Page &amp; Comparison <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          <PriceHistoryChart
            productId={product.id}
            initialHistory={tracked.price_history}
            dataSource={product.data_source}
          />
        </div>
      )}

      <PriceAlertModal product={product} isOpen={alertOpen} onClose={() => setAlertOpen(false)} />
    </div>
  )
}
