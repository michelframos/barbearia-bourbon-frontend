import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'

import { authApi } from '@/modules/auth/api/authApi'
import { AuthShell } from '@/modules/auth/components/AuthShell'
import { ApiError } from '@/shared/api/httpClient'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'

export function RedefinirSenhaPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const email = useMemo(() => searchParams.get('email') ?? '', [searchParams])
  const token = useMemo(() => searchParams.get('token') ?? '', [searchParams])

  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const linkIncompleto = !email || !token

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (password !== passwordConfirmation) {
      setError('A confirmação de senha não confere.')
      return
    }

    setSubmitting(true)

    try {
      await authApi.resetPassword({
        email,
        token,
        password,
        password_confirmation: passwordConfirmation,
      })
      navigate('/login', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        const fieldError =
          err.errors?.token?.[0] ??
          err.errors?.password?.[0] ??
          err.errors?.email?.[0] ??
          err.errors?.password_confirmation?.[0]
        setError(fieldError ?? err.message)
      } else {
        setError('Não foi possível redefinir a senha. Tente novamente.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell>
      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="space-y-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.8)] md:p-8"
      >
        <div className="space-y-1">
          <h1 className="font-display text-2xl text-[var(--foreground)]">Redefinir senha</h1>
          <p className="text-sm text-[var(--foreground-muted)]">
            Defina uma nova senha para {email || 'sua conta'}.
          </p>
        </div>

        {linkIncompleto ? (
          <p className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            Este link de recuperação está incompleto ou inválido. Solicite um novo link.
          </p>
        ) : (
          <>
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm text-[var(--foreground-muted)]">
                Nova senha
              </label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="password_confirmation"
                className="text-sm text-[var(--foreground-muted)]"
              >
                Confirmar nova senha
              </label>
              <Input
                id="password_confirmation"
                type="password"
                autoComplete="new-password"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                required
              />
            </div>
          </>
        )}

        {error ? (
          <p className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        ) : null}

        {!linkIncompleto ? (
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Salvando…' : 'Salvar nova senha'}
          </Button>
        ) : null}

        <p className="text-center text-sm text-[var(--foreground-muted)]">
          <Link to="/esqueci-senha" className="text-[var(--accent)] hover:underline">
            Solicitar novo link
          </Link>
          {' · '}
          <Link to="/login" className="text-[var(--accent)] hover:underline">
            Voltar ao login
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}
