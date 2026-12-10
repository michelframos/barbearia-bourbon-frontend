import { httpClient } from '@/shared/api/httpClient'

export type PontoBaterResponse = {
  tipo: 'barbeiro' | 'assistente' | string
  id: number
  nome: string
  status_operacional: string
  acao: 'entrada' | 'saida' | string
}

export const pontoApi = {
  bater(codigo: string) {
    return httpClient<PontoBaterResponse>('/ponto/bater', {
      method: 'POST',
      body: { codigo },
      auth: false,
    })
  },
}
