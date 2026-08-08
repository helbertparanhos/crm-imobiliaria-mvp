import { Navigate, Outlet, useLocation } from 'react-router'

import { useAuthStatus, useAuthUser } from '@/lib/auth'
import { ROUTES } from '@/lib/constants'
import type { Role } from '@/types'

import { RouteFallback } from '../route-fallback'

type RequireAuthProps = {
  /** Restringe a rota a papéis específicos. Omitido = qualquer autenticado. */
  roles?: Role[]
}

/**
 * Guard de rota (SPEC §10, Fase 2).
 *
 * ⚠️ Isto é UX. Impedir que um corretor LEIA o dado de outro é trabalho da RLS
 * (SPEC §7, Fase 3) — um guard de front só decide o que a tela mostra.
 */
export function RequireAuth({ roles }: RequireAuthProps) {
  const status = useAuthStatus()
  const user = useAuthUser()
  const location = useLocation()

  // Enquanto a sessão é restaurada, não dá para decidir — nem redirecionar.
  if (status === 'loading') {
    return <RouteFallback />
  }

  if (status === 'unauthenticated' || !user) {
    return <Navigate to={ROUTES.login} state={{ from: location }} replace />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={ROUTES.dashboard} replace />
  }

  return <Outlet />
}
