import { useQuery } from '@tanstack/react-query'

import { useCurrentUser } from '@/lib/session'

import { getDashboard } from '../repo'
import type { DashboardPeriod } from '../types'

export const dashboardKeys = {
  data: (userId: string, period: DashboardPeriod) => ['dashboard', userId, period] as const,
}

export function useDashboard(period: DashboardPeriod) {
  const user = useCurrentUser()

  return useQuery({
    queryKey: dashboardKeys.data(user.id, period),
    queryFn: () => getDashboard(period),
  })
}
