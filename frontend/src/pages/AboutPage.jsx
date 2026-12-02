import { Link } from 'react-router-dom'
import { ShieldCheck, Sparkles, TrendingDown, Users } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="smart-gradient rounded-3xl p-8 sm:p-12 text-white text-center shadow-xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold mb-4">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" /> About SmartShop
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl">
          Making Transparent Price Intelligence Accessible to Every Shopper
        </h1>
        <p className="text-sm sm:text-base text-violet-100 max-w-2xl mx-auto mt-3">
          SmartShop helps shoppers look past inflated MRP tags, inspect verified historical price curves, compare offers across stores, and buy only when the deal is genuinely worth it.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <TrendingDown className="w-8 h-8 text-violet-700 mb-3" />
          <h2 className="font-display font-bold text-lg">Honest Price History</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
            We store real timestamped observations and clearly distinguish demo adapters from live partner integrations.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <ShieldCheck className="w-8 h-8 text-emerald-600 mb-3" />
          <h2 className="font-display font-bold text-lg">Verified Savings</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
            Coupons are validated and scored with community feedback so you never waste time at checkout.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <Users className="w-8 h-8 text-amber-500 mb-3" />
          <h2 className="font-display font-bold text-lg">Built for Scale</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
            Powered by Laravel 12, queued price-check workers, React + Vite, and a Manifest V3 Chrome Extension.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-7 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-xl">Have a question or partnership inquiry?</h3>
          <p className="text-sm text-slate-500 mt-1">Reach out to the SmartShop team anytime.</p>
        </div>
        <Link to="/contact" className="smart-gradient-btn rounded-xl px-6 py-3 text-sm font-semibold text-white">
          Contact Us
        </Link>
      </div>
    </div>
  )
}
