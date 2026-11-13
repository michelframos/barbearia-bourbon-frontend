import { useCallback, useEffect, useState } from 'react'

import { usuariosApi } from '@/modules/usuarios/api/usuariosApi'
import type { Usuario, UsuarioPayload } from '@/modules/usuarios/types/usuario'
import { ApiError } from '@/shared/api/httpClient'

export function useUsuarios(search = '') {
  const [items, setItems] = useState<Usuario[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await usuariosApi.list({ search, perPage: 50 })
      setItems(response.data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Falha ao carregar usuários.')
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    void reload()
  }, [reload])

  const create = useCallback(
    async (payload: UsuarioPayload) => {
      await usuariosApi.create(payload)
      await reload()
    },
    [reload],
  )

  const update = useCallback(
    async (id: number, payload: Partial<UsuarioPayload>) => {
      await usuariosApi.update(id, payload)
      await reload()
    },
    [reload],
  )

  const remove = useCallback(
    async (id: number) => {
      await usuariosApi.remove(id)
      await reload()
    },
    [reload],
  )

  return { items, loading, error, reload, create, update, remove }
}
