import { httpClient } from '@/shared/api/httpClient'
import type { MutationResponse } from '@/shared/api/types'
import type {
  AgendaGrade,
  Agendamento,
  AgendamentoPayload,
  TrinksExportResult,
  TrinksImportResult,
} from '@/modules/agenda/types/agendamento'
import type { TrinksSyncModos } from '@/modules/empresa/types/empresa'

export const agendamentosApi = {
  list(params: { data: string; idBarbeiro?: number | null }) {
    const query = new URLSearchParams()
    query.set('data', params.data)
    if (params.idBarbeiro) query.set('id_barbeiro', String(params.idBarbeiro))
    return httpClient<{ data: Agendamento[] }>(`/agendamentos?${query.toString()}`)
  },

  grade(params: { data: string; idBarbeiro?: number | null }) {
    const query = new URLSearchParams()
    query.set('data', params.data)
    if (params.idBarbeiro) query.set('id_barbeiro', String(params.idBarbeiro))
    return httpClient<AgendaGrade>(`/agendamentos/grade?${query.toString()}`)
  },

  create(payload: AgendamentoPayload) {
    return httpClient<MutationResponse<Agendamento>>('/agendamentos', {
      method: 'POST',
      body: payload,
    })
  },

  update(id: number, payload: Partial<AgendamentoPayload>) {
    return httpClient<MutationResponse<Agendamento>>(`/agendamentos/${id}`, {
      method: 'PUT',
      body: payload,
    })
  },

  cancel(id: number) {
    return httpClient<MutationResponse<Agendamento>>(`/agendamentos/${id}/cancelar`, {
      method: 'POST',
    })
  },

  importarTrinks(modos?: TrinksSyncModos) {
    return httpClient<TrinksImportResult>('/agendamentos/trinks/importar', {
      method: 'POST',
      body: modos ? { modos } : {},
    })
  },

  exportarTrinks(modos?: TrinksSyncModos) {
    return httpClient<TrinksExportResult>('/agendamentos/trinks/exportar', {
      method: 'POST',
      body: modos ? { modos } : {},
    })
  },
}
