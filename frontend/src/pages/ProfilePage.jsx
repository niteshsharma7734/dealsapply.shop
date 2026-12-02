import { useState } from 'react'
import { CheckCircle2, Copy, KeyRound, Puzzle, Save } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const { addToast } = useToast()

  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [prefs, setPrefs] = useState(
    user?.notification_preferences || {
      email_alerts: true,
      push_alerts: true,
      weekly_digest: true,
      coupon_updates: true,
    }
  )

  const [passwords, setPasswords] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  })
  const [extensionToken, setExtensionToken] = useState('')
  const [saving, setSaving] = useState(false)

  const saveProfile = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data } = await api.put('/profile', {
        name,
        phone,
        notification_preferences: prefs,
      })
      await refreshUser()
      addToast(data.message)
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save profile.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const updatePassword = async (e) => {
    e.preventDefault()
    try {
      const { data } = await api.put('/profile/password', passwords)
      addToast(data.message)
      setPasswords({ current_password: '', password: '', password_confirmation: '' })
    } catch (err) {
      addToast(err.response?.data?.message || 'Password change failed.', 'error')
    }
  }

  const verifyEmailNow = async () => {
    try {
      const { data } = await api.post('/email/verify')
      await refreshUser()
      addToast(data.message)
    } catch {
      addToast('Could not verify email.', 'error')
    }
  }

  const generateExtensionToken = async () => {
    try {
      const { data } = await api.post('/extension/token', { device_name: 'Chrome Browser' })
      setExtensionToken(data.data.token)
      addToast('Chrome Extension sync token generated!')
    } catch {
      addToast('Could not generate extension token.', 'error')
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <h1 className="font-display font-extrabold text-3xl text-slate-950 dark:text-white">Profile &amp; Settings</h1>

      <div className="grid lg:grid-cols-12 gap-6">
        <form
          onSubmit={saveProfile}
          className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg">Personal Details &amp; Preferences</h2>
            {user?.email_verified_at ? (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                <CheckCircle2 className="w-4 h-4" /> Email Verified
              </span>
            ) : (
              <button
                type="button"
                onClick={verifyEmailNow}
                className="text-xs font-bold text-amber-600 hover:underline"
              >
                Verify Email Now
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Email</label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="pt-2 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Notification Preferences</p>
            {[
              { key: 'email_alerts', label: 'Email price drop alerts' },
              { key: 'push_alerts', label: 'Push / Firebase notifications' },
              { key: 'coupon_updates', label: 'Verified coupon updates' },
              { key: 'weekly_digest', label: 'Weekly savings digest' },
            ].map((item) => (
              <label key={item.key} className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(prefs[item.key])}
                  onChange={(e) => setPrefs({ ...prefs, [item.key]: e.target.checked })}
                  className="rounded text-violet-600"
                />
                {item.label}
              </label>
            ))}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="smart-gradient-btn rounded-xl px-5 py-2.5 text-sm font-semibold text-white inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={updatePassword}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3"
          >
            <h2 className="font-display font-bold text-lg flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-violet-600" /> Change Password
            </h2>
            <input
              type="password"
              required
              placeholder="Current Password"
              value={passwords.current_password}
              onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="New Password"
              value={passwords.password}
              onChange={(e) => setPasswords({ ...passwords, password: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Confirm New Password"
              value={passwords.password_confirmation}
              onChange={(e) => setPasswords({ ...passwords, password_confirmation: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
            <button type="submit" className="w-full rounded-xl bg-slate-900 dark:bg-violet-700 text-white py-2.5 text-xs font-semibold">
              Update Password
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h2 className="font-display font-bold text-lg flex items-center gap-2">
              <Puzzle className="w-5 h-5 text-violet-600" /> Connect Chrome Extension
            </h2>
            <p className="text-xs text-slate-500">
              Generate an API token and paste it into the SmartShop Manifest V3 Chrome Extension popup.
            </p>
            <button
              type="button"
              onClick={generateExtensionToken}
              className="w-full smart-gradient-btn rounded-xl py-2.5 text-xs font-semibold text-white"
            >
              Generate Extension Sync Token
            </button>
            {extensionToken && (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 p-3 flex items-center justify-between gap-2">
                <code className="text-[11px] font-mono truncate">{extensionToken}</code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(extensionToken)
                    addToast('Copied extension token!')
                  }}
                  className="text-violet-700 text-xs font-bold inline-flex items-center gap-1 shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
