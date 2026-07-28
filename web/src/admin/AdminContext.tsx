import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  ADMIN_UI_COPY,
  RAFEC_ADMIN_CREDENTIALS,
  RAFEC_ADMIN_STORAGE,
} from './config'
import {
  applyPatch,
  getByPath,
  setByPath,
  type ContentOverrides,
} from './contentOverrides'
import type { Locale } from '@/i18n/types'

type AdminCopy = (typeof ADMIN_UI_COPY)[Locale]
type LocaleOverrides = Record<Locale, ContentOverrides>

export interface AdminSession {
  username: string
  loggedAt: string
}

const EMPTY_OVERRIDES: LocaleOverrides = {
  ca: {},
  es: {},
  en: {},
  de: {},
}

interface AdminContextValue {
  session: AdminSession | null
  isAuthenticated: boolean
  username: string | null
  loginOpen: boolean
  accountMenuOpen: boolean
  loginError: boolean
  editMode: boolean
  overrides: LocaleOverrides
  lastSavedAt: number | null
  openLogin: () => void
  closeLogin: () => void
  toggleAccountMenu: (event?: React.MouseEvent) => void
  closeAccountMenu: () => void
  login: (username: string, password: string) => boolean
  logout: () => void
  toggleEditMode: () => void
  setEditMode: (enabled: boolean) => void
  applyOverrides: <T>(locale: Locale, base: T) => T
  resolveValue: (locale: Locale, bundle: unknown, path: string) => string
  updateField: (locale: Locale, path: string, value: string) => void
  resetOverrides: (locale: Locale) => void
  hasOverrides: (locale: Locale) => boolean
  uiCopy: (locale: Locale) => AdminCopy
}

const AdminContext = createContext<AdminContextValue | null>(null)

function readSession(): AdminSession | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = sessionStorage.getItem(RAFEC_ADMIN_STORAGE.session)
    return raw ? (JSON.parse(raw) as AdminSession) : null
  } catch {
    return null
  }
}

function persistSession(session: AdminSession | null) {
  if (typeof window === 'undefined') return
  if (session) {
    sessionStorage.setItem(RAFEC_ADMIN_STORAGE.session, JSON.stringify(session))
  } else {
    sessionStorage.removeItem(RAFEC_ADMIN_STORAGE.session)
  }
}

function readEditMode(): boolean {
  if (typeof window === 'undefined') return false
  return sessionStorage.getItem(RAFEC_ADMIN_STORAGE.editMode) === '1'
}

function persistEditMode(enabled: boolean) {
  if (typeof window === 'undefined') return
  if (enabled) {
    sessionStorage.setItem(RAFEC_ADMIN_STORAGE.editMode, '1')
  } else {
    sessionStorage.removeItem(RAFEC_ADMIN_STORAGE.editMode)
  }
}

function readOverrides(): LocaleOverrides {
  if (typeof window === 'undefined') return EMPTY_OVERRIDES
  try {
    const raw = localStorage.getItem(RAFEC_ADMIN_STORAGE.overrides)
    if (!raw) return EMPTY_OVERRIDES
    const parsed = JSON.parse(raw) as Partial<LocaleOverrides>
    return {
      ca: parsed.ca ?? {},
      es: parsed.es ?? {},
      en: parsed.en ?? {},
      de: parsed.de ?? {},
    }
  } catch {
    return EMPTY_OVERRIDES
  }
}

function persistOverrides(overrides: LocaleOverrides) {
  if (typeof window === 'undefined') return
  localStorage.setItem(RAFEC_ADMIN_STORAGE.overrides, JSON.stringify(overrides))
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AdminSession | null>(readSession)
  const [loginOpen, setLoginOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [loginError, setLoginError] = useState(false)
  const [editMode, setEditModeState] = useState(readEditMode)
  const [overrides, setOverrides] = useState<LocaleOverrides>(readOverrides)
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null)

  const openLogin = useCallback(() => {
    setLoginError(false)
    setAccountMenuOpen(false)
    setLoginOpen(true)
  }, [])

  const closeLogin = useCallback(() => {
    setLoginOpen(false)
    setLoginError(false)
  }, [])

  const toggleAccountMenu = useCallback((event?: React.MouseEvent) => {
    event?.stopPropagation()
    if (!session) {
      setLoginError(false)
      setAccountMenuOpen(false)
      setLoginOpen(true)
      return
    }
    setAccountMenuOpen((open) => !open)
  }, [session])

  const closeAccountMenu = useCallback(() => {
    setAccountMenuOpen(false)
  }, [])

  const setEditMode = useCallback((enabled: boolean) => {
    if (!session) return
    setEditModeState(enabled)
    persistEditMode(enabled)
  }, [session])

  const toggleEditMode = useCallback(() => {
    if (!session) {
      openLogin()
      return
    }
    setEditModeState((current) => {
      const next = !current
      persistEditMode(next)
      return next
    })
  }, [session, openLogin])

  const login = useCallback((username: string, password: string) => {
    const normalizedUser = username.trim()
    const valid =
      normalizedUser === RAFEC_ADMIN_CREDENTIALS.username &&
      password === RAFEC_ADMIN_CREDENTIALS.password

    if (!valid) {
      setLoginError(true)
      return false
    }

    const nextSession: AdminSession = {
      username: normalizedUser,
      loggedAt: new Date().toISOString(),
    }
    setSession(nextSession)
    setLoginError(false)
    setLoginOpen(false)
    setEditModeState(true)
    persistSession(nextSession)
    persistEditMode(true)
    return true
  }, [])

  const logout = useCallback(() => {
    setSession(null)
    setEditModeState(false)
    setAccountMenuOpen(false)
    setLoginOpen(false)
    persistSession(null)
    persistEditMode(false)
  }, [])

  const applyOverridesFn = useCallback(<T,>(locale: Locale, base: T): T => {
    const patch = overrides[locale]
    if (!patch || Object.keys(patch).length === 0) {
      return base
    }
    return applyPatch(base, patch)
  }, [overrides])

  const resolveValue = useCallback(
    (locale: Locale, bundle: unknown, path: string): string => {
      const value = getByPath(applyOverridesFn(locale, bundle), path)
      return typeof value === 'string' ? value : ''
    },
    [applyOverridesFn],
  )

  const updateField = useCallback((locale: Locale, path: string, value: string) => {
    const trimmed = value.replace(/\s+/g, ' ').trim()
    const current = overrides[locale] ?? {}
    const nextLocaleOverrides = setByPath({ ...current }, path, trimmed)
    const next = { ...overrides, [locale]: nextLocaleOverrides }
    setOverrides(next)
    setLastSavedAt(Date.now())
    persistOverrides(next)
  }, [overrides])

  const resetOverrides = useCallback((locale: Locale) => {
    const next = { ...overrides, [locale]: {} }
    setOverrides(next)
    persistOverrides(next)
  }, [overrides])

  const hasOverrides = useCallback(
    (locale: Locale) => {
      const patch = overrides[locale]
      return !!patch && Object.keys(patch).length > 0
    },
    [overrides],
  )

  const uiCopy = useCallback((locale: Locale) => {
    if (locale === 'en') return ADMIN_UI_COPY.en
    if (locale === 'es') return ADMIN_UI_COPY.es
    if (locale === 'de') return ADMIN_UI_COPY.de
    return ADMIN_UI_COPY.ca
  }, [])

  const value = useMemo<AdminContextValue>(
    () => ({
      session,
      isAuthenticated: session !== null,
      username: session?.username ?? null,
      loginOpen,
      accountMenuOpen,
      loginError,
      editMode,
      overrides,
      lastSavedAt,
      openLogin,
      closeLogin,
      toggleAccountMenu,
      closeAccountMenu,
      login,
      logout,
      toggleEditMode,
      setEditMode,
      applyOverrides: applyOverridesFn,
      resolveValue,
      updateField,
      resetOverrides,
      hasOverrides,
      uiCopy,
    }),
    [
      session,
      loginOpen,
      accountMenuOpen,
      loginError,
      editMode,
      overrides,
      lastSavedAt,
      openLogin,
      closeLogin,
      toggleAccountMenu,
      closeAccountMenu,
      login,
      logout,
      toggleEditMode,
      setEditMode,
      applyOverridesFn,
      resolveValue,
      updateField,
      resetOverrides,
      hasOverrides,
      uiCopy,
    ],
  )

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
}

export function useAdmin() {
  const ctx = useContext(AdminContext)
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider')
  return ctx
}
