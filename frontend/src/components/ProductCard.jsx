import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Heart } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { formatPrice } from '../utils/format'

export default function ProductCard({ product, deal, onWishlistToggle }) {
  const { user } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()
  const [saved, setSaved] = useState(false)

  if (!product) return null

  const currentPrice = deal?.deal_price ?? product.current_price
  const originalPrice = deal?.original_price ?? product.original_price
  const discountPct = deal?.discount_percentage ?? product.discount_percentage
  const badgeText = deal?.badge_text || (discountPct > 0 ? `${discountPct}% OFF` : 'TRACKED')

  const handleWishlist = async (e) => {
    e.preventDefault()
    if (!user) {
      addToast('Sign in to save products to your wishlist.', 'info')
      navigate('/login')
      return
    }
    try {
      await api.post('/wishlist', { product_id: product.id })
      setSaved(true)
      addToast('Saved to your wishlist!')
      onWishlistToggle?.(product)
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not update wishlist.', 'error')
    }
  }

  const handleGetDeal = async () => {
    try {
      await api.post('/clicks', {
        store_id: product.store_id,
        product_id: product.id,
        deal_id: deal?.id || null,
        destination_url: product.affiliate_url || product.product_url,
      })
    } catch {
      // Non-blocking analytics
    }
    window.open(product.affiliate_url || product.product_url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="group flex flex-col justify-between rounded-[16px] border border-purple-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-[0_6px_24px_-10px_rgba(76,29,149,0.16)] hover:shadow-[0_14px_34px_-10px_rgba(76,29,149,0.28)] hover:border-violet-300 transition-all duration-200">
      <div>
        {/* Top Row: Purple Discount Pill + Circular Heart */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center rounded-full bg-gradient-to-r from-[#5B21B6] to-[#9333EA] text-white text-[10.5px] font-bold px-2.5 py-0.5 shadow-xs">
            {badgeText}
          </span>
          <button
            type="button"
            title="Save to Wishlist"
            onClick={handleWishlist}
            className={`w-7 h-7 rounded-full border flex items-center justify-center transition ${
              saved
                ? 'border-rose-300 bg-rose-50 text-rose-600'
                : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-500 hover:border-rose-300'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-rose-500' : ''}`} />
          </button>
        </div>

        {/* Centered Clean Product Image */}
        <Link to={`/product/${product.slug}`} className="block">
          <div className="h-32 flex items-center justify-center overflow-hidden my-1 p-2">
            <img
              src={product.primary_image || '/assets/products/smartphone.svg'}
              alt={product.title}
              loading="lazy"
              className="max-h-28 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
            />
          </div>

          <h3 className="font-display font-semibold text-[13.5px] text-[#160c38] dark:text-white line-clamp-1 mt-1 group-hover:text-[#5B21B6] transition-colors">
            {product.title}
          </h3>
        </Link>

        {/* Price + Strikethrough MRP */}
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-display font-extrabold text-[17px] text-[#160c38] dark:text-white">
            {formatPrice(currentPrice)}
          </span>
          {originalPrice && Number(originalPrice) > Number(currentPrice) && (
            <span className="text-xs text-slate-400 line-through">{formatPrice(originalPrice)}</span>
          )}
        </div>

        {/* Lowest Price Label */}
        <p className="mt-0.5 text-[11.5px] font-semibold text-[#5B21B6] dark:text-violet-300">
          Lowest: {formatPrice(product.lowest_price || currentPrice)}
        </p>
      </div>

      {/* Purple Pill Get Deal CTA + Centered View Graph */}
      <div className="mt-3.5 space-y-1.5 text-center">
        <button
          type="button"
          onClick={handleGetDeal}
          className="w-full smart-gradient-btn rounded-full py-2 px-4 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5"
        >
          Get Deal <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <Link
          to={`/product/${product.slug}`}
          className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-[#3B0CA3] py-0.5"
        >
          View Graph
        </Link>
      </div>
    </div>
  )
}
