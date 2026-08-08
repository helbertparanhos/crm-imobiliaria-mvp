import { createBrowserRouter } from 'react-router'

import { ROUTES } from '@/lib/constants'

import { AppShell } from './layout/app-shell'
import { NotFoundPage } from './not-found'
import { RouteFallback } from './route-fallback'

/**
 * Cada tela é carregada sob demanda: o Recharts (Dashboard) e o dnd-kit
 * (Pipeline) só entram no bundle de quem visita aquela rota. O `lazy` do
 * React Router resolve o módulo antes de renderizar, sem Suspense manual.
 */
export const router = createBrowserRouter([
  {
    path: ROUTES.dashboard,
    element: <AppShell />,
    HydrateFallback: RouteFallback,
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
])
