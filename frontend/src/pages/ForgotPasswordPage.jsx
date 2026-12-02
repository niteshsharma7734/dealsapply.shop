import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { useToast } from '../context/ToastContext'

export default function ForgotPasswordPage() {
  const { addToast } = useToast()
  const [email, setEmail] = useState('')
  const [mode, setMode] = useState('forgot')
  const [token, setToken] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)

  const handleForgot = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await api.post('/forgot-password', { email })
      addToast(data.message)
      setMode('reset')
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to process request.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await api.post('/reset-password', {
        email,
        token,
        password,
        password_confirmation: confirm,
      })
      addToast(data.message)
    } catch (err) {
      addToast(err.response?.data?.message || 'Reset failed.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-xl space-y-5">
        <h1 className="font-display font-extrabold text-2xl text-center">
          {mode === 'forgot' ? 'Reset Your Password' : 'Enter Reset Token'}
        </h1>

        {mode === 'forgot' ? (
          <form onSubmit={handleForgot} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your account email"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full smart-gradient-btn rounded-xl py-3 text-sm font-semibold text-white"
            >
              {loading ? 'Sending...' : 'Send Reset Instructions'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-3">
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Reset Token"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New Password"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Confirm Password"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full smart-gradient-btn rounded-xl py-3 text-sm font-semibold text-white"
            >
              {loading ? 'Updating...' : 'Reset Password'}
            </button>
          </form>
        )}

        <p className="text-center text-xs text-slate-500">
          <Link to="/login" className="font-bold text-violet-700 dark:text-violet-400">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  )
}
