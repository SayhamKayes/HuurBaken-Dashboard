import { motion } from 'framer-motion'
import { AlertCircle, Building2, Eye, EyeOff, Lock } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()

  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return <Navigate to="/" replace />
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await login(username.trim(), password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please check credentials.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-pine px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md rounded-3xl border border-white/15 bg-alabaster p-7 sm:p-9 shadow-2xl"
      >
        <div className="flex items-center gap-3 mb-7">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-pine text-brass-light">
            <Building2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-semibold text-pine leading-none">
              Huurbaken
            </h1>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brass mt-1">
              Dedicated Admin Portal
            </p>
          </div>
        </div>

        <p className="text-sm text-muted mb-6">
          Sign in to manage property owner inquiries, callback requests, and dynamic bilingual website content.
        </p>

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger-bg px-3.5 py-3 text-xs font-medium text-danger"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-user" className="block text-sm font-semibold text-pine">
              Username
            </label>
            <input
              id="admin-user"
              type="text"
              required
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="admin-input"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-pass" className="block text-sm font-semibold text-pine">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-pass"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="admin-input pr-11"
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:text-pine cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-pine px-6 py-3.5 text-sm font-semibold text-alabaster hover:bg-pine-light disabled:opacity-65 transition-colors cursor-pointer min-h-[48px] mt-2"
          >
            <Lock className="h-4 w-4 text-brass-light" aria-hidden="true" />
            <span>{submitting ? 'Signing in...' : 'Sign in to Admin Portal'}</span>
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-stone-border bg-parchment/70 p-4 text-xs text-muted space-y-1">
          <p className="font-semibold text-pine">Default Local Admin Credentials:</p>
          <p>
            Username: <code className="font-semibold text-pine">admin</code> · Password:{' '}
            <code className="font-semibold text-pine">Huurbaken@2026</code>
          </p>
        </div>
      </motion.div>
    </div>
  )
}

