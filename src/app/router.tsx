import { createBrowserRouter } from 'react-router'

import { ConfiguracoesPage } from '@/features/configuracoes'
import { ContatosPage } from '@/features/contatos'
import { DashboardPage } from '@/features/dashboard'
import { PipelinePage } from '@/features/pipeline'
import { TarefasPage } from '@/features/tarefas'
import { ROUTES } from '@/lib/constants'

import { AppShell } from './layout/app-shell'
import { NotFoundPage } from './not-found'

export const router = createBrowserRouter([
  {
    path: ROUTES.dashboard,
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: ROUTES.contatos, element: <ContatosPage /> },
      { path: ROUTES.pipeline, element: <PipelinePage /> },
      { path: ROUTES.tarefas, element: <TarefasPage /> },
      { path: ROUTES.configuracoes, element: <ConfiguracoesPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
