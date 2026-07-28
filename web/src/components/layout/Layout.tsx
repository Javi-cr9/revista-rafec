import { AnimatePresence } from 'framer-motion'
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useAdmin } from '@/admin/AdminContext'
import { AdminBar } from '@/components/admin/AdminBar'
import { AdminLogin } from '@/components/admin/AdminLogin'
import { Header } from './Header'
import { Footer } from './Footer'
import { PageTransition } from './PageTransition'

export function Layout() {
  const location = useLocation()
  const admin = useAdmin()

  useEffect(() => {
    document.body.classList.toggle('admin-mode', admin.isAuthenticated)
    return () => document.body.classList.remove('admin-mode')
  }, [admin.isAuthenticated])

  useEffect(() => {
    if (!admin.accountMenuOpen) return
    const close = () => admin.closeAccountMenu()
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [admin.accountMenuOpen, admin.closeAccountMenu])

  return (
    <div className="min-h-svh flex flex-col bg-paper">
      <AdminLogin />
      <Header />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <PageTransition key={location.pathname}>
            <Outlet />
          </PageTransition>
        </AnimatePresence>
      </main>
      <Footer />
      <AdminBar />
    </div>
  )
}
