import { ListChecks, Plus } from 'lucide-react'
import { useState } from 'react'

import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { EmptyState } from '@/components/shared/empty-state'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { canEditRecord } from '@/lib/permissions'
import { useCurrentUser } from '@/lib/session'

import { TaskFormDialog } from './components/task-form-dialog'
import { TaskList } from './components/task-list'
import { TaskTimeline } from './components/task-timeline'
import {
  useCreateTask,
  useDeleteTask,
  useTaskFormData,
  useTasks,
  useToggleTask,
  useUpdateTask,
} from './hooks/use-tasks'
import { TASK_FILTER_LABELS, type TaskFilter, type TaskInput, type TaskRow } from './types'

const FILTERS: TaskFilter[] = ['todas', 'minhas', 'atrasadas', 'hoje', 'proximas', 'concluidas']

export function TarefasPage() {
  const currentUser = useCurrentUser()

  const [filter, setFilter] = useState<TaskFilter>('todas')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<TaskRow | null>(null)
  const [pendingDelete, setPendingDelete] = useState<TaskRow | null>(null)

  const tasksQuery = useTasks(filter)
  const formDataQuery = useTaskFormData()

  const createMutation = useCreateTask()
  const updateMutation = useUpdateTask()
  const toggleMutation = useToggleTask()
  const deleteMutation = useDeleteTask()

  const rows = tasksQuery.data ?? []
  const formData = formDataQuery.data

  const canEdit = (row: TaskRow) => canEditRecord(currentUser, row.assignedTo)

  function openCreate() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(row: TaskRow) {
    setEditing(row)
    setFormOpen(true)
  }

  function submitForm(input: TaskInput) {
    if (editing) {
      updateMutation.mutate({ id: editing.id, input }, { onSuccess: () => setFormOpen(false) })
      return
    }

    createMutation.mutate(input, { onSuccess: () => setFormOpen(false) })
  }

  const listProps = {
    rows,
    canEdit,
    onToggle: (id: string) => toggleMutation.mutate(id),
    onEdit: openEdit,
    onDelete: setPendingDelete,
  }

  const emptyState = (
    <EmptyState
      icon={ListChecks}
      title="Nenhuma tarefa aqui"
      description={
        filter === 'todas'
          ? 'Crie uma tarefa vinculada a um contato para não perder o follow-up.'
          : 'Nenhuma tarefa neste filtro. Experimente outra faixa.'
      }
      action={
        <Button onClick={openCreate} disabled={!formData}>
          <Plus aria-hidden="true" />
          Nova tarefa
        </Button>
      }
    />
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          title="Tarefas"
          description="Lista e timeline de tarefas vinculadas a contatos, por prioridade e prazo."
        />
        <Button onClick={openCreate} disabled={!formData}>
          <Plus aria-hidden="true" />
          Nova tarefa
        </Button>
      </div>

      <Tabs defaultValue="lista" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="lista">Lista</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
          </TabsList>

          <Select value={filter} onValueChange={(value) => setFilter(value as TaskFilter)}>
            <SelectTrigger className="w-[180px]" aria-label="Filtrar tarefas">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FILTERS.map((option) => (
                <SelectItem key={option} value={option}>
                  {TASK_FILTER_LABELS[option]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {tasksQuery.isPending ? (
          <Skeleton className="h-96 w-full rounded-lg" />
        ) : rows.length === 0 ? (
          emptyState
        ) : (
          <>
            <TabsContent value="lista">
              <TaskList {...listProps} />
            </TabsContent>
            <TabsContent value="timeline">
              <TaskTimeline {...listProps} />
            </TabsContent>
          </>
        )}
      </Tabs>

      {formData && (
        <TaskFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          task={editing}
          formData={formData}
          pending={createMutation.isPending || updateMutation.isPending}
          onSubmit={submitForm}
        />
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Excluir tarefa"
        description={`A tarefa "${pendingDelete?.title ?? ''}" será removida. A ação não pode ser desfeita.`}
        confirmLabel="Excluir"
        destructive
        pending={deleteMutation.isPending}
        onConfirm={() => {
          if (!pendingDelete) return
          deleteMutation.mutate(pendingDelete.id, { onSuccess: () => setPendingDelete(null) })
        }}
      />
    </div>
  )
}
