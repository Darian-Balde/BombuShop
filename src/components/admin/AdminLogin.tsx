import { useState, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole } from 'lucide-react'

type ShellProps = {
  onExit: () => void
  children: ReactNode
}

export function AdminAuthShell({ onExit, children }: ShellProps) {
  return (
    <main className="admin-login-screen">
      <div className="admin-login-header">
        <a
          className="admin-login-brand"
          href="/"
          onClick={(event) => {
            event.preventDefault()
            onExit()
          }}
        >
          BOMBU<span>.SHOP</span>
        </a>
        <button type="button" className="admin-back-link" onClick={onExit}>
          <ArrowLeft size={16} aria-hidden="true" />
          Volver a la tienda
        </button>
      </div>
      {children}
      <div aria-hidden="true" />
    </main>
  )
}

type LoginProps = {
  isRemote: boolean
  demoUser: string
  demoPassword: string
  initialError?: string
  onExit: () => void
  onSubmitDemo: (username: string, password: string) => string | null
  onSubmitRemote?: (email: string, password: string) => Promise<string | null>
}

export default function AdminLogin({
  isRemote,
  demoUser,
  demoPassword,
  initialError = '',
  onExit,
  onSubmitDemo,
  onSubmitRemote,
}: LoginProps) {
  const [loginError, setLoginError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const activeError = loginError || initialError

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)

    if (isRemote) {
      const email = String(data.get('email') ?? '').trim()
      const password = String(data.get('password') ?? '')
      if (!email || !password) {
        setLoginError('Ingresá tu email y contraseña.')
        return
      }
      setSubmitting(true)
      setLoginError('')
      const errorMessage = onSubmitRemote ? await onSubmitRemote(email, password) : 'Acceso remoto no disponible.'
      setSubmitting(false)
      if (errorMessage) setLoginError(errorMessage)
      return
    }

    const username = String(data.get('username') ?? '').trim()
    const password = String(data.get('password') ?? '')
    const errorMessage = onSubmitDemo(username, password)
    setLoginError(errorMessage ?? '')
  }

  return (
    <AdminAuthShell onExit={onExit}>
      <section className="admin-login-card" aria-labelledby="admin-login-title">
        <div className="admin-login-symbol">
          <LockKeyhole size={20} aria-hidden="true" />
        </div>
        <p className="admin-kicker">Espacio privado</p>
        <h1 id="admin-login-title">Acceso al panel</h1>
        <p className="admin-login-intro">
          {isRemote
            ? 'Ingresá con tu cuenta de administración para gestionar el catálogo y las promociones.'
            : 'Modo demostración local para explorar la gestión de tu vitrina.'}
        </p>

        <form onSubmit={handleSubmit} noValidate={isRemote}>
          {isRemote ? (
            <div className="admin-field">
              <label htmlFor="admin-email">Email</label>
              <input
                id="admin-email"
                className="admin-input"
                name="email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                placeholder="admin@bombushop.com"
                onChange={() => loginError && setLoginError('')}
                required
              />
            </div>
          ) : (
            <div className="admin-field">
              <label htmlFor="admin-username">Usuario</label>
              <input
                id="admin-username"
                className="admin-input"
                name="username"
                type="text"
                autoComplete="username"
                spellCheck={false}
                enterKeyHint="next"
                defaultValue={demoUser}
                onChange={() => loginError && setLoginError('')}
                required
              />
            </div>
          )}

          <div className="admin-field">
            <label htmlFor="admin-password">Contraseña</label>
            <div className="admin-password-wrap">
              <input
                id="admin-password"
                className="admin-input"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                enterKeyHint="done"
                placeholder={isRemote ? 'Ingresá tu contraseña' : undefined}
                defaultValue={isRemote ? undefined : demoPassword}
                onChange={() => loginError && setLoginError('')}
                required
              />
              <button
                type="button"
                className="admin-password-toggle"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                onClick={() => setShowPassword((value) => !value)}
              >
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>

          {activeError && (
            <p className="admin-login-error" role="alert" aria-live="polite">
              {activeError}
            </p>
          )}

          <button className="admin-primary" type="submit" disabled={submitting}>
            {submitting ? 'Ingresando…' : (
              <>
                Ingresar al panel <ArrowRight size={16} aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        <p className="admin-login-hint">
          {isRemote ? 'Sesión protegida con Supabase Auth' : 'Demo local · Credenciales configurables en .env.local'}
        </p>
      </section>
    </AdminAuthShell>
  )
}
