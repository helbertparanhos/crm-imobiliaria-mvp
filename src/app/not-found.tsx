import { Link } from 'react-router'

import { Button } from '@/components/ui/button'
import { ROUTES } from '@/lib/constants'

export function NotFoundPage() {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Página não encontrada</h1>
        <p className="text-sm text-muted-foreground">
          O endereço acessado não existe neste CRM.
        </p>
      </div>
      <Button asChild>
        <Link to={ROUTES.dashboard}>Voltar ao Dashboard</Link>
      </Button>
    </div>
  )
}
