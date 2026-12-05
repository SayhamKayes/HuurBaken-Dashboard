import { Eye, Mail, Phone, Search, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { InquiryStatusBadge } from '../components/StatusBadge'
import {
  adminApi,
  type InquiryStatus,
  type PropertyInquiryRecord,
} from '../services/adminApi'

const STATUS_OPTIONS: InquiryStatus[] = ['new', 'contacted', 'offer_sent', 'closed']

export function InquiriesPage() {
  const [items, setItems] = useState<PropertyInquiryRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selected, setSelected] = useState<PropertyInquiryRecord | null>(null)
  const [notesDraft, setNotesDraft] = useState('')
  const [savingNotes, setSavingNotes] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await adminApi.listInquiries({
        status: statusFilter,
        q: search,
      })
      setItems(res)
    } finally {
      setLoading(false)
    }
  }, [statusFilter, search])

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 180)
    return () => window.clearTimeout(timer)
  }, [load])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (selected && !dialog.open) {
      setNotesDraft(selected.notes)
      dialog.showModal()
    } else if (!selected && dialog.open) {
      dialog.close()
    }
  }, [selected])

  const handleStatusChange = async (id: number, status: InquiryStatus) => {
    const updated = await adminApi.updateInquiry(id, { status })
    setItems((prev) => prev.map((it) => (it.id === id ? updated : it)))
    if (selected?.id === id) setSelected(updated)
  }

  const handleSaveNotes = async () => {
    if (!selected) return
    setSavingNotes(true)
    try {
      const updated = await adminApi.updateInquiry(selected.id, { notes: notesDraft })
      setItems((prev) => prev.map((it) => (it.id === updated.id ? updated : it)))
      setSelected(updated)
    } finally {
      setSavingNotes(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this property owner inquiry permanently?')) return
    await adminApi.deleteInquiry(id)
    setItems((prev) => prev.filter((it) => it.id !== id))
    if (selected?.id === id) setSelected(null)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-pine">
          Property Owner Inquiries
        </h1>
        <p className="text-sm text-muted mt-1">
          Every property owner who submitted their rented home or building details on Huurbaken.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search inquiries"
            placeholder="Search by owner name, email, phone, city, or HB-ref..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="admin-input pl-10"
          />
        </div>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="admin-input sm:w-48"
        >
          <option value="all">All Statuses</option>
          <option value="new">New Lead</option>
          <option value="contacted">Contacted</option>
          <option value="offer_sent">Offer Sent</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-stone-border bg-white overflow-x-auto shadow-xs">
        <table className="w-full min-w-[820px] text-left border-collapse">
          <caption className="sr-only">Submitted property owner inquiries</caption>
          <thead>
            <tr className="border-b border-stone-border bg-parchment/60 text-xs uppercase tracking-[0.14em] text-muted">
              <th scope="col" className="px-4 py-3.5 font-semibold">Ref & Date</th>
              <th scope="col" className="px-4 py-3.5 font-semibold">Owner & Contact</th>
              <th scope="col" className="px-4 py-3.5 font-semibold">Property</th>
              <th scope="col" className="px-4 py-3.5 font-semibold">Units / Rent</th>
              <th scope="col" className="px-4 py-3.5 font-semibold">Status</th>
              <th scope="col" className="px-4 py-3.5 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-border/70 text-sm">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  Loading inquiries...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  No matching inquiries found.
                </td>
              </tr>
            ) : (
              items.map((inq) => (
                <tr key={inq.id} className="hover:bg-alabaster/70 transition-colors">
                  <td className="px-4 py-4 align-top">
                    <p className="font-semibold text-pine tabular-nums">{inq.reference_code}</p>
                    <p className="text-xs text-muted mt-0.5">
                      {new Date(inq.created_at).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                    <span className="inline-block mt-1 rounded bg-parchment px-1.5 py-0.5 text-[10px] font-bold uppercase text-pine">
                      {inq.preferred_language}
                    </span>
                  </td>

                  <td className="px-4 py-4 align-top">
                    <p className="font-semibold text-pine">{inq.owner_name}</p>
                    <p className="text-xs text-muted flex items-center gap-1.5 mt-1">
                      <Phone className="h-3 w-3 text-brass" />
                      <a href={`tel:${inq.owner_phone}`} className="hover:underline">
                        {inq.owner_phone}
                      </a>
                    </p>
                    <p className="text-xs text-muted flex items-center gap-1.5 mt-0.5">
                      <Mail className="h-3 w-3 text-brass" />
                      <a href={`mailto:${inq.owner_email}`} className="hover:underline">
                        {inq.owner_email}
                      </a>
                    </p>
                  </td>

                  <td className="px-4 py-4 align-top">
                    <p className="font-medium text-pine">{inq.city_or_postal}</p>
                    <p className="text-xs text-muted capitalize mt-0.5">
                      {inq.property_type.replace('_', ' ')} ·{' '}
                      {inq.tenancy_status.replaceAll('_', ' ')}
                    </p>
                  </td>

                  <td className="px-4 py-4 align-top tabular-nums">
                    <p className="font-semibold text-pine">{inq.units_count} units</p>
                    <p className="text-xs text-muted mt-0.5">
                      {inq.monthly_rental_income
                        ? `€${Number(inq.monthly_rental_income).toLocaleString('de-DE')}/mo`
                        : 'Not specified'}
                    </p>
                  </td>

                  <td className="px-4 py-4 align-top">
                    <select
                      aria-label={`Change status for ${inq.reference_code}`}
                      value={inq.status}
                      onChange={(e) =>
                        void handleStatusChange(inq.id, e.target.value as InquiryStatus)
                      }
                      className="rounded-lg border border-stone-border bg-white px-2.5 py-1.5 text-xs font-semibold text-pine cursor-pointer"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st.replace('_', ' ').toUpperCase()}
                        </option>
                      ))}
                    </select>
                    <div className="mt-1.5">
                      <InquiryStatusBadge status={inq.status} />
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelected(inq)}
                        aria-label={`View details for ${inq.owner_name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-border bg-white text-pine hover:bg-parchment cursor-pointer"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(inq.id)}
                        aria-label={`Delete ${inq.owner_name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-border bg-white text-danger hover:bg-danger-bg cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Native <dialog> Detail Modal */}
      <dialog
        ref={dialogRef}
        onClose={() => setSelected(null)}
        aria-labelledby="inquiry-detail-title"
        className="admin-dialog"
      >
        {selected && (
          <div className="rounded-3xl border border-stone-border bg-alabaster overflow-hidden shadow-2xl">
            <div className="flex items-start justify-between bg-pine text-alabaster px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brass-light">
                  {selected.reference_code} · Preferred: {selected.preferred_contact} (
                  {selected.preferred_language.toUpperCase()})
                </p>
                <h1 id="inquiry-detail-title" className="font-display text-3xl font-semibold mt-1">
                  {selected.owner_name}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close detail dialog"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-alabaster hover:bg-white/20 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75dvh] overflow-y-auto">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="rounded-xl bg-white p-3.5 border border-stone-border">
                  <dt className="text-xs text-muted">Email</dt>
                  <dd className="font-semibold text-pine mt-0.5">{selected.owner_email}</dd>
                </div>
                <div className="rounded-xl bg-white p-3.5 border border-stone-border">
                  <dt className="text-xs text-muted">Telephone</dt>
                  <dd className="font-semibold text-pine mt-0.5">{selected.owner_phone}</dd>
                </div>
                <div className="rounded-xl bg-white p-3.5 border border-stone-border">
                  <dt className="text-xs text-muted">Property Location & Type</dt>
                  <dd className="font-semibold text-pine mt-0.5 capitalize">
                    {selected.city_or_postal} ({selected.property_type.replace('_', ' ')})
                  </dd>
                </div>
                <div className="rounded-xl bg-white p-3.5 border border-stone-border">
                  <dt className="text-xs text-muted">Units & Monthly Net Rent</dt>
                  <dd className="font-semibold text-pine mt-0.5 tabular-nums">
                    {selected.units_count} units ·{' '}
                    {selected.monthly_rental_income
                      ? `€${Number(selected.monthly_rental_income).toLocaleString('de-DE')}/mo`
                      : '—'}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2">
                <label htmlFor="detail-notes" className="block text-sm font-semibold text-pine">
                  Owner / Internal Notes
                </label>
                <textarea
                  id="detail-notes"
                  rows={4}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  className="admin-input"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    disabled={savingNotes}
                    onClick={() => void handleSaveNotes()}
                    className="rounded-full bg-pine px-5 py-2.5 text-xs font-semibold text-alabaster hover:bg-pine-light cursor-pointer"
                  >
                    {savingNotes ? 'Saving...' : 'Save Notes'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  )
}

