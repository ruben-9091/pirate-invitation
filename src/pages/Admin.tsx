import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react'
import {
  AnchorIcon,
  CalendarIcon,
  DownloadIcon,
  RefreshIcon,
  SearchIcon,
  TrashIcon,
} from '../components/Icons'
import { ParchmentCard } from '../components/ParchmentCard'
import { PirateBackground } from '../components/PirateBackground'
import { SealFace } from '../components/SealFace'
import {
  deleteRsvp,
  isRemoteEnabled,
  listRsvps,
  subscribeToRsvps,
  type RsvpRecord,
} from '../lib/rsvp'
import { supabase } from '../lib/supabase'
import './Admin.css'

type Filter = 'all' | 'yes' | 'no'

const LOAD_ERROR_MESSAGE =
  'No se han podido cargar las respuestas. Comprueba tu conexión e inténtalo de nuevo.'

const DATE_FORMATTER = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

function formatDateTime(iso: string): string {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso : DATE_FORMATTER.format(date)
}

/** Pasa a minúsculas y sin acentos para que «perez» encuentre a «Pérez». */
function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

function companionsLine(record: RsvpRecord): string | null {
  if (!record.attending || record.companionsCount <= 0) return null

  const named = record.companionNames.map((item) => item.trim()).filter(Boolean)
  const unnamed = Math.max(record.companionsCount - named.length, 0)
  const parts = [...named]

  if (unnamed === 1) parts.push('1 sin nombre')
  else if (unnamed > 1) parts.push(`${unnamed} sin nombre`)
  if (parts.length === 0) {
    parts.push(
      record.companionsCount === 1
        ? '1 acompañante'
        : `${record.companionsCount} acompañantes`,
    )
  }

  const total = record.companionsCount + 1
  return `Acude con ${parts.join(', ')} · ${total} personas en total`
}

// --- Exportación a CSV --------------------------------------------------------

/** Escapa una celda y neutraliza fórmulas de hoja de cálculo (=, +, -, @). */
function csvCell(value: string | number): string {
  let text = String(value)
  if (/^[=+\-@]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

function buildCsv(records: RsvpRecord[]): string {
  const header = [
    'Nombre',
    'Asistencia',
    'Acompañantes',
    'Nombres de acompañantes',
    'Alergias o recado',
    'Fecha de respuesta',
  ]
  const rows = records.map((record) => [
    record.name,
    record.attending ? 'Sí' : 'No',
    record.attending ? record.companionsCount : 0,
    record.attending ? record.companionNames.join(', ') : '',
    record.notes,
    formatDateTime(record.createdAt),
  ])

  // Separado por punto y coma y con BOM: Excel en español lo abre directamente.
  return [header, ...rows]
    .map((row) => row.map(csvCell).join(';'))
    .join('\r\n')
}

function downloadCsv(records: RsvpRecord[]): void {
  const blob = new Blob(['\uFEFF' + buildCsv(records)], {
    type: 'text/csv;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `invitados-pirata-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}

// --- Cabecera -----------------------------------------------------------------

interface AdminHeaderProps {
  email?: string | null
  onSignOut?: () => void
}

function AdminHeader({ email, onSignOut }: AdminHeaderProps) {
  return (
    <header className="admin-header">
      <div className="admin-header__brand">
        <span className="admin-header__seal" aria-hidden="true">
          <SealFace gradientId="admin-header-seal" />
        </span>
        <div>
          <p className="admin-header__eyebrow">Bitácora del capitán</p>
          <h1 className="admin-header__title">Invitados a bordo</h1>
        </div>
      </div>

      {email && onSignOut ? (
        <div className="admin-header__session">
          <span className="admin-header__email" title={email}>
            {email}
          </span>
          <button
            type="button"
            className="admin-btn admin-btn--ghost admin-btn--small"
            onClick={onSignOut}
          >
            Cerrar sesión
          </button>
        </div>
      ) : null}
    </header>
  )
}

// --- Página -------------------------------------------------------------------

export function Admin() {
  useEffect(() => {
    const previous = document.title
    document.title = 'Bitácora del capitán · Invitación pirata'
    return () => {
      document.title = previous
    }
  }, [])

  const remote = isRemoteEnabled()

  return (
    <div className="admin-shell">
      <PirateBackground />
      <main className="admin">{remote ? <RemoteAdmin /> : <LocalAdmin />}</main>
    </div>
  )
}

/** Sin Supabase configurado: el panel lee las respuestas de este navegador. */
function LocalAdmin() {
  return (
    <>
      <AdminHeader />
      <Dashboard remote={false} />
    </>
  )
}

/** Con Supabase configurado: exige sesión de administrador. */
function RemoteAdmin() {
  const [status, setStatus] = useState<'checking' | 'signedOut' | 'signedIn'>('checking')
  const [userEmail, setUserEmail] = useState<string | null>(null)

  useEffect(() => {
    const client = supabase
    if (!client) return

    let active = true

    void client.auth.getSession().then(({ data }) => {
      if (!active) return
      setUserEmail(data.session?.user.email ?? null)
      setStatus(data.session ? 'signedIn' : 'signedOut')
    })

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user.email ?? null)
      setStatus(session ? 'signedIn' : 'signedOut')
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const handleSignOut = useCallback(() => {
    if (supabase) void supabase.auth.signOut()
  }, [])

  if (status === 'checking') {
    return (
      <>
        <AdminHeader />
        <p className="admin-checking" role="status">
          Comprobando la bitácora…
        </p>
      </>
    )
  }

  if (status === 'signedOut') {
    return (
      <>
        <AdminHeader />
        <LoginCard />
      </>
    )
  }

  return (
    <>
      <AdminHeader email={userEmail} onSignOut={handleSignOut} />
      <Dashboard remote />
    </>
  )
}

// --- Inicio de sesión ---------------------------------------------------------

function LoginCard() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const emailId = useId()
  const passwordId = useId()
  const errorId = useId()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting || !supabase) return

    const cleanEmail = email.trim()
    if (!cleanEmail) {
      setError('Escribe tu correo de administración.')
      emailRef.current?.focus()
      return
    }
    if (!password) {
      setError('Escribe tu contraseña.')
      passwordRef.current?.focus()
      return
    }

    setError(null)
    setSubmitting(true)

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    })

    if (signInError) {
      const message = signInError.message.toLowerCase()
      if (message.includes('invalid login credentials')) {
        setError('Correo o contraseña incorrectos.')
      } else if (message.includes('email not confirmed')) {
        setError('Tu cuenta aún no está confirmada. Actívala desde el panel de Supabase.')
      } else if (
        message.includes('email logins are disabled') ||
        message.includes('email_provider_disabled') ||
        signInError.code === 'email_provider_disabled'
      ) {
        setError(
          'El acceso con correo está desactivado en Supabase. Actívalo en Authentication → Sign In / Providers → Email.',
        )
      } else if (message.includes('invalid api key')) {
        setError('La clave de Supabase no es válida. Revisa VITE_SUPABASE_ANON_KEY en .env.local.')
      } else if (message.includes('failed to fetch') || message.includes('networkerror')) {
        setError('No se ha podido conectar con Supabase. Revisa tu conexión y la URL del proyecto.')
      } else {
        setError('No se ha podido iniciar sesión. Inténtalo de nuevo en unos instantes.')
      }
      setSubmitting(false)
    }
    // Si todo va bien, onAuthStateChange (en RemoteAdmin) cambia a la vista del panel.
  }

  return (
    <div className="admin-login">
      <ParchmentCard labelledBy="admin-login-title">
        <div className="admin-login__seal" aria-hidden="true">
          <SealFace gradientId="admin-login-seal" />
        </div>

        <p className="parchment__eyebrow">Acceso reservado</p>
        <h2
          id="admin-login-title"
          className="parchment__title admin-login__title"
          tabIndex={-1}
        >
          Solo el capitán
        </h2>
        <p className="parchment__text">
          Entra con tu cuenta de administración para ver quién sube a bordo.
        </p>

        <form className="admin-login__form" onSubmit={handleSubmit} noValidate>
          <div className="admin-login__field">
            <label className="admin-login__label" htmlFor={emailId}>
              Correo
            </label>
            <input
              ref={emailRef}
              id={emailId}
              className="admin-input"
              type="email"
              name="email"
              inputMode="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="capitan@ejemplo.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                if (error) setError(null)
              }}
              aria-describedby={error ? errorId : undefined}
              required
            />
          </div>

          <div className="admin-login__field">
            <label className="admin-login__label" htmlFor={passwordId}>
              Contraseña
            </label>
            <input
              ref={passwordRef}
              id={passwordId}
              className="admin-input"
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                if (error) setError(null)
              }}
              aria-describedby={error ? errorId : undefined}
              required
            />
          </div>

          {error ? (
            <p id={errorId} className="admin-login__error" role="alert">
              {error}
            </p>
          ) : null}

          <button type="submit" className="btn-primary admin-login__submit" disabled={submitting}>
            {submitting ? 'Entrando…' : 'Entrar en la bitácora'}
          </button>
        </form>
      </ParchmentCard>
    </div>
  )
}

// --- Panel con las respuestas -------------------------------------------------

function Dashboard({ remote }: { remote: boolean }) {
  const [records, setRecords] = useState<RsvpRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const [search, setSearch] = useState('')

  const requestRef = useRef(0)

  const load = useCallback(async () => {
    const requestId = ++requestRef.current

    try {
      const data = await listRsvps()
      if (requestId !== requestRef.current) return
      setRecords(data)
      setLoadError(null)
    } catch {
      if (requestId !== requestRef.current) return
      setLoadError(LOAD_ERROR_MESSAGE)
    } finally {
      if (requestId === requestRef.current) {
        setLoading(false)
        setRefreshing(false)
      }
    }
  }, [])

  // Primera carga (las actualizaciones posteriores van por load()).
  useEffect(() => {
    let cancelled = false
    const requestId = ++requestRef.current

    listRsvps()
      .then((data) => {
        if (cancelled || requestId !== requestRef.current) return
        setRecords(data)
        setLoadError(null)
      })
      .catch(() => {
        if (cancelled || requestId !== requestRef.current) return
        setLoadError(LOAD_ERROR_MESSAGE)
      })
      .finally(() => {
        if (cancelled || requestId !== requestRef.current) return
        setLoading(false)
        setRefreshing(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  // Botón «Actualizar» y «Reintentar»: muestran el indicador de carga.
  const handleRefresh = useCallback(() => {
    setRefreshing(true)
    void load()
  }, [load])

  // Tiempo real con Supabase (si la tabla está en la publicación supabase_realtime).
  useEffect(() => {
    if (!remote || !supabase) return
    const client = supabase
    const channel = client
      .channel('admin-rsvps')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rsvps' }, () => {
        void load()
      })
      .subscribe()

    return () => {
      void client.removeChannel(channel)
    }
  }, [remote, load])

  // Modo local: cambios hechos en otra pestaña de este mismo navegador.
  useEffect(() => {
    if (remote) return
    return subscribeToRsvps(() => {
      void load()
    })
  }, [remote, load])

  // Al volver a la pestaña, se refresca por si se perdió algún aviso.
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') void load()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [load])

  const stats = useMemo(() => {
    let attending = 0
    let declined = 0
    let companions = 0

    for (const record of records) {
      if (record.attending) {
        attending += 1
        companions += record.companionsCount
      } else {
        declined += 1
      }
    }

    return { attending, declined, companions, people: attending + companions }
  }, [records])

  const visibleRecords = useMemo(() => {
    const query = normalizeText(search.trim())

    return records.filter((record) => {
      if (filter === 'yes' && !record.attending) return false
      if (filter === 'no' && record.attending) return false
      if (!query) return true

      const haystack = normalizeText([record.name, ...record.companionNames].join(' '))
      return haystack.includes(query)
    })
  }, [records, filter, search])

  const handleDelete = useCallback(async (id: string): Promise<boolean> => {
    setActionError(null)
    try {
      await deleteRsvp(id)
      setRecords((current) => current.filter((item) => item.id !== id))
      return true
    } catch {
      setActionError('No se ha podido borrar la respuesta. Inténtalo de nuevo.')
      return false
    }
  }, [])

  const hasActiveFilters = filter !== 'all' || search.trim() !== ''

  const resetFilters = () => {
    setFilter('all')
    setSearch('')
  }

  const filterOptions: { value: Filter; label: string; count: number }[] = [
    { value: 'all', label: 'Todas', count: records.length },
    { value: 'yes', label: 'Sí', count: stats.attending },
    { value: 'no', label: 'No', count: stats.declined },
  ]

  return (
    <div className="admin-dashboard">
      <div className="admin-bar">
        <span
          className={`admin-pill ${remote ? 'admin-pill--live' : 'admin-pill--local'}`}
          title={
            remote
              ? 'Las respuestas se guardan en Supabase y llegan en tiempo real.'
              : 'Las respuestas solo se guardan en este navegador.'
          }
        >
          <span className="admin-pill__dot" aria-hidden="true" />
          {remote ? 'En directo · Supabase' : 'Modo local'}
        </span>

        <button
          type="button"
          className="admin-btn admin-btn--ghost"
          onClick={handleRefresh}
          disabled={refreshing || loading}
        >
          <RefreshIcon className={refreshing ? 'is-spinning' : undefined} />
          {refreshing ? 'Actualizando…' : 'Actualizar'}
        </button>

        <button
          type="button"
          className="admin-btn admin-btn--gold"
          onClick={() => downloadCsv(records)}
          disabled={records.length === 0}
          title="Descargar todas las respuestas en un archivo CSV"
        >
          <DownloadIcon />
          Exportar CSV
        </button>
      </div>

      {!remote ? (
        <p className="admin-notice">
          <strong>Modo local:</strong> las respuestas solo existen en este navegador. Conecta
          Supabase (tienes los pasos en el README) para recibirlas de verdad y en tiempo real.
        </p>
      ) : null}

      <ul className="admin-stats" aria-label="Totales de asistencia">
        <li className="admin-stat">
          <span className="admin-stat__label">Confirmados</span>
          <span className="admin-stat__value">{stats.attending}</span>
          <span className="admin-stat__hint">
            {stats.attending === 1 ? 'respuesta' : 'respuestas'}
          </span>
        </li>
        <li className="admin-stat admin-stat--highlight">
          <span className="admin-stat__label">Personas</span>
          <span className="admin-stat__value">{stats.people}</span>
          <span className="admin-stat__hint">
            {stats.companions === 0
              ? 'sin acompañantes'
              : `con ${stats.companions} ${stats.companions === 1 ? 'acompañante' : 'acompañantes'}`}
          </span>
        </li>
        <li className="admin-stat">
          <span className="admin-stat__label">No asisten</span>
          <span className="admin-stat__value">{stats.declined}</span>
          <span className="admin-stat__hint">
            {stats.declined === 1 ? 'respuesta' : 'respuestas'}
          </span>
        </li>
      </ul>

      {loadError ? (
        <div className="admin-alert" role="alert">
          <span>{loadError}</span>
          <button
            type="button"
            className="admin-alert__btn"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            Reintentar
          </button>
        </div>
      ) : null}

      {actionError ? (
        <div className="admin-alert" role="alert">
          <span>{actionError}</span>
          <button
            type="button"
            className="admin-alert__btn"
            onClick={() => setActionError(null)}
          >
            Cerrar
          </button>
        </div>
      ) : null}

      <div className="admin-tools">
        <div className="admin-filters" role="group" aria-label="Filtrar por asistencia">
          {filterOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`admin-filter${filter === option.value ? ' is-active' : ''}`}
              aria-pressed={filter === option.value}
              onClick={() => setFilter(option.value)}
            >
              {option.label}
              <span className="admin-filter__count">{option.count}</span>
            </button>
          ))}
        </div>

        <div className="admin-search">
          <SearchIcon className="admin-search__icon" />
          <label className="sr-only" htmlFor="admin-search-input">
            Buscar por nombre
          </label>
          <input
            id="admin-search-input"
            className="admin-search__input"
            type="search"
            placeholder="Buscar por nombre…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            autoComplete="off"
            enterKeyHint="search"
          />
        </div>
      </div>

      {loading ? (
        <p className="admin-loading" role="status">
          Abriendo la bitácora…
        </p>
      ) : records.length === 0 ? (
        <div className="admin-empty">
          <AnchorIcon className="admin-empty__icon" />
          <p className="admin-empty__title">Aún no ha respondido nadie</p>
          <p className="admin-empty__text">
            Cuando los invitados abran su carta y confirmen, sus respuestas aparecerán aquí.
          </p>
        </div>
      ) : visibleRecords.length === 0 ? (
        <div className="admin-empty">
          <SearchIcon className="admin-empty__icon" />
          <p className="admin-empty__title">Ningún marinero con ese nombre</p>
          <p className="admin-empty__text">
            No hay respuestas que coincidan con el filtro o la búsqueda.
          </p>
          {hasActiveFilters ? (
            <button type="button" className="admin-btn admin-btn--ghost" onClick={resetFilters}>
              Ver todas las respuestas
            </button>
          ) : null}
        </div>
      ) : (
        <ul className="rsvp-list">
          {visibleRecords.map((record) => (
            <RsvpCard key={record.id} record={record} onDelete={handleDelete} />
          ))}
        </ul>
      )}
    </div>
  )
}

// --- Tarjeta de una respuesta -------------------------------------------------

interface RsvpCardProps {
  record: RsvpRecord
  onDelete: (id: string) => Promise<boolean>
}

function RsvpCard({ record, onDelete }: RsvpCardProps) {
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const deleteRef = useRef<HTMLButtonElement>(null)
  const confirmRef = useRef<HTMLButtonElement>(null)
  const wasConfirming = useRef(false)

  // Al abrir o cerrar la confirmación, el foco acompaña al botón correspondiente.
  useEffect(() => {
    if (wasConfirming.current === confirming) return
    wasConfirming.current = confirming
    if (confirming) confirmRef.current?.focus()
    else deleteRef.current?.focus()
  }, [confirming])

  const handleConfirm = async () => {
    if (deleting) return
    setDeleting(true)
    const ok = await onDelete(record.id)
    if (!ok) {
      setDeleting(false)
      setConfirming(false)
    }
  }

  const companions = companionsLine(record)

  return (
    <li className={`rsvp-card${record.attending ? '' : ' rsvp-card--declined'}`}>
      <div className="rsvp-card__head">
        <h3 className="rsvp-card__name">{record.name}</h3>
        <span className={`rsvp-badge ${record.attending ? 'rsvp-badge--yes' : 'rsvp-badge--no'}`}>
          {record.attending ? 'Asistirá' : 'No asistirá'}
        </span>
      </div>

      {companions ? <p className="rsvp-card__crew">{companions}</p> : null}

      {record.notes ? (
        <p className="rsvp-card__notes">
          <span className="rsvp-card__notes-label">Alergias o recado</span>
          {record.notes}
        </p>
      ) : null}

      <div className="rsvp-card__footer">
        <span className="rsvp-card__time">
          <CalendarIcon />
          <time dateTime={record.createdAt}>{formatDateTime(record.createdAt)}</time>
        </span>

        {confirming ? (
          <div
            className="rsvp-card__confirm"
            role="group"
            aria-label={`Confirmar borrado de la respuesta de ${record.name}`}
          >
            <span className="rsvp-card__confirm-text" aria-hidden="true">
              ¿Borrar?
            </span>
            <button
              ref={confirmRef}
              type="button"
              className="rsvp-card__btn rsvp-card__btn--danger"
              onClick={() => void handleConfirm()}
              disabled={deleting}
            >
              {deleting ? 'Borrando…' : 'Sí, borrar'}
            </button>
            <button
              type="button"
              className="rsvp-card__btn"
              onClick={() => setConfirming(false)}
              disabled={deleting}
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            ref={deleteRef}
            type="button"
            className="rsvp-card__btn rsvp-card__btn--delete"
            onClick={() => setConfirming(true)}
            aria-label={`Eliminar la respuesta de ${record.name}`}
          >
            <TrashIcon />
            Eliminar
          </button>
        )}
      </div>
    </li>
  )
}
