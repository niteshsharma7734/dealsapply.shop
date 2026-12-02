import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, BadgeCheck, Copy, ExternalLink } from 'lucide-react'
import api from '../services/api'
import { useToast } from '../context/ToastContext'
import ProductCard from '../components/ProductCard'

export default function StoresPage() {
  const { slug } = useParams()
  const { addToast } = useToast()
  const [stores, setStores] = useState([])
  const [storeDetail, setStoreDetail] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    if (slug) {
      api
        .get(`/stores/${slug}`)
        .then(({ data }) => setStoreDetail(data.data))
        .finally(() => setLoading(false))
    } else {
      setStoreDetail(null)
      api
        .get('/stores')
        .then(({ data }) => setStores(data.data || []))
        .finally(() => setLoading(false))
    }
  }, [slug])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-44 rounded-2xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
        ))}
      </div>
    )
  }

  if (slug && storeDetail?.store) {
    const { store, products, coupons } = storeDetail
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {store.logo_url && <img src={store.logo_url} alt={store.name} className="h-12 rounded-xl" />}
            <div>
              <h1 className="font-display font-extrabold text-2xl">{store.name}</h1>
              <p className="text-sm text-slate-500">{store.description}</p>
            </div>
          </div>
          <div className="flex gap-2.5">
            <Link to="/stores" className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold">
              All Stores
            </Link>
            <a
              href={store.website_url}
              target="_blank"
              rel="noreferrer"
              className="smart-gradient-btn rounded-xl px-4 py-2 text-xs font-semibold text-white inline-flex items-center gap-1.5"
            >
              Visit {store.name} <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {coupons?.length > 0 && (
          <div>
            <h2 className="font-display font-bold text-xl mb-4">Active {store.name} Coupons</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {coupons.map((c) => (
                <div key={c.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <code className="font-mono font-bold text-sm text-violet-700 dark:text-violet-300">{c.code}</code>
                      {c.is_verified && <BadgeCheck className="w-4 h-4 text-emerald-500" />}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{c.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(c.code)
                      addToast(`Copied ${c.code}!`)
                    }}
                    className="rounded-lg bg-violet-700 text-white px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <h2 className="font-display font-bold text-xl mb-4">Popular Products on {store.name}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(products || []).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-display font-extrabold text-3xl text-slate-950 dark:text-white">Supported Retailers & Stores</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Explore store-specific deals, verified promo codes, and tracked products.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {stores.map((store) => (
          <div
            key={store.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between shadow-xs hover:shadow-lg transition"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                {store.logo_url && <img src={store.logo_url} alt={store.name} className="h-9 rounded-lg" />}
                <span className="text-xs font-semibold text-slate-400">{store.domain}</span>
              </div>
              <h2 className="font-display font-bold text-xl">{store.name}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{store.description}</p>

              <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2">
                  <p className="font-display font-bold text-base">{store.products_count}</p>
                  <p className="text-[11px] text-slate-500">Products</p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2">
                  <p className="font-display font-bold text-base">{store.deals_count}</p>
                  <p className="text-[11px] text-slate-500">Deals</p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2">
                  <p className="font-display font-bold text-base">{store.coupons_count}</p>
                  <p className="text-[11px] text-slate-500">Coupons</p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <Link
                to={`/stores/${store.slug}`}
                className="flex-1 smart-gradient-btn rounded-xl py-2.5 text-center text-xs font-semibold text-white inline-flex items-center justify-center gap-1"
              >
                View Store Deals <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
