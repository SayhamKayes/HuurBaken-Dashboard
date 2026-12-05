import { CheckCircle2, Save } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { adminApi, type SiteMetricsRecord } from '../services/adminApi'

export function SiteMetricsPage() {
  const [metrics, setMetrics] = useState<SiteMetricsRecord>({
    acquired_volume_millions: 420,
    units_acquired: 2850,
    response_hours: 24,
    avg_closing_days: 18,
    broker_commission_percent: 0,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)

  useEffect(() => {
    adminApi
      .getMetrics()
      .then((res) => setMetrics(res))
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSavedNotice(false)
    try {
      const updated = await adminApi.updateMetrics(metrics)
      setMetrics(updated)
      setSavedNotice(true)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-pine">
          Dynamic Homepage KPIs
        </h1>
        <p className="text-sm text-muted mt-1">
          Changes saved here update the animated metrics bar on the live Huurbaken website immediately.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-muted">Loading metrics...</p>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-stone-border bg-white p-6 sm:p-8 space-y-5 shadow-xs"
        >
          {savedNotice && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-semibold text-emerald-900"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Site KPIs updated live in the database.</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="m-vol" className="block text-xs font-semibold text-pine mb-1">
                Acquired Volume (€ Millions)
              </label>
              <input
                id="m-vol"
                type="text"
                inputMode="numeric"
                value={metrics.acquired_volume_millions}
                onChange={(e) =>
                  setMetrics({
                    ...metrics,
                    acquired_volume_millions: Number(e.target.value.replace(/[^\d]/g, '')) || 0,
                  })
                }
                className="admin-input tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="m-units" className="block text-xs font-semibold text-pine mb-1">
                Total Units Acquired
              </label>
              <input
                id="m-units"
                type="text"
                inputMode="numeric"
                value={metrics.units_acquired}
                onChange={(e) =>
                  setMetrics({
                    ...metrics,
                    units_acquired: Number(e.target.value.replace(/[^\d]/g, '')) || 0,
                  })
                }
                className="admin-input tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="m-resp" className="block text-xs font-semibold text-pine mb-1">
                Personal Response Time (Hours)
              </label>
              <input
                id="m-resp"
                type="text"
                inputMode="numeric"
                value={metrics.response_hours}
                onChange={(e) =>
                  setMetrics({
                    ...metrics,
                    response_hours: Number(e.target.value.replace(/[^\d]/g, '')) || 0,
                  })
                }
                className="admin-input tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="m-close" className="block text-xs font-semibold text-pine mb-1">
                Average Closing Time (Days)
              </label>
              <input
                id="m-close"
                type="text"
                inputMode="numeric"
                value={metrics.avg_closing_days}
                onChange={(e) =>
                  setMetrics({
                    ...metrics,
                    avg_closing_days: Number(e.target.value.replace(/[^\d]/g, '')) || 0,
                  })
                }
                className="admin-input tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="m-comm" className="block text-xs font-semibold text-pine mb-1">
                Broker Commission (%)
              </label>
              <input
                id="m-comm"
                type="text"
                inputMode="numeric"
                value={metrics.broker_commission_percent}
                onChange={(e) =>
                  setMetrics({
                    ...metrics,
                    broker_commission_percent: Number(e.target.value.replace(/[^\d]/g, '')) || 0,
                  })
                }
                className="admin-input tabular-nums"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-pine px-7 py-3.5 text-sm font-semibold text-alabaster hover:bg-pine-light cursor-pointer"
          >
            <Save className="h-4 w-4 text-brass-light" />
            <span>{saving ? 'Saving...' : 'Save Live Metrics'}</span>
          </button>
        </form>
      )}
    </div>
  )
}

