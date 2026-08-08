import { zodResolver } from '@hookform/resolvers/zod'
import { Building2, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { z } from 'zod'

import { RoleBadge } from '@/components/shared/badges'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DEV_PASSWORD, signIn, useAuthStatus } from '@/lib/auth'
import { APP_NAME, ROUTES } from '@/lib/constants'
import { isMockDataSource } from '@/lib/data-source'
import { db } from '@/mocks/db'

const loginSchema = z.object({
  email: z.email('Informe um e-mail válido.'),
  password: z.string().min(1, 'Informe a senha.'),
})

type LoginValues = z.infer<typeof loginSchema>

type LocationState = { from?: { pathname: string } }

export function LoginPage() {
  const status = useAuthStatus()
  const navigate = useNavigate()
  const location = useLocation()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  // Já logado não vê a tela de login.
  if (status === 'authenticated') {
    const from = (location.state as LocationState | null)?.from?.pathname
    return <Navigate to={from ?? ROUTES.dashboard} replace />
  }

  async function onSubmit(values: LoginValues) {
    setFormError(null)

    try {
      await signIn(values)
      const from = (location.state as LocationState | null)?.from?.pathname
      void navigate(from ?? ROUTES.dashboard, { replace: true })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Não foi possível entrar.')
    }
  }

  function fillWith(email: string) {
    setValue('email', email)
    setValue('password', DEV_PASSWORD)
    setFormError(null)
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-sm space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Building2 className="size-6" aria-hidden="true" />
          <span className="text-lg font-semibold">{APP_NAME}</span>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Entrar</CardTitle>
            <CardDescription>Acesse com seu e-mail e senha.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="space-y-2">
                <Label htmlFor="login-email">E-mail</Label>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  {...register('email')}
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password">Senha</Label>
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  {...register('password')}
                  aria-invalid={Boolean(errors.password)}
                />
                {errors.password && (
                  <p className="text-xs text-destructive">{errors.password.message}</p>
                )}
              </div>

              {formError && (
                <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {formError}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
                {isSubmitting ? 'Entrando...' : 'Entrar'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Contas de teste — só existem enquanto a fonte de dados é o mock. */}
        {isMockDataSource && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Contas de teste</CardTitle>
              <CardDescription className="text-xs">
                Autenticação mockada. Senha de todas: <code className="font-mono">{DEV_PASSWORD}</code>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-1">
              {db.profiles.map((profile) => (
                <button
                  key={profile.id}
                  type="button"
                  onClick={() => fillWith(profile.email)}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <RoleBadge role={profile.role} />
                  <span className="truncate text-muted-foreground">{profile.email}</span>
                </button>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
