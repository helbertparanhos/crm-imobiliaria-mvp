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
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { CONTACT_SOURCES } from '@/lib/constants'
import { toDateInputValue } from '@/lib/format'
import { useCurrentUser } from '@/lib/session'
import type { Contact, CustomFieldDef, CustomFieldValue } from '@/types'

import type { ContactInput, ContactsMeta } from '../types'

const contactFormSchema = z.object({
  name: z.string().trim().min(2, 'Informe ao menos 2 caracteres.'),
  phone: z.string().trim().min(8, 'Informe um telefone válido.'),
  email: z.union([z.literal(''), z.email('E-mail inválido.')]),
  source: z.string().min(1, 'Selecione a origem.'),
  tagsText: z.string(),
  ownerId: z.string().min(1, 'Selecione o responsável.'),
  customFields: z.record(
    z.string(),
    z.union([z.string(), z.number(), z.boolean(), z.null()]),
  ),
})

type ContactFormValues = z.infer<typeof contactFormSchema>

function emptyCustomFields(defs: CustomFieldDef[]): Record<string, CustomFieldValue> {
  return Object.fromEntries(defs.map((def) => [def.key, def.type === 'bool' ? false : '']))
}

function toFormValues(
  contact: Contact | null,
  defs: CustomFieldDef[],
  fallbackOwnerId: string,
): ContactFormValues {
  if (!contact) {
    return {
      name: '',
      phone: '',
      email: '',
      source: '',
      tagsText: '',
      ownerId: fallbackOwnerId,
      customFields: emptyCustomFields(defs),
    }
  }

  return {
    name: contact.name,
    phone: contact.phone,
    email: contact.email,
    source: contact.source,
    tagsText: contact.tags.join(', '),
    ownerId: contact.ownerId,
    customFields: { ...emptyCustomFields(defs), ...contact.customFields },
  }
}

type ContactFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** null = criação. */
  contact: Contact | null
  meta: ContactsMeta
  pending: boolean
  onSubmit: (input: ContactInput) => void
}

export function ContactFormDialog({
  open,
  onOpenChange,
  contact,
  meta,
  pending,
  onSubmit,
}: ContactFormDialogProps) {
  const currentUser = useCurrentUser()
  const defs = meta.customFieldDefs

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: toFormValues(contact, defs, currentUser.id),
  })

  // Reabrir o diálogo para outro contato precisa recarregar o formulário.
  useEffect(() => {
    if (open) {
      reset(toFormValues(contact, defs, currentUser.id))
    }
  }, [open, contact, defs, currentUser.id, reset])

  function submit(values: ContactFormValues) {
    onSubmit({
      name: values.name.trim(),
      phone: values.phone.trim(),
      email: values.email.trim(),
      source: values.source,
      tags: values.tagsText
        .split(',')
        .map((tag) => tag.trim())
        .filter((tag) => tag !== ''),
      ownerId: values.ownerId,
      customFields: values.customFields,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{contact ? 'Editar contato' : 'Novo contato'}</DialogTitle>
          <DialogDescription>
            {contact
              ? 'Atualize os dados do contato.'
              : 'Cadastre um novo contato na carteira.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(submit)} className="space-y-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact-name">Nome</Label>
              <Input id="contact-name" {...register('name')} aria-invalid={Boolean(errors.name)} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-phone">Telefone</Label>
              <Input
                id="contact-phone"
                placeholder="(31) 90000-0000"
                {...register('phone')}
                aria-invalid={Boolean(errors.phone)}
              />
              {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-email">E-mail</Label>
              <Input
                id="contact-email"
                type="email"
                {...register('email')}
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-source">Origem</Label>
              <Controller
                control={control}
                name="source"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="contact-source" className="w-full">
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      {CONTACT_SOURCES.map((source) => (
                        <SelectItem key={source} value={source}>
                          {source}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.source && <p className="text-xs text-destructive">{errors.source.message}</p>}
            </div>

            {meta.canReassign && (
              <div className="space-y-2">
                <Label htmlFor="contact-owner">Responsável</Label>
                <Controller
                  control={control}
                  name="ownerId"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="contact-owner" className="w-full">
                        <SelectValue placeholder="Selecione..." />
                      </SelectTrigger>
                      <SelectContent>
                        {meta.owners.map((owner) => (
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

            <div className="space-y-2">
              <Label htmlFor="contact-tags">Tags</Label>
              <Input id="contact-tags" placeholder="separadas por vírgula" {...register('tagsText')} />
            </div>
          </div>

          {defs.length > 0 && (
            <>
              <Separator />
              <div className="space-y-4">
                <p className="text-sm font-medium">Campos personalizados</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  {defs.map((def) => (
                    <CustomFieldInput key={def.id} def={def} control={control} />
                  ))}
                </div>
              </div>
            </>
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

type CustomFieldInputProps = {
  def: CustomFieldDef
  control: ReturnType<typeof useForm<ContactFormValues>>['control']
}

function CustomFieldInput({ def, control }: CustomFieldInputProps) {
  const inputId = `cf-${def.key}`

  return (
    <Controller
      control={control}
      name={`customFields.${def.key}`}
      render={({ field }) => {
        if (def.type === 'bool') {
          return (
            <div className="flex items-center justify-between gap-3 rounded-md border px-3 py-2">
              <Label htmlFor={inputId}>{def.label}</Label>
              <Switch
                id={inputId}
                checked={field.value === true}
                onCheckedChange={field.onChange}
              />
            </div>
          )
        }

        if (def.type === 'select') {
          return (
            <div className="space-y-2">
              <Label htmlFor={inputId}>{def.label}</Label>
              <Select
                value={typeof field.value === 'string' ? field.value : ''}
                onValueChange={field.onChange}
              >
                <SelectTrigger id={inputId} className="w-full">
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  {def.options.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )
        }

        const type = def.type === 'number' ? 'number' : def.type === 'date' ? 'date' : 'text'
        const value =
          def.type === 'date'
            ? toDateInputValue(typeof field.value === 'string' ? field.value : '')
            : field.value === null || field.value === undefined
              ? ''
              : String(field.value)

        return (
          <div className="space-y-2">
            <Label htmlFor={inputId}>{def.label}</Label>
            <Input
              id={inputId}
              type={type}
              value={value}
              onChange={(event) => {
                const raw = event.target.value
                field.onChange(def.type === 'number' ? (raw === '' ? null : Number(raw)) : raw)
              }}
            />
          </div>
        )
      }}
    />
  )
}
