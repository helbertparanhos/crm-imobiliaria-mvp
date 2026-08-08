import { ArrowDown, ArrowUp, Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import { useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { stageDotClass } from '@/lib/stage-colors'
import { cn } from '@/lib/utils'
import type { PipelineStage } from '@/types'

type StagesTabProps = {
  stages: PipelineStage[]
  canManage: boolean
  pending: boolean
  onAdd: (name: string) => void
  onRename: (id: string, name: string) => void
  onMove: (id: string, direction: 'up' | 'down') => void
  onRemove: (id: string) => void
}

export function StagesTab({
  stages,
  canManage,
  pending,
  onAdd,
  onRename,
  onMove,
  onRemove,
}: StagesTabProps) {
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')

  if (!canManage) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Etapas do funil</CardTitle>
          <CardDescription>Só Admin e Gestor configuram as etapas.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Etapas do funil</CardTitle>
        <CardDescription>
          A ordem aqui é a ordem das colunas no Pipeline. Etapas de fechamento (ganho e perdido)
          definem o status do lead ao receber um card.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <ul className="divide-y rounded-lg border">
          {stages.map((stage, index) => (
            <li key={stage.id} className="flex items-center gap-2 px-3 py-2.5">
              <span
                className={cn('size-2.5 shrink-0 rounded-full', stageDotClass(stage.color))}
                aria-hidden="true"
              />

              {editingId === stage.id ? (
                <>
                  <Input
                    value={editingName}
                    onChange={(event) => setEditingName(event.target.value)}
                    className="h-8 flex-1"
                    aria-label={`Novo nome para ${stage.name}`}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    aria-label="Confirmar"
                    disabled={editingName.trim().length < 2}
                    onClick={() => {
                      onRename(stage.id, editingName.trim())
                      setEditingId(null)
                    }}
                  >
                    <Check aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    aria-label="Cancelar"
                    onClick={() => setEditingId(null)}
                  >
                    <X aria-hidden="true" />
                  </Button>
                </>
              ) : (
                <>
                  <span className="min-w-0 flex-1 truncate font-medium">{stage.name}</span>

                  {stage.isWon && (
                    <Badge variant="outline" className="border-emerald-500/40 text-emerald-700 dark:text-emerald-400">
                      Ganho
                    </Badge>
                  )}
                  {stage.isLost && (
                    <Badge variant="outline" className="border-destructive/40 text-destructive">
                      Perdido
                    </Badge>
                  )}

                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    aria-label={`Mover ${stage.name} para cima`}
                    disabled={index === 0 || pending}
                    onClick={() => onMove(stage.id, 'up')}
                  >
                    <ArrowUp aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    aria-label={`Mover ${stage.name} para baixo`}
                    disabled={index === stages.length - 1 || pending}
                    onClick={() => onMove(stage.id, 'down')}
                  >
                    <ArrowDown aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    aria-label={`Renomear ${stage.name}`}
                    onClick={() => {
                      setEditingId(stage.id)
                      setEditingName(stage.name)
                    }}
                  >
                    <Pencil aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    aria-label={`Excluir ${stage.name}`}
                    disabled={pending}
                    onClick={() => onRemove(stage.id)}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </>
              )}
            </li>
          ))}
        </ul>

        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            if (newName.trim().length < 2) return
            onAdd(newName.trim())
            setNewName('')
          }}
        >
          <div className="min-w-56 flex-1 space-y-2">
            <Label htmlFor="stage-name">Nova etapa</Label>
            <Input
              id="stage-name"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              placeholder="Ex.: Documentação"
            />
          </div>
          <Button type="submit" disabled={pending || newName.trim().length < 2}>
            <Plus aria-hidden="true" />
            Adicionar etapa
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
