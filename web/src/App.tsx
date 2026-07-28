import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { HomePage } from '@/pages/HomePage'
import { ArticlesIndexPage } from '@/pages/ArticlesIndexPage'
import { ArticlePage } from '@/pages/ArticlePage'
import { SectionsIndexPage } from '@/pages/SectionsIndexPage'
import { SectionPage } from '@/pages/SectionPage'
import { AboutPage } from '@/pages/AboutPage'
import { ContactPage } from '@/pages/ContactPage'
import { LatestIssuePage } from '@/pages/LatestIssuePage'
import { IssuePage } from '@/pages/IssuePage'
import { AuthorsPage, AuthorPage } from '@/pages/AuthorsPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { LegalNoticePage, PrivacyPage, CookiesPage } from '@/pages/LegalPages'
import { AdminArticlesPage } from '@/pages/AdminArticlesPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="articles" element={<ArticlesIndexPage />} />
          <Route path="articles/:slug" element={<ArticlePage />} />
          <Route path="seccions" element={<SectionsIndexPage />} />
          <Route path="seccions/:slug" element={<SectionPage />} />
          <Route path="sobre-el-projecte" element={<AboutPage />} />
          <Route path="contacte" element={<ContactPage />} />
          <Route path="contacte-amb-nosaltres" element={<Navigate to="/contacte" replace />} />
          <Route path="darrer-numero" element={<LatestIssuePage />} />
          <Route path="numero/:slug" element={<IssuePage />} />
          <Route path="autors" element={<AuthorsPage />} />
          <Route path="autors/:slug" element={<AuthorPage />} />
          <Route path="avis-legal" element={<LegalNoticePage />} />
          <Route path="privacitat" element={<PrivacyPage />} />
          <Route path="galetes" element={<CookiesPage />} />
          <Route path="admin" element={<AdminArticlesPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
