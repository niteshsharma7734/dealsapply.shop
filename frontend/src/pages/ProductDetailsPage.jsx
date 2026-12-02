import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  BadgeCheck,
  BellRing,
  Check,
  Copy,
  ExternalLink,
  Heart,
  Info,
  ShieldCheck,
  Star,
} from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import PriceHistoryChart from '../components/PriceHistoryChart'
import PriceAlertModal from '../components/PriceAlertModal'
import ProductCard from '../components/ProductCard'
import { ChartSkeleton } from '../components/Skeletons'
import { formatPrice } from '../utils/format'

export default function ProductDetailsPage() {
  const { slug } = useParams()
  const { user } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const [payload, setPayload] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(null)
  const [alertOpen, setAlertOpen] = useState(false)

  useEffect(() => {
    setLoading(true)
    api
      .get(`/products/${slug}`)
      .then(({ data }) => {
        setPayload(data.data)
        setActiveImage(data.data.product.primary_image)
      })
      .catch(() => addToast('Product not found.', 'error'))
      .finally(() => setLoading(false))
  }, [slug, addToast])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="h-72 rounded-2xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
        <ChartSkeleton />
      </div>
    )
  }

  if (!payload?.product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display font-bold text-2xl">Product Not Found</h1>
        <Link to="/deals" className="mt-4 inline-block smart-gradient-btn rounded-xl px-5 py-2.5 text-sm font-semibold text-white">
          Browse Deals
        </Link>
      </div>
    )
  }

  const { product, price_history, comparisons, available_coupons, similar_products } = payload

  const handleWishlist = async () => {
    if (!user) {
      addToast('Sign in to save items to your wishlist.', 'info')
      navigate('/login')
      return
    }
    try {
      await api.post('/wishlist', { product_id: product.id })
      addToast('Saved to wishlist!')
    } catch {
      addToast('Could not save to wishlist.', 'error')
    }
  }

  const handleBuyNow = async () => {
    try {
      await api.post('/clicks', {
        store_id: product.store_id,
        product_id: product.id,
        destination_url: product.affiliate_url || product.product_url,
      })
    } catch {
      // Non-blocking
    }
    window.open(product.affiliate_url || product.product_url, '_blank', 'noopener,noreferrer')
  }

  const gallery = product.images?.length
    ? product.images
    : [{ id: 'primary', image_url: product.primary_image || '/assets/products/smartphone.svg', alt_text: product.title }]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {product.data_source === 'demo_adapter' && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200">
          <Info className="w-4 h-4 shrink-0" />
          <span>
            This product&apos;s price history is powered by SmartShop&apos;s clearly labelled <strong>Demo Adapter</strong> until a live retailer API key is configured.
          </span>
        </div>
      )}

      {/* Top Product Overview */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-3">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 h-80 flex items-center justify-center p-6">
            <img
              src={activeImage || product.primary_image || '/assets/products/smartphone.svg'}
              alt={product.title}
              className="max-h-64 object-contain"
            />
          </div>
          {gallery.length > 1 && (
            <div className="flex gap-2">
              {gallery.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImage(img.image_url)}
                  className={`w-16 h-16 rounded-xl border p-1.5 bg-white dark:bg-slate-900 ${
                    activeImage === img.image_url ? 'border-violet-600' : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <img src={img.image_url} alt={img.alt_text || product.title} className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            {product.store?.logo_url && <img src={product.store.logo_url} alt={product.store.name} className="h-6 rounded" />}
            <span className="text-xs font-bold text-violet-700 dark:text-violet-300">{product.store?.name}</span>
            {product.brand && (
              <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-0.5 text-xs font-semibold">
                Brand: {product.brand}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-500">
              <Star className="w-3.5 h-3.5 fill-amber-400" /> {Number(product.rating || 4.5).toFixed(1)} ({product.reviews_count} reviews)
            </span>
          </div>

          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-950 dark:text-white leading-tight">
            {product.title}
          </h1>

          <div className="flex flex-wrap items-baseline gap-3">
            <span className="font-display font-extrabold text-4xl text-slate-950 dark:text-white">
              {formatPrice(product.current_price)}
            </span>
            {product.original_price > product.current_price && (
              <span className="text-lg line-through text-slate-400">{formatPrice(product.original_price)}</span>
            )}
            {product.discount_percentage > 0 && (
              <span className="rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-3 py-1 text-xs font-extrabold">
                {product.discount_percentage}% OFF
              </span>
            )}
          </div>

          {/* Historical Price Summary Cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 p-3">
              <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">Lowest Recorded</p>
              <p className="font-display font-extrabold text-lg text-emerald-700 dark:text-emerald-200">
                {formatPrice(product.lowest_price)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3">
              <p className="text-[11px] font-semibold text-slate-500">Average Price</p>
              <p className="font-display font-extrabold text-lg">{formatPrice(product.average_price)}</p>
            </div>
            <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/30 p-3">
              <p className="text-[11px] font-semibold text-rose-700 dark:text-rose-300">Highest Recorded</p>
              <p className="font-display font-extrabold text-lg text-rose-700 dark:text-rose-200">
                {formatPrice(product.highest_price)}
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{product.description}</p>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={handleBuyNow}
              className="smart-gradient-btn rounded-xl px-6 py-3 text-sm font-semibold text-white inline-flex items-center gap-2"
            >
              Buy Now on {product.store?.name} <ExternalLink className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setAlertOpen(true)}
              className="rounded-xl border border-violet-300 dark:border-violet-700 bg-violet-50 dark:bg-violet-950/40 px-5 py-3 text-sm font-semibold text-violet-700 dark:text-violet-300 inline-flex items-center gap-2 hover:bg-violet-100"
            >
              <BellRing className="w-4 h-4" /> Set Price Drop Alert
            </button>
            <button
              type="button"
              onClick={handleWishlist}
              className="rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-3 text-sm font-semibold inline-flex items-center gap-2 hover:border-rose-400 hover:text-rose-600"
            >
              <Heart className="w-4 h-4" /> Add to Wishlist
            </button>
          </div>
        </div>
      </div>

      {/* Historical Price Chart */}
      <PriceHistoryChart
        productId={product.id}
        initialHistory={price_history}
        dataSource={product.data_source}
      />

      {/* Cross-Store Price Comparison Engine */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display font-bold text-xl">Price Comparison Across Retailers</h2>
            <p className="text-xs text-slate-500">Matched by model number, brand, and product identifiers</p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
            <ShieldCheck className="w-4 h-4" /> Best Price Highlighted
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="py-3 pr-4">Store</th>
                <th className="py-3 pr-4">Product</th>
                <th className="py-3 pr-4">Price</th>
                <th className="py-3 pr-4">Shipping</th>
                <th className="py-3 pr-4">Availability</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(comparisons || []).map((row) => (
                <tr key={row.product_id} className={row.is_best_price ? 'bg-emerald-50/40 dark:bg-emerald-950/20' : ''}>
                  <td className="py-3.5 pr-4 font-semibold">
                    <div className="flex items-center gap-2">
                      {row.store.logo_url && <img src={row.store.logo_url} alt={row.store.name} className="h-5 rounded" />}
                      <span>{row.store.name}</span>
                    </div>
                  </td>
                  <td className="py-3.5 pr-4">
                    <Link to={`/product/${row.slug}`} className="hover:text-violet-700 font-medium line-clamp-1">
                      {row.title}
                    </Link>
                  </td>
                  <td className="py-3.5 pr-4 font-display font-bold">
                    <div className="flex items-center gap-2">
                      <span>{formatPrice(row.current_price)}</span>
                      {row.is_best_price && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5">
                          <Check className="w-3 h-3" /> Best Price
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 text-xs text-slate-500">{row.shipping_info}</td>
                  <td className="py-3.5 pr-4 text-xs font-semibold text-emerald-600">{row.availability_text}</td>
                  <td className="py-3.5 text-right">
                    <a
                      href={row.product_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-violet-700 text-white px-3 py-1.5 text-xs font-semibold hover:bg-violet-800"
                    >
                      Visit <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Available Coupons for this Store */}
      {available_coupons?.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="font-display font-bold text-xl mb-4">Available Coupons for {product.store?.name}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {available_coupons.map((coupon) => (
              <div key={coupon.id} className="rounded-xl border border-dashed border-violet-300 dark:border-violet-700 p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5">
                    <code className="font-mono font-bold text-sm text-violet-700 dark:text-violet-300">{coupon.code}</code>
                    {coupon.is_verified && <BadgeCheck className="w-4 h-4 text-emerald-500" />}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{coupon.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(coupon.code)
                    addToast(`Copied ${coupon.code}!`)
                  }}
                  className="rounded-lg bg-violet-700 text-white px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Similar Products */}
      {similar_products?.length > 0 && (
        <div>
          <h2 className="font-display font-bold text-xl mb-4">Similar Products</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {similar_products.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      )}

      <PriceAlertModal product={product} isOpen={alertOpen} onClose={() => setAlertOpen(false)} />
    </div>
  )
}
