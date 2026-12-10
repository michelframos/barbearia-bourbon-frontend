import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowLeft, Delete } from 'lucide-react'
import { Link } from 'react-router-dom'

import { pontoApi, type PontoBaterResponse } from '@/modules/ponto/api/pontoApi'
import { ApiError } from '@/shared/api/httpClient'

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'apagar', '0', 'ok'] as const

const statusLabels: Record<string, string> = {
  disponivel: 'Disponível',
  em_atendimento: 'Em atendimento',
  aguardando: 'Aguardando',
  offline: 'Offline',
  livre: 'Livre',
  exclusiva: 'Exclusiva',
}

function maskPin(value: string) {
  if (!value) return '····'
  return '•'.repeat(value.length).padEnd(4, '·')
}

export function PontoPage() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [codigo, setCodigo] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [sucesso, setSucesso] = useState<PontoBaterResponse | null>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!sucesso) return
    const id = window.setTimeout(() => {
      setSucesso(null)
      setCodigo('')
      inputRef.current?.focus()
    }, 3000)
    return () => window.clearTimeout(id)
  }, [sucesso])

  function focusInput() {
    inputRef.current?.focus()
  }

  function appendDigit(digit: string) {
    if (submitting || sucesso) return
    setErro(null)
    setCodigo((prev) => (prev.length >= 6 ? prev : `${prev}${digit}`))
    focusInput()
  }

  function apagar() {
    if (submitting || sucesso) return
    setErro(null)
    setCodigo((prev) => prev.slice(0, -1))
    focusInput()
  }

  async function confirmar() {
    if (submitting || sucesso) return

    const pin = codigo.replace(/\D/g, '')
    if (pin.length < 4 || pin.length > 6) {
      setErro('Informe um código de 4 a 6 dígitos.')
      focusInput()
      return
    }

    setSubmitting(true)
    setErro(null)

    try {
      const result = await pontoApi.bater(pin)
      setSucesso(result)
      setCodigo('')
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.errors?.codigo?.[0] ?? err.message
          : 'Não foi possível registrar o ponto.'
      setErro(message === 'The given data was invalid.' ? 'Código inválido.' : message)
      setCodigo('')
    } finally {
      setSubmitting(false)
      focusInput()
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      void confirmar()
      return
    }
    if (event.key === 'Backspace') {
      event.preventDefault()
      apagar()
      return
    }
    if (/^\d$/.test(event.key)) {
      event.preventDefault()
      appendDigit(event.key)
    }
  }

  return (
    <div
      className="relative flex min-h-svh items-center justify-center px-4 py-8 text-[var(--foreground)]"
      onClick={focusInput}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 50% -10%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 55%), radial-gradient(circle at 1px 1px, color-mix(in srgb, #fff 4%, transparent) 1px, transparent 0)',
          backgroundSize: 'auto, 28px 28px',
        }}
      />

      <div className="relative w-full max-w-md animate-fade-in">
        <div className="mb-6">
          <Link
            to="/painel"
            onClick={(event) => event.stopPropagation()}
            className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-[var(--foreground-muted)] transition hover:bg-[var(--sidebar)]/60 hover:text-[var(--foreground)]"
          >
            <ArrowLeft className="size-4" />
            Voltar ao painel
          </Link>
        </div>

        <div className="mb-8 text-center">
          <p className="font-display text-4xl text-[var(--accent)]">Bourbon</p>
          <p className="mt-2 text-sm uppercase tracking-[0.28em] text-[var(--foreground-muted)]">
            Ponto
          </p>
        </div>

        <div className="rounded-3xl border border-[var(--border)] bg-[var(--sidebar)]/80 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur">
          {sucesso ? (
            <div className="space-y-3 py-10 text-center animate-fade-in">
              <p className="font-display text-2xl text-[var(--foreground)]">
                Olá, {sucesso.nome}
              </p>
              <p className="text-sm text-[var(--foreground-muted)]">
                {sucesso.acao === 'entrada' ? 'Entrada' : 'Saída'} registrada
              </p>
              <p className="text-base text-[var(--accent)]">
                {statusLabels[sucesso.status_operacional] ?? sucesso.status_operacional}
              </p>
            </div>
          ) : (
            <>
              <label htmlFor="ponto-codigo" className="sr-only">
                Código do ponto
              </label>
              <input
                ref={inputRef}
                id="ponto-codigo"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                value={codigo}
                readOnly
                onKeyDown={handleKeyDown}
                className="sr-only"
                aria-describedby="ponto-feedback"
              />

              <div
                className="mb-6 flex h-16 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--sidebar)]/50 font-display text-3xl tracking-[0.45em] text-[var(--accent)]"
                aria-hidden
              >
                {maskPin(codigo)}
              </div>

              <div id="ponto-feedback" className="mb-4 min-h-6 text-center text-sm" aria-live="polite">
                {erro ? <span className="text-red-300">{erro}</span> : null}
                {submitting ? (
                  <span className="text-[var(--foreground-muted)]">Registrando…</span>
                ) : null}
              </div>

              <div className="grid grid-cols-3 gap-3">
                {KEYS.map((key) => {
                  if (key === 'apagar') {
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={apagar}
                        disabled={submitting}
                        className="flex h-16 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--sidebar)]/40 text-[var(--foreground-muted)] transition hover:bg-[var(--sidebar)] active:scale-[0.98] disabled:opacity-50"
                        aria-label="Apagar"
                      >
                        <Delete className="size-6" />
                      </button>
                    )
                  }

                  if (key === 'ok') {
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => void confirmar()}
                        disabled={submitting || codigo.length < 4}
                        className="flex h-16 items-center justify-center rounded-2xl bg-[var(--accent)] font-display text-lg font-semibold text-[var(--accent-foreground)] transition hover:bg-[var(--accent-hover)] active:scale-[0.98] disabled:opacity-50"
                      >
                        OK
                      </button>
                    )
                  }

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => appendDigit(key)}
                      disabled={submitting}
                      className="flex h-16 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--sidebar)]/40 font-display text-2xl text-[var(--foreground)] transition hover:border-[var(--accent)]/50 hover:bg-[var(--sidebar)] active:scale-[0.98] disabled:opacity-50"
                    >
                      {key}
                    </button>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
