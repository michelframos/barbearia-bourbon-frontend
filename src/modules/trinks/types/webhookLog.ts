export type TrinksWebhookLogStatus = 'recebido' | 'processado' | 'ignorado' | 'erro'

export type TrinksWebhookLog = {
  id: number
  status: TrinksWebhookLogStatus
  motivo: string | null
  erro: string | null
  http_status: number | null
  sns_type: string | null
  message_id: string | null
  tipo_evento: number | null
  id_agendamento_trinks: number | null
  id_estabelecimento_trinks: string | null
  payload: string | null
  headers: Record<string, string> | null
  ip: string | null
  duracao_ms: number | null
  created_at: string | null
}
