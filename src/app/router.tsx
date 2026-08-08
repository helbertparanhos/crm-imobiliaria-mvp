import { createBrowserRouter } from 'react-router'

import { ROUTES } from '@/lib/constants'

import { LoginPage } from './auth/login-page'
import { RequireAuth } from './auth/require-auth'
import { AppShell } from './layout/app-shell'
import { NotFoundPage } from './not-found'
import { RouteFallback } from './route-fallback'

/**
 * `/login` é a única rota pública. Todo o resto passa pelo `RequireAuth`, que
 * redireciona para o login guardando de onde a pessoa veio.
 *
 * Cada tela é carregada sob demanda: o Recharts (Dashboard) e o dnd-kit
 * (Pipeline) só entram no bundle de quem visita aquela rota.
 */
export const router = createBrowserRouter([
  {
    path: ROUTES.login,
    element: <LoginPage />,
    HydrateFallback: RouteFallback,
  },
  {
    element: <RequireAuth />,
    HydrateFallback: RouteFallback,
    children: [
      {
        path: ROUTES.dashboard,
        element: <AppShell />,
        children: [
          {
            index: true,
            lazy: async () => {
              const { DashboardPage } = await import('@/features/dashboard')
              return { Component: DashboardPage }
            },
          },
          {
            path: ROUTES.contatos,
            lazy: async () => {
              const { ContatosPage } = await import('@/features/contatos')
              return { Component: ContatosPage }
            },
          },
          {
            path: ROUTES.pipeline,
            lazy: async () => {
              const { PipelinePage } = await import('@/features/pipeline')
              return { Component: PipelinePage }
            },
          },
          {
            path: ROUTES.tarefas,
            lazy: async () => {
              const { TarefasPage } = await import('@/features/tarefas')
              return { Component: TarefasPage }
            },
          },
          {
            path: ROUTES.configuracoes,
            lazy: async () => {
              const { ConfiguracoesPage } = await import('@/features/configuracoes')
              return { Component: ConfiguracoesPage }
            },
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
