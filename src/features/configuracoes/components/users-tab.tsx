import { zodResolver } from '@hookform/resolvers/zod'
import { UserPlus } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ROLE_LABELS } from '@/lib/constants'
import type { Profile, Role } from '@/types'

import type { InviteUserInput } from '../types'

const inviteSchema = z.object({
  name: z.string().trim().min(2, 'Informe ao menos 2 caracteres.'),
  email: z.email('E-mail inválido.'),
  role: z.enum(['admin', 'gestor', 'corretor']),
})

type UsersTabProps = {
  users: Profile[]
  currentUser: Profile
  canManage: boolean
  pending: boolean
  onInvite: (input: InviteUserInput) => void
  onChangeRole: (id: string, role: Role) => void
  onToggleActive: (id: string) => void
}

export function UsersTab({
  users,
  currentUser,
  canManage,
  pending,
  onInvite,
  onChangeRole,
  onToggleActive,
}: UsersTabProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<InviteUserInput>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { name: '', email: '', role: 'corretor' },
  })

  // Só Admin cria outro Admin (PRD §4.5).
  const assignableRoles: Role[] =
    currentUser.role === 'admin' ? ['admin', 'gestor', 'corretor'] : ['gestor', 'corretor']

  if (!canManage) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Usuários e papéis</CardTitle>
          <CardDescription>
            Só Admin e Gestor gerenciam usuários. Você não tem acesso a esta configuração.
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Usuários</CardTitle>
          <CardDescription>
            Papéis definem o que cada pessoa enxerga. A garantia real vem da RLS na Fase 3.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead className="w-44">Papel</TableHead>
                  <TableHead className="w-32 text-right">Situação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => {
                  const isSelf = user.id === currentUser.id

                  return (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {user.name}
                        {isSelf && (
                          <span className="ml-2 text-xs text-muted-foreground">(você)</span>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{user.email}</TableCell>
                      <TableCell>
                        <Select
                          value={user.role}
                          disabled={isSelf || pending}
                          onValueChange={(role) => onChangeRole(user.id, role as Role)}
                        >
                          <SelectTrigger
                            className="w-full"
                            aria-label={`Papel de ${user.name}`}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {assignableRoles.map((role) => (
                              <SelectItem key={role} value={role}>
                                {ROLE_LABELS[role]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant={user.active ? 'ghost' : 'outline'}
                          size="sm"
                          disabled={isSelf || pending}
                          onClick={() => onToggleActive(user.id)}
                        >
                          {user.active ? 'Desativar' : 'Reativar'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          <p className="mt-3 text-xs text-muted-foreground">
            O seletor do próprio usuário fica travado: ninguém altera o próprio papel.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Convidar usuário</CardTitle>
          <CardDescription>
            {currentUser.role === 'admin'
              ? 'Como Admin, você pode convidar em qualquer papel.'
              : 'Como Gestor, você convida Gestores e Corretores da sua conta.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((input) => {
              onInvite(input)
              reset({ name: '', email: '', role: 'corretor' })
            })}
            className="grid gap-4 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end"
            noValidate
          >
            <div className="space-y-2">
              <Label htmlFor="invite-name">Nome</Label>
              <Input id="invite-name" {...register('name')} aria-invalid={Boolean(errors.name)} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="invite-email">E-mail</Label>
              <Input
                id="invite-email"
                type="email"
                {...register('email')}
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="invite-role">Papel</Label>
              <Controller
                control={control}
                name="role"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="invite-role" className="w-[150px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {assignableRoles.map((role) => (
                        <SelectItem key={role} value={role}>
                          {ROLE_LABELS[role]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <Button type="submit" disabled={pending}>
              <UserPlus aria-hidden="true" />
              Convidar
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
