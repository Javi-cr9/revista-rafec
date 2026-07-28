import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.tsx'
import { LanguageProvider } from '@/i18n/LanguageContext'
import { AdminProvider } from '@/admin/AdminContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <LanguageProvider>
        <AdminProvider>
          <App />
        </AdminProvider>
      </LanguageProvider>
    </HelmetProvider>
  </StrictMode>,
)
