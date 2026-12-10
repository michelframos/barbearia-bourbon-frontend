import {
  TRINKS_SYNC_ITENS,
  type TrinksSyncItem,
  type TrinksSyncModo,
  type TrinksSyncModos,
} from '@/modules/empresa/types/empresa'
import { FieldLabel } from '@/shared/ui/field-label'
import { Select } from '@/shared/ui/select'

const MODO_OPTIONS: { value: TrinksSyncModo; label: string }[] = [
  { value: 'nenhum', label: 'Não sincronizar' },
  { value: 'enviar', label: 'Só enviar' },
  { value: 'receber', label: 'Só receber' },
  { value: 'ambos', label: 'Enviar e receber' },
]

export function TrinksSyncModosFields({
  value,
  onChange,
  idPrefix = 'trinks-sync',
}: {
  value: TrinksSyncModos
  onChange: (next: TrinksSyncModos) => void
  idPrefix?: string
}) {
  function updateItem(key: TrinksSyncItem, modo: TrinksSyncModo) {
    onChange({ ...value, [key]: modo })
  }

  return (
    <div className="space-y-3">
      {TRINKS_SYNC_ITENS.map((item) => {
        const fieldId = `${idPrefix}-${item.key}`
        return (
          <div
            key={item.key}
            className="grid gap-2 rounded-xl border border-[var(--border)] px-4 py-3 md:grid-cols-[minmax(0,1fr)_220px] md:items-center"
          >
            <div>
              <FieldLabel htmlFor={fieldId}>{item.label}</FieldLabel>
              <p className="mt-1 text-sm text-[var(--foreground-muted)]">{item.relevancia}</p>
            </div>
            <Select
              id={fieldId}
              value={value[item.key]}
              onChange={(e) => updateItem(item.key, e.target.value as TrinksSyncModo)}
            >
              {MODO_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
        )
      })}
    </div>
  )
}
