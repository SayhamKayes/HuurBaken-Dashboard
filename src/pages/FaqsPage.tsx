import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { adminApi, type FAQRecord } from '../services/adminApi'

type FAQDraft = Omit<FAQRecord, 'id'>

const EMPTY: FAQDraft = {
  category: 'process',
  question_en: '',
  question_nl: '',
  answer_en: '',
  answer_nl: '',
  display_order: 10,
}

export function FaqsPage() {
  const [items, setItems] = useState<FAQRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [draft, setDraft] = useState<FAQDraft>(EMPTY)
  const [saving, setSaving] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setItems(await adminApi.listFaqs())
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

  const openEdit = (item: FAQRecord) => {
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
        const updated = await adminApi.updateFaq(editingId, draft)
        setItems((prev) => prev.map((it) => (it.id === editingId ? updated : it)))
      } else {
        const created = await adminApi.createFaq(draft)
        setItems((prev) => [...prev, created])
      }
      setModalOpen(false)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this FAQ item?')) return
    await adminApi.deleteFaq(id)
    setItems((prev) => prev.filter((it) => it.id !== id))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-pine">
            Bilingual FAQs (NL & EN)
          </h1>
          <p className="text-sm text-muted mt-1">
            Add or edit questions and answers rendered in the public website FAQ accordion.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-pine px-5 py-3 text-xs font-semibold text-alabaster hover:bg-pine-light cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4 w-4 text-brass-light" />
          <span>Add FAQ</span>
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-muted py-10">Loading FAQs...</p>
      ) : (
        <div className="space-y-3">
          {items.map((faq) => (
            <div
              key={faq.id}
              className="rounded-2xl border border-stone-border bg-white p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-1.5">
                <span className="inline-block rounded-full bg-parchment px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-pine">
                  {faq.category}
                </span>
                <p className="font-semibold text-pine">{faq.question_en}</p>
                <p className="text-xs text-muted italic">NL: {faq.question_nl}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(faq)}
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-border px-3 py-1.5 text-xs font-semibold text-pine hover:bg-parchment cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(faq.id)}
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
        aria-labelledby="faq-dialog-title"
        className="admin-dialog"
      >
        <form
          onSubmit={handleSave}
          className="rounded-3xl border border-stone-border bg-alabaster overflow-hidden shadow-2xl"
        >
          <div className="flex items-center justify-between bg-pine text-alabaster px-6 py-4">
            <h1 id="faq-dialog-title" className="font-display text-2xl font-semibold">
              {editingId ? 'Edit FAQ' : 'New FAQ'}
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
            <div>
              <label className="block text-xs font-semibold text-pine mb-1">Category</label>
              <select
                value={draft.category}
                onChange={(e) =>
                  setDraft({ ...draft, category: e.target.value as FAQRecord['category'] })
                }
                className="admin-input"
              >
                <option value="process">Process</option>
                <option value="tenants">Tenants & Leases</option>
                <option value="valuation">Valuation & Costs</option>
                <option value="legal">Legal & Discretion</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-pine mb-1">Question (EN) *</label>
              <input
                required
                value={draft.question_en}
                onChange={(e) => setDraft({ ...draft, question_en: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-pine mb-1">Question (NL) *</label>
              <input
                required
                value={draft.question_nl}
                onChange={(e) => setDraft({ ...draft, question_nl: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-pine mb-1">Answer (EN) *</label>
              <textarea
                required
                rows={3}
                value={draft.answer_en}
                onChange={(e) => setDraft({ ...draft, answer_en: e.target.value })}
                className="admin-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-pine mb-1">Answer (NL) *</label>
              <textarea
                required
                rows={3}
                value={draft.answer_nl}
                onChange={(e) => setDraft({ ...draft, answer_nl: e.target.value })}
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
                {saving ? 'Saving...' : 'Save FAQ'}
              </button>
            </div>
          </div>
        </form>
      </dialog>
    </div>
  )
}

