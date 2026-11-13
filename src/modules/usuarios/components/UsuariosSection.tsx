import { Pencil, Plus, Trash2, Users } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'

import { useAuth } from '@/modules/auth/hooks/useAuth'
import { useUsuarios } from '@/modules/usuarios/hooks/useUsuarios'
import type { Usuario, UsuarioPayload } from '@/modules/usuarios/types/usuario'
import { ApiError } from '@/shared/api/httpClient'
import { Button } from '@/shared/ui/button'
import { ConfirmDialog } from '@/shared/ui/confirm-dialog'
import { EmptyState } from '@/shared/ui/empty-state'
import { FieldLabel } from '@/shared/ui/field-label'
import { Input } from '@/shared/ui/input'
import { Modal } from '@/shared/ui/modal'
import { Skeleton } from '@/shared/ui/skeleton'

type FormState = {
  name: string
  email: string
  password: string
  password_confirmation: string
}

const emptyForm: FormState = {
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
}

export function UsuariosSection() {
  const { user } = useAuth()
  const { items, loading, error, create, update, remove } = useUsuarios()

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Usuario | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<Usuario | null>(null)
  const [removing, setRemoving] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const title = useMemo(() => (editing ? 'Editar usuário' : 'Novo usuário'), [editing])

  function openCreate() {
    setEditing(null)
    setForm(emptyForm)
    setFormError(null)
    setModalOpen(true)
  }

  function openEdit(item: Usuario) {
    setEditing(item)
    setForm({
      name: item.name,
      email: item.email,
      password: '',
      password_confirmation: '',
    })
    setFormError(null)
    setModalOpen(true)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setFormError(null)

    const name = form.name.trim()
    const email = form.email.trim()

    if (!name || !email) {
      setFormError('Informe nome e e-mail.')
      setSaving(false)
      return
    }

    if (!editing && !form.password) {
      setFormError('Informe a senha.')
      setSaving(false)
      return
    }

    if (form.password && form.password !== form.password_confirmation) {
      setFormError('A confirmação de senha não confere.')
      setSaving(false)
      return
    }

    const payload: UsuarioPayload = {
      name,
      email,
    }

    if (form.password) {
      payload.password = form.password
      payload.password_confirmation = form.password_confirmation
    }

    try {
      if (editing) {
        await update(editing.id, payload)
      } else {
        await create(payload)
      }
      setModalOpen(false)
    } catch (err) {
      if (err instanceof ApiError) {
        const fieldError =
          err.errors?.email?.[0] ??
          err.errors?.password?.[0] ??
          err.errors?.name?.[0] ??
          err.errors?.password_confirmation?.[0]
        setFormError(fieldError ?? err.message)
      } else {
        setFormError('Não foi possível salvar.')
      }
    } finally {
      setSaving(false)
    }
  }

  async function handleConfirmDelete() {
    if (!deleting) return
    setRemoving(true)
    setActionError(null)
    try {
      await remove(deleting.id)
      setDeleting(null)
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Não foi possível excluir.')
      setDeleting(null)
    } finally {
      setRemoving(false)
    }
  }

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <Users className="size-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Usuários</h2>
            <p className="mt-1 text-sm text-[var(--foreground-muted)]">
              Contas com acesso ao sistema.
            </p>
          </div>
        </div>
        <Button type="button" onClick={openCreate}>
          <Plus />
          Novo usuário
        </Button>
      </div>

      {error || actionError ? (
        <p className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error ?? actionError}
        </p>
      ) : null}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Users className="size-6" />}
          title="Nenhum usuário"
          description="Cadastre o primeiro usuário com acesso ao sistema."
        />
      ) : (
        <ul className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)]">
          {items.map((item) => {
            const isSelf = user?.id === item.id
            const canDelete = !isSelf && items.length > 1

            return (
              <li
                key={item.id}
                className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium">
                    {item.name}
                    {isSelf ? (
                      <span className="ml-2 text-xs font-normal text-[var(--foreground-muted)]">
                        (você)
                      </span>
                    ) : null}
                  </p>
                  <p className="text-sm text-[var(--foreground-muted)]">{item.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => openEdit(item)}>
                    <Pencil />
                    Editar
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!canDelete}
                    onClick={() => setDeleting(item)}
                    title={
                      isSelf
                        ? 'Você não pode excluir o próprio usuário.'
                        : items.length <= 1
                          ? 'Não é possível excluir o último usuário.'
                          : 'Excluir usuário'
                    }
                  >
                    <Trash2 />
                    Excluir
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Modal
        open={modalOpen}
        title={title}
        description={
          editing
            ? 'Altere os dados do usuário. Deixe a senha em branco para manter a atual.'
            : 'Informe os dados do novo usuário de acesso.'
        }
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" form="usuario-form" disabled={saving}>
              {saving ? 'Salvando…' : 'Salvar'}
            </Button>
          </>
        }
      >
        <form id="usuario-form" className="space-y-4" onSubmit={(event) => void handleSubmit(event)}>
          <div className="space-y-1.5">
            <FieldLabel htmlFor="usuario-name">Nome</FieldLabel>
            <Input
              id="usuario-name"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              required
              autoComplete="name"
            />
          </div>
          <div className="space-y-1.5">
            <FieldLabel htmlFor="usuario-email">E-mail</FieldLabel>
            <Input
              id="usuario-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              required
              autoComplete="email"
            />
          </div>
          <div className="space-y-1.5">
            <FieldLabel htmlFor="usuario-password">
              Senha{editing ? ' (opcional)' : ''}
            </FieldLabel>
            <Input
              id="usuario-password"
              type="password"
              value={form.password}
              onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
              required={!editing}
              autoComplete="new-password"
            />
          </div>
          <div className="space-y-1.5">
            <FieldLabel htmlFor="usuario-password-confirmation">Confirmar senha</FieldLabel>
            <Input
              id="usuario-password-confirmation"
              type="password"
              value={form.password_confirmation}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, password_confirmation: e.target.value }))
              }
              required={!editing || Boolean(form.password)}
              autoComplete="new-password"
            />
          </div>
          {formError ? (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {formError}
            </p>
          ) : null}
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Excluir usuário"
        description={
          deleting
            ? `Tem certeza que deseja remover o acesso de "${deleting.name}"?`
            : ''
        }
        confirmLabel="Remover"
        loading={removing}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleting(null)}
      />
    </section>
  )
}
