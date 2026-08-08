import { Plus, Users } from 'lucide-react'
import { useState } from 'react'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { canEditRecord } from '@/lib/permissions'
import { useCurrentUser } from '@/lib/session'
import type { Contact } from '@/types'

import { ContactDetailSheet } from './components/contact-detail-sheet'
import { ContactFormDialog } from './components/contact-form-dialog'
import { ContactsFilters } from './components/contacts-filters'
import { ContactsTable } from './components/contacts-table'
import {
  useCreateContact,
  useDeleteContact,
  useUpdateContact,
} from './hooks/use-contact-mutations'
import { useContactDetail, useContacts, useContactsMeta } from './hooks/use-contacts'
import {
  DEFAULT_CONTACT_FILTERS,
  type ContactFilters,
  type ContactInput,
  type ContactRow,
  type ContactSortField,
} from './types'

export function ContatosPage() {
  const currentUser = useCurrentUser()

  const [filters, setFilters] = useState<ContactFilters>(DEFAULT_CONTACT_FILTERS)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Contact | null>(null)
  const [pendingDelete, setPendingDelete] = useState<ContactRow | null>(null)

  const contactsQuery = useContacts(filters)
  const metaQuery = useContactsMeta()
  const detailQuery = useContactDetail(detailId)

  const createMutation = useCreateContact()
  const updateMutation = useUpdateContact()
  const deleteMutation = useDeleteContact()

  const rows = contactsQuery.data ?? []
  const meta = metaQuery.data

  function patchFilters(patch: Partial<ContactFilters>) {
    setFilters((current) => ({ ...current, ...patch }))
  }

  function toggleSort(field: ContactSortField) {
    setFilters((current) => ({
      ...current,
      sortField: field,
      sortDirection:
        current.sortField === field && current.sortDirection === 'asc' ? 'desc' : 'asc',
    }))
  }

  function openCreate() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(row: ContactRow) {
    setEditing(row)
    setFormOpen(true)
  }

  function submitForm(input: ContactInput) {
    if (editing) {
      updateMutation.mutate(
        { id: editing.id, input },
        { onSuccess: () => setFormOpen(false) },
      )
      return
    }

    createMutation.mutate(input, { onSuccess: () => setFormOpen(false) })
  }

  function confirmDelete() {
    if (!pendingDelete) return

    deleteMutation.mutate(pendingDelete.id, {
      onSuccess: () => {
        if (detailId === pendingDelete.id) setDetailId(null)
        setPendingDelete(null)
      },
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          title="Contatos"
          description="Lista central de contatos, com campos personalizáveis, busca e filtros."
        />
        <Button onClick={openCreate}>
          <Plus aria-hidden="true" />
          Novo contato
        </Button>
      </div>

      <ContactsFilters filters={filters} onChange={patchFilters} meta={meta} />

      {contactsQuery.isPending ? (
        <Skeleton className="h-80 w-full rounded-lg" />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum contato encontrado"
          description={
            filters.search !== '' || filters.ownerId !== 'all' || filters.source !== 'all' || filters.tag !== 'all'
              ? 'Nenhum contato bate com os filtros aplicados. Tente limpar os filtros.'
              : 'Cadastre o primeiro contato para começar a montar a carteira.'
          }
          action={
            <Button onClick={openCreate}>
              <Plus aria-hidden="true" />
              Novo contato
            </Button>
          }
        />
      ) : (
        <>
          <ContactsTable
            rows={rows}
            filters={filters}
            onSort={toggleSort}
            onOpenDetail={setDetailId}
            onEdit={openEdit}
            onDelete={setPendingDelete}
            canEdit={(ownerId) => canEditRecord(currentUser, ownerId)}
          />
          <p className="text-sm text-muted-foreground">
            {rows.length === 1 ? '1 contato' : `${rows.length} contatos`}
          </p>
        </>
      )}

      {meta && (
        <ContactFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          contact={editing}
          meta={meta}
          pending={createMutation.isPending || updateMutation.isPending}
          onSubmit={submitForm}
        />
      )}

      <ContactDetailSheet
        open={detailId !== null}
        onOpenChange={(open) => !open && setDetailId(null)}
        detail={detailQuery.data}
        loading={detailQuery.isPending}
        customFieldDefs={meta?.customFieldDefs ?? []}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Excluir contato"
        description={`Isto remove "${pendingDelete?.name ?? ''}" junto com os leads, tarefas e histórico vinculados. A ação não pode ser desfeita.`}
        confirmLabel="Excluir"
        destructive
        pending={deleteMutation.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
