export interface AdminUser {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  is_superuser: boolean
}

export type InquiryStatus = 'new' | 'contacted' | 'offer_sent' | 'closed'
export type CallbackStatus = 'new' | 'called' | 'completed'

export interface PropertyInquiryRecord {
  id: number
  reference_code: string
  property_type: 'apartment' | 'single_family' | 'multi_family' | 'mixed_use' | 'portfolio'
  city_or_postal: string
  units_count: number
  monthly_rental_income: string | null
  tenancy_status: 'fully_rented' | 'partially_rented' | 'long_term_tenants' | 'mixed'
  owner_name: string
  owner_email: string
  owner_phone: string
  preferred_contact: 'phone' | 'email' | 'whatsapp'
  preferred_language: 'nl' | 'en'
  notes: string
  privacy_accepted: boolean
  status: InquiryStatus
  created_at: string
  updated_at: string
}

export interface CallbackRecord {
  id: number
  reference_code: string
  owner_name: string
  phone: string
  email: string
  city: string
  preferred_time: 'morning' | 'afternoon' | 'evening' | 'anytime'
  preferred_language: 'nl' | 'en'
  privacy_accepted: boolean
  status: CallbackStatus
  created_at: string
  updated_at: string
}

export interface AcquiredPropertyRecord {
  id: number
  slug: string
  city: string
  region: string
  image_key: string
  property_type: string
  units_count: number
  living_area_sqm: number
  annual_rent_eur: number
  closing_days: number
  year_acquired: number
  title_en: string
  title_nl: string
  summary_en: string
  summary_nl: string
  highlight_en: string
  highlight_nl: string
  is_featured: boolean
  display_order: number
}

export interface TestimonialRecord {
  id: number
  author_name: string
  role_en: string
  role_nl: string
  city: string
  quote_en: string
  quote_nl: string
  property_summary_en: string
  property_summary_nl: string
  display_order: number
}

export interface FAQRecord {
  id: number
  category: 'process' | 'tenants' | 'valuation' | 'legal'
  question_en: string
  question_nl: string
  answer_en: string
  answer_nl: string
  display_order: number
}

export interface SiteMetricsRecord {
  acquired_volume_millions: number
  units_acquired: number
  response_hours: number
  avg_closing_days: number
  broker_commission_percent: number
  updated_at?: string
}

export interface DashboardPayload {
  summary: {
    total_inquiries: number
    new_inquiries: number
    total_callbacks: number
    pending_callbacks: number
    total_units_offered: number
    total_monthly_rent_eur: number
    acquisitions_count: number
    testimonials_count: number
    faqs_count: number
  }
  inquiry_status_breakdown: Record<InquiryStatus, number>
  callback_status_breakdown: Record<CallbackStatus, number>
  recent_inquiries: PropertyInquiryRecord[]
  recent_callbacks: CallbackRecord[]
  site_metrics: SiteMetricsRecord
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')
const TOKEN_KEY = 'huurbaken_admin_token'

export function getStoredToken(): string | null {
  return window.localStorage.getItem(TOKEN_KEY)
}

export function setStoredToken(token: string | null) {
  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token)
  } else {
    window.localStorage.removeItem(TOKEN_KEY)
  }
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken()
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Token ${token}` } : {}),
    ...(options.headers as Record<string, string> | undefined),
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })

  if (res.status === 204) {
    return undefined as T
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg =
      typeof data?.detail === 'string'
        ? data.detail
        : typeof data === 'object' && data !== null
          ? Object.values(data).flat().join(' ')
          : `Request failed (${res.status})`
    throw new ApiError(msg || `Request failed (${res.status})`, res.status)
  }

  return data as T
}

export const adminApi = {
  login: (username: string, password: string) =>
    request<{ token: string; user: AdminUser }>('/admin/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  logout: () => request<{ status: string }>('/admin/auth/logout/', { method: 'POST' }),

  me: () => request<AdminUser>('/admin/auth/me/'),

  getDashboard: () => request<DashboardPayload>('/admin/dashboard/'),

  listInquiries: (params?: { status?: string; property_type?: string; q?: string }) => {
    const qs = new URLSearchParams()
    if (params?.status) qs.set('status', params.status)
    if (params?.property_type) qs.set('property_type', params.property_type)
    if (params?.q) qs.set('q', params.q)
    const suffix = qs.toString() ? `?${qs.toString()}` : ''
    return request<PropertyInquiryRecord[]>(`/admin/inquiries/${suffix}`)
  },

  updateInquiry: (id: number, patch: Partial<Pick<PropertyInquiryRecord, 'status' | 'notes'>>) =>
    request<PropertyInquiryRecord>(`/admin/inquiries/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  deleteInquiry: (id: number) =>
    request<void>(`/admin/inquiries/${id}/`, { method: 'DELETE' }),

  listCallbacks: (params?: { status?: string; q?: string }) => {
    const qs = new URLSearchParams()
    if (params?.status) qs.set('status', params.status)
    if (params?.q) qs.set('q', params.q)
    const suffix = qs.toString() ? `?${qs.toString()}` : ''
    return request<CallbackRecord[]>(`/admin/callbacks/${suffix}`)
  },

  updateCallback: (id: number, patch: Partial<Pick<CallbackRecord, 'status'>>) =>
    request<CallbackRecord>(`/admin/callbacks/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  deleteCallback: (id: number) =>
    request<void>(`/admin/callbacks/${id}/`, { method: 'DELETE' }),

  listAcquisitions: () => request<AcquiredPropertyRecord[]>('/admin/acquisitions/'),

  createAcquisition: (payload: Omit<AcquiredPropertyRecord, 'id'>) =>
    request<AcquiredPropertyRecord>('/admin/acquisitions/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateAcquisition: (id: number, payload: Partial<Omit<AcquiredPropertyRecord, 'id'>>) =>
    request<AcquiredPropertyRecord>(`/admin/acquisitions/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteAcquisition: (id: number) =>
    request<void>(`/admin/acquisitions/${id}/`, { method: 'DELETE' }),

  listTestimonials: () => request<TestimonialRecord[]>('/admin/testimonials/'),

  createTestimonial: (payload: Omit<TestimonialRecord, 'id'>) =>
    request<TestimonialRecord>('/admin/testimonials/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateTestimonial: (id: number, payload: Partial<Omit<TestimonialRecord, 'id'>>) =>
    request<TestimonialRecord>(`/admin/testimonials/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteTestimonial: (id: number) =>
    request<void>(`/admin/testimonials/${id}/`, { method: 'DELETE' }),

  listFaqs: () => request<FAQRecord[]>('/admin/faqs/'),

  createFaq: (payload: Omit<FAQRecord, 'id'>) =>
    request<FAQRecord>('/admin/faqs/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateFaq: (id: number, payload: Partial<Omit<FAQRecord, 'id'>>) =>
    request<FAQRecord>(`/admin/faqs/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteFaq: (id: number) =>
    request<void>(`/admin/faqs/${id}/`, { method: 'DELETE' }),

  getMetrics: () => request<SiteMetricsRecord>('/admin/metrics/'),

  updateMetrics: (payload: Partial<SiteMetricsRecord>) =>
    request<SiteMetricsRecord>('/admin/metrics/', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
}

