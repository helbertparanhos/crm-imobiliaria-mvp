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
import { useCurrentUser } from '@/lib/session'

import type { LeadFormData, NewLeadInput } from '../types'

const newLeadSchema = z.object({
  contactId: z.string().min(1, 'Selecione o contato.'),
  title: z.string().trim().min(3, 'Descreva o imóvel ou a negociação.'),
  estimatedValue: z
    .number({ error: 'Informe um valor.' })
    .min(0, 'O valor não pode ser negativo.'),
  stageId: z.string().min(1, 'Selecione a etapa.'),
  assignedTo: z.string().min(1, 'Selecione o responsável.'),
})

type NewLeadValues = z.infer<typeof newLeadSchema>

type NewLeadDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  formData: LeadFormData
  pending: boolean
  onSubmit: (input: NewLeadInput) => void
}

export function NewLeadDialog({
  open,
  onOpenChange,
  formData,
  pending,
  onSubmit,
}: NewLeadDialogProps) {
  const currentUser = useCurrentUser()

  const defaults: NewLeadValues = {
    contactId: '',
    title: '',
    estimatedValue: 0,
    stageId: formData.defaultStageId,
    assignedTo: currentUser.id,
  }

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<NewLeadValues>({
    resolver: zodResolver(newLeadSchema),
    defaultValues: defaults,
  })

  useEffect(() => {
    if (open) {
      reset({
        contactId: '',
        title: '',
        estimatedValue: 0,
        stageId: formData.defaultStageId,
        assignedTo: currentUser.id,
      })
    }
  }, [open, formData.defaultStageId, currentUser.id, reset])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Novo lead</DialogTitle>
          <DialogDescription>
            Todo lead nasce a partir de um contato já cadastrado.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="lead-contact">Contato</Label>
            <Controller
              control={control}
              name="contactId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="lead-contact" className="w-full">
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

          <div className="space-y-2">
            <Label htmlFor="lead-title">Título</Label>
            <Input
              id="lead-title"
              placeholder="Ex.: Apartamento 2 quartos — Savassi"
              {...register('title')}
              aria-invalid={Boolean(errors.title)}
            />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="lead-value">Valor estimado (R$)</Label>
              <Input
                id="lead-value"
                type="number"
                min={0}
                step={1000}
                {...register('estimatedValue', { valueAsNumber: true })}
                aria-invalid={Boolean(errors.estimatedValue)}
              />
              {errors.estimatedValue && (
                <p className="text-xs text-destructive">{errors.estimatedValue.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="lead-stage">Etapa</Label>
              <Controller
                control={control}
                name="stageId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="lead-stage" className="w-full">
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      {formData.stages.map((stage) => (
                        <SelectItem key={stage.id} value={stage.id}>
                          {stage.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          {formData.canReassign && (
            <div className="space-y-2">
              <Label htmlFor="lead-assignee">Responsável</Label>
              <Controller
                control={control}
                name="assignedTo"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="lead-assignee" className="w-full">
                      <SelectValue placeholder="Selecione..." />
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
              {pending ? 'Criando...' : 'Criar lead'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
