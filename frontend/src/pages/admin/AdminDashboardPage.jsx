import { useEffect, useState } from 'react'
import {
  BadgeCheck,
  CheckCircle2,
  Plus,
  RefreshCw,
  Save,
  ShieldAlert,
  Trash2,
} from 'lucide-react'
import AdminLayout from '../../layouts/AdminLayout'
import api from '../../services/api'
import { useToast } from '../../context/ToastContext'
import { formatPrice, formatShortDate } from '../../utils/format'

export default function AdminDashboardPage() {
  const { addToast } = useToast()
  const [activeTab, setActiveTab] = useState('overview')
  const [overview, setOverview] = useState(null)
  const [products, setProducts] = useState([])
  const [pricesData, setPricesData] = useState(null)
  const [deals, setDeals] = useState([])
  const [coupons, setCoupons] = useState([])
  const [stores, setStores] = useState([])
  const [users, setUsers] = useState([])
  const [alertsData, setAlertsData] = useState(null)
  const [settingsData, setSettingsData] = useState(null)

  const [newProduct, setNewProduct] = useState({
    store_id: '',
    category_id: '',
    title: '',
    brand: '',
    product_url: '',
    current_price: '',
    original_price: '',
  })
  const [newCoupon, setNewCoupon] = useState({
    store_id: '',
    title: '',
    code: '',
    discount_type: 'percentage',
    discount_value: 10,
    min_order_amount: 999,
    terms: '',
  })
  const [newDeal, setNewDeal] = useState({
    product_id: '',
    title: '',
    deal_price: '',
    original_price: '',
    deal_type: 'trending',
    badge_text: 'HOT DEAL',
  })
  const [settingsEdits, setSettingsEdits] = useState({})

  const loadTab = async (tab) => {
    try {
      if (tab === 'overview') {
        const { data } = await api.get('/admin/dashboard')
        setOverview(data.data)
      } else if (tab === 'products') {
        const [pRes, prRes, sRes, stRes] = await Promise.all([
          api.get('/admin/products'),
          api.get('/admin/prices'),
          api.get('/admin/stores'),
          api.get('/categories'),
        ])
        setProducts(pRes.data.data?.data || [])
        setPricesData(prRes.data.data)
        setStores(sRes.data.data || [])
        setSettingsData((prev) => ({ ...prev, categories: stRes.data.data || [] }))
      } else if (tab === 'deals') {
        const [dRes, pRes] = await Promise.all([api.get('/admin/deals'), api.get('/admin/products')])
        setDeals(dRes.data.data?.data || [])
        setProducts(pRes.data.data?.data || [])
      } else if (tab === 'coupons') {
        const [cRes, sRes] = await Promise.all([api.get('/admin/coupons'), api.get('/admin/stores')])
        setCoupons(cRes.data.data?.data || [])
        setStores(sRes.data.data || [])
      } else if (tab === 'stores') {
        const { data } = await api.get('/admin/stores')
        setStores(data.data || [])
      } else if (tab === 'users') {
        const { data } = await api.get('/admin/users')
        setUsers(data.data?.data || [])
      } else if (tab === 'alerts') {
        const { data } = await api.get('/admin/alerts')
        setAlertsData(data.data)
      } else if (tab === 'settings') {
        const { data } = await api.get('/admin/settings')
        setSettingsData(data.data)
        const mapped = {}
        ;(data.data?.settings || []).forEach((s) => {
          mapped[s.key] = s.value
        })
        setSettingsEdits(mapped)
      }
    } catch {
      addToast('Failed to load admin data.', 'error')
    }
  }

  useEffect(() => {
    loadTab(activeTab)
  }, [activeTab])

  const createProduct = async (e) => {
    e.preventDefault()
    try {
      await api.post('/admin/products', {
        ...newProduct,
        store_id: Number(newProduct.store_id),
        category_id: newProduct.category_id ? Number(newProduct.category_id) : null,
        current_price: Number(newProduct.current_price),
        original_price: newProduct.original_price ? Number(newProduct.original_price) : null,
      })
      addToast('Product added to tracker catalog.')
      setNewProduct({ store_id: '', category_id: '', title: '', brand: '', product_url: '', current_price: '', original_price: '' })
      loadTab('products')
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not create product.', 'error')
    }
  }

  const runPriceChecks = async () => {
    try {
      const { data } = await api.post('/admin/prices/check')
      addToast(data.message)
      loadTab('products')
    } catch {
      addToast('Price check failed.', 'error')
    }
  }

  const createDeal = async (e) => {
    e.preventDefault()
    try {
      await api.post('/admin/deals', {
        ...newDeal,
        product_id: Number(newDeal.product_id),
        deal_price: Number(newDeal.deal_price),
        original_price: Number(newDeal.original_price),
      })
      addToast('Deal created & published.')
      setNewDeal({ product_id: '', title: '', deal_price: '', original_price: '', deal_type: 'trending', badge_text: 'HOT DEAL' })
      loadTab('deals')
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not create deal.', 'error')
    }
  }

  const createCoupon = async (e) => {
    e.preventDefault()
    try {
      await api.post('/admin/coupons', {
        ...newCoupon,
        store_id: Number(newCoupon.store_id),
        discount_value: Number(newCoupon.discount_value),
        min_order_amount: Number(newCoupon.min_order_amount),
      })
      addToast('Coupon added (pending verification).')
      setNewCoupon({ store_id: '', title: '', code: '', discount_type: 'percentage', discount_value: 10, min_order_amount: 999, terms: '' })
      loadTab('coupons')
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not create coupon.', 'error')
    }
  }

  const verifyCoupon = async (id, isValid) => {
    await api.post(`/admin/coupons/${id}/verify`, { is_valid: isValid })
    addToast(isValid ? 'Coupon verified!' : 'Coupon marked failed.')
    loadTab('coupons')
  }

  const updateStoreMode = async (store, mode, endpoint) => {
    await api.put(`/admin/stores/${store.id}`, {
      integration_mode: mode,
      api_endpoint: endpoint || store.integration?.api_endpoint,
    })
    addToast(`${store.name} integration updated to ${mode}.`)
    loadTab('stores')
  }

  const toggleUserStatus = async (u) => {
    const nextStatus = u.status === 'active' ? 'blocked' : 'active'
    await api.put(`/admin/users/${u.id}`, { status: nextStatus })
    addToast(`User ${u.name} is now ${nextStatus}.`)
    loadTab('users')
  }

  const saveAllSettings = async (e) => {
    e.preventDefault()
    const payload = (settingsData?.settings || []).map((s) => ({
      key: s.key,
      value: settingsEdits[s.key] ?? s.value,
      group: s.group,
    }))
    await api.put('/admin/settings', { settings: payload })
    addToast('Platform settings saved!')
    loadTab('settings')
  }

  const stats = overview?.stats || {}

  return (
    <AdminLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Users', val: stats.total_users ?? 0 },
              { label: 'Tracked Products', val: stats.total_products ?? 0 },
              { label: 'Active Alerts', val: stats.active_alerts ?? 0 },
              { label: 'Active Coupons', val: stats.active_coupons ?? 0 },
              { label: 'Total Deals', val: stats.total_deals ?? 0 },
              { label: 'Sent Notifications', val: stats.sent_notifications ?? 0 },
              { label: 'Failed Alerts', val: stats.failed_notifications ?? 0 },
              { label: 'API Health (24h)', val: `${stats.api_success_rate ?? 100}%` },
            ].map((card) => (
              <div key={card.label} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                <p className="text-xs text-slate-500">{card.label}</p>
                <p className="font-display font-extrabold text-2xl mt-1">{card.val}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h2 className="font-display font-bold text-base mb-3">Recent Integration &amp; Price API Logs</h2>
              <div className="space-y-2 text-xs">
                {(overview?.recent_api_logs || []).map((log) => (
                  <div key={log.id} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                    <span className="truncate max-w-xs font-medium">{log.endpoint}</span>
                    <span className={`font-bold ${log.success ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {log.status_code} ({log.response_time_ms}ms)
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h2 className="font-display font-bold text-base mb-3">Recent Contact Inquiries</h2>
              <div className="space-y-2.5 text-xs">
                {(overview?.contact_messages || []).length === 0 ? (
                  <p className="text-slate-500">No messages submitted yet.</p>
                ) : (
                  overview.contact_messages.map((m) => (
                    <div key={m.id} className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
                      <p className="font-bold">{m.subject}</p>
                      <p className="text-slate-500">{m.name} ({m.email})</p>
                      <p className="mt-1 text-slate-700 dark:text-slate-300">{m.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <p className="text-sm text-slate-500">Manage tracked products and trigger manual adapter price checks.</p>
            <button
              type="button"
              onClick={runPriceChecks}
              className="smart-gradient-btn rounded-xl px-4 py-2 text-xs font-semibold text-white inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Run Scheduled Price Check Now
            </button>
          </div>

          <form onSubmit={createProduct} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <select
              required
              value={newProduct.store_id}
              onChange={(e) => setNewProduct({ ...newProduct, store_id: e.target.value })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            >
              <option value="">Select Store</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <select
              value={newProduct.category_id}
              onChange={(e) => setNewProduct({ ...newProduct, category_id: e.target.value })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            >
              <option value="">Category</option>
              {(settingsData?.categories || []).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Product Title"
              value={newProduct.title}
              onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <input
              type="url"
              required
              placeholder="Retailer URL"
              value={newProduct.product_url}
              onChange={(e) => setNewProduct({ ...newProduct, product_url: e.target.value })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <input
              type="number"
              required
              placeholder="Current Price ₹"
              value={newProduct.current_price}
              onChange={(e) => setNewProduct({ ...newProduct, current_price: e.target.value })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <input
              type="number"
              placeholder="Original MRP ₹"
              value={newProduct.original_price}
              onChange={(e) => setNewProduct({ ...newProduct, original_price: e.target.value })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Brand"
              value={newProduct.brand}
              onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <button type="submit" className="smart-gradient-btn rounded-xl py-2 text-xs font-semibold text-white inline-flex items-center justify-center gap-1">
              <Plus className="w-4 h-4" /> Add Product
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-4">Title</th>
                  <th className="py-2 pr-4">Store</th>
                  <th className="py-2 pr-4">Price</th>
                  <th className="py-2 pr-4">Source</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4 font-semibold">{p.title}</td>
                    <td className="py-2.5 pr-4">{p.store?.name}</td>
                    <td className="py-2.5 pr-4 font-bold">{formatPrice(p.current_price)}</td>
                    <td className="py-2.5 pr-4">{p.data_source}</td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          await api.delete(`/admin/products/${p.id}`)
                          addToast('Product deleted.')
                          loadTab('products')
                        }}
                        className="text-rose-500 hover:underline inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pricesData?.failed_logs?.length > 0 && (
            <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/40 dark:bg-rose-950/20 p-5">
              <h3 className="font-bold text-sm text-rose-700 mb-2">Failed Price Check Logs</h3>
              {pricesData.failed_logs.map((l) => (
                <p key={l.id} className="text-xs text-rose-600">{l.endpoint}: {l.error_message}</p>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'deals' && (
        <div className="space-y-6">
          <form onSubmit={createDeal} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid sm:grid-cols-3 gap-3">
            <select
              required
              value={newDeal.product_id}
              onChange={(e) => setNewDeal({ ...newDeal, product_id: e.target.value })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            >
              <option value="">Select Product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Deal Headline"
              value={newDeal.title}
              onChange={(e) => setNewDeal({ ...newDeal, title: e.target.value })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <select
              value={newDeal.deal_type}
              onChange={(e) => setNewDeal({ ...newDeal, deal_type: e.target.value })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            >
              <option value="lowest_ever">Lowest Ever</option>
              <option value="trending">Trending</option>
              <option value="todays_best">Today&apos;s Best</option>
              <option value="price_drop">Price Drop</option>
            </select>
            <input
              type="number"
              required
              placeholder="Deal Price ₹"
              value={newDeal.deal_price}
              onChange={(e) => setNewDeal({ ...newDeal, deal_price: e.target.value })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <input
              type="number"
              required
              placeholder="Original Price ₹"
              value={newDeal.original_price}
              onChange={(e) => setNewDeal({ ...newDeal, original_price: e.target.value })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <button type="submit" className="smart-gradient-btn rounded-xl py-2 text-xs font-semibold text-white">
              + Publish Deal
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-4">Deal</th>
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 pr-4">Deal Price</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {deals.map((d) => (
                  <tr key={d.id}>
                    <td className="py-2.5 pr-4 font-semibold">{d.title}</td>
                    <td className="py-2.5 pr-4">{d.deal_type}</td>
                    <td className="py-2.5 pr-4 font-bold">{formatPrice(d.deal_price)}</td>
                    <td className="py-2.5 pr-4 uppercase font-bold">{d.status}</td>
                    <td className="py-2.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await api.put(`/admin/deals/${d.id}`, { is_featured: !d.is_featured, status: 'approved' })
                          addToast('Deal updated.')
                          loadTab('deals')
                        }}
                        className="text-violet-600 font-semibold hover:underline"
                      >
                        {d.is_featured ? 'Unfeature' : 'Feature'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.delete(`/admin/deals/${d.id}`)
                          addToast('Deal removed.')
                          loadTab('deals')
                        }}
                        className="text-rose-600 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'coupons' && (
        <div className="space-y-6">
          <form onSubmit={createCoupon} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 grid sm:grid-cols-3 gap-3">
            <select
              required
              value={newCoupon.store_id}
              onChange={(e) => setNewCoupon({ ...newCoupon, store_id: e.target.value })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            >
              <option value="">Select Store</option>
              {stores.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Coupon Code (e.g. SAVE20)"
              value={newCoupon.code}
              onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="Offer Title"
              value={newCoupon.title}
              onChange={(e) => setNewCoupon({ ...newCoupon, title: e.target.value })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <select
              value={newCoupon.discount_type}
              onChange={(e) => setNewCoupon({ ...newCoupon, discount_type: e.target.value })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount (₹)</option>
            </select>
            <input
              type="number"
              required
              placeholder="Discount Value"
              value={newCoupon.discount_value}
              onChange={(e) => setNewCoupon({ ...newCoupon, discount_value: e.target.value })}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
            />
            <button type="submit" className="smart-gradient-btn rounded-xl py-2 text-xs font-semibold text-white">
              + Create Coupon
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-4">Code</th>
                  <th className="py-2 pr-4">Store</th>
                  <th className="py-2 pr-4">Title</th>
                  <th className="py-2 pr-4">Verification</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {coupons.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2.5 pr-4 font-mono font-bold text-violet-700">{c.code}</td>
                    <td className="py-2.5 pr-4">{c.store?.name}</td>
                    <td className="py-2.5 pr-4">{c.title}</td>
                    <td className="py-2.5 pr-4">
                      {c.is_verified ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
                          <BadgeCheck className="w-4 h-4" /> Verified
                        </span>
                      ) : (
                        <span className="text-amber-600 font-semibold">{c.verification_status}</span>
                      )}
                    </td>
                    <td className="py-2.5 text-right space-x-2">
                      <button type="button" onClick={() => verifyCoupon(c.id, true)} className="text-emerald-600 font-semibold hover:underline">
                        Verify
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.delete(`/admin/coupons/${c.id}`)
                          addToast('Coupon deleted.')
                          loadTab('coupons')
                        }}
                        className="text-rose-600 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'stores' && (
        <div className="space-y-4">
          <p className="text-sm text-slate-500">
            Configure store affiliate tags and switch retailer adapters between clearly labelled <strong>Demo Adapter</strong> and authorized <strong>Live Partner API</strong> endpoints.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            {stores.map((s) => (
              <div key={s.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {s.logo_url && <img src={s.logo_url} alt={s.name} className="h-7 rounded" />}
                    <div>
                      <h3 className="font-display font-bold text-base">{s.name}</h3>
                      <p className="text-xs text-slate-400">{s.domain} · Tag: {s.affiliate_tag || 'none'}</p>
                    </div>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    s.integration?.mode === 'live_api'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {s.integration?.mode || 'demo_adapter'}
                  </span>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => updateStoreMode(s, 'demo_adapter')}
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 py-2 text-xs font-semibold hover:border-amber-400"
                  >
                    Use Demo Adapter
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStoreMode(s, 'live_api', s.integration?.api_endpoint)}
                    className="flex-1 rounded-xl bg-violet-700 text-white py-2 text-xs font-semibold hover:bg-violet-800"
                  >
                    Enable Live API Mode
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">Alerts / Wishlist</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-4 font-semibold">{u.name}</td>
                  <td className="py-2.5 pr-4">{u.email}</td>
                  <td className="py-2.5 pr-4">{u.role?.name}</td>
                  <td className="py-2.5 pr-4">{u.price_alerts_count} / {u.wishlist_items_count}</td>
                  <td className="py-2.5 pr-4 uppercase font-bold">{u.status}</td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => toggleUserStatus(u)}
                      className={`font-semibold hover:underline ${u.status === 'active' ? 'text-rose-600' : 'text-emerald-600'}`}
                    >
                      {u.status === 'active' ? 'Block User' : 'Unblock User'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'alerts' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 overflow-x-auto">
            <h2 className="font-display font-bold text-base mb-3">Notification Dispatch Logs</h2>
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-4">User</th>
                  <th className="py-2 pr-4">Product</th>
                  <th className="py-2 pr-4">Price</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(alertsData?.logs || []).map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4">{log.user?.email}</td>
                    <td className="py-2.5 pr-4">{log.product?.title}</td>
                    <td className="py-2.5 pr-4 font-bold">{formatPrice(log.triggered_price)}</td>
                    <td className="py-2.5 pr-4 uppercase font-bold">{log.status}</td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          await api.post(`/admin/alerts/logs/${log.id}/retry`)
                          addToast('Retried notification dispatch.')
                          loadTab('alerts')
                        }}
                        className="text-violet-600 font-semibold hover:underline"
                      >
                        Retry
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-6">
          <form onSubmit={saveAllSettings} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="font-display font-bold text-lg">SEO, SMTP, Affiliate &amp; FCM Configuration</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {(settingsData?.settings || []).map((s) => (
                <div key={s.key}>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {s.key} <span className="text-[10px] text-slate-400">({s.group})</span>
                  </label>
                  <input
                    type="text"
                    value={settingsEdits[s.key] ?? ''}
                    onChange={(e) => setSettingsEdits({ ...settingsEdits, [s.key]: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
                  />
                </div>
              ))}
            </div>
            <button type="submit" className="smart-gradient-btn rounded-xl px-5 py-2.5 text-xs font-semibold text-white inline-flex items-center gap-1.5">
              <Save className="w-4 h-4" /> Save All Settings
            </button>
          </form>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h3 className="font-display font-bold text-base mb-3">Reviews Moderation</h3>
              <div className="space-y-2.5 text-xs">
                {(settingsData?.reviews || []).map((r) => (
                  <div key={r.id} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                    <div>
                      <p className="font-bold">{r.reviewer_name} ({r.rating}★)</p>
                      <p className="text-slate-500 line-clamp-1">{r.comment}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const next = r.status === 'approved' ? 'rejected' : 'approved'
                        await api.put(`/admin/reviews/${r.id}`, { status: next })
                        addToast(`Review ${next}.`)
                        loadTab('settings')
                      }}
                      className="font-bold text-violet-700"
                    >
                      {r.status === 'approved' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <ShieldAlert className="w-4 h-4 text-amber-500" />}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h3 className="font-display font-bold text-base mb-3">Security Audit Trail</h3>
              <div className="space-y-2 text-xs">
                {(settingsData?.audit_logs || []).map((log) => (
                  <div key={log.id} className="flex justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
                    <span className="font-semibold">{log.action}</span>
                    <span className="text-slate-400">{log.user?.email || 'system'} · {formatShortDate(log.created_at)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
