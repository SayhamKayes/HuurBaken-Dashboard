import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { adminApi, type AcquiredPropertyRecord } from '../services/adminApi'

type AcquisitionDraft = Omit<AcquiredPropertyRecord, 'id'>

const EMPTY_DRAFT: AcquisitionDraft = {
  slug: '',
  city: '',
  region: '',
  image_key: 'case-hamburg',
  property_type: 'multi_family',
  units_count: 6,
  living_area_sqm: 540,
  annual_rent_eur: 84000,
  closing_days: 18,
  year_acquired: 2026,
  title_en: '',
  title_nl: '',
  summary_en: '',
  summary_nl: '',
  highlight_en: 'Closed in 18 days · Zero broker fees',
  highlight_nl: 'Afgerond in 18 dagen · 0% courtage',
  is_featured: true,
  display_order: 10,
}

export function AcquisitionsPage() {
  const [items, setItems] = useState<AcquiredPropertyRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [draft, setDraft] = useState<AcquisitionDraft>(EMPTY_DRAFT)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setItems(await adminApi.listAcquisitions())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (modalOpen && !dialog.open) dialog.showModal()
    else if (!modalOpen && dialog.open) dialog.close()
  }, [modalOpen])

  const openCreate = () => {
    setEditingId(null)
    setDraft(EMPTY_DRAFT)
    setError(null)
    setModalOpen(true)
  }

  const openEdit = (item: AcquiredPropertyRecord) => {
    setEditingId(item.id)
    const { id: _id, ...rest } = item
    void _id
    setDraft(rest)
    setError(null)
    setModalOpen(true)
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const slugVal =
        draft.slug.trim() ||
        `${draft.city}-${draft.title_en}`
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')

      const payload: AcquisitionDraft = { ...draft, slug: slugVal }
      if (editingId) {
        const updated = await adminApi.updateAcquisition(editingId, payload)
        setItems((prev) => prev.map((it) => (it.id === editingId ? updated : it)))
      } else {
        const created = await adminApi.createAcquisition(payload)
        setItems((prev) => [...prev, created])
      }
      setModalOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save case study')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleFeatured = async (item: AcquiredPropertyRecord) => {
    const updated = await adminApi.updateAcquisition(item.id, { is_featured: !item.is_featured })
    setItems((prev) => prev.map((it) => (it.id === item.id ? updated : it)))
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this acquired property case study?')) return
    await adminApi.deleteAcquisition(id)
    setItems((prev) => prev.filter((it) => it.id !== id))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-pine">
            Acquired Properties (Case Studies)
          </h1>
          <p className="text-sm text-muted mt-1">
            Add, edit, or toggle featured case studies shown live in both Dutch and English on the public website.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-pine px-5 py-3 text-xs font-semibold text-alabaster hover:bg-pine-light cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4 w-4 text-brass-light" />
          <span>Add Case Study</span>
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-muted py-10">Loading acquisitions...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-stone-border bg-white p-6 flex flex-col justify-between gap-5 shadow-xs"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-brass">
                    {item.city} · {item.year_acquired}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleToggleFeatured(item)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold cursor-pointer ${
                      item.is_featured
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-parchment text-muted'
                    }`}
                  >
                    {item.is_featured ? 'Featured' : 'Hidden'}
                  </button>
                </div>
                <h2 className="font-display text-2xl font-semibold text-pine">{item.title_en}</h2>
                <p className="text-xs text-muted italic">NL: {item.title_nl}</p>
                <p className="text-xs text-muted pt-1">
                  {item.units_count} units · {item.living_area_sqm} m² · Closed in{' '}
                  {item.closing_days} days
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-stone-border">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-border px-3 py-1.5 text-xs font-semibold text-pine hover:bg-parchment cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(item.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-border px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger-bg cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <dialog
        ref={dialogRef}
        onClose={() => setModalOpen(false)}
        aria-labelledby="acq-dialog-title"
        className="admin-dialog"
      >
        <form
          onSubmit={handleSave}
          className="rounded-3xl border border-stone-border bg-alabaster overflow-hidden shadow-2xl"
        >
          <div className="flex items-center justify-between bg-pine text-alabaster px-6 py-4">
            <h1 id="acq-dialog-title" className="font-display text-2xl font-semibold">
              {editingId ? 'Edit Case Study' : 'New Case Study'}
            </h1>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close"
              className="rounded-full p-1.5 bg-white/10 hover:bg-white/20 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-6 space-y-4 max-h-[75dvh] overflow-y-auto text-sm">
            {error && (
              <p role="alert" className="rounded-xl bg-danger-bg p-3 text-xs text-danger">
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">City *</label>
                <input
                  required
                  value={draft.city}
                  onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">Region *</label>
                <input
                  required
                  value={draft.region}
                  onChange={(e) => setDraft({ ...draft, region: e.target.value })}
                  className="admin-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">Units</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={draft.units_count}
                  onChange={(e) =>
                    setDraft({ ...draft, units_count: Number(e.target.value) || 1 })
                  }
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">Area (m²)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={draft.living_area_sqm}
                  onChange={(e) =>
                    setDraft({ ...draft, living_area_sqm: Number(e.target.value) || 100 })
                  }
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">Closing Days</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={draft.closing_days}
                  onChange={(e) =>
                    setDraft({ ...draft, closing_days: Number(e.target.value) || 18 })
                  }
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">Image Key</label>
                <select
                  value={draft.image_key}
                  onChange={(e) => setDraft({ ...draft, image_key: e.target.value })}
                  className="admin-input"
                >
                  <option value="hero-building">Altbau (Düsseldorf)</option>
                  <option value="case-hamburg">Red-Brick (Hamburg)</option>
                  <option value="case-munich">Villa (Munich)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">Title (EN) *</label>
                <input
                  required
                  value={draft.title_en}
                  onChange={(e) => setDraft({ ...draft, title_en: e.target.value })}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">Title (NL) *</label>
                <input
                  required
                  value={draft.title_nl}
                  onChange={(e) => setDraft({ ...draft, title_nl: e.target.value })}
                  className="admin-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">Highlight (EN)</label>
                <input
                  required
                  value={draft.highlight_en}
                  onChange={(e) => setDraft({ ...draft, highlight_en: e.target.value })}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">Highlight (NL)</label>
                <input
                  required
                  value={draft.highlight_nl}
                  onChange={(e) => setDraft({ ...draft, highlight_nl: e.target.value })}
                  className="admin-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">Summary (EN) *</label>
                <textarea
                  required
                  rows={3}
                  value={draft.summary_en}
                  onChange={(e) => setDraft({ ...draft, summary_en: e.target.value })}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">Summary (NL) *</label>
                <textarea
                  required
                  rows={3}
                  value={draft.summary_nl}
                  onChange={(e) => setDraft({ ...draft, summary_nl: e.target.value })}
                  className="admin-input"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-border">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full border border-stone-border px-5 py-2.5 text-xs font-semibold text-pine cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-pine px-6 py-2.5 text-xs font-semibold text-alabaster hover:bg-pine-light cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Case Study'}
              </button>
            </div>
          </div>
        </form>
      </dialog>
    </div>
  )
}

