import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogIn, ShieldCheck, UserCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function LoginPage() {
  const { login } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const user = await login({ email, password })
      addToast(`Welcome back, ${user.name}!`)
      if (user.role?.slug === 'admin') {
        navigate('/admin')
      } else {
        navigate('/dashboard')
      }
    } catch (err) {
      addToast(err.response?.data?.message || 'Invalid credentials.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemo = (role) => {
    if (role === 'admin') {
      setEmail('admin@smartshop.demo')
      setPassword('Admin@12345')
    } else {
      setEmail('shopper@smartshop.demo')
      setPassword('Shopper@12345')
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-xl space-y-6">
        <div className="text-center">
          <h1 className="font-display font-extrabold text-2xl text-slate-950 dark:text-white">Welcome Back</h1>
          <p className="text-xs text-slate-500 mt-1">Sign in to manage wishlists, price alerts, and savings</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold">Password</label>
              <Link to="/forgot-password" className="text-xs font-semibold text-violet-700 dark:text-violet-400 hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full smart-gradient-btn rounded-xl py-3 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <LogIn className="w-4 h-4" /> {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3.5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Demo Seeded Accounts</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('shopper')}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:border-violet-400"
            >
              <UserCheck className="w-3.5 h-3.5 text-violet-600" /> Demo Shopper
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin')}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:border-amber-400"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500" /> Demo Admin
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-slate-500">
          New to SmartShop?{' '}
          <Link to="/register" className="font-bold text-violet-700 dark:text-violet-400 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  )
}
