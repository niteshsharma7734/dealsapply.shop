import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Gift,
  Headphones,
  Home as HomeIcon,
  Laptop,
  Plus,
  Minus,
  Search,
  Shirt,
  ShoppingCart,
  Sparkles,
  Star,
  Tag,
} from 'lucide-react'
import api from '../services/api'
import { useToast } from '../context/ToastContext'
import ProductCard from '../components/ProductCard'
import { ProductCardSkeleton } from '../components/Skeletons'
import { formatPrice, looksLikeUrl } from '../utils/format'

const CATEGORY_CARDS = [
  { label: 'Fashion', to: '/category/clothing', icon: Shirt, color: 'text-violet-600 bg-violet-50 dark:bg-violet-950/60' },
  { label: 'Electronics', to: '/category/electronics', icon: Laptop, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/60' },
  { label: 'Accessories', to: '/category/fashion-accessories', icon: Headphones, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60' },
  { label: 'Beauty', to: '/category/grooming', icon: Sparkles, color: 'text-pink-500 bg-pink-50 dark:bg-pink-950/60' },
  { label: 'Grocery', to: '/category/grocery', icon: ShoppingCart, color: 'text-rose-500 bg-rose-50 dark:bg-rose-950/60' },
  { label: 'Home & Living', to: '/category/home-kitchen', icon: HomeIcon, color: 'text-sky-600 bg-sky-50 dark:bg-sky-950/60' },
  { label: 'Under ₹499', to: '/deals?max_price=499', icon: Gift, color: 'text-red-500 bg-red-50 dark:bg-red-950/60' },
  { label: 'Under ₹999', to: '/deals?max_price=999', icon: Tag, color: 'text-indigo-700 bg-indigo-50 dark:bg-indigo-950/60' },
  { label: 'Under ₹1499', to: '/deals?max_price=1499', icon: Star, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/60' },
]

const HOME_FAQS = [
  {
    q: 'How does Dealsapply work?',
    a: 'Paste any supported store link into our Price Tracker or browse tracked items. Dealsapply checks authorized retailer adapters and logs every price change with timestamps into a verified historical chart.',
  },
  {
    q: 'Is it free to use?',
    a: 'Yes! Price history charts, deal discovery, verified coupons, wishlists, and email/push price alerts are 100% free for shoppers.',
  },
  {
    q: 'How do I set price alert?',
    a: 'Open any product page and click Set Price Drop Alert. Choose your target price or percentage-drop threshold and we will notify you automatically.',
  },
  {
    q: 'Can I use it on mobile?',
    a: 'Yes! Dealsapply works seamlessly on mobile browsers, and you can also install our Manifest V3 Chrome Extension on desktop.',
  },
]

export default function HomePage() {
  const { addToast } = useToast()
  const navigate = useNavigate()
  const [homeData, setHomeData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [heroInput, setHeroInput] = useState('')
  const [trackingLoading, setTrackingLoading] = useState(false)
  const [openFaq, setOpenFaq] = useState(-1)
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [subscribing, setSubscribing] = useState(false)

  useEffect(() => {
    api
      .get('/home')
      .then(({ data }) => setHomeData(data.data))
      .catch(() => addToast('Failed to load homepage catalog.', 'error'))
      .finally(() => setLoading(false))
  }, [addToast])

  const handleHeroSubmit = async (e) => {
    e.preventDefault()
    const value = heroInput.trim()
    if (!value) {
      navigate('/price-tracker')
      return
    }

    if (looksLikeUrl(value)) {
      setTrackingLoading(true)
      try {
        const { data } = await api.post('/products/track', { url: value })
        addToast(data.message)
        navigate(`/product/${data.data.product.slug}`)
      } catch (err) {
        addToast(err.response?.data?.message || 'Could not track that URL.', 'error')
      } finally {
        setTrackingLoading(false)
      }
      return
    }

    navigate(`/deals?q=${encodeURIComponent(value)}`)
  }

  const handleNewsletter = async (e) => {
    e.preventDefault()
    if (!newsletterEmail.trim()) return
    setSubscribing(true)
    try {
      const { data } = await api.post('/newsletter', { email: newsletterEmail })
      addToast(data.message)
      setNewsletterEmail('')
    } catch (err) {
      addToast(err.response?.data?.message || 'Subscription failed.', 'error')
    } finally {
      setSubscribing(false)
    }
  }

  return (
    <div className="bg-white dark:bg-[#0b0718]">
      {/* B. Hero Section matching reference layout */}
      <section className="hero-aura pt-8 pb-10 overflow-hidden">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 dark:bg-violet-950/60 border border-orange-100 dark:border-violet-800 px-3 py-1 text-xs font-semibold text-slate-700 dark:text-violet-200 shadow-2xs">
              <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500" /> Smart Shopping Assistant
            </span>

            <h1 className="font-display font-extrabold text-[34px] sm:text-[46px] leading-[1.13] tracking-tight text-[#160c38] dark:text-white">
              Don&apos;t Fall For <br className="hidden sm:inline" />
              Discount Tags.
              <span className="block text-[#5B21B6] dark:text-violet-400">
                Check Price History.
                <br />
                Buy Confidently.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-lg">
              Track prices, discover verified coupons and shop smarter across your favourite stores.
            </p>

            <form
              onSubmit={handleHeroSubmit}
              className="flex items-center gap-2 p-1.5 rounded-full bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-700 shadow-[0_10px_30px_-10px_rgba(76,29,149,0.22)] max-w-xl"
            >
              <div className="flex items-center gap-2.5 flex-1 pl-3.5">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={heroInput}
                  onChange={(e) => setHeroInput(e.target.value)}
                  placeholder="Paste product link or search for products..."
                  className="w-full bg-transparent text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none py-2"
                />
              </div>
              <button
                type="submit"
                disabled={trackingLoading}
                className="smart-gradient-btn rounded-full px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-1.5 shrink-0 disabled:opacity-60"
              >
                {trackingLoading ? 'Tracking...' : 'Track Price'} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Supported Stores strip */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Supported Stores:</span>
              {(homeData?.stores || []).map((store) => (
                <Link key={store.id} to={`/stores/${store.slug}`} className="opacity-90 hover:opacity-100 transition">
                  <img src={store.logo_url} alt={store.name} className="h-6 w-auto rounded" />
                </Link>
              ))}
            </div>
          </div>

          {/* Right Hero 3D-style Cart + Bags + UP TO 70% OFF Tag */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="w-full max-w-[470px]"
            >
              <img
                src="/assets/illustrations/hero-cart.svg"
                alt="Dealsapply Shopping Cart Up to 70% Off"
                className="w-full h-auto drop-shadow-xl"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* C. Deals by Category */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-3">
            <span className="hidden sm:block h-px w-24 bg-gradient-to-r from-transparent to-purple-200" />
            <h2 className="font-display font-bold text-2xl text-[#160c38] dark:text-white">Deals by Category</h2>
            <span className="hidden sm:block h-px w-24 bg-gradient-to-l from-transparent to-purple-200" />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Explore deals in your favourite categories
          </p>
        </div>

        <div className="relative flex items-center gap-2">
          <Link
            to="/deals"
            aria-label="Previous categories"
            className="hidden lg:flex w-7 h-7 rounded-full border border-purple-100 bg-white dark:bg-slate-900 shadow-xs items-center justify-center text-slate-500 hover:text-[#5B21B6] shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </Link>

          <div className="flex-1 grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-3">
            {CATEGORY_CARDS.map((cat) => {
              const Icon = cat.icon
              return (
                <Link
                  key={cat.label}
                  to={cat.to}
                  className="group rounded-2xl border border-purple-100/90 dark:border-slate-800 bg-white dark:bg-slate-900 py-3.5 px-2 text-center shadow-[0_6px_18px_-10px_rgba(76,29,149,0.2)] hover:border-violet-400 hover:-translate-y-0.5 transition"
                >
                  <div className={`w-10 h-10 mx-auto rounded-xl flex items-center justify-center mb-2 ${cat.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-[11px] font-semibold text-[#160c38] dark:text-slate-200 group-hover:text-[#5B21B6] truncate">
                    {cat.label}
                  </p>
                </Link>
              )
            })}
          </div>

          <Link
            to="/deals"
            aria-label="Next categories"
            className="hidden lg:flex w-7 h-7 rounded-full border border-purple-100 bg-white dark:bg-slate-900 shadow-xs items-center justify-center text-slate-500 hover:text-[#5B21B6] shrink-0"
          >
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* D. Lowest Ever Price Deals */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-orange-50 dark:bg-orange-950/50 flex items-center justify-center">
              <Flame className="w-5 h-5 text-orange-500 fill-orange-500" />
            </span>
            <div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-[#160c38] dark:text-white">
                Lowest Ever Price Deals
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Grab the best deals at their lowest prices!
              </p>
            </div>
          </div>
          <Link
            to="/deals?type=lowest_ever"
            className="smart-gradient-btn rounded-full px-5 py-2 text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            View All Deals <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {loading
            ? Array.from({ length: 5 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : (homeData?.lowest_ever_deals || []).slice(0, 5).map((deal) => (
                <ProductCard key={deal.id} deal={deal} product={deal.product} />
              ))}
        </div>
      </section>

      {/* H. Why Choose Dealsapply? Banner */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="smart-gradient rounded-[24px] px-6 sm:px-10 py-8 text-white grid lg:grid-cols-12 gap-6 items-center shadow-xl overflow-hidden">
          <div className="lg:col-span-4 space-y-3">
            <h2 className="font-display font-bold text-2xl">Why Choose Dealsapply?</h2>
            <ul className="space-y-2 text-xs sm:text-sm text-violet-100">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                Track Price History
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                Get Verified Coupons
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                Set Price Alerts
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                Compare Prices
              </li>
            </ul>
            <div className="pt-1">
              <Link
                to="/features"
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs px-5 py-2 transition"
              >
                Learn More <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center">
            <img
              src="/assets/illustrations/shield-bag.svg"
              alt="Verified Smart Shopping Protection"
              className="h-40 sm:h-44 w-auto"
            />
          </div>

          <div className="lg:col-span-4 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-display font-bold text-xl sm:text-2xl leading-tight">
                Smart Shopping
                <br />
                Made Easy!
              </h3>
              <p className="text-xs sm:text-sm text-violet-200">Save more. Shop smarter.</p>
            </div>
            <img
              src="/assets/illustrations/bags-trio.svg"
              alt="Shopping Bags"
              className="h-28 sm:h-32 w-auto shrink-0"
            />
          </div>
        </div>
      </section>

      {/* E. Popular Deals & F. Recent Price Drops (Side-by-Side) */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 grid lg:grid-cols-2 gap-6">
        {/* Popular Deals */}
        <div className="rounded-2xl border border-purple-100 dark:border-slate-800 bg-purple-50/35 dark:bg-slate-900 p-5">
          <div className="mb-4">
            <h2 className="font-display font-bold text-lg text-[#160c38] dark:text-white">Popular Deals</h2>
            <p className="text-xs text-slate-500">Trending products everyone loves.</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(homeData?.popular_deals || []).slice(0, 4).map((deal) => (
              <Link
                key={deal.id}
                to={`/product/${deal.product?.slug}`}
                className="rounded-xl border border-purple-100/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 hover:shadow-md transition flex flex-col items-center text-center"
              >
                <img
                  src={deal.product?.primary_image || '/assets/products/earbuds.svg'}
                  alt={deal.title}
                  className="h-16 w-auto object-contain mb-2"
                />
                <p className="text-[11px] font-semibold line-clamp-1">{deal.title}</p>
                <p className="text-xs font-bold text-[#5B21B6] dark:text-violet-400 mt-0.5">
                  {formatPrice(deal.deal_price)}
                </p>
              </Link>
            ))}
          </div>
          <div className="mt-3 text-right">
            <Link to="/deals" className="text-xs font-bold text-[#3B0CA3] dark:text-violet-400 hover:underline inline-flex items-center gap-1">
              View More <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Recent Price Drops */}
        <div className="rounded-2xl border border-purple-100 dark:border-slate-800 bg-purple-50/35 dark:bg-slate-900 p-5">
          <div className="mb-4">
            <h2 className="font-display font-bold text-lg text-[#160c38] dark:text-white">Recent Price Drops</h2>
            <p className="text-xs text-slate-500">Big price drops, don&apos;t miss out!</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(homeData?.recent_price_drops || []).slice(0, 4).map((product) => (
              <Link
                key={product.id}
                to={`/product/${product.slug}`}
                className="rounded-xl border border-purple-100/80 dark:border-slate-800 bg-white dark:bg-slate-950 p-3 hover:shadow-md transition flex flex-col items-center text-center"
              >
                <img
                  src={product.primary_image || '/assets/products/laptop.svg'}
                  alt={product.title}
                  className="h-16 w-auto object-contain mb-2"
                />
                <p className="text-[11px] font-semibold line-clamp-1">{product.title}</p>
                <p className="text-xs font-bold text-emerald-600 mt-0.5">
                  {formatPrice(product.current_price)}
                </p>
              </Link>
            ))}
          </div>
          <div className="mt-3 text-right">
            <Link to="/price-drops" className="text-xs font-bold text-[#3B0CA3] dark:text-violet-400 hover:underline inline-flex items-center gap-1">
              View More <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* J. Download Our App & Add Our Chrome Extension Banner */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="smart-gradient rounded-[24px] p-6 sm:p-8 text-white grid lg:grid-cols-12 gap-6 items-center shadow-xl">
          {/* Left: Tilted Phone Mockup + Download Our App */}
          <div className="lg:col-span-7 flex flex-col sm:flex-row items-center gap-6">
            {/* Tilted Smartphone Preview */}
            <div className="w-32 h-52 rounded-[22px] bg-slate-900 border-[4px] border-slate-700 p-2 -rotate-6 shadow-2xl shrink-0 flex flex-col justify-between overflow-hidden">
              <div className="bg-white rounded-xl p-2 text-slate-900 h-full flex flex-col justify-between">
                <div>
                  <p className="text-[8px] font-extrabold text-[#3B0CA3]">Dealsapply</p>
                  <p className="text-[7px] text-slate-500">Live Drops</p>
                </div>
                <div className="grid grid-cols-2 gap-1">
                  <div className="rounded bg-violet-50 p-1 text-center">
                    <div className="h-6 bg-violet-200 rounded mb-0.5" />
                    <span className="text-[7px] font-bold">₹1,999</span>
                  </div>
                  <div className="rounded bg-amber-50 p-1 text-center">
                    <div className="h-6 bg-amber-200 rounded mb-0.5" />
                    <span className="text-[7px] font-bold">₹1,499</span>
                  </div>
                </div>
                <div className="rounded-full bg-[#4C1D95] text-white text-[7px] font-bold text-center py-1">
                  Track Price
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <h2 className="font-display font-bold text-2xl">Download Our App</h2>
                <p className="text-xs text-violet-200">Get the best deals on the go!</p>
              </div>
              <ul className="space-y-1.5 text-xs text-violet-100">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" /> Real-time alerts
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" /> Personalized deals
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" /> Better shopping experience
                </li>
              </ul>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link
                  to="/alerts"
                  className="inline-flex items-center gap-2 rounded-lg bg-black/85 border border-white/20 px-3.5 py-1.5 text-xs hover:bg-black"
                >
                  <span>▶</span>
                  <span className="leading-tight">
                    <span className="block text-[8px] text-slate-300">GET IT ON</span>
                    <strong className="text-[11px]">Google Play</strong>
                  </span>
                </Link>
                <Link
                  to="/alerts"
                  className="inline-flex items-center gap-2 rounded-lg bg-black/85 border border-white/20 px-3.5 py-1.5 text-xs hover:bg-black"
                >
                  <span></span>
                  <span className="leading-tight">
                    <span className="block text-[8px] text-slate-300">Download on the</span>
                    <strong className="text-[11px]">App Store</strong>
                  </span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right: Chrome Extension Card */}
          <div className="lg:col-span-5 lg:border-l lg:border-white/15 lg:pl-7 flex items-center gap-5">
            <img
              src="/assets/illustrations/chrome-emblem.svg"
              alt="Chrome Extension"
              className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 drop-shadow-lg"
            />
            <div className="space-y-2">
              <h3 className="font-display font-bold text-lg sm:text-xl leading-tight">
                Add Our Chrome Extension
              </h3>
              <p className="text-xs text-violet-200">
                Track prices &amp; find coupons instantly.
              </p>
              <Link
                to="/features#chrome-extension"
                className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#260E69] font-bold text-xs px-5 py-2 hover:bg-amber-300 transition shadow-md"
              >
                Add to Chrome <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* K. What Our Customers Say */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-7">
          <div className="flex items-center justify-center gap-3">
            <span className="hidden sm:block h-px w-24 bg-gradient-to-r from-transparent to-purple-200" />
            <h2 className="font-display font-bold text-2xl text-[#160c38] dark:text-white">
              What Our Customers Say
            </h2>
            <span className="hidden sm:block h-px w-24 bg-gradient-to-l from-transparent to-purple-200" />
          </div>
          <p className="text-xs text-slate-500 mt-1">Real People. Real Reviews.</p>
        </div>

        <div className="relative flex items-center gap-2">
          <span className="hidden lg:flex w-7 h-7 rounded-full border border-purple-100 bg-white dark:bg-slate-900 items-center justify-center text-slate-400 shrink-0">
            <ChevronLeft className="w-4 h-4" />
          </span>

          <div className="flex-1 grid md:grid-cols-3 gap-5">
            {(homeData?.testimonials || []).slice(0, 3).map((review) => (
              <div
                key={review.id}
                className="rounded-2xl border border-purple-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-[0_8px_24px_-12px_rgba(76,29,149,0.16)] flex items-center gap-4"
              >
                <div className="w-14 h-14 rounded-xl smart-gradient text-white font-display font-bold text-xl flex items-center justify-center shrink-0">
                  {review.reviewer_name?.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                  <p className="font-display font-bold text-xs text-[#160c38] dark:text-white mt-2">
                    {review.reviewer_name}
                  </p>
                  <div className="flex items-center gap-0.5 mt-1 text-amber-400">
                    {Array.from({ length: review.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <span className="hidden lg:flex w-7 h-7 rounded-full border border-purple-100 bg-white dark:bg-slate-900 items-center justify-center text-slate-400 shrink-0">
            <ChevronRight className="w-4 h-4" />
          </span>
        </div>
      </section>

      {/* L. FAQ + Stay Updated Newsletter */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 space-y-2.5">
          <div className="mb-3">
            <h2 className="font-display font-bold text-2xl text-[#160c38] dark:text-white">
              Frequently Asked Questions
            </h2>
            <p className="text-xs text-slate-500">Find quick answers to common questions.</p>
          </div>
          {HOME_FAQS.map((item, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-purple-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full flex items-center justify-between px-4 py-3 text-left text-xs sm:text-sm font-semibold text-[#160c38] dark:text-white"
              >
                <span>{item.q}</span>
                {openFaq === idx ? (
                  <Minus className="w-4 h-4 text-[#5B21B6] shrink-0" />
                ) : (
                  <Plus className="w-4 h-4 text-[#5B21B6] shrink-0" />
                )}
              </button>
              {openFaq === idx && (
                <div className="px-4 pb-3.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="lg:col-span-6 smart-gradient rounded-[24px] p-6 sm:p-7 text-white shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-xs">
              <h3 className="font-display font-bold text-2xl">Stay Updated</h3>
              <p className="text-xs text-violet-200 leading-relaxed">
                Subscribe to our newsletter for latest deals and offers.
              </p>
            </div>
            <img
              src="/assets/illustrations/newsletter-bell.svg"
              alt="Newsletter Alerts"
              className="w-28 h-24 shrink-0"
            />
          </div>

          <form
            onSubmit={handleNewsletter}
            className="mt-4 flex items-center gap-2 bg-white rounded-full p-1.5 shadow-md"
          >
            <div className="flex items-center gap-2 flex-1 pl-3">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none py-1.5"
              />
            </div>
            <button
              type="submit"
              disabled={subscribing}
              className="rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs px-5 py-2 transition disabled:opacity-60 shrink-0"
            >
              {subscribing ? 'Joining...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
