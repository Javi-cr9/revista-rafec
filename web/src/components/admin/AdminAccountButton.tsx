import { useAdmin } from '@/admin/AdminContext'
import { useLanguage } from '@/i18n/LanguageContext'

export function AdminAccountButton({ light }: { light?: boolean }) {
  const admin = useAdmin()
  const { locale } = useLanguage()
  const copy = admin.uiCopy(locale)

  return (
    <div className={`admin-account ${admin.accountMenuOpen ? 'admin-account--open' : ''}`}>
      <button
        type="button"
        className={`admin-account__trigger ${admin.isAuthenticated ? 'admin-account__trigger--active' : ''} ${
          admin.isAuthenticated && admin.editMode ? 'admin-account__trigger--editing' : ''
        } ${light ? 'admin-account__trigger--light' : ''}`}
        aria-label={copy.accountLabel}
        title={copy.accountTitle}
        aria-expanded={admin.isAuthenticated ? admin.accountMenuOpen : undefined}
        aria-haspopup="menu"
        onClick={(e) => admin.toggleAccountMenu(e)}
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
          {!admin.isAuthenticated ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6A2.25 2.25 0 005.25 5.25v3.75M4.5 9h15v10.5A1.5 1.5 0 0118 19.5H6A1.5 1.5 0 014.5 18V9z" />
          ) : admin.editMode ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
          )}
        </svg>
      </button>

      {admin.isAuthenticated && admin.accountMenuOpen && (
        <div className="admin-account__menu" role="menu" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            role="menuitem"
            className="admin-account__option"
            onClick={() => {
              admin.toggleEditMode()
              admin.closeAccountMenu()
            }}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
              {admin.editMode ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
              )}
            </svg>
            {admin.editMode ? copy.menuEditOff : copy.menuEditOn}
          </button>
          <button
            type="button"
            role="menuitem"
            className="admin-account__option admin-account__option--danger"
            onClick={admin.logout}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6A2.25 2.25 0 005.25 5.25v3.75M9.75 19.5h7.5A2.25 2.25 0 0019.5 17.25v-6.75M12 12.75l3-3m-3 3l-3-3m3 3V3" />
            </svg>
            {copy.menuLogout}
          </button>
        </div>
      )}
    </div>
  )
}
