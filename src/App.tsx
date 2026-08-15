import './App.css'
import AppRoutes from './routes/AppRoutes'
import { AuthProvider } from './context/AuthContext'
import { OfflinePage } from './pages/Offline/OfflinePage'
import PWAInstallPrompt from './components/common/PWAInstallPrompt'
import ToastContainer from './components/common/ToastContainer'

function App() {
  return (
    <AuthProvider>
      <ToastContainer />
      <OfflinePage />
      <PWAInstallPrompt />
      <AppRoutes />
    </AuthProvider>
  )
}

export default App
