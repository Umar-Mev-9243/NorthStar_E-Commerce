import { AuthcontextProvider } from './context/AuthContext.jsx'
import { createRoot } from 'react-dom/client'
import './index.css'
import Router from './Router/router.jsx'
import { ToastProvider } from './context/ToastContext.jsx'

createRoot(document.getElementById('root')).render(
  <AuthcontextProvider>
    <ToastProvider>
      <Router/>
    </ToastProvider>
  </AuthcontextProvider>

)
