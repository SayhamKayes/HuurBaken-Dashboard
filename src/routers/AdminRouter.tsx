import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { AdminLayout } from '../Layouts/AdminLayout'
import { AcquisitionsPage } from '../pages/AcquisitionsPage'
import { CallbacksPage } from '../pages/CallbacksPage'
import { DashboardPage } from '../pages/DashboardPage'
import { FaqsPage } from '../pages/FaqsPage'
import { InquiriesPage } from '../pages/InquiriesPage'
import { LoginPage } from '../pages/LoginPage'
import { SiteMetricsPage } from '../pages/SiteMetricsPage'
import { TestimonialsPage } from '../pages/TestimonialsPage'

function ProtectedLayout() {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-alabaster text-sm text-muted">
        Verifying admin session...
      </div>
    )
  }
  if (!user) {
    return <Navigate to="/login" replace />
  }
  return <AdminLayout />
}

export function AdminRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/inquiries" element={<InquiriesPage />} />
          <Route path="/callbacks" element={<CallbacksPage />} />
          <Route path="/acquisitions" element={<AcquisitionsPage />} />
          <Route path="/testimonials" element={<TestimonialsPage />} />
          <Route path="/faqs" element={<FaqsPage />} />
          <Route path="/metrics" element={<SiteMetricsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

