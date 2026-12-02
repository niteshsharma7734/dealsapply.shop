import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../services/api'
import ProductCard from '../components/ProductCard'
import { ProductCardSkeleton } from '../components/Skeletons'

export default function CategoryPage() {
  const { slug } = useParams()
  const [data, setData] = useState(null)
  const [stores, setStores] = useState([])
  const [loading, setLoading] = useState(true)

  const [store, setStore] = useState('')
  const [brand, setBrand] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [minDiscount, setMinDiscount] = useState('')
  const [sort, setSort] = useState('popularity')
  const [page, setPage] = useState(1)

  useEffect(() => {
    api.get('/stores').then(({ data: res }) => setStores(res.data || []))
  }, [])

  useEffect(() => {
    setLoading(true)
    api
      .get(`/categories/${slug}`, {
        params: {
          store: store || undefined,
          brand: brand || undefined,
          max_price: maxPrice || undefined,
          min_discount: minDiscount || undefined,
          sort,
          page,
        },
      })
      .then(({ data: res }) => setData(res.data))
      .finally(() => setLoading(false))
  }, [slug, store, brand, maxPrice, minDiscount, sort, page])

  const category = data?.category
  const products = data?.products?.data || []

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="smart-gradient rounded-3xl p-7 text-white shadow-lg">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-300">Category Showcase</span>
        <h1 className="font-display font-extrabold text-3xl mt-1">{category?.name || slug}</h1>
        <p className="text-sm text-violet-100 mt-1 max-w-2xl">
          {category?.description || 'Browse verified price history and deals in this category.'}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <select
          value={store}
          onChange={(e) => setStore(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
        >
          <option value="">All Stores</option>
          {stores.map((s) => (
            <option key={s.id} value={s.slug}>{s.name}</option>
          ))}
        </select>

        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
        >
          <option value="">All Brands</option>
          {(data?.brands || []).map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>

        <select
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
        >
          <option value="">Any Price</option>
          <option value="999">Under ₹999</option>
          <option value="2500">Under ₹2,500</option>
          <option value="10000">Under ₹10,000</option>
          <option value="30000">Under ₹30,000</option>
        </select>

        <select
          value={minDiscount}
          onChange={(e) => setMinDiscount(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
        >
          <option value="">Any Discount</option>
          <option value="30">30%+ Off</option>
          <option value="50">50%+ Off</option>
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
        >
          <option value="popularity">Sort: Popular</option>
          <option value="discount">Sort: Highest Discount</option>
          <option value="price_asc">Sort: Price Low-High</option>
          <option value="price_desc">Sort: Price High-Low</option>
        </select>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <p className="font-semibold">No products found for the selected filters.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {data?.products?.last_page > 1 && (
        <div className="flex justify-center gap-2 pt-4">
          {Array.from({ length: data.products.last_page }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPage(idx + 1)}
              className={`w-9 h-9 rounded-xl text-xs font-bold ${
                page === idx + 1 ? 'smart-gradient-btn text-white' : 'border border-slate-200 dark:border-slate-700'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
