import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthProvider'
import { RequireAdmin } from './auth/RequireAdmin'
import { AdminLayout } from './components/admin/AdminLayout'
import { LoginPage } from './pages/LoginPage'
import { SolicitudesPage } from './pages/SolicitudesPage'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireAdmin />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin/solicitudes" element={<SolicitudesPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/admin/solicitudes" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
