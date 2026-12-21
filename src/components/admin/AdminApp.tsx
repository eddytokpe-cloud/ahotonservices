import * as React from 'react'
import { Link } from '@tanstack/react-router'
import type { SupabaseClient, User } from '@supabase/supabase-js'
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  LogOutIcon,
  PhoneIcon,
  RefreshCwIcon,
} from 'lucide-react'
import { LogoPlaque } from '@/components/site/LogoPlaque'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DEFAULT_LEAD_FILTERS,
  SERVICE_FILTER_OPTIONS,
  STATUS_FILTER_OPTIONS,
  buildPhoneHref,
  buildWhatsAppContactUrl,
  createAdminApi,
  formatLeadDate,
  formatLeadDateLong,
  leadDeadlineLabel,
  type AdminApi,
  type LeadFilters,
  type LeadRow,
} from '@/lib/admin'
import {
  LEAD_STATUSES,
  STATUS_LABELS,
  isLeadStatus,
  type LeadStatus,
} from '@/lib/leads'
import { SITE_NAME } from '@/lib/site'
import { getSupabaseBrowserClient, getSupabaseBrowserConfig } from '@/lib/supabase-browser'
import { cn } from '@/lib/utils'

type Phase = 'checking' | 'setup' | 'login' | 'forbidden' | 'ready'

const STATUS_BADGE_CLASS: Record<LeadStatus, string> = {
  nouveau: 'border-navy bg-navy text-white',
  contacte: 'border-orange/70 bg-orange/15 text-ink',
  qualifie: 'border-ink bg-ink text-ivory',
  clos: 'border-ink/20 bg-paper text-ink/70',
}

function LeadStatusBadge({ status }: { status: LeadStatus }) {
  return (
    <Badge variant="outline" className={cn('tracking-[0.08em]', STATUS_BADGE_CLASS[status])}>
      {STATUS_LABELS[status] ?? status}
    </Badge>
  )
}

function AdminShell({
  children,
  action,
}: {
  children: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper/50">
      <header className="border-b border-ink/12 bg-ivory">
        <div className="mx-auto flex min-h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center rounded-sm"
            aria-label="AHOTON SERVICES — Retour au site"
          >
            <LogoPlaque className="h-10" alt="" />
          </Link>
          <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
            {action ?? (
              <Link
                to="/"
                className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
              >
                <ArrowLeftIcon aria-hidden="true" />
                Retour au site
              </Link>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 sm:py-10">{children}</div>

      <footer className="border-t border-ink/10">
        <div className="mx-auto w-full max-w-6xl px-5 py-4 sm:px-8">
          <p className="font-mono text-[0.625rem] font-medium tracking-[0.12em] text-ink/50 uppercase">
            Administration · {SITE_NAME} · Accès réservé
          </p>
        </div>
      </footer>
    </div>
  )
}

function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded-sm border border-ink/10 bg-paper px-1.5 py-0.5 font-mono text-[0.8em] text-ink">
      {children}
    </code>
  )
}

function CheckingScreen() {
  return (
    <AdminShell>
      <div
        className="mx-auto max-w-lg border border-ink/15 bg-ivory p-6 text-center sm:p-8"
        role="status"
        aria-live="polite"
      >
        <p className="type-kicker text-ink/60">Espace d’administration</p>
        <h1 className="display mt-3 text-[clamp(2.2rem,5vw,2.9rem)] leading-none text-ink">
          Vérification de l’accès…
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-ink/70">
          Connexion à Supabase en cours. Cette page vérifie vos droits avant d’afficher la moindre
          demande.
        </p>
      </div>
    </AdminShell>
  )
}

function SetupScreen({ error }: { error?: string }) {
  return (
    <AdminShell>
      <div className="mx-auto max-w-2xl">
        <p className="type-kicker text-ink/60">Configuration requise</p>
        <h1 className="display mt-3 text-[clamp(2.5rem,5.5vw,3.6rem)] leading-[0.95] text-ink">
          Administration non configurée
        </h1>
        <p className="mt-4 max-w-xl text-[1.0125rem] leading-relaxed text-ink/75">
          L’espace d’administration a besoin d’un projet Supabase pour authentifier les
          administrateurs et lire les demandes. Aucune donnée n’est affichée tant que ce n’est
          pas fait.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-5 rounded-sm border border-danger/30 bg-danger/5 px-4 py-3 text-sm font-medium text-danger"
          >
            {error}
          </p>
        )}

        <ol className="mt-7 space-y-4">
          <li className="border border-ink/15 bg-ivory p-5">
            <p className="type-label text-orange-deep">Étape 01</p>
            <h2 className="mt-2 text-[1.075rem] font-semibold text-ink">
              Renseigner les variables navigateur
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/75">
              Copiez <Code>.env.example</Code> vers <Code>.env</Code>, puis renseignez{' '}
              <Code>VITE_SUPABASE_URL</Code> et <Code>VITE_SUPABASE_ANON_KEY</Code> avec les
              valeurs de votre projet Supabase. Redémarrez le serveur de développement ou
              redéployez le site.
            </p>
          </li>

          <li className="border border-ink/15 bg-ivory p-5">
            <p className="type-label text-orange-deep">Étape 02</p>
            <h2 className="mt-2 text-[1.075rem] font-semibold text-ink">
              Appliquer les migrations SQL
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/75">
              Exécutez <Code>supabase/migrations/0001_leads.sql</Code> puis{' '}
              <Code>supabase/migrations/0002_rls_admin.sql</Code> dans votre projet Supabase.
              Elles créent les tables, activent les règles de sécurité par ligne et interdisent
              toute lecture publique des demandes.
            </p>
          </li>

          <li className="border border-ink/15 bg-ivory p-5">
            <p className="type-label text-orange-deep">Étape 03</p>
            <h2 className="mt-2 text-[1.075rem] font-semibold text-ink">
              Autoriser un compte administrateur
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/75">
              Créez un utilisateur dans Supabase Auth (e-mail et mot de passe), puis ajoutez son
              identifiant dans la table <Code>public.admin_users</Code>. L’inscription publique
              reste désactivée.
            </p>
          </li>
        </ol>

        <div className="mt-6 border-l-2 border-orange bg-ivory p-4 text-sm leading-relaxed text-ink/75">
          Les variables serveur qui enregistrent les demandes se configurent uniquement dans
          l’environnement d’hébergement, jamais dans le navigateur. Le README détaille la
          procédure complète.
        </div>

        <Link
          to="/"
          className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'mt-7')}
        >
          <ArrowLeftIcon aria-hidden="true" />
          Retour au site
        </Link>
      </div>
    </AdminShell>
  )
}

function LoginScreen({
  onLogin,
  notice,
}: {
  onLogin: (email: string, password: string) => Promise<void>
  notice: string
}) {
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [busy, setBusy] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      await onLogin(email.trim(), password)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AdminShell>
      <div className="mx-auto max-w-md">
        <p className="type-kicker text-ink/60">Espace d’administration</p>
        <h1 className="display mt-3 text-[clamp(2.5rem,5.5vw,3.5rem)] leading-[0.95] text-ink">
          Connexion
        </h1>
        <p className="mt-4 text-[0.975rem] leading-relaxed text-ink/75">
          Espace réservé aux administrateurs autorisés d’AHOTON SERVICES. Les demandes des
          visiteurs ne sont visibles qu’après connexion.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 border border-ink/15 bg-ivory p-5 sm:p-6">
          {notice && (
            <p
              role="alert"
              className="mb-5 rounded-sm border border-danger/30 bg-danger/5 px-4 py-3 text-sm font-medium text-danger"
            >
              {notice}
            </p>
          )}

          <div>
            <Label htmlFor="admin-email">Adresse e-mail</Label>
            <Input
              id="admin-email"
              className="mt-2"
              type="email"
              inputMode="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              placeholder="vous@exemple.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="mt-4">
            <Label htmlFor="admin-password">Mot de passe</Label>
            <Input
              id="admin-password"
              className="mt-2"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          <Button type="submit" size="lg" className="mt-6 w-full" disabled={busy}>
            {busy ? 'Connexion…' : 'Se connecter'}
          </Button>

          <p className="mt-4 text-center text-xs leading-relaxed text-ink/60">
            Aucune inscription publique. Un compte est créé uniquement par un administrateur dans
            Supabase.
          </p>
        </form>

        <Link
          to="/"
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-navy underline decoration-navy/35 underline-offset-4 hover:decoration-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          Retour au site
        </Link>
      </div>
    </AdminShell>
  )
}

function ForbiddenScreen({
  email,
  onBack,
}: {
  email: string
  onBack: () => void
}) {
  return (
    <AdminShell>
      <div className="mx-auto max-w-lg border border-ink/15 bg-ivory p-6 sm:p-8">
        <p className="type-label text-orange-deep">Accès refusé</p>
        <h1 className="display mt-3 text-[clamp(2.4rem,5.5vw,3.3rem)] leading-[0.95] text-ink">
          Compte non autorisé
        </h1>
        <p className="mt-4 text-[0.975rem] leading-relaxed text-ink/75">
          Le compte <strong className="font-semibold break-all text-ink">{email}</strong> est
          authentifié, mais il ne figure pas dans la liste des administrateurs. La session a été
          fermée par précaution.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-ink/70">
          Demandez à un administrateur d’ajouter votre identifiant dans{' '}
          <Code>public.admin_users</Code>, puis reconnectez-vous.
        </p>
        <Button type="button" size="lg" className="mt-6 w-full sm:w-auto" onClick={onBack}>
          Revenir à la connexion
        </Button>
      </div>
    </AdminShell>
  )
}

export function AdminApp() {
  const [phase, setPhase] = React.useState<Phase>('checking')
  const [client, setClient] = React.useState<SupabaseClient | null>(null)
  const [api, setApi] = React.useState<AdminApi | null>(null)
  const [user, setUser] = React.useState<User | null>(null)
  const [setupError, setSetupError] = React.useState('')
  const [notice, setNotice] = React.useState('')
  const [forbiddenEmail, setForbiddenEmail] = React.useState('')

  React.useEffect(() => {
    let cancelled = false

    const config = getSupabaseBrowserConfig()
    if (!config) {
      setPhase('setup')
      return
    }

    let browserClient: SupabaseClient | null = null
    try {
      browserClient = getSupabaseBrowserClient()
    } catch {
      if (!cancelled) {
        setSetupError(
          'La configuration Supabase du navigateur est invalide. Vérifiez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY.',
        )
        setPhase('setup')
      }
      return
    }
    if (!browserClient) {
      setPhase('setup')
      return
    }

    const activeClient = browserClient
    const browserApi = createAdminApi(activeClient)
    setClient(activeClient)
    setApi(browserApi)

    void (async () => {
      try {
        const { data, error } = await activeClient.auth.getSession()
        if (cancelled) return
        if (error) {
          setNotice('La session n’a pas pu être vérifiée. Reconnectez-vous.')
          setPhase('login')
          return
        }

        const sessionUser = data.session?.user
        if (!sessionUser) {
          setPhase('login')
          return
        }

        const check = await browserApi.isAdmin(sessionUser.id)
        if (cancelled) return

        if (!check.ok) {
          await activeClient.auth.signOut().catch(() => undefined)
          if (cancelled) return
          if (check.error) {
            setNotice(check.error)
            setPhase('login')
          } else {
            setForbiddenEmail(sessionUser.email ?? 'ce compte')
            setPhase('forbidden')
          }
          return
        }

        setUser(sessionUser)
        setPhase('ready')
      } catch {
        if (cancelled) return
        await activeClient.auth.signOut().catch(() => undefined)
        setNotice('Connexion à Supabase impossible. Vérifiez la configuration puis réessayez.')
        setPhase('login')
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  const handleLogin = React.useCallback(
    async (email: string, password: string) => {
      if (!client || !api) return
      setNotice('')
      try {
        const { data, error } = await client.auth.signInWithPassword({ email, password })
        if (error || !data.user) {
          setNotice(
            error?.code === 'invalid_credentials' || error?.status === 400
              ? 'E-mail ou mot de passe incorrect.'
              : 'Connexion impossible. Vérifiez votre réseau puis réessayez.',
          )
          return
        }

        const check = await api.isAdmin(data.user.id)
        if (!check.ok) {
          await client.auth.signOut().catch(() => undefined)
          if (check.error) {
            setNotice(check.error)
          } else {
            setForbiddenEmail(data.user.email ?? 'ce compte')
            setPhase('forbidden')
          }
          return
        }

        setUser(data.user)
        setNotice('')
        setPhase('ready')
      } catch {
        setNotice('Connexion impossible. Vérifiez votre réseau puis réessayez.')
      }
    },
    [api, client],
  )

  const handleLogout = React.useCallback(async () => {
    if (client) {
      await client.auth.signOut().catch(() => undefined)
    }
    setUser(null)
    setNotice('')
    setForbiddenEmail('')
    setPhase('login')
  }, [client])

  if (phase === 'checking') return <CheckingScreen />
  if (phase === 'setup') return <SetupScreen error={setupError} />
  if (phase === 'login') return <LoginScreen onLogin={handleLogin} notice={notice} />
  if (phase === 'forbidden') {
    return (
      <ForbiddenScreen
        email={forbiddenEmail}
        onBack={() => {
          setNotice('')
          setPhase('login')
        }}
      />
    )
  }

  if (!api || !user) return <CheckingScreen />

  return <Dashboard user={user} api={api} onLogout={handleLogout} />
}

function Dashboard({
  user,
  api,
  onLogout,
}: {
  user: User
  api: AdminApi
  onLogout: () => Promise<void>
}) {
  const [rows, setRows] = React.useState<LeadRow[]>([])
  const [loading, setLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState('')
  const [filters, setFilters] = React.useState<LeadFilters>(DEFAULT_LEAD_FILTERS)
  const [refreshTick, setRefreshTick] = React.useState(0)
  const [selectedLead, setSelectedLead] = React.useState<LeadRow | null>(null)
  const [loggingOut, setLoggingOut] = React.useState(false)
  const [sessionNotice, setSessionNotice] = React.useState('')

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)
    setLoadError('')
    setSessionNotice('')

    api
      .listLeads(filters)
      .then((result) => {
        if (cancelled) return
        if (result.error) {
          setRows([])
          setLoadError(result.error)
        } else {
          setRows(result.rows)
        }
        setLoading(false)
      })
      .catch(() => {
        if (cancelled) return
        setRows([])
        setLoadError('Impossible de charger les demandes.')
        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [api, filters, refreshTick])

  const isFiltered = filters.status !== 'tous' || filters.service !== 'tous'

  function changeFilters(patch: Partial<LeadFilters>) {
    setSelectedLead(null)
    setSessionNotice('')
    setFilters((previous) => ({ ...previous, ...patch }))
  }

  function resetFilters() {
    setSelectedLead(null)
    setSessionNotice('')
    setFilters(DEFAULT_LEAD_FILTERS)
  }

  async function handleLogoutClick() {
    if (loggingOut) return
    setLoggingOut(true)
    try {
      await onLogout()
    } finally {
      setLoggingOut(false)
    }
  }

  function handleUpdated(row: LeadRow) {
    setSelectedLead(row)
    setRows((previous) => {
      const matches =
        (filters.status === 'tous' || row.status === filters.status) &&
        (filters.service === 'tous' || row.service_id === filters.service)
      return matches
        ? previous.map((item) => (item.id === row.id ? row : item))
        : previous.filter((item) => item.id !== row.id)
    })
  }

  const countLabel = loading
    ? 'Chargement des demandes…'
    : loadError
      ? 'Chargement impossible.'
      : `${rows.length} demande${rows.length > 1 ? 's' : ''} affichée${rows.length > 1 ? 's' : ''}${rows.length >= 200 ? ' (200 au maximum)' : ''}`

  return (
    <AdminShell
      action={
        <>
          <span className="hidden max-w-[15rem] truncate text-xs text-ink/60 lg:inline">
            {user.email}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLogoutClick}
            disabled={loggingOut}
          >
            <LogOutIcon aria-hidden="true" />
            {loggingOut ? 'Déconnexion…' : 'Se déconnecter'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="type-kicker text-ink/60">Espace d’administration</p>
          <h1 className="display mt-2 text-[clamp(2.5rem,5vw,3.75rem)] leading-[0.95] text-ink">
            Demandes reçues
          </h1>
          <p className="mt-3 max-w-2xl text-[0.975rem] leading-relaxed text-ink/75">
            Retrouvez les demandes envoyées depuis l’assistant, consultez leur détail et suivez
            leur statut. Les visiteurs n’ont aucun accès à ces données.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => setRefreshTick((tick) => tick + 1)}
          disabled={loading}
          className="self-start sm:self-auto"
        >
          <RefreshCwIcon
            className={cn('size-4', loading && 'animate-spin')}
            aria-hidden="true"
          />
          Actualiser
        </Button>
      </div>

      {sessionNotice && (
        <p
          role="alert"
          className="mt-5 rounded-sm border border-danger/30 bg-danger/5 px-4 py-3 text-sm font-medium text-danger"
        >
          {sessionNotice}
        </p>
      )}

      <div className="mt-7 border border-ink/15 bg-ivory p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end">
          <div>
            <Label htmlFor="filtre-statut">Statut</Label>
            <Select
              value={filters.status}
              onValueChange={(value) =>
                changeFilters({ status: value as LeadFilters['status'] })
              }
            >
              <SelectTrigger id="filtre-statut" className="mt-2">
                <SelectValue placeholder="Tous les statuts" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_FILTER_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="filtre-service">Pôle</Label>
            <Select
              value={filters.service}
              onValueChange={(value) =>
                changeFilters({ service: value as LeadFilters['service'] })
              }
            >
              <SelectTrigger id="filtre-service" className="mt-2">
                <SelectValue placeholder="Tous les pôles" />
              </SelectTrigger>
              <SelectContent>
                {SERVICE_FILTER_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            type="button"
            variant="ghost"
            onClick={resetFilters}
            disabled={!isFiltered}
            className="justify-start lg:justify-center"
          >
            Réinitialiser
          </Button>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm text-ink/65">
        <p role="status" aria-live="polite">
          {countLabel}
        </p>
        {isFiltered && !loading && !loadError && rows.length > 0 && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-navy underline decoration-navy/35 underline-offset-4 hover:decoration-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Voir toutes les demandes
          </button>
        )}
      </div>

      <div className="mt-3">
        {loading ? (
          <LoadingState />
        ) : loadError ? (
          <ErrorState
            message={loadError}
            onRetry={() => setRefreshTick((tick) => tick + 1)}
          />
        ) : rows.length === 0 ? (
          <EmptyState isFiltered={isFiltered} onReset={resetFilters} />
        ) : (
          <>
            <div className="hidden border border-ink/15 bg-ivory md:block">
              <Table className="min-w-[780px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Reçue le</TableHead>
                    <TableHead>Prénom</TableHead>
                    <TableHead>Pôle</TableHead>
                    <TableHead>Téléphone</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-mono text-xs whitespace-nowrap text-ink/70 tabular">
                        {formatLeadDate(row.created_at)}
                      </TableCell>
                      <TableCell className="font-semibold text-ink">{row.first_name}</TableCell>
                      <TableCell className="text-ink/80">{row.service_label}</TableCell>
                      <TableCell className="whitespace-nowrap text-ink/80">{row.phone}</TableCell>
                      <TableCell>
                        <LeadStatusBadge status={row.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedLead(row)}
                        >
                          Voir le détail
                          <span className="sr-only"> de {row.first_name}</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <ul className="grid gap-3 md:hidden">
              {rows.map((row) => (
                <li key={row.id} className="border border-ink/15 bg-ivory p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">{row.first_name}</p>
                      <p className="mt-0.5 text-sm text-ink/75">{row.service_label}</p>
                    </div>
                    <LeadStatusBadge status={row.status} />
                  </div>
                  <p className="mt-3 text-sm text-ink/80">{row.phone}</p>
                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-ink/10 pt-3">
                    <span className="font-mono text-[0.6875rem] text-ink/60 tabular">
                      {formatLeadDate(row.created_at)}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedLead(row)}
                    >
                      Voir le détail
                      <span className="sr-only"> de {row.first_name}</span>
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {selectedLead && (
        <LeadDetailDialog
          key={selectedLead.id}
          lead={selectedLead}
          api={api}
          onClose={() => setSelectedLead(null)}
          onUpdated={handleUpdated}
        />
      )}
    </AdminShell>
  )
}

function LoadingState() {
  return (
    <div className="grid gap-3" role="status" aria-live="polite">
      <span className="sr-only">Chargement des demandes…</span>
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="h-16 animate-pulse border border-ink/10 bg-paper/70"
          aria-hidden="true"
        />
      ))}
    </div>
  )
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="border border-danger/30 bg-ivory p-6 text-center sm:p-8"
    >
      <p className="text-[1.05rem] font-semibold text-ink">{message}</p>
      <p className="mt-2 text-sm leading-relaxed text-ink/70">
        Vérifiez votre connexion et vos droits d’accès, puis réessayez.
      </p>
      <Button type="button" variant="outline" className="mt-5" onClick={onRetry}>
        <RefreshCwIcon aria-hidden="true" />
        Réessayer
      </Button>
    </div>
  )
}

function EmptyState({
  isFiltered,
  onReset,
}: {
  isFiltered: boolean
  onReset: () => void
}) {
  return (
    <div className="border border-dashed border-ink/25 bg-ivory p-8 text-center sm:p-10">
      <p className="text-[1.05rem] font-semibold text-ink">
        {isFiltered ? 'Aucune demande pour ces filtres.' : 'Aucune demande pour le moment.'}
      </p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink/70">
        {isFiltered
          ? 'Élargissez la recherche pour retrouver les demandes enregistrées.'
          : 'Les demandes envoyées depuis l’assistant apparaîtront ici dès qu’elles auront été enregistrées.'}
      </p>
      {isFiltered && (
        <Button type="button" variant="outline" className="mt-5" onClick={onReset}>
          Réinitialiser les filtres
        </Button>
      )}
    </div>
  )
}

function DetailItem({
  label,
  value,
  mono = false,
}: {
  label: string
  value: React.ReactNode
  mono?: boolean
}) {
  return (
    <div className="min-w-0">
      <dt className="type-label text-ink/55">{label}</dt>
      <dd
        className={cn(
          'mt-1 text-[0.925rem] leading-relaxed break-words text-ink',
          mono && 'font-mono text-xs',
        )}
      >
        {value}
      </dd>
    </div>
  )
}

function LeadDetailDialog({
  lead,
  api,
  onClose,
  onUpdated,
}: {
  lead: LeadRow
  api: AdminApi
  onClose: () => void
  onUpdated: (row: LeadRow) => void
}) {
  const [status, setStatus] = React.useState<LeadStatus>(lead.status)
  const [saving, setSaving] = React.useState(false)
  const [feedback, setFeedback] = React.useState<{
    tone: 'success' | 'error'
    text: string
  } | null>(null)
  const changed = status !== lead.status

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!changed || saving) return
    setSaving(true)
    setFeedback(null)
    try {
      const result = await api.updateStatus(lead.id, status)
      if (result.error || !result.row) {
        setFeedback({ tone: 'error', text: result.error ?? 'La mise à jour a échoué.' })
        return
      }
      onUpdated(result.row)
      setStatus(result.row.status)
      setFeedback({ tone: 'success', text: 'Statut enregistré.' })
    } catch {
      setFeedback({ tone: 'error', text: 'La mise à jour a échoué. Réessayez.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !saving) onClose()
      }}
    >
      <DialogContent className="max-w-2xl gap-0 p-0">
        <DialogHeader className="border-b border-ink/12 bg-paper/70 px-5 pt-5 pb-4 sm:px-6">
          <p className="type-label text-ink/60">
            Demande reçue le {formatLeadDateLong(lead.created_at)}
          </p>
          <DialogTitle className="mt-1">Demande de {lead.first_name}</DialogTitle>
          <DialogDescription>
            Consultez le besoin, contactez la personne sur WhatsApp puis mettez à jour le statut
            du suivi.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <LeadStatusBadge status={lead.status} />
            <Badge variant="secondary">{lead.service_label}</Badge>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <a
              href={buildWhatsAppContactUrl(lead.phone)}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: 'default', size: 'sm' }), 'w-full')}
            >
              Contacter sur WhatsApp
              <span className="sr-only"> (nouvel onglet)</span>
              <ArrowUpRightIcon aria-hidden="true" />
            </a>
            <a
              href={buildPhoneHref(lead.phone)}
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'w-full')}
            >
              <PhoneIcon aria-hidden="true" />
              {lead.phone}
            </a>
          </div>

          <div className="rounded-sm border border-ink/15 bg-paper/60 p-4">
            <p className="type-label text-ink/60">Besoin exprimé</p>
            <p className="mt-2 text-[0.975rem] leading-relaxed break-words whitespace-pre-wrap text-ink">
              {lead.description}
            </p>
          </div>

          <dl className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
            <DetailItem label="Prénom" value={lead.first_name} />
            <DetailItem
              label="Téléphone"
              value={
                <a
                  href={buildPhoneHref(lead.phone)}
                  className="rounded-sm font-semibold text-navy underline decoration-navy/35 underline-offset-4 hover:decoration-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                >
                  {lead.phone}
                </a>
              }
            />
            <DetailItem label="Pôle" value={lead.service_label} />
            <DetailItem label="Lieu du projet" value={lead.location} />
            <DetailItem label="Délai souhaité" value={leadDeadlineLabel(lead)} />
            <DetailItem
              label="Consentement"
              value={
                lead.consent
                  ? `Oui, recueilli le ${formatLeadDate(lead.consent_at)}`
                  : 'Non renseigné'
              }
            />
            <DetailItem
              label="Page d’origine"
              value={lead.page_url ?? 'Non renseignée'}
              mono={Boolean(lead.page_url)}
            />
            <DetailItem label="Dernière mise à jour" value={formatLeadDate(lead.updated_at)} />
          </dl>

          <p className="font-mono text-[0.625rem] leading-relaxed break-all text-ink/50">
            Réf. {lead.id} · source {lead.source}
          </p>

          <form onSubmit={handleSave} className="rounded-sm border border-ink/15 bg-ivory p-4">
            <Label htmlFor="lead-statut">Statut du suivi</Label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Select
                value={status}
                onValueChange={(value) => {
                  if (isLeadStatus(value)) {
                    setStatus(value)
                    setFeedback(null)
                  }
                }}
                disabled={saving}
              >
                <SelectTrigger id="lead-statut" className="sm:flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LEAD_STATUSES.map((item) => (
                    <SelectItem key={item} value={item}>
                      {STATUS_LABELS[item]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="submit" disabled={!changed || saving} className="sm:w-auto">
                {saving ? 'Enregistrement…' : 'Enregistrer le statut'}
              </Button>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-ink/60">
              Le statut est mis à jour dans la base uniquement ; la personne n’est pas notifiée
              automatiquement.
            </p>
            {feedback && (
              <p
                role={feedback.tone === 'error' ? 'alert' : 'status'}
                aria-live="polite"
                className={cn(
                  'mt-3 text-sm font-medium',
                  feedback.tone === 'error' ? 'text-danger' : 'text-navy',
                )}
              >
                {feedback.text}
              </p>
            )}
          </form>
        </div>

        <DialogFooter className="border-t border-ink/12 bg-paper/50 px-5 py-4 sm:px-6">
          <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
            Fermer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
