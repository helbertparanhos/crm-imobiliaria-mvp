import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { RoleBadge } from '@/components/shared/badges'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ROLE_DESCRIPTIONS } from '@/lib/constants'
import type { Profile } from '@/types'

import type { ProfileInput } from '../types'

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Informe ao menos 2 caracteres.'),
  email: z.email('E-mail inválido.'),
})

type ProfileTabProps = {
  profile: Profile
  pending: boolean
  onSave: (input: ProfileInput) => void
}

export function ProfileTab({ profile, pending, onSave }: ProfileTabProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: profile.name, email: profile.email },
  })

  useEffect(() => {
    reset({ name: profile.name, email: profile.email })
  }, [profile.name, profile.email, reset])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Meu perfil</CardTitle>
        <CardDescription>Dados da sua conta de usuário.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSave)} className="max-w-md space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="profile-name">Nome</Label>
            <Input id="profile-name" {...register('name')} aria-invalid={Boolean(errors.name)} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-email">E-mail</Label>
            <Input
              id="profile-email"
              type="email"
              {...register('email')}
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Papel</Label>
            <div className="flex items-center gap-2">
              <RoleBadge role={profile.role} />
              <p className="text-sm text-muted-foreground">{ROLE_DESCRIPTIONS[profile.role]}</p>
            </div>
            <p className="text-xs text-muted-foreground">
              Ninguém altera o próprio papel — nem no front, nem no banco (SPEC §6).
            </p>
          </div>

          <Button type="submit" disabled={pending}>
            {pending ? 'Salvando...' : 'Salvar perfil'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
