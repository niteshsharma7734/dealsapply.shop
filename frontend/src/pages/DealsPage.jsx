import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Filter, RotateCcw } from 'lucide-react'
import api from '../services/api'
import ProductCard from '../components/ProductCard'
import { ProductCardSkeleton } from '../components/Skeletons'

const DEAL_TABS = [
  { key: '', label: 'All Deals' },
  { key: 'trending', label: 'Trending Deals' },
  { key: 'todays_best', label: "Today's Best" },
  { key: 'lowest_ever', label: 'Lowest Ever' },
]

export default function DealsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [dealsData, setDealsData] = useState(null)
  const [stores, setStores] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  const [type, setType] = useState(searchParams.get('type') || '')
  const [store, setStore] = useState(searchParams.get('store') || '')
  const [category, setCategory] = useState(searchParams.get('category') || '')
  const [minDiscount, setMinDiscount] = useState(searchParams.get('min_discount') || '')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') || '')
  const [sort, setSort] = useState(searchParams.get('sort') || 'popularity')
  const [q, setQ] = useState(searchParams.get('q') || '')
  const [page, setPage] = useState(1)

  useEffect(() => {
    Promise.all([api.get('/stores'), api.get('/categories')]).then(([sRes, cRes]) => {
      setStores(sRes.data.data || [])
      setCategories(cRes.data.data || [])
    })
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = {
      type: type || undefined,
      store: store || undefined,
      category: category || undefined,
      min_discount: minDiscount || undefined,
      max_price: maxPrice || undefined,
      sort,
      q: q || undefined,
      page,
      per_page: 12,
    }
    api
      .get('/deals', { params })
      .then(({ data }) => setDealsData(data.data))
      .finally(() => setLoading(false))
  }, [type, store, category, minDiscount, maxPrice, sort, q, page])

  const resetFilters = () => {
    setType('')
    setStore('')
    setCategory('')
    setMinDiscount('')
    setMaxPrice('')
    setSort('popularity')
    setQ('')
    setPage(1)
    setSearchParams({})
  }

  const deals = dealsData?.data || []

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-slate-950 dark:text-white">Curated Smart Deals</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Filter verified discounts across Amazon, Flipkart, Myntra, Ajio, and Tata CLiQ
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {DEAL_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setType(tab.key)
                setPage(1)
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                type === tab.key
                  ? 'smart-gradient-btn text-white'
                  : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">Search</label>
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
            }}
            placeholder="Keyword..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">Store</label>
          <select
            value={store}
            onChange={(e) => {
              setStore(e.target.value)
              setPage(1)
            }}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
          >
            <option value="">All Stores</option>
            {stores.map((s) => (
              <option key={s.id} value={s.slug}>{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value)
              setPage(1)
            }}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">Min Discount</label>
          <select
            value={minDiscount}
            onChange={(e) => {
              setMinDiscount(e.target.value)
              setPage(1)
            }}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
          >
            <option value="">Any Discount</option>
            <option value="30">30%+ Off</option>
            <option value="40">40%+ Off</option>
            <option value="50">50%+ Off</option>
            <option value="60">60%+ Off</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 mb-1">Max Price (₹)</label>
          <select
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value)
              setPage(1)
            }}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
          >
            <option value="">Any Price</option>
            <option value="499">Under ₹499</option>
            <option value="999">Under ₹999</option>
            <option value="1499">Under ₹1,499</option>
            <option value="5000">Under ₹5,000</option>
            <option value="15000">Under ₹15,000</option>
          </select>
        </div>
        <div className="flex gap-2">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
          >
            <option value="popularity">Popular</option>
            <option value="discount">Top Discount</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
          <button
            type="button"
            onClick={resetFilters}
            title="Reset Filters"
            className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-slate-500 hover:text-violet-700"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      ) : deals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <Filter className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="font-display font-bold text-lg">No matching deals found</h3>
          <p className="text-sm text-slate-500 mt-1">Try adjusting your price cap, store, or discount filters.</p>
          <button type="button" onClick={resetFilters} className="mt-4 smart-gradient-btn rounded-xl px-5 py-2 text-xs font-semibold text-white">
            Reset All Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {deals.map((deal) => (
              <ProductCard key={deal.id} deal={deal} product={deal.product} />
            ))}
          </div>

          {dealsData?.last_page > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: dealsData.last_page }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPage(idx + 1)}
                  className={`w-9 h-9 rounded-xl text-xs font-bold ${
                    page === idx + 1
                      ? 'smart-gradient-btn text-white'
                      : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
