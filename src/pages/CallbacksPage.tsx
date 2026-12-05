import { Phone, Search, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { CallbackStatusBadge } from '../components/StatusBadge'
import {
  adminApi,
  type CallbackRecord,
  type CallbackStatus,
} from '../services/adminApi'

const STATUS_OPTIONS: CallbackStatus[] = ['new', 'called', 'completed']

export function CallbacksPage() {
  const [items, setItems] = useState<CallbackRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await adminApi.listCallbacks({ status: statusFilter, q: search })
      setItems(res)
    } finally {
      setLoading(false)
    }
  }, [statusFilter, search])

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 180)
    return () => window.clearTimeout(timer)
  }, [load])

  const handleStatusChange = async (id: number, status: CallbackStatus) => {
    const updated = await adminApi.updateCallback(id, { status })
    setItems((prev) => prev.map((it) => (it.id === id ? updated : it)))
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this callback request?')) return
    await adminApi.deleteCallback(id)
    setItems((prev) => prev.filter((it) => it.id !== id))
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-pine">
          Callback Requests
        </h1>
        <p className="text-sm text-muted mt-1">
          Property owners who asked for a direct phone call within 24 hours.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Search callbacks"
            placeholder="Search by name, phone, city, or CB-ref..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="admin-input pl-10"
          />
        </div>
        <select
          aria-label="Filter callback status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="admin-input sm:w-48"
        >
          <option value="all">All Statuses</option>
          <option value="new">Pending</option>
          <option value="called">Called</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="rounded-2xl border border-stone-border bg-white overflow-x-auto shadow-xs">
        <table className="w-full min-w-[720px] text-left border-collapse">
          <caption className="sr-only">Callback requests</caption>
          <thead>
            <tr className="border-b border-stone-border bg-parchment/60 text-xs uppercase tracking-[0.14em] text-muted">
              <th scope="col" className="px-4 py-3.5 font-semibold">Ref & Date</th>
              <th scope="col" className="px-4 py-3.5 font-semibold">Owner</th>
              <th scope="col" className="px-4 py-3.5 font-semibold">Phone & City</th>
              <th scope="col" className="px-4 py-3.5 font-semibold">Preferred Window</th>
              <th scope="col" className="px-4 py-3.5 font-semibold">Status</th>
              <th scope="col" className="px-4 py-3.5 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-border/70 text-sm">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  Loading callbacks...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  No callback requests found.
                </td>
              </tr>
            ) : (
              items.map((cb) => (
                <tr key={cb.id} className="hover:bg-alabaster/70">
                  <td className="px-4 py-4">
                    <p className="font-semibold text-pine tabular-nums">{cb.reference_code}</p>
                    <p className="text-xs text-muted">
                      {new Date(cb.created_at).toLocaleDateString('en-GB')} ·{' '}
                      {cb.preferred_language.toUpperCase()}
                    </p>
                  </td>
                  <td className="px-4 py-4 font-semibold text-pine">{cb.owner_name}</td>
                  <td className="px-4 py-4">
                    <a
                      href={`tel:${cb.phone}`}
                      className="inline-flex items-center gap-1.5 font-medium text-pine hover:text-brass"
                    >
                      <Phone className="h-3.5 w-3.5 text-brass" />
                      <span>{cb.phone}</span>
                    </a>
                    {cb.city && <p className="text-xs text-muted mt-0.5">{cb.city}</p>}
                  </td>
                  <td className="px-4 py-4 capitalize text-muted">{cb.preferred_time}</td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Change callback status for ${cb.owner_name}`}
                        value={cb.status}
                        onChange={(e) =>
                          void handleStatusChange(cb.id, e.target.value as CallbackStatus)
                        }
                        className="rounded-lg border border-stone-border bg-white px-2.5 py-1.5 text-xs font-semibold text-pine cursor-pointer"
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st.toUpperCase()}
                          </option>
                        ))}
                      </select>
                      <CallbackStatusBadge status={cb.status} />
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => void handleDelete(cb.id)}
                      aria-label={`Delete callback for ${cb.owner_name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-border bg-white text-danger hover:bg-danger-bg cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

