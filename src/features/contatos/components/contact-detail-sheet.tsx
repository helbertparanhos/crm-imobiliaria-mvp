import { CalendarClock, Mail, Phone, User } from 'lucide-react'

import { LeadStatusBadge, PriorityBadge, TagBadge } from '@/components/shared/badges'
import { Badge } from '@/components/ui/badge'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TASK_STATUS_LABELS } from '@/lib/constants'
import { formatCurrency, formatDate, formatDateTime, formatDueDate, isOverdue } from '@/lib/format'
import type { CustomFieldDef, CustomFieldValue } from '@/types'

import type { ContactDetail } from '../types'

function renderCustomValue(def: CustomFieldDef, value: CustomFieldValue): string {
  if (value === null || value === undefined || value === '') return '—'
  if (def.type === 'bool') return value === true ? 'Sim' : 'Não'
  if (def.type === 'number') return typeof value === 'number' ? value.toLocaleString('pt-BR') : String(value)
  if (def.type === 'date') return formatDate(String(value))
  return String(value)
}

type ContactDetailSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  detail: ContactDetail | null | undefined
  loading: boolean
  customFieldDefs: CustomFieldDef[]
}

export function ContactDetailSheet({
  open,
  onOpenChange,
  detail,
  loading,
  customFieldDefs,
}: ContactDetailSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-lg">
        {loading || !detail ? (
          <div className="space-y-4 p-6">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : (
          <>
            <SheetHeader>
              <SheetTitle>{detail.contact.name}</SheetTitle>
              <SheetDescription>
                Origem: {detail.contact.source} · Responsável: {detail.ownerName}
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-6 px-4 pb-6">
              <div className="space-y-2 text-sm">
                <p className="flex items-center gap-2">
                  <Phone className="size-4 text-muted-foreground" aria-hidden="true" />
                  <span className="tabular-nums">{detail.contact.phone}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="size-4 text-muted-foreground" aria-hidden="true" />
                  <span>{detail.contact.email || '—'}</span>
                </p>
                <p className="flex items-center gap-2">
                  <CalendarClock className="size-4 text-muted-foreground" aria-hidden="true" />
                  <span>Criado em {formatDate(detail.contact.createdAt)}</span>
                </p>
              </div>

              {detail.contact.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {detail.contact.tags.map((tag) => (
                    <TagBadge key={tag}>{tag}</TagBadge>
                  ))}
                </div>
              )}

              <Tabs defaultValue="campos">
                <TabsList className="w-full">
                  <TabsTrigger value="campos">Campos</TabsTrigger>
                  <TabsTrigger value="leads">Leads ({detail.leads.length})</TabsTrigger>
                  <TabsTrigger value="tarefas">Tarefas ({detail.tasks.length})</TabsTrigger>
                  <TabsTrigger value="historico">Histórico</TabsTrigger>
                </TabsList>

                <TabsContent value="campos" className="mt-4">
                  <dl className="divide-y rounded-lg border text-sm">
                    {customFieldDefs.map((def) => (
                      <div key={def.id} className="flex items-center justify-between gap-4 px-3 py-2">
                        <dt className="text-muted-foreground">{def.label}</dt>
                        <dd className="text-right font-medium">
                          {renderCustomValue(def, detail.contact.customFields[def.key] ?? null)}
                        </dd>
                      </div>
                    ))}
                    {customFieldDefs.length === 0 && (
                      <p className="px-3 py-6 text-center text-muted-foreground">
                        Nenhum campo personalizado configurado.
                      </p>
                    )}
                  </dl>
                </TabsContent>

                <TabsContent value="leads" className="mt-4 space-y-2">
                  {detail.leads.map((lead) => (
                    <div key={lead.id} className="space-y-1 rounded-lg border p-3 text-sm">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium">{lead.title}</p>
                        <LeadStatusBadge status={lead.status} />
                      </div>
                      <p className="text-muted-foreground">
                        {lead.stageName} · {formatCurrency(lead.estimatedValue)}
                      </p>
                    </div>
                  ))}
                  {detail.leads.length === 0 && (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      Nenhum lead para este contato.
                    </p>
                  )}
                </TabsContent>

                <TabsContent value="tarefas" className="mt-4 space-y-2">
                  {detail.tasks.map((task) => {
                    const late = task.status === 'pendente' && isOverdue(task.dueDate)

                    return (
                      <div key={task.id} className="space-y-1 rounded-lg border p-3 text-sm">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-medium">{task.title}</p>
                          <PriorityBadge priority={task.priority} />
                        </div>
                        <p className="text-muted-foreground">
                          {TASK_STATUS_LABELS[task.status]} ·{' '}
                          <span className={late ? 'font-medium text-destructive' : undefined}>
                            {formatDueDate(task.dueDate)}
                            {late && ' (atrasada)'}
                          </span>
                        </p>
                      </div>
                    )
                  })}
                  {detail.tasks.length === 0 && (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      Nenhuma tarefa para este contato.
                    </p>
                  )}
                </TabsContent>

                <TabsContent value="historico" className="mt-4">
                  <ol className="space-y-3">
                    {detail.activities.map((activity) => (
                      <li key={activity.id} className="flex gap-3 text-sm">
                        <Badge variant="outline" className="mt-0.5 shrink-0 gap-1 font-normal">
                          <User className="size-3" aria-hidden="true" />
                          {activity.actorName.split(' ')[0]}
                        </Badge>
                        <div className="min-w-0">
                          <p>{activity.summary}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDateTime(activity.createdAt)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </TabsContent>
              </Tabs>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
