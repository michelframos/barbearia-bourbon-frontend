import { useEffect, useState } from 'react'

import { agendamentosApi } from '@/modules/agenda/api/agendamentosApi'
import type { TrinksExportResult, TrinksImportResult } from '@/modules/agenda/types/agendamento'
import {
  mergeTrinksSyncModos,
  type TrinksSyncModos,
} from '@/modules/empresa/types/empresa'
import { ApiError } from '@/shared/api/httpClient'
import { Button } from '@/shared/ui/button'
import { Modal } from '@/shared/ui/modal'
import { TrinksSyncModosFields } from '@/modules/trinks/components/TrinksSyncModosFields'

export type TrinksSyncCombinedResult = {
  importacao: TrinksImportResult | null
  exportacao: TrinksExportResult | null
}

function podeReceber(modos: TrinksSyncModos): boolean {
  return modos.agendamentos === 'receber' || modos.agendamentos === 'ambos'
}

function podeEnviar(modos: TrinksSyncModos): boolean {
  return modos.agendamentos === 'enviar' || modos.agendamentos === 'ambos'
}

function coletarErros(resultado: TrinksSyncCombinedResult | null): string[] {
  if (!resultado) return []
  return [...(resultado.importacao?.erros ?? []), ...(resultado.exportacao?.erros ?? [])]
}

export function TrinksSyncModal({
  open,
  onClose,
  initialModos,
  title = 'Sincronizar com a Trinks',
  description = 'Ajuste o que sobe e o que desce só nesta execução. O padrão salvo em Configurações continua valendo para webhook e envio automático.',
  onDone,
}: {
  open: boolean
  onClose: () => void
  initialModos?: Partial<TrinksSyncModos> | null
  title?: string
  description?: string
  onDone?: (resultado: TrinksSyncCombinedResult) => void
}) {
  const [modos, setModos] = useState<TrinksSyncModos>(() => mergeTrinksSyncModos(initialModos))
  const [running, setRunning] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [resumo, setResumo] = useState<TrinksSyncCombinedResult | null>(null)
  const [logErrosOpen, setLogErrosOpen] = useState(false)

  useEffect(() => {
    if (open) {
      setModos(mergeTrinksSyncModos(initialModos))
      setErro(null)
      setResumo(null)
      setLogErrosOpen(false)
    }
  }, [open, initialModos])

  async function confirmar() {
    setRunning(true)
    setErro(null)
    setResumo(null)
    setLogErrosOpen(false)

    try {
      let importacao: TrinksImportResult | null = null
      let exportacao: TrinksExportResult | null = null

      if (podeReceber(modos)) {
        importacao = await agendamentosApi.importarTrinks(modos)
      }

      if (podeEnviar(modos)) {
        exportacao = await agendamentosApi.exportarTrinks(modos)
      }

      if (!importacao && !exportacao) {
        setErro('Selecione ao menos enviar ou receber agendamentos para sincronizar.')
        return
      }

      const resultado = { importacao, exportacao }
      setResumo(resultado)
      onDone?.(resultado)
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : 'Falha ao sincronizar com a Trinks.')
    } finally {
      setRunning(false)
    }
  }

  const erros = coletarErros(resumo)

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title={title}
        description={description}
        className="max-w-2xl"
        closeDisabled={running}
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={running}>
              {resumo ? 'Fechar' : 'Cancelar'}
            </Button>
            {!resumo ? (
              <Button type="button" onClick={() => void confirmar()} disabled={running}>
                {running ? 'Sincronizando…' : 'Confirmar sincronização'}
              </Button>
            ) : null}
          </div>
        }
      >
        <div className="space-y-4">
          {!resumo ? (
            <TrinksSyncModosFields value={modos} onChange={setModos} idPrefix="trinks-sync-modal" />
          ) : null}

          {erro ? (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {erro}
            </p>
          ) : null}

          {resumo ? (
            <div className="space-y-3 rounded-xl border border-[var(--border)] px-4 py-3 text-sm">
              {resumo.importacao ? (
                <p>
                  Recebidos: {resumo.importacao.criados} criado(s), {resumo.importacao.vinculados}{' '}
                  vinculado(s), {resumo.importacao.ignorados} ignorado(s).
                </p>
              ) : null}
              {resumo.exportacao ? (
                <p>Enviados: {resumo.exportacao.enviados} agendamento(s).</p>
              ) : null}

              {erros.length > 0 ? (
                <div className="flex flex-col gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-amber-200">
                    Houve {erros.length} erro{erros.length === 1 ? '' : 's'} na sincronização. O restante
                    foi processado normalmente.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="shrink-0 border-amber-500/40 text-amber-100 hover:bg-amber-500/10"
                    onClick={() => setLogErrosOpen(true)}
                  >
                    Ver log de erros
                  </Button>
                </div>
              ) : (
                <p className="text-emerald-300">Sincronização concluída sem erros.</p>
              )}
            </div>
          ) : null}
        </div>
      </Modal>

      <Modal
        open={logErrosOpen}
        onClose={() => setLogErrosOpen(false)}
        title="Log de erros da sincronização"
        description={`${erros.length} registro${erros.length === 1 ? '' : 's'} com falha.`}
        className="max-w-2xl"
        overlayClassName="z-[110]"
        footer={
          <Button type="button" variant="outline" onClick={() => setLogErrosOpen(false)}>
            Fechar
          </Button>
        }
      >
        <div className="max-h-[50vh] overflow-y-auto rounded-xl border border-[var(--border)] bg-[#121212] px-4 py-3">
          <ul className="space-y-2 text-sm text-red-300">
            {erros.map((item, index) => (
              <li key={`${index}-${item}`} className="border-b border-[var(--border)]/60 pb-2 last:border-0 last:pb-0">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </Modal>
    </>
  )
}
