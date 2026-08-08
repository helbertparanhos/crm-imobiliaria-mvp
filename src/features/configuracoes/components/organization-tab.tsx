import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatDate } from '@/lib/format'
import type { Organization } from '@/types'

type OrganizationTabProps = {
  organization: Organization
  canManage: boolean
  pending: boolean
  onSave: (name: string) => void
}

export function OrganizationTab({
  organization,
  canManage,
  pending,
  onSave,
}: OrganizationTabProps) {
  const [name, setName] = useState(organization.name)

  useEffect(() => {
    setName(organization.name)
  }, [organization.name])

  const trimmed = name.trim()
  const invalid = trimmed.length < 2

  return (
    <Card>
      <CardHeader>
        <CardTitle>Conta</CardTitle>
        <CardDescription>
          Dados da imobiliária. Criada em {formatDate(organization.createdAt)}.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className="max-w-md space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            if (!invalid) onSave(trimmed)
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="org-name">Nome da organização</Label>
            <Input
              id="org-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              disabled={!canManage}
              aria-invalid={invalid}
            />
            {invalid && (
              <p className="text-xs text-destructive">Informe ao menos 2 caracteres.</p>
            )}
          </div>

          {canManage ? (
            <Button type="submit" disabled={pending || invalid}>
              {pending ? 'Salvando...' : 'Salvar conta'}
            </Button>
          ) : (
            <p className="text-sm text-muted-foreground">
              Só Admin e Gestor podem alterar os dados da conta.
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
