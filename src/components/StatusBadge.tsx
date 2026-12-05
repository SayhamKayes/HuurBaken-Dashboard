import type { CallbackStatus, InquiryStatus } from '../services/adminApi'

const INQUIRY_STYLES: Record<InquiryStatus, { label: string; classes: string }> = {
  new: { label: 'New Lead', classes: 'bg-amber-100 text-amber-900 border-amber-200' },
  contacted: { label: 'Contacted', classes: 'bg-sky-100 text-sky-900 border-sky-200' },
  offer_sent: { label: 'Offer Sent', classes: 'bg-indigo-100 text-indigo-900 border-indigo-200' },
  closed: { label: 'Closed', classes: 'bg-emerald-100 text-emerald-900 border-emerald-200' },
}

const CALLBACK_STYLES: Record<CallbackStatus, { label: string; classes: string }> = {
  new: { label: 'Pending', classes: 'bg-amber-100 text-amber-900 border-amber-200' },
  called: { label: 'Called', classes: 'bg-sky-100 text-sky-900 border-sky-200' },
  completed: { label: 'Completed', classes: 'bg-emerald-100 text-emerald-900 border-emerald-200' },
}

export function InquiryStatusBadge({ status }: { status: InquiryStatus }) {
  const meta = INQUIRY_STYLES[status] ?? INQUIRY_STYLES.new
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.classes}`}
    >
      {meta.label}
    </span>
  )
}

export function CallbackStatusBadge({ status }: { status: CallbackStatus }) {
  const meta = CALLBACK_STYLES[status] ?? CALLBACK_STYLES.new
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.classes}`}
    >
      {meta.label}
    </span>
  )
}

