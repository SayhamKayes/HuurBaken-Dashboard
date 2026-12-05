import { motion } from 'framer-motion'
import {
  ArrowRight,
  Building2,
  Euro,
  Inbox,
  PhoneCall,
  RefreshCw,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CallbackStatusBadge, InquiryStatusBadge } from '../components/StatusBadge'
import { adminApi, type DashboardPayload } from '../services/adminApi'

export function DashboardPage() {
  const [data, setData] = useState<DashboardPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await adminApi.getDashboard()
      setData(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  if (loading && !data) {
    return <p className="text-sm text-muted py-12">Loading live operations dashboard...</p>
  }

  if (error && !data) {
    return (
      <div className="rounded-2xl border border-danger/30 bg-danger-bg p-6 text-sm text-danger">
        {error}
      </div>
    )
  }

  if (!data) return null

  const cards = [
    {
      label: 'Property Inquiries',
      value: data.summary.total_inquiries,
      sub: `${data.summary.new_inquiries} new unread`,
      icon: Inbox,
      to: '/inquiries',
    },
    {
      label: 'Callback Requests',
      value: data.summary.total_callbacks,
      sub: `${data.summary.pending_callbacks} pending call`,
      icon: PhoneCall,
      to: '/callbacks',
    },
    {
      label: 'Total Units Offered',
      value: data.summary.total_units_offered.toLocaleString('de-DE'),
      sub: 'Across submitted properties',
      icon: Building2,
      to: '/inquiries',
    },
    {
      label: 'Submitted Monthly Rent',
      value: `€${Math.round(data.summary.total_monthly_rent_eur).toLocaleString('de-DE')}`,
      sub: 'Reported net rent / month',
      icon: Euro,
      to: '/inquiries',
    },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-pine">
            Acquisition Dashboard
          </h1>
          <p className="text-sm text-muted mt-1">
            Live overview of property owners reaching out to Huurbaken & dynamic site content.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full border border-stone-border bg-white px-4 py-2.5 text-xs font-semibold text-pine hover:bg-parchment transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-brass ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {cards.map((card, idx) => {
          const Icon = card.icon
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <Link
                to={card.to}
                className="block rounded-2xl border border-stone-border bg-white p-6 hover:border-brass/60 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                    {card.label}
                  </span>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-parchment text-pine">
                    <Icon className="h-4 w-4 text-brass" aria-hidden="true" />
                  </span>
                </div>
                <p className="font-display text-4xl font-semibold text-pine mt-3 tabular-nums">
                  {card.value}
                </p>
                <p className="text-xs text-muted mt-1">{card.sub}</p>
              </Link>
            </motion.div>
          )
        })}
      </div>

      {/* Pipeline Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-stone-border bg-white p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-2xl font-semibold text-pine">
              Recent Property Inquiries
            </h2>
            <Link
              to="/inquiries"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brass hover:text-pine"
            >
              <span>Manage all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {data.recent_inquiries.length === 0 ? (
            <p className="text-sm text-muted py-6">No property inquiries submitted yet.</p>
          ) : (
            <div className="divide-y divide-stone-border/70">
              {data.recent_inquiries.map((inq) => (
                <div key={inq.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-pine truncate">
                      {inq.owner_name}{' '}
                      <span className="text-xs font-normal text-muted">
                        ({inq.reference_code})
                      </span>
                    </p>
                    <p className="text-xs text-muted truncate">
                      {inq.city_or_postal} · {inq.units_count} units ·{' '}
                      {inq.property_type.replace('_', ' ')}
                    </p>
                  </div>
                  <InquiryStatusBadge status={inq.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-stone-border bg-white p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-2xl font-semibold text-pine">
              Recent Callback Requests
            </h2>
            <Link
              to="/callbacks"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brass hover:text-pine"
            >
              <span>Manage all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {data.recent_callbacks.length === 0 ? (
            <p className="text-sm text-muted py-6">No callback requests yet.</p>
          ) : (
            <div className="divide-y divide-stone-border/70">
              {data.recent_callbacks.map((cb) => (
                <div key={cb.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-pine truncate">
                      {cb.owner_name}{' '}
                      <span className="text-xs font-normal text-muted">({cb.reference_code})</span>
                    </p>
                    <p className="text-xs text-muted truncate">
                      {cb.phone} {cb.city ? `· ${cb.city}` : ''} · {cb.preferred_time}
                    </p>
                  </div>
                  <CallbackStatusBadge status={cb.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CMS Summary Strip */}
      <div className="rounded-2xl bg-pine text-alabaster p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-brass-light font-semibold">
            Dynamic Website Content (NL & EN)
          </p>
          <p className="text-sm text-alabaster/80 mt-1">
            {data.summary.acquisitions_count} Case Studies · {data.summary.testimonials_count}{' '}
            Testimonials · {data.summary.faqs_count} FAQs · Hero Volume €
            {data.site_metrics.acquired_volume_millions}M+
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/acquisitions"
            className="rounded-full bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-semibold transition-colors"
          >
            Edit Case Studies
          </Link>
          <Link
            to="/metrics"
            className="rounded-full bg-brass-light text-pine hover:bg-alabaster px-4 py-2 text-xs font-semibold transition-colors"
          >
            Edit Site KPIs
          </Link>
        </div>
      </div>
    </div>
  )
}

