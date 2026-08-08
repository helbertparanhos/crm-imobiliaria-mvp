import { Check, ChevronsUpDown } from 'lucide-react'

import { RoleBadge } from '@/components/shared/badges'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ROLE_DESCRIPTIONS } from '@/lib/constants'
import { useCurrentUser, useSelectableUsers, useSwitchUser } from '@/lib/session'

/**
 * Seletor de usuário de DESENVOLVIMENTO (SPEC §10, Fase 1).
 * Existe só para validar as 3 visões por papel enquanto não há login real.
 * Some na Fase 2, substituído pelo menu do usuário autenticado.
 */
export function UserSwitcher() {
  const currentUser = useCurrentUser()
  const users = useSelectableUsers()
  const switchUser = useSwitchUser()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="h-auto gap-2 py-1.5">
          <span className="flex flex-col items-start">
            <span className="text-sm leading-tight font-medium">{currentUser.name}</span>
            <span className="text-xs leading-tight text-muted-foreground">
              Visão de {currentUser.role}
            </span>
          </span>
          <ChevronsUpDown className="size-4 text-muted-foreground" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="font-normal text-muted-foreground">
          Trocar de usuário — só existe na Fase 1, para testar os papéis
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {users.map((user) => (
          <DropdownMenuItem
            key={user.id}
            onSelect={() => switchUser(user.id)}
            className="flex items-start gap-2 py-2"
          >
            <Check
              className={user.id === currentUser.id ? 'mt-0.5 size-4' : 'mt-0.5 size-4 opacity-0'}
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1 space-y-1">
              <span className="flex items-center gap-2">
                <span className="truncate text-sm font-medium">{user.name}</span>
                <RoleBadge role={user.role} />
              </span>
              <span className="block text-xs text-muted-foreground">
                {ROLE_DESCRIPTIONS[user.role]}
              </span>
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
