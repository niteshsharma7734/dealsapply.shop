import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, GitCompare, HeartOff, Trash2 } from 'lucide-react'
import api from '../services/api'
import { useToast } from '../context/ToastContext'
import { formatPrice } from '../utils/format'

export default function WishlistPage() {
  const { addToast } = useToast()
  const [items, setItems] = useState([])
  const [compareIds, setCompareIds] = useState([])
  const [loading, setLoading] = useState(true)

  const loadWishlist = () => {
    setLoading(true)
    api
      .get('/wishlist')
      .then(({ data }) => setItems(data.data?.items || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadWishlist()
  }, [])

  const removeItem = async (id) => {
    try {
      await api.delete(`/wishlist/${id}`)
      setItems((prev) => prev.filter((item) => item.id !== id))
      setCompareIds((prev) => prev.filter((c) => c !== id))
      addToast('Removed from wishlist.')
    } catch {
      addToast('Could not remove item.', 'error')
    }
  }

  const toggleCompare = (id) => {
    setCompareIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev))
  }

  const compareItems = items.filter((item) => compareIds.includes(item.id))

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-slate-950 dark:text-white">My Wishlist</h1>
          <p className="text-sm text-slate-500">Track saved products, check live price changes, and compare items side-by-side.</p>
        </div>
        <Link to="/deals" className="smart-gradient-btn rounded-xl px-5 py-2.5 text-xs font-semibold text-white">
          Discover More Deals
        </Link>
      </div>

      {compareItems.length >= 2 && (
        <div className="rounded-2xl border border-violet-300 dark:border-violet-800 bg-violet-50/50 dark:bg-violet-950/20 p-5">
          <h2 className="font-display font-bold text-base mb-3 flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-violet-700" /> Side-by-Side Wishlist Comparison
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {compareItems.map((item) => (
              <div key={item.id} className="rounded-xl bg-white dark:bg-slate-900 p-4 border border-slate-200 dark:border-slate-800">
                <p className="font-semibold text-sm line-clamp-1">{item.product?.title}</p>
                <p className="text-xs text-slate-500 mt-1">Store: {item.product?.store?.name}</p>
                <p className="font-display font-bold text-lg text-violet-700 dark:text-violet-300 mt-1">
                  {formatPrice(item.product?.current_price)}
                </p>
                <p className="text-xs text-emerald-600">Lowest: {formatPrice(item.product?.lowest_price)}</p>
                <p className="text-xs text-slate-500 mt-1">Discount: {item.product?.discount_percentage}%</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-44 rounded-2xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
          <HeartOff className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="font-display font-bold text-lg">Your wishlist is empty</h2>
          <p className="text-sm text-slate-500 mt-1">Click the heart icon on any deal or product page to save it here.</p>
          <Link to="/deals" className="mt-4 inline-block smart-gradient-btn rounded-xl px-5 py-2.5 text-xs font-semibold text-white">
            Explore Deals
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="flex gap-4">
                <img
                  src={item.product?.primary_image || '/assets/products/smartphone.svg'}
                  alt={item.product?.title}
                  className="w-20 h-20 rounded-xl bg-slate-50 dark:bg-slate-800 object-contain p-2 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-bold text-violet-700 dark:text-violet-300">
                    {item.product?.store?.name}
                  </span>
                  <Link
                    to={`/product/${item.product?.slug}`}
                    className="block font-display font-bold text-sm text-slate-950 dark:text-white hover:text-violet-700 line-clamp-2 mt-0.5"
                  >
                    {item.product?.title}
                  </Link>
                  <div className="flex items-baseline gap-2 mt-1.5">
                    <span className="font-display font-extrabold text-lg">
                      {formatPrice(item.product?.current_price)}
                    </span>
                    <span className="text-xs text-slate-400">Saved at {formatPrice(item.added_price)}</span>
                  </div>
                  {item.price_difference > 0 && (
                    <span className="inline-block mt-1 text-[11px] font-bold text-emerald-600">
                      Dropped {formatPrice(item.price_difference)} since saved!
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={compareIds.includes(item.id)}
                    onChange={() => toggleCompare(item.id)}
                    className="rounded text-violet-600"
                  />
                  Compare
                </label>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/product/${item.product?.slug}`}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1 hover:border-violet-400"
                  >
                    Details <ArrowRight className="w-3 h-3" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    title="Remove"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
