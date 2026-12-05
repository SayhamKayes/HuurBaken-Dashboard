import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { adminApi, type TestimonialRecord } from '../services/adminApi'

type TestimonialDraft = Omit<TestimonialRecord, 'id'>

const EMPTY: TestimonialDraft = {
  author_name: '',
  role_en: 'Private Landlord',
  role_nl: 'Particuliere Verhuurder',
  city: '',
  quote_en: '',
  quote_nl: '',
  property_summary_en: '',
  property_summary_nl: '',
  display_order: 10,
}

export function TestimonialsPage() {
  const [items, setItems] = useState<TestimonialRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [draft, setDraft] = useState<TestimonialDraft>(EMPTY)
  const [saving, setSaving] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setItems(await adminApi.listTestimonials())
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
    setDraft(EMPTY)
    setModalOpen(true)
  }

  const openEdit = (item: TestimonialRecord) => {
    setEditingId(item.id)
    const { id: _id, ...rest } = item
    void _id
    setDraft(rest)
    setModalOpen(true)
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editingId) {
        const updated = await adminApi.updateTestimonial(editingId, draft)
        setItems((prev) => prev.map((it) => (it.id === editingId ? updated : it)))
      } else {
        const created = await adminApi.createTestimonial(draft)
        setItems((prev) => [...prev, created])
      }
      setModalOpen(false)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this testimonial?')) return
    await adminApi.deleteTestimonial(id)
    setItems((prev) => prev.filter((it) => it.id !== id))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-pine">
            Owner Testimonials
          </h1>
          <p className="text-sm text-muted mt-1">
            Manage bilingual seller reviews dynamically displayed on the homepage.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-pine px-5 py-3 text-xs font-semibold text-alabaster hover:bg-pine-light cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4 w-4 text-brass-light" />
          <span>Add Testimonial</span>
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-muted py-10">Loading testimonials...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-stone-border bg-white p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2">
                <p className="font-semibold text-pine">{item.author_name}</p>
                <p className="text-xs text-brass font-medium">
                  {item.role_en} · {item.city}
                </p>
                <p className="text-sm text-muted line-clamp-4">“{item.quote_en}”</p>
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t border-stone-border">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-border px-3 py-1.5 text-xs font-semibold text-pine hover:bg-parchment cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(item.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-border px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger-bg cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <dialog
        ref={dialogRef}
        onClose={() => setModalOpen(false)}
        aria-labelledby="test-dialog-title"
        className="admin-dialog"
      >
        <form
          onSubmit={handleSave}
          className="rounded-3xl border border-stone-border bg-alabaster overflow-hidden shadow-2xl"
        >
          <div className="flex items-center justify-between bg-pine text-alabaster px-6 py-4">
            <h1 id="test-dialog-title" className="font-display text-2xl font-semibold">
              {editingId ? 'Edit Testimonial' : 'New Testimonial'}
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">Author Name *</label>
                <input
                  required
                  value={draft.author_name}
                  onChange={(e) => setDraft({ ...draft, author_name: e.target.value })}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">City *</label>
                <input
                  required
                  value={draft.city}
                  onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                  className="admin-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">Role (EN) *</label>
                <input
                  required
                  value={draft.role_en}
                  onChange={(e) => setDraft({ ...draft, role_en: e.target.value })}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">Role (NL) *</label>
                <input
                  required
                  value={draft.role_nl}
                  onChange={(e) => setDraft({ ...draft, role_nl: e.target.value })}
                  className="admin-input"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">
                  Property Tag (EN) *
                </label>
                <input
                  required
                  value={draft.property_summary_en}
                  onChange={(e) => setDraft({ ...draft, property_summary_en: e.target.value })}
                  className="admin-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-pine mb-1">
                  Property Tag (NL) *
                </label>
                <input
                  required
                  value={draft.property_summary_nl}
                  onChange={(e) => setDraft({ ...draft, property_summary_nl: e.target.value })}
                  className="admin-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-pine mb-1">Quote (EN) *</label>
              <textarea
                required
                rows={3}
                value={draft.quote_en}
                onChange={(e) => setDraft({ ...draft, quote_en: e.target.value })}
                className="admin-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-pine mb-1">Quote (NL) *</label>
              <textarea
                required
                rows={3}
                value={draft.quote_nl}
                onChange={(e) => setDraft({ ...draft, quote_nl: e.target.value })}
                className="admin-input"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-stone-border">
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
                className="rounded-full bg-pine px-6 py-2.5 text-xs font-semibold text-alabaster cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Testimonial'}
              </button>
            </div>
          </div>
        </form>
      </dialog>
    </div>
  )
}

