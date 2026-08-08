import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { TASK_PRIORITY_LABELS } from '@/lib/constants'
import { fromDateInputValue, toDateInputValue } from '@/lib/format'
import { useCurrentUser } from '@/lib/session'

import type { TaskFormData, TaskInput, TaskRow } from '../types'

/** Sentinela: o Select do Radix não aceita item com valor vazio. */
const NO_LEAD = 'none'

const taskFormSchema = z.object({
  contactId: z.string().min(1, 'Toda tarefa precisa de um contato.'),
  leadId: z.string(),
  title: z.string().trim().min(3, 'Informe ao menos 3 caracteres.'),
  description: z.string(),
  priority: z.enum(['baixa', 'media', 'alta']),
  dueDate: z.string().min(1, 'Informe o prazo.'),
  assignedTo: z.string().min(1, 'Selecione o responsável.'),
})

type TaskFormValues = z.infer<typeof taskFormSchema>

function toFormValues(task: TaskRow | null, fallbackOwnerId: string): TaskFormValues {
  if (!task) {
    return {
      contactId: '',
      leadId: NO_LEAD,
      title: '',
      description: '',
      priority: 'media',
      dueDate: toDateInputValue(new Date()),
      assignedTo: fallbackOwnerId,
    }
  }

  return {
    contactId: task.contactId,
    leadId: task.leadId ?? NO_LEAD,
    title: task.title,
    description: task.description,
    priority: task.priority,
    dueDate: toDateInputValue(task.dueDate),
    assignedTo: task.assignedTo,
  }
}

type TaskFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** null = criação. */
  task: TaskRow | null
  formData: TaskFormData
  pending: boolean
  onSubmit: (input: TaskInput) => void
}

export function TaskFormDialog({
  open,
  onOpenChange,
  task,
  formData,
  pending,
  onSubmit,
}: TaskFormDialogProps) {
  const currentUser = useCurrentUser()

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: toFormValues(task, currentUser.id),
  })

  const selectedContactId = watch('contactId')
  const availableLeads = formData.leads.filter((lead) => lead.contactId === selectedContactId)

  useEffect(() => {
    if (open) {
      reset(toFormValues(task, currentUser.id))
    }
  }, [open, task, currentUser.id, reset])

  function submit(values: TaskFormValues) {
    onSubmit({
      contactId: values.contactId,
      leadId: values.leadId === NO_LEAD ? null : values.leadId,
      title: values.title.trim(),
      description: values.description.trim(),
      priority: values.priority,
      dueDate: fromDateInputValue(values.dueDate),
      assignedTo: values.assignedTo,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{task ? 'Editar tarefa' : 'Nova tarefa'}</DialogTitle>
          <DialogDescription>
            Toda tarefa é vinculada a um contato; o lead é opcional.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="task-contact">Contato</Label>
            <Controller
              control={control}
              name="contactId"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value)
                    // Trocar de contato invalida o lead escolhido.
                    setValue('leadId', NO_LEAD)
                  }}
                >
                  <SelectTrigger id="task-contact" className="w-full">
                    <SelectValue placeholder="Selecione o contato..." />
                  </SelectTrigger>
                  <SelectContent>
                    {formData.contacts.map((contact) => (
                      <SelectItem key={contact.id} value={contact.id}>
                        {contact.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.contactId && (
              <p className="text-xs text-destructive">{errors.contactId.message}</p>
            )}
          </div>

          {availableLeads.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="task-lead">Lead (opcional)</Label>
              <Controller
                control={control}
                name="leadId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="task-lead" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NO_LEAD}>Sem lead vinculado</SelectItem>
                      {availableLeads.map((lead) => (
                        <SelectItem key={lead.id} value={lead.id}>
                          {lead.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="task-title">Título</Label>
            <Input id="task-title" {...register('title')} aria-invalid={Boolean(errors.title)} />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="task-description">Descrição</Label>
            <Textarea id="task-description" rows={3} {...register('description')} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="task-priority">Prioridade</Label>
              <Controller
                control={control}
                name="priority"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="task-priority" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(['alta', 'media', 'baixa'] as const).map((priority) => (
                        <SelectItem key={priority} value={priority}>
                          {TASK_PRIORITY_LABELS[priority]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-due">Prazo</Label>
              <Input
                id="task-due"
                type="date"
                {...register('dueDate')}
                aria-invalid={Boolean(errors.dueDate)}
              />
              {errors.dueDate && (
                <p className="text-xs text-destructive">{errors.dueDate.message}</p>
              )}
            </div>
          </div>

          {formData.canReassign && (
            <div className="space-y-2">
              <Label htmlFor="task-assignee">Responsável</Label>
              <Controller
                control={control}
                name="assignedTo"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="task-assignee" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {formData.owners.map((owner) => (
                        <SelectItem key={owner.id} value={owner.id}>
                          {owner.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Salvando...' : 'Salvar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
