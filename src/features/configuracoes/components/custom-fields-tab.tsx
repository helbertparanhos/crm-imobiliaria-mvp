import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CUSTOM_FIELD_TYPE_LABELS } from '@/lib/constants'
import type { CustomFieldDef, CustomFieldType } from '@/types'

import type { CustomFieldInput } from '../types'

const TYPES: CustomFieldType[] = ['text', 'number', 'select', 'date', 'bool']

type CustomFieldsTabProps = {
  defs: CustomFieldDef[]
  canManage: boolean
  pending: boolean
  onAdd: (input: CustomFieldInput) => void
  onRemove: (id: string) => void
}

export function CustomFieldsTab({
  defs,
  canManage,
  pending,
  onAdd,
  onRemove,
}: CustomFieldsTabProps) {
  const [label, setLabel] = useState('')
  const [type, setType] = useState<CustomFieldType>('text')
  const [optionsText, setOptionsText] = useState('')

  if (!canManage) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Campos personalizados</CardTitle>
          <CardDescription>
            Só Admin e Gestor configuram os campos de contato.
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const trimmedLabel = label.trim()
  const options = optionsText
    .split(',')
    .map((option) => option.trim())
    .filter((option) => option !== '')
  const invalid = trimmedLabel.length < 2 || (type === 'select' && options.length === 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Campos personalizados</CardTitle>
        <CardDescription>
          Campos extras que aparecem no cadastro e no detalhe de cada contato.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <ul className="divide-y rounded-lg border">
          {defs.map((def) => (
            <li key={def.id} className="flex items-center gap-3 px-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{def.label}</p>
                <p className="truncate text-xs text-muted-foreground">
                  chave: {def.key}
                  {def.type === 'select' && def.options.length > 0 && ` · ${def.options.join(', ')}`}
                </p>
              </div>
              <Badge variant="secondary">{CUSTOM_FIELD_TYPE_LABELS[def.type]}</Badge>
              <Button
                variant="ghost"
                size="icon"
                disabled={pending}
                aria-label={`Remover campo ${def.label}`}
                onClick={() => onRemove(def.id)}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          ))}
          {defs.length === 0 && (
            <li className="px-3 py-6 text-center text-sm text-muted-foreground">
              Nenhum campo personalizado ainda.
            </li>
          )}
        </ul>

        <form
          className="grid gap-4 sm:grid-cols-[1fr_auto_auto] sm:items-end"
          onSubmit={(event) => {
            event.preventDefault()
            if (invalid) return
            onAdd({ label: trimmedLabel, type, options })
            setLabel('')
            setOptionsText('')
            setType('text')
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="cf-label">Novo campo</Label>
            <Input
              id="cf-label"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              placeholder="Ex.: Prazo de mudança"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cf-type">Tipo</Label>
            <Select value={type} onValueChange={(value) => setType(value as CustomFieldType)}>
              <SelectTrigger id="cf-type" className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TYPES.map((option) => (
                  <SelectItem key={option} value={option}>
                    {CUSTOM_FIELD_TYPE_LABELS[option]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" disabled={pending || invalid}>
            <Plus aria-hidden="true" />
            Adicionar
          </Button>

          {type === 'select' && (
            <div className="space-y-2 sm:col-span-3">
              <Label htmlFor="cf-options">Opções (separadas por vírgula)</Label>
              <Input
                id="cf-options"
                value={optionsText}
                onChange={(event) => setOptionsText(event.target.value)}
                placeholder="Ex.: Imediato, Até 6 meses, Sem pressa"
              />
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
