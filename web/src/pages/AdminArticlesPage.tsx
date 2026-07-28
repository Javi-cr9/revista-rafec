import { Navigate } from 'react-router-dom'

/** Redirecció: Balmes gestiona obres des de /articles, no des d'un panell separat. */
export function AdminArticlesPage() {
  return <Navigate to="/articles" replace />
}
