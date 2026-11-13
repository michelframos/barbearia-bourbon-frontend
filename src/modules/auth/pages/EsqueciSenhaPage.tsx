import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

import { authApi } from '@/modules/auth/api/authApi'
import { AuthShell } from '@/modules/auth/components/AuthShell'
import { ApiError } from '@/shared/api/httpClient'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'

export function EsqueciSenhaPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSuccess(null)
    setSubmitting(true)

    try {
      const response = await authApi.forgotPassword({ email: email.trim() })
      setSuccess(response.message)
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.errors?.email?.[0] ?? err.message)
      } else {
        setError('Não foi possível solicitar a recuperação. Tente novamente.')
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
          <h1 className="font-display text-2xl text-[var(--foreground)]">Esqueci a senha</h1>
          <p className="text-sm text-[var(--foreground-muted)]">
            Informe seu e-mail para receber o link de recuperação. O link é válido por 4 horas.
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="email" className="text-sm text-[var(--foreground-muted)]">
            E-mail
          </label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {error ? (
          <p className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        ) : null}

        {success ? (
          <p className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
            {success}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Enviando…' : 'Enviar link'}
        </Button>

        <p className="text-center text-sm text-[var(--foreground-muted)]">
          <Link to="/login" className="text-[var(--accent)] hover:underline">
            Voltar ao login
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}
