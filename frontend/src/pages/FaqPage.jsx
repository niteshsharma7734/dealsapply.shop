import { useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'

const FAQ_TOPICS = [
  {
    category: 'Price Tracker',
    q: 'Which stores are supported by the SmartShop URL Price Tracker?',
    a: 'SmartShop supports Amazon India, Flipkart, Myntra, Ajio, and Tata CLiQ through modular retailer adapters. Administrators can add new store adapters and API credentials directly from the Admin Panel.',
  },
  {
    category: 'Price History',
    q: 'Are historical price graphs based on real database records?',
    a: 'Yes. Every point on the 7-day, 30-day, 90-day, 6-month, and lifetime charts comes directly from stored product_prices rows in the database. Seeded demo items are transparently tagged Demo Adapter until live partner APIs are connected.',
  },
  {
    category: 'Coupons',
    q: 'How do you mark coupons as Verified?',
    a: 'Coupons remain in Pending Check until verified through our validation workflow in Admin Coupons or community success feedback.',
  },
  {
    category: 'Wishlist',
    q: 'How does the Smart Wishlist track savings?',
    a: 'When you add a product, SmartShop stores the price at the time you added it and compares it against the live price and historical low.',
  },
  {
    category: 'Price Alerts',
    q: 'How do Price Drop Alerts avoid duplicate spam?',
    a: 'Our alert engine generates a unique idempotency key per alert, price, and date in price_alert_logs before queuing email or push notifications.',
  },
  {
    category: 'Accounts',
    q: 'Can I sign in with Google or email/password?',
    a: 'Yes. You can register with email and password, verify your email, reset forgotten passwords, or connect Google OAuth via GOOGLE_CLIENT_ID.',
  },
  {
    category: 'Browser Extension',
    q: 'How does the Manifest V3 Chrome Extension connect to my account?',
    a: 'Generate an extension token inside your Profile page and paste it into the SmartShop Chrome Extension popup to sync wishlists, price alerts, and verified coupons.',
  },
  {
    category: 'Notifications',
    q: 'What notification channels are supported?',
    a: 'In-app dashboard notifications, SMTP email alerts via Laravel Queues, and optional mobile/web push notifications via Firebase Cloud Messaging (FCM).',
  },
]

export default function FaqPage() {
  const [query, setQuery] = useState('')
  const [openIdx, setOpenIdx] = useState(0)

  const filtered = FAQ_TOPICS.filter(
    (item) =>
      item.q.toLowerCase().includes(query.toLowerCase()) ||
      item.a.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-8">
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-950 dark:text-white">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-slate-500 mt-2">
          Search answers about price tracking, coupons, alerts, accounts, and the Chrome Extension.
        </p>
      </div>

      <div className="relative mb-6">
        <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search FAQ topics (e.g. coupons, alerts, extension)..."
          className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-11 pr-4 py-3 text-sm"
        />
      </div>

      <div className="space-y-3">
        {filtered.map((item, idx) => (
          <div
            key={item.q}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)}
              className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                  {item.category}
                </span>
                <p className="font-display font-semibold text-sm sm:text-base mt-0.5">{item.q}</p>
              </div>
              <ChevronDown className={`w-5 h-5 shrink-0 transition-transform ${openIdx === idx ? 'rotate-180 text-violet-600' : ''}`} />
            </button>
            {openIdx === idx && (
              <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.a}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
