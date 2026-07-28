import { useAdmin } from '@/admin/AdminContext'
import { useLanguage } from '@/i18n/LanguageContext'

export function AdminBar() {
  const admin = useAdmin()
  const { locale } = useLanguage()
  const copy = admin.uiCopy(locale)

  if (!admin.isAuthenticated) return null

  return (
    <aside
      className={`admin-bar ${admin.editMode ? 'admin-bar--editing' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="admin-bar__inner">
        <div className="admin-bar__status">
          <svg className="admin-bar__status-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
            {admin.editMode ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            )}
          </svg>
          <div>
            <strong>{copy.barLabel}</strong>
            <p>{admin.editMode ? copy.barEditOn : copy.barEditOff}</p>
          </div>
        </div>

        <div className="admin-bar__actions">
          <button type="button" className="admin-bar__btn" onClick={admin.toggleEditMode}>
            {admin.editMode ? copy.barToggleOff : copy.barToggleOn}
          </button>
          {admin.hasOverrides(locale) && (
            <button
              type="button"
              className="admin-bar__btn admin-bar__btn--ghost"
              onClick={() => {
                if (window.confirm(copy.resetConfirm)) {
                  admin.resetOverrides(locale)
                }
              }}
            >
              {copy.barReset}
            </button>
          )}
          <button type="button" className="admin-bar__btn admin-bar__btn--ghost" onClick={admin.logout}>
            {copy.barLogout}
          </button>
        </div>
      </div>
    </aside>
  )
}
