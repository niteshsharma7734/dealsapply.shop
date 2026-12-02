import { useEffect, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import api from '../services/api'
import { formatPrice } from '../utils/format'

const RANGES = [
  { key: '7d', label: '7D' },
  { key: '30d', label: '30D' },
  { key: '90d', label: '90D' },
  { key: '6m', label: '6M' },
  { key: 'lifetime', label: 'Lifetime' },
]

export default function PriceHistoryChart({ productId, initialHistory = [], dataSource = 'demo_adapter' }) {
  const [range, setRange] = useState('lifetime')
  const [history, setHistory] = useState(initialHistory)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setHistory(initialHistory)
  }, [initialHistory])

  const handleRangeChange = async (newRange) => {
    setRange(newRange)
    if (!productId) return
    setLoading(true)
    try {
      const { data } = await api.get(`/products/${productId}/price-history`, { params: { range: newRange } })
      setHistory(data.data.history || [])
    } catch {
      // Keep current dataset on transient failure
    } finally {
      setLoading(false)
    }
  }

  const chartData = (history || []).map((point) => ({
    date: new Date(point.recorded_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
    price: Number(point.price),
    source: point.source,
  }))

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-display font-bold text-slate-900 dark:text-white text-base">
              Historical Price Graph
            </h3>
            <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
              {dataSource === 'authorized_api' ? 'Live Retailer Data' : 'Demo Adapter History'}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Stored database observations ({chartData.length} price points)
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
          {RANGES.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => handleRangeChange(item.key)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                range === item.key
                  ? 'bg-violet-700 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center text-sm text-slate-500">Loading stored price points...</div>
      ) : chartData.length === 0 ? (
        <div className="h-64 flex flex-col items-center justify-center text-center rounded-xl bg-slate-50 dark:bg-slate-800/50 p-6">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">No stored points in this date window yet</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Switch to 6M or Lifetime to view earlier recorded price checkpoints.
          </p>
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 12, left: 4, bottom: 0 }}>
              <defs>
                <linearGradient id="priceArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6D28D9" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#6D28D9" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis
                tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
                width={54}
              />
              <Tooltip
                formatter={(value) => [formatPrice(value), 'Recorded Price']}
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
                }}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke="#6D28D9"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#priceArea)"
                activeDot={{ r: 5, fill: '#F59E0B', stroke: '#fff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
