import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgePercent,
  BellRing,
  GitCompare,
  Heart,
  Layers,
  LineChart,
  Puzzle,
  Smartphone,
  TrendingDown,
} from 'lucide-react'

const FEATURES = [
  {
    id: 'auto-coupons',
    title: 'Automatic Coupon Discovery',
    desc: 'Discover verified promo codes for top retailers and copy or auto-test codes on supported checkout pages with our Chrome Extension.',
    icon: BadgePercent,
    ctaText: 'Browse Verified Coupons',
    ctaTo: '/coupons',
  },
  {
    id: 'price-graphs',
    title: 'Historical Price Graphs',
    desc: 'Inspect stored 7-day, 30-day, 90-day, 6-month, and lifetime price trajectories so fake pre-sale markups never fool you.',
    icon: LineChart,
    ctaText: 'Try Price Tracker',
    ctaTo: '/price-tracker',
  },
  {
    id: 'price-alerts',
    title: 'Instant Price Drop Alerts',
    desc: 'Set exact target prices or percentage-drop thresholds and get notified via email, in-app alerts, or Firebase push notifications.',
    icon: BellRing,
    ctaText: 'Manage My Alerts',
    ctaTo: '/alerts',
  },
  {
    id: 'wishlist',
    title: 'Smart Product Wishlist',
    desc: 'Save items across Amazon, Flipkart, Myntra, Ajio, and Tata CLiQ in one unified wishlist that tracks price changes since the day you saved them.',
    icon: Heart,
    ctaText: 'Open Wishlist',
    ctaTo: '/wishlist',
  },
  {
    id: 'recent-drops',
    title: 'Recent Price Drops Feed',
    desc: 'Monitor real-time price reductions across trending electronics, fashion, appliances, and everyday essentials.',
    icon: TrendingDown,
    ctaText: 'See Price Drops',
    ctaTo: '/price-drops',
  },
  {
    id: 'comparison',
    title: 'Cross-Store Price Comparison',
    desc: 'Compare identical models across multiple stores side-by-side with shipping notes, stock status, and best-price highlights.',
    icon: GitCompare,
    ctaText: 'Explore Deals',
    ctaTo: '/deals',
  },
  {
    id: 'similar-products',
    title: 'Similar Products Discovery',
    desc: 'Explore alternative models in the same category on every product page so you never miss a better-value substitute.',
    icon: Layers,
    ctaText: 'Browse Categories',
    ctaTo: '/stores',
  },
  {
    id: 'chrome-extension',
    title: 'Manifest V3 Chrome Extension',
    desc: 'See a floating price tracker widget directly inside supported retailer tabs, save to wishlist, and sync with your SmartShop account.',
    icon: Puzzle,
    ctaText: 'Connect Extension Token',
    ctaTo: '/profile',
  },
  {
    id: 'mobile-notifications',
    title: 'Mobile & Email Notifications',
    desc: 'Configure notification preferences in your profile and connect Firebase Cloud Messaging for timely mobile push alerts.',
    icon: Smartphone,
    ctaText: 'Notification Settings',
    ctaTo: '/notifications',
  },
]

export default function FeaturesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="inline-flex rounded-full bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 px-3.5 py-1 text-xs font-bold mb-3">
          Platform Capabilities
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-950 dark:text-white">
          Everything You Need to Shop Confidently
        </h1>
        <p className="text-slate-600 dark:text-slate-300 mt-3 text-sm sm:text-base">
          Built end-to-end with verified database price history, multi-retailer comparison, and automated alerts.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {FEATURES.map((f) => {
          const Icon = f.icon
          return (
            <div
              key={f.id}
              id={f.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between shadow-xs hover:shadow-lg transition"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl smart-gradient text-white flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h2 className="font-display font-bold text-lg text-slate-950 dark:text-white">{f.title}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{f.desc}</p>
              </div>

              <Link
                to={f.ctaTo}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-violet-700 dark:text-violet-400 hover:underline"
              >
                {f.ctaText} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )
        })}
      </div>
    </div>
  )
}
