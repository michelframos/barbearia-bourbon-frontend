export type ModoSelecaoAssistente = 'manual' | 'automatico_sequencial'
export type FonteOrdemAssistente = 'manual' | 'checkin'
export type ResetCursorAssistente = 'meia_noite' | 'primeiro_checkin_dia'
export type MomentoAtribuicaoAssistente = 'iniciar_atendimento' | 'checkin_cliente'

export type TrinksSyncModo = 'nenhum' | 'enviar' | 'receber' | 'ambos'

export type TrinksSyncItem =
  | 'agendamentos'
  | 'clientes'
  | 'barbeiros'
  | 'assistentes'
  | 'servicos'

export type TrinksSyncModos = Record<TrinksSyncItem, TrinksSyncModo>

export const TRINKS_SYNC_MODOS_DEFAULT: TrinksSyncModos = {
  agendamentos: 'ambos',
  clientes: 'ambos',
  barbeiros: 'ambos',
  assistentes: 'enviar',
  servicos: 'ambos',
}

export const TRINKS_SYNC_ITENS: {
  key: TrinksSyncItem
  label: string
  relevancia: string
}[] = [
  {
    key: 'agendamentos',
    label: 'Agendamentos',
    relevancia: 'Núcleo da sync: importação, webhook e envio de horários.',
  },
  {
    key: 'clientes',
    label: 'Clientes',
    relevancia: 'Necessário para gravar o horário; no envio pode criar na Trinks.',
  },
  {
    key: 'barbeiros',
    label: 'Barbeiros',
    relevancia: 'Profissional do horário; no envio só vincula por nome.',
  },
  {
    key: 'assistentes',
    label: 'Assistentes',
    relevancia: 'Auxiliar do atendimento; receber cria cadastro local quando houver ID.',
  },
  {
    key: 'servicos',
    label: 'Serviços',
    relevancia: 'Duração e preço do slot; no envio só vincula por nome.',
  },
]

export function mergeTrinksSyncModos(
  salvos?: Partial<TrinksSyncModos> | null,
): TrinksSyncModos {
  return {
    ...TRINKS_SYNC_MODOS_DEFAULT,
    ...(salvos ?? {}),
  }
}

export type Empresa = {
  id: number
  nome: string
  telefone: string | null
  endereco: string | null
  horario_abertura: string | null
  horario_fechamento: string | null
  intervalo_agenda_minutos: number
  painel_tv_auto_refresh: boolean
  painel_tv_intervalo_segundos: number
  notificacoes_ativas: boolean
  som_alerta_ativo: boolean
  modo_selecao_assistente: ModoSelecaoAssistente
  max_atendimentos_simultaneos_assistente: number
  ultima_assistente_sequencial_id: number | null
  fonte_ordem_assistente: FonteOrdemAssistente
  reset_cursor_assistente: ResetCursorAssistente
  momento_atribuicao_assistente: MomentoAtribuicaoAssistente
  cursor_sequencial_data: string | null
  status: string
  trinks_ativo: boolean
  trinks_estabelecimento_id: string | null
  trinks_api_key_definida: boolean
  trinks_webhook_url: string
  trinks_sync_modos: TrinksSyncModos
}

export type EmpresaConfigPayload = {
  nome?: string
  telefone?: string | null
  endereco?: string | null
  horario_abertura?: string
  horario_fechamento?: string
  intervalo_agenda_minutos?: number
  painel_tv_auto_refresh?: boolean
  painel_tv_intervalo_segundos?: number
  notificacoes_ativas?: boolean
  som_alerta_ativo?: boolean
  modo_selecao_assistente?: ModoSelecaoAssistente
  max_atendimentos_simultaneos_assistente?: number
  fonte_ordem_assistente?: FonteOrdemAssistente
  reset_cursor_assistente?: ResetCursorAssistente
  momento_atribuicao_assistente?: MomentoAtribuicaoAssistente
  trinks_ativo?: boolean
  trinks_estabelecimento_id?: string | null
  trinks_api_key?: string | null
  trinks_sync_modos?: TrinksSyncModos
}

export type ConfigOperacional = {
  modo_selecao_assistente: ModoSelecaoAssistente
  max_atendimentos_simultaneos_assistente: number
  fonte_ordem_assistente: FonteOrdemAssistente
  reset_cursor_assistente: ResetCursorAssistente
  momento_atribuicao_assistente: MomentoAtribuicaoAssistente
}
