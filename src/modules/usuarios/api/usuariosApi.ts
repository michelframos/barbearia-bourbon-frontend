import { httpClient } from '@/shared/api/httpClient'
import type { MutationResponse, PaginatedResponse } from '@/shared/api/types'
import type { Usuario, UsuarioPayload } from '@/modules/usuarios/types/usuario'

export const usuariosApi = {
  list(params: { search?: string; page?: number; perPage?: number } = {}) {
    const query = new URLSearchParams()
    if (params.search) query.set('search', params.search)
    if (params.page) query.set('page', String(params.page))
    query.set('per_page', String(params.perPage ?? 50))
    const qs = query.toString()
    return httpClient<PaginatedResponse<Usuario>>(`/usuarios${qs ? `?${qs}` : ''}`)
  },

  create(payload: UsuarioPayload) {
    return httpClient<MutationResponse<Usuario>>('/usuarios', {
      method: 'POST',
      body: payload,
    })
  },

  update(id: number, payload: Partial<UsuarioPayload>) {
    return httpClient<MutationResponse<Usuario>>(`/usuarios/${id}`, {
      method: 'PUT',
      body: payload,
    })
  },

  remove(id: number) {
    return httpClient<{ message: string }>(`/usuarios/${id}`, {
      method: 'DELETE',
    })
  },
}
