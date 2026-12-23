import { ChevronDown, ChevronRight, RefreshCw } from 'lucide-react'
import { Fragment, useCallback, useEffect, useState } from 'react'

import { trinksWebhookLogsApi } from '@/modules/trinks/api/trinksWebhookLogsApi'
import type { TrinksWebhookLog, TrinksWebhookLogStatus } from '@/modules/trinks/types/webhookLog'
import { ApiError } from '@/shared/api/httpClient'
import type { PaginatedResponse } from '@/shared/api/types'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { FieldLabel } from '@/shared/ui/field-label'
import { Select } from '@/shared/ui/select'

const STATUS_LABEL: Record<TrinksWebhookLogStatus, string> = {
  recebido: 'Recebido',
  processado: 'Processado',
  ignorado: 'Ignorado',
  erro: 'Erro',
}

const TIPO_EVENTO_LABEL: Record<number, string> = {
  11: 'Inclusão',
  12: 'Alteração',
  13: 'Exclusão',
}

function StatusBadge({ status }: { status: TrinksWebhookLogStatus }) {
  if (status === 'erro') {
    return (
      <Badge dot className="bg-red-500/15 text-red-300">
        {STATUS_LABEL[status]}
      </Badge>
    )
  }

  return (
    <Badge dot tone={status === 'processado' ? 'success' : status === 'recebido' ? 'info' : 'muted'}>
      {STATUS_LABEL[status]}
    </Badge>
  )
}

function formatarData(valor: string | null): string {
  if (!valor) return '—'
  return new Date(valor).toLocaleString('pt-BR')
}

function formatarPayload(payload: string | null): string {
  if (!payload) return '(vazio)'

  try {
    const envelope = JSON.parse(payload) as Record<string, unknown>
    if (typeof envelope.Message === 'string') {
      try {
        envelope.Message = JSON.parse(envelope.Message)
      } catch {
        // Message pode não ser JSON; mantém o texto original.
      }
    }
    return JSON.stringify(envelope, null, 2)
  } catch {
    return payload
  }
}

export function TrinksWebhookLogs() {
  const [status, setStatus] = useState<TrinksWebhookLogStatus | ''>('')
  const [page, setPage] = useState(1)
  const [resposta, setResposta] = useState<PaginatedResponse<TrinksWebhookLog> | null>(null)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [aberto, setAberto] = useState<number | null>(null)

  const carregar = useCallback(async () => {
    setLoading(true)
    setErro(null)

    try {
      setResposta(await trinksWebhookLogsApi.list({ status, page }))
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : 'Falha ao carregar os registros do webhook.')
    } finally {
      setLoading(false)
    }
  }, [status, page])

  useEffect(() => {
    void carregar()
  }, [carregar])

  const logs = resposta?.data ?? []
  const meta = resposta?.meta

  return (
    <div className="space-y-3 rounded-xl border border-[var(--border)] px-4 py-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-medium">Chamadas recebidas no webhook</p>
          <p className="mt-1 text-sm text-[var(--foreground-muted)]">
            Cada chamada da Trinks fica registrada com o resultado: processada, ignorada (com o motivo) ou
            com erro. Se nada aparecer aqui, a Trinks não está alcançando este servidor.
          </p>
        </div>
        <div className="flex items-end gap-2">
          <div className="space-y-1.5">
            <FieldLabel htmlFor="trinks-webhook-status">Status</FieldLabel>
            <Select
              id="trinks-webhook-status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as TrinksWebhookLogStatus | '')
                setPage(1)
              }}
              className="w-40"
            >
              <option value="">Todos</option>
              <option value="processado">Processado</option>
              <option value="ignorado">Ignorado</option>
              <option value="erro">Erro</option>
              <option value="recebido">Recebido</option>
            </Select>
          </div>
          <Button type="button" variant="outline" onClick={() => void carregar()} disabled={loading}>
            <RefreshCw className={loading ? 'animate-spin' : undefined} />
            Atualizar
          </Button>
        </div>
      </div>

      {erro ? (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{erro}</p>
      ) : null}

      <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
        <table className="w-full text-left text-sm">
          <thead className="bg-[var(--surface-elevated)] text-xs uppercase text-[var(--foreground-muted)]">
            <tr>
              <th className="w-8 px-3 py-2" />
              <th className="px-3 py-2">Data/hora</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Tipo SNS</th>
              <th className="px-3 py-2">Evento</th>
              <th className="px-3 py-2">Agendamento</th>
              <th className="px-3 py-2">Motivo / erro</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-[var(--foreground-muted)]">
                  {loading ? 'Carregando…' : 'Nenhuma chamada registrada.'}
                </td>
              </tr>
            ) : (
              logs.map((log) => {
                const expandido = aberto === log.id
                return (
                  <Fragment key={log.id}>
                    <tr
                      className="cursor-pointer border-t border-[var(--border)] hover:bg-[var(--surface-hover)]"
                      onClick={() => setAberto(expandido ? null : log.id)}
                    >
                      <td className="px-3 py-2 text-[var(--foreground-muted)]">
                        {expandido ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2">{formatarData(log.created_at)}</td>
                      <td className="px-3 py-2">
                        <StatusBadge status={log.status} />
                      </td>
                      <td className="px-3 py-2">{log.sns_type ?? '—'}</td>
                      <td className="px-3 py-2">
                        {log.tipo_evento !== null
                          ? `${TIPO_EVENTO_LABEL[log.tipo_evento] ?? 'Outro'} (${log.tipo_evento})`
                          : '—'}
                      </td>
                      <td className="px-3 py-2">{log.id_agendamento_trinks ?? '—'}</td>
                      <td className="px-3 py-2">{log.motivo ?? '—'}</td>
                    </tr>
                    {expandido ? (
                      <tr className="border-t border-[var(--border)] bg-[#121212]">
                        <td colSpan={7} className="space-y-3 px-4 py-3">
                          <dl className="grid gap-x-6 gap-y-1 text-xs text-[var(--foreground-muted)] sm:grid-cols-2">
                            <div>HTTP: {log.http_status ?? '—'}</div>
                            <div>Duração: {log.duracao_ms !== null ? `${log.duracao_ms} ms` : '—'}</div>
                            <div>IP: {log.ip ?? '—'}</div>
                            <div>Estabelecimento: {log.id_estabelecimento_trinks ?? '—'}</div>
                            <div className="sm:col-span-2 break-all">MessageId: {log.message_id ?? '—'}</div>
                          </dl>
                          {log.erro ? (
                            <pre className="whitespace-pre-wrap break-all rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                              {log.erro}
                            </pre>
                          ) : null}
                          <pre className="max-h-96 overflow-auto rounded-lg border border-[var(--border)] p-3 text-xs">
                            {formatarPayload(log.payload)}
                          </pre>
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {meta && meta.last_page > 1 ? (
        <div className="flex items-center justify-between text-sm text-[var(--foreground-muted)]">
          <span>
            Página {meta.current_page} de {meta.last_page} ({meta.total} registros)
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loading || meta.current_page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Anterior
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loading || meta.current_page >= meta.last_page}
              onClick={() => setPage((p) => p + 1)}
            >
              Próxima
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
