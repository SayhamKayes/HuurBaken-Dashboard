import { MotionConfig } from 'framer-motion'
import { AuthProvider } from './Context/AuthContext'
import { AdminRouter } from './routers/AdminRouter'

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <AdminRouter />
      </AuthProvider>
    </MotionConfig>
  )
}

export default App

